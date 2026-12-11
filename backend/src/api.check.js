import "dotenv/config";
import assert from "node:assert/strict";
import app from "./app.js";
import { pool } from "./db.js";

const server = app.listen(0);
const base = `http://localhost:${server.address().port}`;
const call = async (method, path, body) => {
  const res = await fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });
  const reply = await res.text();
  return { status: res.status, body: reply ? JSON.parse(reply) : null, headers: res.headers };
};
const fails = async (status, ...request) => {
  const res = await call(...request);
  assert.equal(res.status, status, `${request[0]} ${request[1]}`);
  assert.equal(typeof res.body.error, "string");
};

try {
  for (const name of ["products", "swiper", "questions", "reviews", "users", "addresses", "orders", "categories"]) {
    assert.equal((await call("GET", `/${name}`)).status, 200, name);
  }

  const categorii = (await call("GET", "/categories")).body.map((c) => c.name);
  assert.ok(categorii.includes((await call("GET", "/products/1")).body.category));

  const created = await call("POST", "/reviews", { id: 77, hack: 1, title: " Bun ", recommended: false, text: "ok", productId: "1" });
  assert.equal(created.status, 201);
  const id = created.body.id;
  assert.equal(created.body.title, "Bun");
  assert.equal(created.body.productId, 1);
  assert.equal(created.body.recommended, false);
  assert.ok(categorii.includes(created.body.category));
  assert.ok((await call("GET", "/reviews?productId=1")).body.some((r) => r.id === id));
  assert.ok(!(await call("GET", "/reviews?productId=2")).body.some((r) => r.id === id));
  const patched = await call("PATCH", `/reviews/${id}`, { recommended: true, title: "Foarte bun", id: 9 });
  assert.deepEqual(patched.body, { ...created.body, recommended: true, title: "Foarte bun" });
  await fails(400, "PATCH", `/reviews/${id}`, { title: "" });
  assert.equal((await call("DELETE", `/reviews/${id}`)).status, 204);
  await fails(404, "GET", `/reviews/${id}`);

  const titlu = `x'); DROP TABLE reviews; --"`;
  const injectat = await call("POST", "/reviews", { title: titlu, productId: 1 });
  assert.equal(injectat.status, 201);
  assert.equal((await call("GET", `/reviews/${injectat.body.id}`)).body.title, titlu);
  await call("DELETE", `/reviews/${injectat.body.id}`);
  await fails(400, "GET", "/reviews/1 OR 1=1");

  await fails(400, "POST", "/reviews", { title: "Lab", productId: 99999 });
  await fails(400, "POST", "/reviews", {});
  await fails(400, "POST", "/reviews");
  await fails(400, "POST", "/reviews", "{bad");
  await fails(400, "GET", "/reviews/abc");
  await fails(404, "GET", "/nope");

  const user = (await call("GET", "/users/1")).body;
  await fails(400, "POST", "/users", user); // email UNIQUE
  assert.equal((await call("PATCH", "/users/1", { email: user.email })).status, 200);

  const order = await call("POST", "/orders", {
    userId: 1, number: `SR-TEST-${Date.now()}`, date: "2026-12-01T10:00:00.000Z",
    items: [{ productId: 1, name: "A", price: 10, quantity: 2 }, { productId: 101, name: "B", price: 5, quantity: 1 }],
    delivery: { title: "Standard delivery", price: 20 }, payment: "Cash on delivery", address: "Str. X",
    contact: { name: "Ana Pop", email: "ana@example.com", phone: "0700" },
  });
  assert.equal(order.status, 201);
  assert.equal(order.body.date, "2026-12-01T10:00:00.000Z");
  assert.deepEqual(order.body.items.map((i) => i.productId), [1, null]);
  assert.deepEqual(order.body.delivery, { title: "Standard delivery", price: 20 });
  assert.equal(order.body.contact.name, "Ana Pop");
  assert.equal((await call("DELETE", `/orders/${order.body.id}`)).status, 204);

  const health = await call("GET", "/health");
  assert.equal(health.headers.get("access-control-allow-origin"), "http://localhost:5173");
  console.log("api.check: ok");
} finally {
  server.close();
  await pool.end();
}
