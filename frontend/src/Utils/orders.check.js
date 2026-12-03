// Self-check for orders.js — run with: node src/Utils/orders.check.js
import assert from "node:assert/strict";
import { buildOrder, orderTotal, formatRon } from "./orders.js";

const fields = {
  firstName: "Alex", lastName: "Morgan", email: "a@example.com", phone: "+40 700 000 000",
  street: "Strada Test 1", details: "", city: "Cluj-Napoca", postalCode: "400001", country: "Romania",
  payment: "card", cardNumber: "4242 4242 4242 4242", cvc: "123",
};
const cartItems = [{ id: 1, name: "Shoe", variant: "Black · EU 42", price: 120, quantity: 2, image: "x.png", extra: "dropped" }];
const delivery = { id: "standard", title: "Standard delivery", price: 20 };
const order = buildOrder({ fields, cartItems, delivery, userId: 7, now: new Date("2026-11-30T10:00:00Z") });

assert.equal(order.userId, 7);
assert.match(order.number, /^SR-2026-\d{4}$/);
assert.equal(order.payment, "Card ending in 4242");
assert.ok(!JSON.stringify(order).includes("4242 4242"), "full card number must not be saved");
assert.ok(!JSON.stringify({ ...order, number: "" }).includes("123"), "CVC must not be saved");
assert.equal(order.address, "Strada Test 1, Cluj-Napoca, 400001, Romania");
assert.deepEqual(order.items, [{ productId: 1, name: "Shoe", variant: "Black · EU 42", price: 120, quantity: 2, image: "x.png" }]);
assert.equal(orderTotal(order), 260);
assert.equal(formatRon(1268), "1,268 RON");
assert.equal(buildOrder({ fields: { ...fields, payment: "cash" }, cartItems, delivery, userId: 7 }).payment, "Cash on delivery");

console.log("orders: all checks passed");
