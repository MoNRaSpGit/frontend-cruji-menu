import { useEffect, useMemo, useRef, useState } from "react";
import { API_URL, SHOP } from "./config";
import { Food } from "./Food";
import { EXTRA_SAUCE_PRICE, extraSauces, FRIES_PRICE, MENU, REINFORCED_PRICE, SHIPPING_PRICE, type Dish } from "./menu";
import { track } from "./track";

type Cart = Record<string, number>; // clave = idPlato|numeroVariante|acompañamiento|salsas (ej: combo-1|0|1|0+2)
type Customer = { name: string; mode: "retiro" | "delivery"; address: string; note: string };

const CART_KEY = "cruji-menu-cart-3"; // 19/12/2026: menu y precios nuevos (un carrito viejo no se arrastra)
const CUSTOMER_KEY = "cruji-menu-customer";

function money(value: number) {
  return SHOP.currency + " " + value.toLocaleString("es-UY");
}

function load<T>(key: string, fallback: T): T {
  try {
    const text = window.localStorage.getItem(key);
    return text ? (JSON.parse(text) as T) : fallback;
  } catch {
    return fallback;
  }
}

function save(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sin storage: el pedido igual se puede enviar.
  }
}

const DISHES = new Map<string, Dish>(MENU.flatMap((cat) => cat.dishes.map((dish) => [dish.id, dish] as const)));

// Salsas elegidas (11/12/2026): cantidad de cada una, separadas por "-" ("1-0-2" = 1 ajo, 0 búfalo, 2 mostaza).
// Cada salsa se puede repetir; hasta MAX_SAUCES en total por combo.
const MAX_SAUCES = 9;

function sauceCounts(dish: Dish, text: string | undefined): number[] {
  const parts = (text ?? "").split("-");
  return dish.sauces.map((_, index) => Math.max(0, Math.min(MAX_SAUCES, Number(parts[index]) || 0)));
}

function sum(numbers: number[]) {
  return numbers.reduce((total, value) => total + value, 0);
}

function keyOf(dishId: string, variant: number, side: number, counts: number[], strong: boolean, fries: boolean) {
  return [dishId, variant, side, counts.join("-"), strong ? 1 : 0, fries ? 1 : 0].join("|");
}

function lineOf(key: string, qty: number) {
  const [dishId, variantText, sideText, saucesText, strongText, friesText] = key.split("|");
  const reinforced = strongText === "1";
  const withFries = friesText === "1";
  const dish = DISHES.get(dishId);
  const variant = dish?.variants[Number(variantText)];
  if (!dish || !variant) return null;
  const label = variant.label === "-" ? "" : " · " + variant.label;
  // Detalle en escalerita: "con papas" / "salsas: ajo, mostaza".
  const details: string[] = [];
  if (reinforced) details.push("reforzado (+" + money(REINFORCED_PRICE) + ")");
  if (withFries) details.push("con papas (+" + money(FRIES_PRICE) + ")");
  const side = dish.sides[Number(sideText)];
  if (side) details.push("con " + side.toLowerCase());
  const counts = sauceCounts(dish, saucesText);
  const total = sum(counts);
  const extra = dish.sauces.length ? extraSauces(total) : 0;
  // "salsas: ajo x2, mostaza" (x2 = repetida). El extra va en otro renglon de la escalerita.
  const sauces = dish.sauces.flatMap((name, index) => Array<string>(counts[index]).fill(name));
  if (dish.sauces.length && total) {
    const labels = dish.sauces.flatMap((name, index) => (counts[index] > 0 ? [name.toLowerCase() + (counts[index] > 1 ? " x" + counts[index] : "")] : []));
    details.push((total === 1 ? "salsa extra: " : "salsas extra: ") + labels.join(", ") + " (+" + money(extra * EXTRA_SAUCE_PRICE) + ")");
  }
  // Mensaje de WhatsApp (22/12/2026): primero el precio del combo solo y abajo cada extra con su monto,
  // con sangria, para que se entienda de donde sale el total. El acompañamiento solo se nombra si no es el de siempre (el primero).
  const extraLines: string[] = [];
  if (reinforced) extraLines.push("+ Reforzado — " + money(REINFORCED_PRICE * qty));
  if (withFries) extraLines.push("+ Con papas — " + money(FRIES_PRICE * qty));
  dish.sauces.forEach((name, index) => {
    const n = counts[index];
    if (n > 0) extraLines.push("+ " + n + (n === 1 ? " salsa extra de " : " salsas extra de ") + name.toLowerCase() + " — " + money(n * EXTRA_SAUCE_PRICE * qty));
  });
  if (side && Number(sideText) > 0) extraLines.push("con " + side.toLowerCase());
  const messageLines = [
    "• " + qty + " x " + dish.name + label + " — " + money(variant.price * qty),
    ...extraLines.map((text) => "     " + text),
  ];
  return { key, qty, title: dish.name + label, details, messageLines, price: variant.price + extra * EXTRA_SAUCE_PRICE + (reinforced ? REINFORCED_PRICE : 0) + (withFries ? FRIES_PRICE : 0), reinforced, withFries, kind: dish.kind, combo: dish.name, side: side ?? null, sauceNames: sauces };
}

