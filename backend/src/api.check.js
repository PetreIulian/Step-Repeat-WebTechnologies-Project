import "dotenv/config";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import app from "./app.js";
import { pool } from "./db.js";

const server = app.listen(0);
const base = `http://localhost:${server.address().port}`;
let token = null;
const call = async (method, path, body) => {
  const res = await fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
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

const parola = "parola-de-test";
const register = async (nume) => {
  token = null;
  const cont = { nume, email: `${nume.split(" ")[0]}-${Date.now()}@Example.com`, parola };
  const res = await call("POST", "/auth/register", cont);
  assert.equal(res.status, 201);
  assert.equal(res.body.user.email, cont.email.toLowerCase());
  assert.ok(!JSON.stringify(res.body).includes("$2b$"));
  return { ...res.body, cont };
};
const conturi = [];

try {
  const ana = await register("Ana Maria Pop");
  conturi.push(ana.user.id);
  const bogdan = await register("Bogdan");
  conturi.push(bogdan.user.id);
  assert.deepEqual([ana.user.firstName, ana.user.lastName, bogdan.user.firstName, bogdan.user.lastName], ["Ana Maria", "Pop", "Bogdan", ""]);

  const [[rand]] = await pool.query("SELECT * FROM users WHERE id = ?", [ana.user.id]);
  assert.ok(rand.passwordHash.startsWith("$2b$") && !JSON.stringify(rand).includes(parola));

  await fails(409, "POST", "/auth/register", ana.cont);
  await fails(400, "POST", "/auth/register", { ...ana.cont, parola: "scurta" });
  await fails(400, "POST", "/auth/register", { ...ana.cont, email: "nu-e-email" });
  await fails(400, "POST", "/auth/register");
  const gresita = await call("POST", "/auth/login", { email: ana.cont.email, parola: "gresita1" });
  const inexistent = await call("POST", "/auth/login", { email: "nimeni@example.com", parola });
  assert.equal(gresita.status, 401);
  assert.deepEqual([inexistent.status, inexistent.body], [gresita.status, gresita.body]);
  assert.equal((await call("POST", "/auth/login", { email: ana.cont.email, parola })).body.user.id, ana.user.id);

  const falsificat = jwt.sign({ sub: ana.user.id }, "x".repeat(32));
  const expirat = jwt.sign({ sub: ana.user.id }, process.env.JWT_SECRET, { expiresIn: -1 });
  for (token of [null, "invalid", falsificat, expirat]) {
    for (const path of ["/reviews", "/addresses", "/orders", "/auth/me"]) await fails(401, "GET", path);
    await fails(401, "PATCH", "/users/me", { firstName: "X" });
    await fails(401, "DELETE", "/products/1");
  }
  token = null;
  assert.equal((await call("GET", "/products")).status, 200);

  token = ana.token;
  assert.equal((await call("GET", "/auth/me")).body.email, ana.user.email);
  for (const name of ["products", "swiper", "questions", "reviews", "addresses", "orders", "categories"]) {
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

  assert.equal((await call("PATCH", "/users/me", { email: ana.user.email, phone: "0700", passwordHash: "x" })).body.phone, "0700");
  await fails(409, "PATCH", "/users/me", { email: bogdan.user.email });
  await fails(403, "PATCH", "/users/me/password", { parolaCurenta: "gresita1", parolaNoua: "parola-noua" });
  await fails(400, "PATCH", "/users/me/password", { parolaCurenta: parola, parolaNoua: "scurta" });
  assert.equal((await call("PATCH", "/users/me/password", { parolaCurenta: parola, parolaNoua: "parola-noua" })).status, 204);
  await fails(401, "POST", "/auth/login", { email: ana.cont.email, parola });
  assert.equal((await call("POST", "/auth/login", { email: ana.cont.email, parola: "parola-noua" })).status, 200);

  const order = await call("POST", "/orders", {
    userId: bogdan.user.id, number: `SR-TEST-${Date.now()}`, date: "2026-12-01T10:00:00.000Z",
    items: [{ productId: 1, name: "A", price: 10, quantity: 2 }, { productId: 101, name: "B", price: 5, quantity: 1 }],
    delivery: { title: "Standard delivery", price: 20 }, payment: "Cash on delivery", address: "Str. X",
    contact: { name: "Ana Pop", email: "ana@example.com", phone: "0700" },
  });
  assert.equal(order.status, 201);
  assert.equal(order.body.userId, ana.user.id);
  assert.equal(order.body.date, "2026-12-01T10:00:00.000Z");
  assert.deepEqual(order.body.items.map((i) => i.productId), [1, null]);
  assert.deepEqual(order.body.delivery, { title: "Standard delivery", price: 20 });
  assert.equal(order.body.contact.name, "Ana Pop");

  const review = await call("POST", "/reviews", { userId: bogdan.user.id, title: "A Anei", productId: 1 });
  assert.equal(review.body.userId, ana.user.id);
  const address = await call("POST", "/addresses", {
    label: "Home", street: "Str. X", city: "Cluj", postalCode: "400001", country: "Romania", phone: "0700",
  });
  assert.equal(address.status, 201);
  const aleAnei = { reviews: review.body, addresses: address.body, orders: order.body };

  token = bogdan.token;
  for (const [resursa, element] of Object.entries(aleAnei)) {
    assert.deepEqual((await call("GET", `/${resursa}?userId=${ana.user.id}`)).body, []);
    await fails(404, "GET", `/${resursa}/${element.id}`);
    await fails(404, "PATCH", `/${resursa}/${element.id}`, { title: "furat" });
    await fails(404, "DELETE", `/${resursa}/${element.id}`);
  }

  token = ana.token;
  for (const [resursa, element] of Object.entries(aleAnei)) {
    assert.deepEqual((await call("GET", `/${resursa}/${element.id}`)).body, element);
  }
  assert.equal((await call("DELETE", `/orders/${order.body.id}`)).status, 204);
  assert.equal((await call("DELETE", "/users/me")).status, 204);
  await fails(401, "GET", "/auth/me");

  const health = await call("GET", "/health");
  assert.equal(health.headers.get("access-control-allow-origin"), "http://localhost:5173");
  console.log("api.check: ok");
} finally {
  if (conturi.length > 0) await pool.query("DELETE FROM users WHERE id IN (?)", [conturi]);
  server.close();
  await pool.end();
}
