// Registro de uso: APAGADO en Cruji (10/12/2026). El de EME manda a la tarjeta "Menú" de
// Movimientos; para no mezclar los numeros de las dos webs, aca no se manda nada.
export type MenuEvent = "entrada" | "categoria" | "agregar" | "carrito" | "whatsapp";

export function track(_event: MenuEvent, _detail?: string) {
  // sin registro por ahora
}
