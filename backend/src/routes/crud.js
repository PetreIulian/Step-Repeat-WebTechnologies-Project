import { Router } from "express";
import { pool } from "../db.js";
import { parseId, valideaza } from "../validation.js";

// Rute CRUD pe o tabelă MariaDB. Numele coloanelor vin din cheile schemei de validare,
// niciodată din ce trimite clientul; valorile merg mereu separat, prin "?".
// select: interogarea de citire (cu JOIN-uri), în care tabela principală are aliasul t.
export function createCrudRouter({ table, schema, notFound, filterBy, select = `SELECT t.* FROM ${table} t`, insertDefaults = {} }) {
  const router = Router();
  const booleans = Object.keys(schema).filter((col) => schema[col].type === "boolean");

  // MariaDB întoarce BOOLEAN ca 0 sau 1
  const mapRow = (row) => {
    for (const col of booleans) row[col] = Boolean(row[col]);
    return row;
  };

  async function getItem(id) {
    const [rows] = await pool.query(`${select} WHERE t.id = ?`, [id]);
    return rows.length ? mapRow(rows[0]) : null;
  }

  // Validează :id și încarcă elementul, sau răspunde cu 400 / 404
  async function loadItem(req, res) {
    const id = parseId(req.params.id);
    if (!id) {
      res.status(400).json({ error: "Id invalid" });
      return null;
    }
    const item = await getItem(id);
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
    const value = filterBy && req.query[filterBy];
    const [rows] = value === undefined
      ? await pool.query(`${select} ORDER BY t.id`)
      : await pool.query(`${select} WHERE t.\`${filterBy}\` = ? ORDER BY t.id`, [value]);
    res.json(rows.map(mapRow));
  });

  router.get("/:id", async (req, res) => {
    const item = await loadItem(req, res);
    if (item) res.json(item);
  });

  router.post("/", async (req, res) => {
    const date = verifica(req, res);
    if (!date) return;
    const row = { ...insertDefaults, ...date };
    const cols = Object.keys(row);
    const [result] = await pool.query(
      `INSERT INTO ${table} (${cols.map((c) => `\`${c}\``).join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`,
      cols.map((c) => row[c])
    );
    res.status(201).json(await getItem(result.insertId));
  });

  // PATCH /:id (modificare parțială)
  router.patch("/:id", async (req, res) => {
    const item = await loadItem(req, res);
    if (!item) return;
    const date = verifica(req, res, { partial: true });
    if (!date) return;
    const cols = Object.keys(date);
    if (cols.length > 0) {
      await pool.query(
        `UPDATE ${table} SET ${cols.map((c) => `\`${c}\` = ?`).join(", ")} WHERE id = ?`,
        [...cols.map((c) => date[c]), item.id]
      );
    }
    res.json(await getItem(item.id));
  });

  router.delete("/:id", async (req, res) => {
    const item = await loadItem(req, res);
    if (!item) return;
    await pool.query(`DELETE FROM ${table} WHERE id = ?`, [item.id]);
    res.status(204).end();
  });

  return router;
}
