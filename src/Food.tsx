// Ilustraciones de comida hechas por nosotros (SVG, sin fotos). Estilo: trazo oscuro + colores planos.
export type FoodKind = "burger" | "pizza" | "fries" | "hotdog" | "sandwich" | "cola" | "bottle" | "dessert" | "plate" | "drumstick" | "chick" | "rings" | "sauce";

const INK = "#1b1512";
const S = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

function Burger() {
  return (
    <>
      <path d="M14 78 H86 V82 Q86 91 76 91 H24 Q14 91 14 82 Z" fill="#e8a23b" {...S} />
      <rect x="13" y="64" width="74" height="13" rx="6.5" fill="#6b3a22" {...S} />
      <path d="M12 63 H88 L82 73 L72 65 L62 73 L52 65 L42 73 L32 65 L22 73 Z" fill="#ffc531" {...S} />
      <rect x="14" y="55" width="72" height="8" rx="4" fill="#e5412d" {...S} />
      <path d="M10 56 q5 -9 10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 v-4 H10 Z" fill="#6bbf3a" {...S} />
      <path d="M13 48 C13 20 87 20 87 48 Z" fill="#e8a23b" {...S} />
      <g fill="#fff3d6">
        <ellipse cx="34" cy="35" rx="3" ry="1.8" transform="rotate(-25 34 35)" />
        <ellipse cx="50" cy="29" rx="3" ry="1.8" />
        <ellipse cx="66" cy="35" rx="3" ry="1.8" transform="rotate(25 66 35)" />
        <ellipse cx="45" cy="41" rx="3" ry="1.8" transform="rotate(10 45 41)" />
        <ellipse cx="60" cy="42" rx="3" ry="1.8" transform="rotate(-15 60 42)" />
      </g>
    </>
  );
}

function Pizza() {
  return (
    <>
      <path d="M50 94 L12 30 Q50 12 88 30 Z" fill="#ffc531" {...S} />
      <path d="M12 30 Q50 10 88 30 Q90 40 82 38 Q50 24 18 38 Q10 40 12 30 Z" fill="#d98a2b" {...S} />
      <circle cx="40" cy="50" r="7" fill="#d6402b" {...S} />
      <circle cx="60" cy="46" r="7" fill="#d6402b" {...S} />
      <circle cx="50" cy="69" r="6.5" fill="#d6402b" {...S} />
      <path d="M30 42 Q31 52 36 51" fill="none" stroke="#fff3d6" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="52" cy="56" r="1.8" fill="#4d9a2a" />
      <circle cx="33" cy="62" r="1.8" fill="#4d9a2a" />
      <circle cx="65" cy="62" r="1.8" fill="#4d9a2a" />
    </>
  );
}

function Fries() {
  const sticks = [26, 34, 42, 50, 58, 66];
  const tops = [24, 16, 26, 14, 22, 28];
  return (
    <>
      {sticks.map((x, i) => (
        <rect key={x} x={x} y={tops[i]} width="9" height="44" rx="3" fill="#ffd23f" transform={`rotate(${(i - 2.5) * 5} ${x + 4} 60)`} {...S} strokeWidth="2.5" />
      ))}
      <path d="M22 52 L29 93 H71 L78 52 Z" fill="#e5412d" {...S} />
      <path d="M41 60 H59 M40 70 H60" stroke="#fff3d6" strokeWidth="5" strokeLinecap="round" />
    </>
  );
}

function Hotdog() {
  return (
    <>
      <path d="M7 58 Q7 38 50 38 Q93 38 93 58 Q93 78 50 78 Q7 78 7 58 Z" fill="#e8a23b" {...S} />
      <rect x="11" y="46" width="78" height="15" rx="7.5" fill="#c8452d" {...S} />
      <path d="M17 53 q5 -7 10 0 t10 0 t10 0 t10 0 t10 0 t10 0" fill="none" stroke="#ffd23f" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M9 62 Q50 84 91 62 Q93 82 50 84 Q7 82 9 62 Z" fill="#e8a23b" {...S} />
    </>
  );
}

function Sandwich() {
  return (
    <>
      <path d="M10 76 H90 V80 Q90 90 78 90 H22 Q10 90 10 80 Z" fill="#e8a23b" {...S} />
      <path d="M12 74 q6 7 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 v-6 H12 Z" fill="#6bbf3a" {...S} />
      <rect x="12" y="62" width="76" height="8" rx="4" fill="#f08aa5" {...S} />
      <ellipse cx="38" cy="58" rx="18" ry="7" fill="#fff" {...S} />
      <circle cx="38" cy="57" r="5" fill="#ffb81c" stroke={INK} strokeWidth="2" />
      <rect x="12" y="52" width="76" height="9" rx="4.5" fill="#a85a2c" {...S} />
      <path d="M8 50 C8 24 92 24 92 50 Z" fill="#e8a23b" {...S} />
      <g fill="#fff3d6">
        <ellipse cx="32" cy="38" rx="3" ry="1.8" />
        <ellipse cx="50" cy="33" rx="3" ry="1.8" />
        <ellipse cx="68" cy="38" rx="3" ry="1.8" />
      </g>
    </>
  );
}

function Cola() {
  return (
    <>
      <path d="M62 8 L58 28" stroke="#fff3d6" strokeWidth="6" strokeLinecap="round" />
      <path d="M62 8 L58 28" stroke={INK} strokeWidth="2" strokeLinecap="round" opacity="0" />
      <path d="M26 34 L34 92 H66 L74 34 Z" fill="#d62828" {...S} />
      <path d="M29.5 56 H70.5 L68 76 H32 Z" fill="#fff3d6" />
      <path d="M33 66 q6 -8 12 0 t12 0 t10 0" fill="none" stroke="#d62828" strokeWidth="4" strokeLinecap="round" />
      <rect x="22" y="26" width="56" height="9" rx="4.5" fill="#fff3d6" {...S} />
    </>
  );
}

