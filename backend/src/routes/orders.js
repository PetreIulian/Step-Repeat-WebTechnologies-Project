import { Router } from "express";
import { pool } from "../db.js";
import { orderSchema, parseId, valideaza } from "../validation.js";

const router = Router();

// O comandă stă în două tabele: orders și order_items. Aici se recompune forma din frontend.
async function withItems(orders) {
  if (orders.length === 0) return [];
  const [items] = await pool.query(
    "SELECT orderId, productId, name, variant, price, quantity, image FROM order_items WHERE orderId IN (?) ORDER BY id",
    [orders.map((o) => o.id)]
  );
  return orders.map(({ deliveryTitle, deliveryPrice, contactName, contactEmail, contactPhone, ...order }) => ({
    ...order,
    items: items.filter((i) => i.orderId === order.id).map(({ orderId, ...item }) => item),
    delivery: { title: deliveryTitle, price: deliveryPrice },
    ...(contactName && { contact: { name: contactName, email: contactEmail, phone: contactPhone } }),
  }));
}

async function getOrder(id) {
  const [rows] = await pool.query("SELECT * FROM orders WHERE id = ?", [id]);
  return (await withItems(rows))[0] ?? null;
}

async function loadOrder(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Id invalid" });
    return null;
  }
  const order = await getOrder(id);
  if (!order) res.status(404).json({ error: "Comanda nu există" });
  return order;
}

// GET /orders?userId=1
router.get("/", async (req, res) => {
  const [rows] = req.query.userId === undefined
    ? await pool.query("SELECT * FROM orders ORDER BY id")
    : await pool.query("SELECT * FROM orders WHERE userId = ? ORDER BY id", [req.query.userId]);
  res.json(await withItems(rows));
});

router.get("/:id", async (req, res) => {
  const order = await loadOrder(req, res);
  if (order) res.json(order);
});

// POST /orders: comanda și produsele ei se salvează împreună, într-o tranzacție
router.post("/", async (req, res) => {
  const { erori, date: o } = valideaza(orderSchema, req.body ?? {});
  if (o.date !== undefined && Number.isNaN(Date.parse(o.date))) erori.push("date nu este o dată validă");
  if (erori.length > 0) return res.status(400).json({ error: erori.join("; ") });

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.query(
      `INSERT INTO orders (userId, number, date, status, deliveryTitle, deliveryPrice, payment, address, contactName, contactEmail, contactPhone)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [o.userId, o.number, new Date(o.date), o.status, o.delivery.title, o.delivery.price, o.payment, o.address,
        o.contact?.name ?? null, o.contact?.email ?? null, o.contact?.phone ?? null]
    );
    for (const item of o.items) {
      // produsele din swiper nu sunt în tabela products, deci productId rămâne NULL pentru ele
      await conn.query(
        `INSERT INTO order_items (orderId, productId, name, variant, price, quantity, image)
         VALUES (?, (SELECT id FROM products WHERE id = ?), ?, ?, ?, ?, ?)`,
        [result.insertId, item.productId ?? null, item.name, item.variant ?? null, item.price, item.quantity, item.image ?? null]
      );
    }
    await conn.commit();
    res.status(201).json(await getOrder(result.insertId));
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
});

// order_items se șterg singure (ON DELETE CASCADE)
router.delete("/:id", async (req, res) => {
  const order = await loadOrder(req, res);
  if (!order) return;
  await pool.query("DELETE FROM orders WHERE id = ?", [order.id]);
  res.status(204).end();
});

export default router;
