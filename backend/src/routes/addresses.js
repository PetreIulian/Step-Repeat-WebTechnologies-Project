import { createCrudRouter } from "./crud.js";
import { addressSchema } from "../validation.js";

export default createCrudRouter({
  table: "addresses",
  schema: addressSchema,
  notFound: "Adresa nu există",
  filterBy: "userId",
});
