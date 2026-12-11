import { createCrudRouter } from "./crud.js";
import { userSchema } from "../validation.js";

export default createCrudRouter({
  table: "users",
  schema: userSchema,
  notFound: "Utilizatorul nu există",
  filterBy: "email",
});
