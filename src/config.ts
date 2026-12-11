// Datos del local. Para cambiar el numero o el nombre se toca SOLO este archivo.
export const SHOP = {
  name: "Cruji Pollo",
  // Formato internacional sin "+" ni espacios (Uruguay = 598, sin el 0 inicial).
  // 10/12/2026: los pedidos llegan a Logic Lab (092 945 696) mientras se lo mostramos al cliente.
  whatsapp: "59892945696",
  currency: "$",
};

// Servidor de Cruji (11/12/2026): ademas de WhatsApp, el pedido le llega al sistema del local
// como aviso "Pedido desde la web". Si falla, WhatsApp funciona igual.
export const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? "https://saasproback.onrender.com/api/v1";
