import { createCrudRouter } from "./crud.js";
import { questionSchema } from "../validation.js";

export default createCrudRouter({
  table: "questions",
  schema: questionSchema,
  notFound: "Întrebarea nu există",
});
