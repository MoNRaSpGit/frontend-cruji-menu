import type { FoodKind } from "./Food";

// Menu de Cruji Pollo. 19/12/2026: los mismos productos y precios del sistema de caja.
// OJO: estan escritos a mano; si cambia un precio o un nombre en el sistema, hay que cambiarlo aca
// (el servidor cobra el del sistema y busca el producto y la opcion por su NOMBRE exacto).
export type Variant = { label: string; price: number };
export type Dish = { id: string; name: string; ingredients: string[]; variants: Variant[]; kind: FoodKind; sides: string[]; sauces: string[]; reinforce: boolean; fries: boolean };
export type Category = { id: string; name: string; kind: FoodKind; dishes: Dish[] };

export const SIDES = ["Papas fritas", "Aros de cebolla"];
export const COMBO_9_OPTIONS = ["Mozzarella y aceituna", "Mozzarella y panceta", "Cheddar y panceta", "Mozzarella y cebolla caramelizada"];
export const SAUCES = ["Ajo", "Búfalo", "Mostaza"];
// El producto ya trae su salsa (no se elige); cada salsa que se suma es extra (igual que el sistema).
export const INCLUDED_SAUCES = 0;
export const EXTRA_SAUCE_PRICE = 40;
export function extraSauces(count: number): number {
  return Math.max(0, count - INCLUDED_SAUCES);
}
// Envio a domicilio (igual que el servidor).
export const SHIPPING_PRICE = 60;
// "Reforzado" suma $100 en todo menos bebidas (igual que el sistema y el servidor).
export const REINFORCED_PRICE = 100;
// "Con papas" (27/12/2026): opcion de los Sándwiches, por defecto NO lleva; suma $60 (igual que el sistema y el servidor).
export const FRIES_PRICE = 60;

type Options = { ingredients?: string[]; sides?: string[]; sauces?: string[]; reinforce?: boolean; fries?: boolean };

function dish(name: string, price: number, kind: FoodKind, options: Options = {}): Dish {
  return {
    id: name.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    name,
    ingredients: options.ingredients ?? [],
    variants: [{ label: "-", price }],
    kind,
    sides: options.sides ?? [],
    sauces: options.sauces ?? [],
    reinforce: options.reinforce ?? true,
    fries: options.fries ?? false,
  };
}

function combo(number: number, price: number, sides: string[] = SIDES): Dish {
  const ingredients = number <= 8 ? ["Pollo crujiente"] : [];
  return dish("Combo " + number, price, "drumstick", { ingredients, sides, sauces: SAUCES });
}

export const MENU: Category[] = [
  {
    id: "combos",
    name: "Combos",
    kind: "drumstick",
    dishes: [
      combo(1, 270),
      combo(2, 360),
      combo(3, 360),
      combo(4, 310),
      combo(5, 250, []),
      combo(6, 280, []),
      combo(7, 300),
      combo(8, 380),
      combo(9, 450, COMBO_9_OPTIONS),
      combo(10, 900, []),
      combo(11, 650),
    ],
  },
  {
    id: "sandwiches",
    name: "Sándwiches",
    kind: "sandwich",
    dishes: [dish("Mila al pan", 250, "sandwich", { fries: true }), dish("Cruji Smash", 250, "burger", { fries: true }), dish("Napolitana de pollo", 600, "plate", { fries: true })],
  },
  {
    id: "milanesas",
    name: "Milanesas",
    kind: "plate",
    dishes: [dish("Mila con cheddar y panceta", 450, "plate"), dish("Mila con muzzarella y cebolla", 450, "plate"), dish("Mila con muzzarella y panceta", 450, "plate")],
  },
  {
    id: "guarnicion",
    name: "Guarnición",
    kind: "fries",
    dishes: [dish("Papas fritas", 190, "fries"), dish("Papas fritas con cheddar y panceta", 380, "fries")],
  },
  {
    id: "bebidas",
    name: "Bebidas",
    kind: "bottle",
    dishes: [dish("Coca-Cola 2 L", 190, "bottle", { reinforce: false }), dish("Coca-Cola 600 ml", 90, "cola", { reinforce: false })],
  },
];
