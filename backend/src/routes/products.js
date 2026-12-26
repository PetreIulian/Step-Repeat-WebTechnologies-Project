import { createCrudRouter } from "./crud.js";
import { productSchema } from "../validation.js";

export default createCrudRouter({
  table: "products",
  schema: productSchema,
  notFound: "Produsul nu există",
  select: "SELECT t.*, c.name AS category FROM products t LEFT JOIN categories c ON c.id = t.categoryId",
});
