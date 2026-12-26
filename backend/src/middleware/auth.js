import jwt from "jsonwebtoken";

export function requireAuth(req, res, next) {
  const [tip, token] = (req.headers.authorization || "").split(" ");
  if (tip !== "Bearer" || !token) {
    return res.status(401).json({ error: "Autentificare necesară" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.sub, email: payload.email };
  } catch {
    return res.status(401).json({ error: "Token invalid sau expirat" });
  }
  next();
}

export function requireAuthForWrites(req, res, next) {
  return req.method === "GET" ? next() : requireAuth(req, res, next);
}
