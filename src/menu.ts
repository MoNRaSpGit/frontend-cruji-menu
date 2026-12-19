import type { FoodKind } from "./Food";

// Menu de Cruji Pollo (10/12/2026): los mismos combos del sistema de caja (Combo 1 al 8),
// precios de EJEMPLO hasta que el cliente pase los reales. Cada combo se elige con
// acompañamiento (uno) y salsas (ninguna, una o varias, sin costo).
export type Variant = { label: string; price: number };
export type Dish = { id: string; name: string; ingredients: string[]; variants: Variant[]; kind: FoodKind; sides: string[]; sauces: string[] };
export type Category = { id: string; name: string; kind: FoodKind; dishes: Dish[] };

export const SIDES = ["Papas", "Aros de cebolla"];
export const SAUCES = ["Ajo", "Búfalo", "Mostaza"];
// 11/12/2026: 1 salsa incluida; cada salsa de mas suma $40 (igual que el sistema de Cruji).
// 19/12/2026: "Reforzado" suma $100 en cualquier combo (igual que el sistema y el servidor).
export const REINFORCED_PRICE = 100;
export const INCLUDED_SAUCES = 1;
export const EXTRA_SAUCE_PRICE = 40;
export function extraSauces(count: number): number {
  return Math.max(0, count - INCLUDED_SAUCES);
}

const COMBOS: [string, number][] = [
  ["Combo 1", 400],
  ["Combo 2", 400],
  ["Combo 3", 460],
  ["Combo 4", 490],
  ["Combo 5", 520],
  ["Combo 6", 550],
  ["Combo 7", 580],
  ["Combo 8", 600],
];

export const MENU: Category[] = [
  {
    id: "combos",
    name: "Combos",
    kind: "drumstick",
    dishes: COMBOS.map(([name, price]) => ({
      id: name.toLowerCase().replace(/\s+/g, "-"),
      name,
      ingredients: ["Pollo crujiente", "Papas o aros de cebolla", "Salsas a elección"],
      variants: [{ label: "-", price }],
      kind: "drumstick" as FoodKind,
      sides: SIDES,
      sauces: SAUCES,
    })),
  },
];
