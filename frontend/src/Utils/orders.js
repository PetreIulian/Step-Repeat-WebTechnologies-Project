// Helpers for showing orders from the API

export const ORDER_STEPS = ["Order placed", "Shipped", "In transit", "Delivered"];

export const orderSubtotal = (order) => order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

export const orderTotal = (order) => orderSubtotal(order) + order.delivery.price;

export const formatRon = (amount) => `${amount.toLocaleString("en-US")} RON`;

// "2026-10-20T12:00:00.000Z" -> "20 October 2026"
export const formatDate = (isoDate, options = { day: "numeric", month: "long", year: "numeric" }) =>
  new Date(isoDate).toLocaleDateString("en-GB", options);

// Builds the order saved to the API from the checkout form fields and the cart.
// Only the last 4 card digits are kept; the full number and CVC never leave the form.
export const buildOrder = ({ fields, cartItems, delivery, userId, now = new Date() }) => {
  const cardDigits = (fields.cardNumber ?? "").replace(/\D/g, "");
  return {
    userId,
    number: `SR-${now.getFullYear()}-${String(Math.floor(Math.random() * 10000)).padStart(4, "0")}`,
    date: now.toISOString(),
    status: "Order placed",
    items: cartItems.map(({ id, name, variant, price, quantity, image }) => ({ productId: id, name, variant, price, quantity, image })),
    delivery: { title: delivery.title, price: delivery.price },
    payment: fields.payment === "cash" ? "Cash on delivery" : `Card ending in ${cardDigits.slice(-4)}`,
    address: [fields.street, fields.details, fields.city, fields.postalCode, fields.country].filter(Boolean).join(", "),
    contact: { name: `${fields.firstName} ${fields.lastName}`, email: fields.email, phone: fields.phone },
  };
};
