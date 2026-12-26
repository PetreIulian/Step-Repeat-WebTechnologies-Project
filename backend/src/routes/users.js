import { Router } from "express";
import bcrypt from "bcryptjs";
import { pool } from "../db.js";
import { BCRYPT_COST, eroareParola, userSchema, valideaza } from "../validation.js";

const router = Router();

export function userPublic({ passwordHash, ...user }) {
  return { ...user, nume: `${user.firstName} ${user.lastName}`.trim(), newsletter: Boolean(user.newsletter) };
}

export async function getUser(id) {
  const [[user]] = await pool.query("SELECT * FROM users WHERE id = ?", [id]);
  return user ? userPublic(user) : null;
}

router.patch("/me", async (req, res) => {
  const { erori, date } = valideaza(userSchema, req.body ?? {}, { partial: true });
  if (erori.length > 0) return res.status(400).json({ error: erori.join("; ") });
  if (Object.keys(date).length > 0) {
    await pool.query("UPDATE users SET ? WHERE id = ?", [date, req.user.id]);
  }
  res.json(await getUser(req.user.id));
});

router.patch("/me/password", async (req, res) => {
  const { parolaCurenta, parolaNoua } = req.body ?? {};
  const eroare = eroareParola(parolaNoua);
  if (eroare) return res.status(400).json({ error: eroare });

  const [[user]] = await pool.query("SELECT passwordHash FROM users WHERE id = ?", [req.user.id]);
  if (!user || !(await bcrypt.compare(String(parolaCurenta ?? ""), user.passwordHash))) {
    return res.status(403).json({ error: "Parola curentă este greșită" });
  }
  await pool.query("UPDATE users SET passwordHash = ? WHERE id = ?", [await bcrypt.hash(parolaNoua, BCRYPT_COST), req.user.id]);
  res.status(204).end();
});

router.delete("/me", async (req, res) => {
  await pool.query("DELETE FROM users WHERE id = ?", [req.user.id]);
  res.status(204).end();
});

export default router;
