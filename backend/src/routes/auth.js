import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { BCRYPT_COST, eroareParola, registerSchema, valideaza } from "../validation.js";
import { getUser, userPublic } from "./users.js";

const router = Router();

function creeazaToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "2h",
  });
}

router.post("/register", async (req, res) => {
  const { erori, date } = valideaza(registerSchema, req.body ?? {});
  const parola = req.body?.parola;
  const eroare = eroareParola(parola);
  if (eroare) erori.push(eroare);
  if (erori.length > 0) return res.status(400).json({ error: erori.join("; ") });

  const cuvinte = date.nume.split(/\s+/);
  const lastName = cuvinte.length > 1 ? cuvinte.pop() : "";
  try {
    const [result] = await pool.query(
      "INSERT INTO users (firstName, lastName, email, passwordHash) VALUES (?, ?, ?, ?)",
      [cuvinte.join(" "), lastName, date.email.toLowerCase(), await bcrypt.hash(parola, BCRYPT_COST)]
    );
    const user = await getUser(result.insertId);
    res.status(201).json({ token: creeazaToken(user), user });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "Există deja un cont cu acest email" });
    }
    throw err;
  }
});

router.post("/login", async (req, res) => {
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const parola = String(req.body?.parola ?? "");
  const [[user]] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);

  if (!user || !(await bcrypt.compare(parola, user.passwordHash))) {
    return res.status(401).json({ error: "Email sau parolă greșită" });
  }
  res.json({ token: creeazaToken(user), user: userPublic(user) });
});

router.get("/me", requireAuth, async (req, res) => {
  const user = await getUser(req.user.id);
  if (!user) return res.status(401).json({ error: "Utilizatorul nu mai există" });
  res.json(user);
});

export default router;
