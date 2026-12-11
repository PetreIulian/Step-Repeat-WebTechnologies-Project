import { createCrudRouter } from "./crud.js";
import { swiperSchema } from "../validation.js";

export default createCrudRouter({
  table: "swiper",
  schema: swiperSchema,
  notFound: "Produsul nu există",
});
