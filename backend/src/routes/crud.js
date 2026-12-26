import { Router } from "express";
import { pool } from "../db.js";
import { parseId, valideaza } from "../validation.js";

export function createCrudRouter({ table, schema, notFound, filterBy, select = `SELECT t.* FROM ${table} t`, owned = false }) {
  const router = Router();
  const booleans = Object.keys(schema).filter((col) => schema[col].type === "boolean");

  const mapRow = (row) => {
    for (const col of booleans) row[col] = Boolean(row[col]);
    return row;
  };

  const ownerFilter = (req) => (owned ? { sql: " AND t.userId = ?", params: [req.user.id] } : { sql: "", params: [] });

  async function getItem(id, req) {
    const owner = ownerFilter(req);
    const [rows] = await pool.query(`${select} WHERE t.id = ?${owner.sql}`, [id, ...owner.params]);
    return rows.length ? mapRow(rows[0]) : null;
  }

  async function loadItem(req, res) {
    const id = parseId(req.params.id);
    if (!id) {
      res.status(400).json({ error: "Id invalid" });
      return null;
    }
    const item = await getItem(id, req);
    if (!item) res.status(404).json({ error: notFound });
    return item;
  }

  function verifica(req, res, options) {
    const { erori, date } = valideaza(schema, req.body ?? {}, options);
    if (erori.length > 0) {
      res.status(400).json({ error: erori.join("; ") });
      return null;
    }
    return date;
  }

  router.get("/", async (req, res) => {
    const owner = ownerFilter(req);
    const value = filterBy && req.query[filterBy];
    const filter = value === undefined ? { sql: "", params: [] } : { sql: ` AND t.\`${filterBy}\` = ?`, params: [value] };
    const [rows] = await pool.query(
      `${select} WHERE TRUE${owner.sql}${filter.sql} ORDER BY t.id`,
      [...owner.params, ...filter.params]
    );
    res.json(rows.map(mapRow));
  });

  router.get("/:id", async (req, res) => {
    const item = await loadItem(req, res);
    if (item) res.json(item);
  });

  router.post("/", async (req, res) => {
    const date = verifica(req, res);
    if (!date) return;
    const row = owned ? { ...date, userId: req.user.id } : date;
    const cols = Object.keys(row);
    const [result] = await pool.query(
      `INSERT INTO ${table} (${cols.map((c) => `\`${c}\``).join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`,
      cols.map((c) => row[c])
    );
    res.status(201).json(await getItem(result.insertId, req));
  });

  router.patch("/:id", async (req, res) => {
    const item = await loadItem(req, res);
    if (!item) return;
    const date = verifica(req, res, { partial: true });
    if (!date) return;
    const cols = Object.keys(date);
    if (cols.length > 0) {
      const owner = ownerFilter(req);
      await pool.query(
        `UPDATE ${table} t SET ${cols.map((c) => `t.\`${c}\` = ?`).join(", ")} WHERE t.id = ?${owner.sql}`,
        [...cols.map((c) => date[c]), item.id, ...owner.params]
      );
    }
    res.json(await getItem(item.id, req));
  });

  router.delete("/:id", async (req, res) => {
    const item = await loadItem(req, res);
    if (!item) return;
    const owner = ownerFilter(req);
    await pool.query(`DELETE t FROM ${table} t WHERE t.id = ?${owner.sql}`, [item.id, ...owner.params]);
    res.status(204).end();
  });

  return router;
}