function DishCard({ dish, cart, onAdd, onRemove }: { dish: Dish; cart: Cart; onAdd: (key: string) => void; onRemove: (key: string) => void }) {
  const [picked, setPicked] = useState(0);
  const [side, setSide] = useState(0);
  const [counts, setCounts] = useState<number[]>(() => dish.sauces.map(() => 0));
  const [strong, setStrong] = useState(false);
  const [fries, setFries] = useState(false);
  const sauceTotal = sum(counts);
  const sauceExtra = dish.sauces.length ? extraSauces(sauceTotal) : 0;
  function setSauce(index: number, delta: number) {
    setCounts((current) => current.map((value, i) => (i === index ? Math.max(0, Math.min(MAX_SAUCES, value + delta)) : value)));
  }
  const variant = dish.variants[picked];
  const key = keyOf(dish.id, picked, side, counts, strong, fries);
  const qty = cart[key] ?? 0;
  const inCart = Object.entries(cart).reduce((sum, [cartKey, amount]) => sum + (cartKey.split("|")[0] === dish.id ? amount : 0), 0);
  return (
    <article className={"dish" + (inCart > 0 ? " dish-on" : "")}>
      {/* 11/12/2026 (celular): arriba la foto chica con el nombre al lado; abajo, a todo el
          ancho de la tarjeta, las opciones, las salsas y el boton (antes iba todo apretado a la
          derecha de la foto y quedaba un hueco abajo de ella). */}
      <div className="dish-head">
        <div className={"dish-art dish-art-" + dish.kind}>
          <Food kind={dish.kind} />
          {inCart > 0 && <span className="dish-badge">{inCart}</span>}
        </div>
        <div className="dish-title">
          <h3>{dish.name}</h3>
          {dish.ingredients.length > 0 && <p className="dish-ing">{dish.ingredients.join(" · ")}</p>}
        </div>
      </div>
      <div className="dish-body">
        {dish.reinforce && (
          <button type="button" aria-pressed={strong} className={"opt opt-strong" + (strong ? " opt-on" : "")} onClick={() => setStrong(!strong)}>
            <i aria-hidden="true" className="opt-dot">{strong ? "✓" : ""}</i>
            <span>💪 Reforzado</span>
            <b>+{money(REINFORCED_PRICE)}</b>
          </button>
        )}
        {dish.fries && (
          <button type="button" aria-pressed={fries} className={"opt opt-strong" + (fries ? " opt-on" : "")} onClick={() => setFries(!fries)}>
            <i aria-hidden="true" className="opt-dot">{fries ? "✓" : ""}</i>
            <span>🍟 Con papas</span>
            <b>+{money(FRIES_PRICE)}</b>
          </button>
        )}
        {dish.variants.length > 1 && (
          <div className="variants">
            {dish.variants.map((v, index) => (
              <button key={v.label + index} type="button" className={"variant" + (index === picked ? " variant-on" : "")} onClick={() => setPicked(index)}>
                {v.label === "-" ? "Único" : v.label}
              </button>
            ))}
          </div>
        )}
        {dish.sides.length > 0 && (
          <div className="opt-row" role="radiogroup" aria-label="Acompañamiento">
            {dish.sides.map((option, index) => (
              <button key={option} type="button" role="radio" aria-checked={side === index} className={"opt" + (side === index ? " opt-on" : "")} onClick={() => setSide(index)}>
                <i aria-hidden="true" className="opt-dot">{side === index ? "✓" : ""}</i>
                {option}
              </button>
            ))}
          </div>
        )}
        {dish.sauces.length > 0 && (
          <div className="sauce-block">
            <div className="sauce-head">
              <span className="sauce-title">Salsas extra</span>
              <span className="sauce-note">Tu salsa ya viene · cada extra +{money(EXTRA_SAUCE_PRICE)}</span>
            </div>
            <div className="sauce-list">
              {dish.sauces.map((name, index) => (
                <div key={name} className={"sauce-line" + (counts[index] > 0 ? " sauce-line-on" : "")}>
                  <span className="sauce-name">{name}</span>
                  <div className="stepper stepper-sauce">
                    <button type="button" aria-label={"Quitar salsa " + name} disabled={counts[index] === 0} onClick={() => setSauce(index, -1)}>
                      −
                    </button>
                    <span>{counts[index]}</span>
                    <button type="button" aria-label={"Agregar salsa " + name} disabled={sauceTotal >= MAX_SAUCES} onClick={() => setSauce(index, 1)}>
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <p className={"sauce-summary" + (sauceTotal > 0 ? " sauce-summary-on" : "")}>
              {sauceTotal === 0
                ? "¿Querés más salsa? Sumala 👆"
                : "✓ " + sauceExtra + (sauceExtra === 1 ? " salsa extra" : " salsas extra") + " · +" + money(sauceExtra * EXTRA_SAUCE_PRICE)}
            </p>
          </div>
        )}
        <div className="dish-foot">
          <strong className="dish-price">{money(variant.price + sauceExtra * EXTRA_SAUCE_PRICE + (strong ? REINFORCED_PRICE : 0) + (fries ? FRIES_PRICE : 0))}</strong>
          {qty === 0 ? (
            <button type="button" className="add" onClick={() => onAdd(key)}>
              Agregar
            </button>
          ) : (
            <div className="stepper">
              <button type="button" aria-label="Quitar uno" onClick={() => onRemove(key)}>
                −
              </button>
              <span>{qty}</span>
              <button type="button" aria-label="Agregar uno" onClick={() => onAdd(key)}>
                +
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export function App() {
  const [cart, setCart] = useState<Cart>(() => load<Cart>(CART_KEY, {}));
  const [customer, setCustomer] = useState<Customer>(() => load<Customer>(CUSTOMER_KEY, { name: "", mode: "retiro", address: "", note: "" }));
  const [sheetOpen, setSheetOpen] = useState(false);
  const [active, setActive] = useState(MENU[0]?.id ?? "");
  const [triedSend, setTriedSend] = useState(false);
  const lastPostRef = useRef<{ sig: string; at: number } | null>(null);
  const menuRef = useRef<HTMLElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => save(CART_KEY, cart), [cart]);
  useEffect(() => save(CUSTOMER_KEY, customer), [customer]);

  const lines = useMemo(() => Object.entries(cart).map(([key, qty]) => lineOf(key, qty)).filter((line): line is NonNullable<ReturnType<typeof lineOf>> => line !== null), [cart]);
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
  // Con delivery se suma el envio al total.
  const shipping = customer.mode === "delivery" && lines.length > 0 ? SHIPPING_PRICE : 0;
  const total = subtotal + shipping;
  const count = lines.reduce((sum, line) => sum + line.qty, 0);

  // Entrada: una vez por visita (recargar la pagina no cuenta de nuevo).
  useEffect(() => {
    try {
      if (window.sessionStorage.getItem("cruji-menu-entrada")) return;
      window.sessionStorage.setItem("cruji-menu-entrada", "1");
    } catch {
      // Sin storage: se cuenta igual.
    }
    track("entrada");
  }, []);

  function add(key: string) {
    setCart((current) => ({ ...current, [key]: (current[key] ?? 0) + 1 }));
    track("agregar", lineOf(key, 1)?.title);
  }
  function openSheet() {
    setSheetOpen(true);
    track("carrito", summary());
  }
  // Resumen sin datos personales: cuantos productos, cuanto suma y si es retiro o delivery.
  function summary(withMode = false) {
    const parts = [count + (count === 1 ? " producto" : " productos"), money(total)];
    if (withMode) parts.push(customer.mode);
    return parts.join(" · ");
  }
  // La cruz saca el producto completo del pedido, sin importar cuantos habia.
  function removeAll(key: string) {
    setCart((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
  }
  function remove(key: string) {
    setCart((current) => {
      const next = { ...current };
      if ((next[key] ?? 0) <= 1) delete next[key];
      else next[key] -= 1;
      return next;
    });
  }
  // Cada categoria es como una pestaña: se muestra SOLO esa. Se sube lo justo para ver el comienzo de la lista.
  function pick(id: string) {
    setActive(id);
    track("categoria", MENU.find((cat) => cat.id === id)?.name);
    requestAnimationFrame(() => {
      const main = menuRef.current;
      if (!main) return;
      const navHeight = navRef.current?.offsetHeight ?? 0;
      window.scrollTo({ top: Math.max(0, main.getBoundingClientRect().top + window.scrollY - navHeight - 4), behavior: "smooth" });
    });
  }

  const current = MENU.find((cat) => cat.id === active) ?? MENU[0];
  const missingName = customer.name.trim() === "";
  const missingAddress = customer.mode === "delivery" && customer.address.trim() === "";

  function send() {
    setTriedSend(true);
    if (lines.length === 0 || missingName || missingAddress) return;
    const text = [
      "¡Hola! Quiero hacer un pedido 🍗",
      "",
      ...lines.flatMap((line) => line.messageLines),
      ...(shipping ? ["• Envío — " + money(shipping)] : []),
      "",
      "*Total: " + money(total) + "*",
      "",
      "Nombre: " + customer.name.trim(),
      customer.mode === "delivery" ? "Delivery a: " + customer.address.trim() : "Retiro en el local",
      ...(customer.note.trim() ? ["Aclaración: " + customer.note.trim()] : []),
    ].join("\n");
    track("whatsapp", summary(true));
    // Aviso al sistema del local (sin esperar y sin molestar al cliente si falla). El mismo
    // pedido no se manda dos veces seguidas (doble toque).
    const payload = {
      customerName: customer.name.trim(),
      mode: customer.mode,
      address: customer.mode === "delivery" ? customer.address.trim() : "",
      note: customer.note.trim(),
      lines: lines.map((line) => ({ combo: line.combo, qty: line.qty, side: line.side ?? undefined, sauces: line.sauceNames, ...(line.reinforced ? { reinforced: true } : {}), ...(line.withFries ? { withFries: true } : {}) })),
    };
    const sig = JSON.stringify(payload);
    const last = lastPostRef.current;
    if (!last || last.sig !== sig || Date.now() - last.at > 60_000) {
      lastPostRef.current = { sig, at: Date.now() };
      try {
        void fetch(API_URL + "/cruji/web-order", { method: "POST", headers: { "Content-Type": "application/json" }, body: sig, keepalive: true }).catch(() => undefined);
      } catch {
        // WhatsApp sigue funcionando igual.
      }
    }
    window.open("https://wa.me/" + SHOP.whatsapp + "?text=" + encodeURIComponent(text), "_blank", "noopener");
  }

  return (
    <div className="app">
      <header className="hero">
        <div className="hero-bg" aria-hidden="true">
          <Food kind="chick" className="float f1" />
          <Food kind="drumstick" className="float f2" />
          <Food kind="rings" className="float f3" />
          <Food kind="chick" className="float f4" />
          <Food kind="sauce" className="float f5" />
          <Food kind="drumstick" className="float f6" />
        </div>
        <div className="hero-top">
          <span className="logo-disc">
            <img src="./logo.png" alt={SHOP.name} />
          </span>
          <span className="open-tag">Pedí desde acá 📲</span>
        </div>
        <div className="hero-body">
          <h1>
            ¿Pollo{" "}
            <span className="nowrap">
              <em>crujiente</em>
            </span>{" "}
            hoy?
          </h1>
          <p className="hero-sub">Elegí lo que se te antoje y mandanos el pedido por WhatsApp.</p>
          {MENU.length > 1 && <div className="burst">
            {MENU.map((cat, index) => (
              <button key={cat.id} type="button" className={"chip " + (index % 2 === 0 ? "from-left" : "from-right") + (cat.id === current.id ? " chip-on" : "")} style={{ animationDelay: 0.6 + index * 0.17 + "s" }} onClick={() => pick(cat.id)}>
                <Food kind={cat.kind} />
                <span>{cat.name}</span>
              </button>
            ))}
          </div>}
        </div>
      </header>

      {MENU.length > 1 && <nav className="catnav" aria-label="Categorías" ref={navRef}>
        {MENU.map((cat) => (
          <button key={cat.id} type="button" className={cat.id === current.id ? "catnav-on" : ""} onClick={() => pick(cat.id)}>
            {cat.name}
          </button>
        ))}
      </nav>}

      <main className="menu" ref={menuRef}>
        <section key={current.id} className="cat">
          <h2>
            <Food kind={current.kind} className="cat-ico" />
            {current.name}
          </h2>
          <div className="dishes">
            {current.dishes.map((dish) => (
              <DishCard key={dish.id} dish={dish} cart={cart} onAdd={add} onRemove={remove} />
            ))}
          </div>
        </section>
        <footer className="foot">
          <span className="logo-disc logo-disc-sm">
            <img src="./logo.png" alt="" />
          </span>
          <p>{SHOP.name}</p>
          <small>Los pedidos se confirman por WhatsApp.</small>
        </footer>
      </main>

      {count > 0 && !sheetOpen && (
        <button type="button" className="cartbar" onClick={openSheet}>
          <span className="cartbar-count">{count}</span>
          <span>Ver mi pedido</span>
          <strong>{money(total)}</strong>
        </button>
      )}

      {sheetOpen && (
        <div className="sheet-backdrop" onClick={() => setSheetOpen(false)}>
          <div className="sheet" role="dialog" aria-label="Mi pedido" onClick={(event) => event.stopPropagation()}>
            <div className="sheet-head">
              <h2>Mi pedido</h2>
              <button type="button" className="sheet-close" aria-label="Cerrar" onClick={() => setSheetOpen(false)}>
                ✕
              </button>
            </div>
            {lines.length === 0 ? (
              <p className="sheet-empty">Todavía no elegiste nada. ¡Mirá el menú!</p>
            ) : (
              <>
                <ul className="lines">
                  {lines.map((line) => (
                    <li key={line.key}>
                      <button type="button" className="line-x" aria-label={"Sacar " + line.title + " del pedido"} onClick={() => removeAll(line.key)}>
                        ✕
                      </button>
                      <Food kind={line.kind} className="line-ico" />
                      <div className="line-name">
                        <b>{line.title}</b>
                        {line.details.map((detail) => (
                          <small key={detail} className="line-detail">└ {detail}</small>
                        ))}
                        <small>{money(line.price)} c/u</small>
                      </div>
                      <div className="stepper stepper-sm">
                        <button type="button" aria-label="Quitar uno" onClick={() => remove(line.key)}>
                          −
                        </button>
                        <span>{line.qty}</span>
                        <button type="button" aria-label="Agregar uno" onClick={() => add(line.key)}>
                          +
                        </button>
                      </div>
                      <strong className="line-total">{money(line.price * line.qty)}</strong>
                    </li>
                  ))}
                </ul>

                <div className="mode">
                  <button type="button" className={customer.mode === "retiro" ? "mode-on" : ""} onClick={() => setCustomer({ ...customer, mode: "retiro" })}>
                    🏪 Retiro en el local
                  </button>
                  <button type="button" className={customer.mode === "delivery" ? "mode-on" : ""} onClick={() => setCustomer({ ...customer, mode: "delivery" })}>
                    🛵 Delivery
                  </button>
                </div>

                <label className="field">
                  <span>Tu nombre</span>
                  <input value={customer.name} onChange={(event) => setCustomer({ ...customer, name: event.target.value })} placeholder="¿A nombre de quién?" autoComplete="name" />
                  {triedSend && missingName && <em>¡Ya casi! ¿Nos decís tu nombre así te armamos el pedido? 😊</em>}
                </label>
                {customer.mode === "delivery" && (
                  <label className="field">
                    <span>Dirección</span>
                    <input value={customer.address} onChange={(event) => setCustomer({ ...customer, address: event.target.value })} placeholder="Calle, número y alguna referencia" autoComplete="street-address" />
                    {triedSend && missingAddress && <em>¿Nos pasás tu dirección así te lo llevamos bien calentito? 🛵</em>}
                  </label>
                )}
                <label className="field">
                  <span>Aclaraciones (opcional)</span>
                  <input value={customer.note} onChange={(event) => setCustomer({ ...customer, note: event.target.value })} placeholder="Bien crocante, con cambio de $1000…" />
                </label>

                {shipping > 0 && (
                  <div className="sheet-shipping">
                    <span>🛵 Envío</span>
                    <span>{money(shipping)}</span>
                  </div>
                )}
                <div className="sheet-total">
                  <span>Total</span>
                  <strong>{money(total)}</strong>
                </div>
                <button type="button" className="send" onClick={send}>
                  <span aria-hidden="true">💬</span>
                  Enviar pedido por WhatsApp
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
