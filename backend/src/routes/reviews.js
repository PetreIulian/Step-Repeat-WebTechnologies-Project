import { createCrudRouter } from "./crud.js";
import { reviewSchema } from "../validation.js";

export default createCrudRouter({
  table: "reviews",
  schema: reviewSchema,
  notFound: "Recenzia nu există",
  filterBy: "productId",
  owned: true,
  select: `SELECT t.*, p.title AS productTitle, c.name AS category
    FROM reviews t
    LEFT JOIN products p ON p.id = t.productId
    LEFT JOIN categories c ON c.id = p.categoryId`,
});
