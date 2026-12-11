import { createCrudRouter } from "./crud.js";
import { reviewSchema } from "../validation.js";

// Etapa 10: utilizator demo fix. În Etapa 11 este înlocuit cu id-ul din token.
const DEMO_USER_ID = 1;

export default createCrudRouter({
  table: "reviews",
  schema: reviewSchema,
  notFound: "Recenzia nu există",
  filterBy: "productId",
  insertDefaults: { userId: DEMO_USER_ID },
  // JOIN cu produsul și categoria lui, ca recenzia să conțină și numele categoriei
  select: `SELECT t.*, p.title AS productTitle, c.name AS category
    FROM reviews t
    LEFT JOIN products p ON p.id = t.productId
    LEFT JOIN categories c ON c.id = p.categoryId`,
});