function Bottle() {
  return (
    <>
      <rect x="42" y="8" width="16" height="9" rx="3" fill="#ffc531" {...S} />
      <path d="M43 16 H57 V30 Q72 40 72 54 V86 Q72 92 66 92 H34 Q28 92 28 86 V54 Q28 40 43 30 Z" fill="#3aa655" {...S} />
      <rect x="28" y="58" width="44" height="22" fill="#fff3d6" stroke={INK} strokeWidth="2.5" />
      <circle cx="50" cy="69" r="6" fill="#d62828" />
    </>
  );
}

function Dessert() {
  return (
    <>
      <circle cx="38" cy="46" r="14" fill="#ff8fb1" {...S} />
      <circle cx="62" cy="46" r="14" fill="#ffe7a6" {...S} />
      <circle cx="50" cy="32" r="14" fill="#c98b5c" {...S} />
      <circle cx="50" cy="14" r="5" fill="#d62828" {...S} strokeWidth="2.5" />
      <path d="M24 54 H76 L66 86 H34 Z" fill="#dff3fb" {...S} />
      <path d="M32 92 H68" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M50 86 V92" stroke={INK} strokeWidth="3.5" />
    </>
  );
}

function Plate() {
  return (
    <>
      <circle cx="50" cy="54" r="40" fill="#fff" {...S} />
      <circle cx="50" cy="54" r="29" fill="#f1ece4" stroke={INK} strokeWidth="2" />
      <ellipse cx="46" cy="52" rx="22" ry="15" transform="rotate(-18 46 52)" fill="#c98343" {...S} />
      <path d="M32 50 q8 -6 16 -2 M42 58 q8 -4 16 -8" fill="none" stroke="#e8b06a" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="68" cy="66" r="7" fill="#ffe66d" {...S} strokeWidth="2.5" />
      <circle cx="68" cy="66" r="3" fill="#f9f2a1" />
    </>
  );
}

// Cruji (10/12/2026): muslito crujiente, pollito, aros de cebolla y salsita.
function Drumstick() {
  return (
    <>
      <g transform="rotate(-35 50 50)">
        <rect x="44" y="62" width="12" height="22" rx="4" fill="#fff3e6" {...S} />
        <circle cx="43" cy="88" r="7" fill="#fff3e6" {...S} />
        <circle cx="57" cy="88" r="7" fill="#fff3e6" {...S} />
        <rect x="45" y="80" width="10" height="8" fill="#fff3e6" />
        <path d="M50 8 C76 8 84 34 74 52 C68 63 60 68 50 68 C40 68 32 63 26 52 C16 34 24 8 50 8 Z" fill="#d9822b" {...S} />
        <path d="M34 26 q5 -6 10 -1 M52 20 q6 -4 10 2 M38 44 q5 -5 10 0 M56 40 q5 -5 10 0 M46 56 q4 -4 8 0" fill="none" stroke="#f3b55a" strokeWidth="3" strokeLinecap="round" />
      </g>
    </>
  );
}

function Chick() {
  return (
    <>
      <ellipse cx="50" cy="62" rx="30" ry="26" fill="#ffd23f" {...S} />
      <circle cx="50" cy="34" r="18" fill="#ffd23f" {...S} />
      <path d="M46 14 q4 -8 8 0" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <path d="M62 36 L74 40 L62 44 Z" fill="#ff8a1c" {...S} strokeWidth="2.5" />
      <circle cx="55" cy="31" r="3" fill={INK} />
      <circle cx="46" cy="38" r="3" fill="#ff9aa2" opacity="0.8" />
      <path d="M30 60 q8 12 20 6" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <path d="M42 88 v6 M58 88 v6" stroke="#ff8a1c" strokeWidth="4" strokeLinecap="round" />
    </>
  );
}

function Rings() {
  return (
    <>
      {[
        [34, 40],
        [64, 44],
        [48, 68],
      ].map(([x, y]) => (
        <g key={x + "-" + y}>
          <circle cx={x} cy={y} r="20" fill="#e8a23b" {...S} />
          <circle cx={x} cy={y} r="9" fill="#fff7ef" {...S} />
          <path d={`M${x - 13} ${y - 8} q3 -4 7 -5`} fill="none" stroke="#f7cf7a" strokeWidth="3" strokeLinecap="round" />
        </g>
      ))}
    </>
  );
}

function Sauce() {
  return (
    <>
      <path d="M20 48 H80 L72 88 H28 Z" fill="#fff" {...S} />
      <ellipse cx="50" cy="48" rx="30" ry="8" fill="#d62828" {...S} />
      <path d="M38 46 q6 -6 12 0 t12 0" fill="none" stroke="#ff6b6b" strokeWidth="3" strokeLinecap="round" />
      <path d="M50 40 q-4 -14 6 -22" fill="none" stroke="#d62828" strokeWidth="5" strokeLinecap="round" />
    </>
  );
}

const DRAW: Record<FoodKind, () => React.JSX.Element> = {
  drumstick: Drumstick,
  chick: Chick,
  rings: Rings,
  sauce: Sauce,
  burger: Burger,
  pizza: Pizza,
  fries: Fries,
  hotdog: Hotdog,
  sandwich: Sandwich,
  cola: Cola,
  bottle: Bottle,
  dessert: Dessert,
  plate: Plate,
};

export function Food({ kind, className }: { kind: FoodKind; className?: string }) {
  const Draw = DRAW[kind];
  return (
    <svg className={className} viewBox="0 0 100 100" role="img" aria-hidden="true">
      <Draw />
    </svg>
  );
}
