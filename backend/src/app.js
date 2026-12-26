import express from "express";
import cors from "cors";
import productsRouter from "./routes/products.js";
import swiperRouter from "./routes/swiper.js";
import questionsRouter from "./routes/questions.js";
import reviewsRouter from "./routes/reviews.js";
import usersRouter from "./routes/users.js";
import addressesRouter from "./routes/addresses.js";
import ordersRouter from "./routes/orders.js";
import categoriesRouter from "./routes/categories.js";
import authRouter from "./routes/auth.js";
import { requireAuth, requireAuthForWrites } from "./middleware/auth.js";

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173" }));
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/auth", authRouter);

app.use("/products", requireAuthForWrites, productsRouter);
app.use("/swiper", requireAuthForWrites, swiperRouter);
app.use("/questions", requireAuthForWrites, questionsRouter);
app.use("/reviews", requireAuth, reviewsRouter);
app.use("/users", requireAuth, usersRouter);
app.use("/addresses", requireAuth, addressesRouter);
app.use("/orders", requireAuth, ordersRouter);
app.use("/categories", categoriesRouter);

app.use((req, res) => {
  res.status(404).json({ error: "Ruta nu există" });
});

app.use((err, req, res, next) => {
  if (err.code === "ER_NO_REFERENCED_ROW_2") {
    return res.status(400).json({ error: "Elementul legat nu există" });
  }
  if (err.code === "ER_DUP_ENTRY") {
    return res.status(409).json({ error: "Valoarea există deja" });
  }
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ error: status === 500 ? "Eroare internă" : err.message });
});

export default app;
