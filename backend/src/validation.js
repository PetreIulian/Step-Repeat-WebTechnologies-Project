export const BRANDS = ["Nike", "Adidas", "New Balance"];
export const SIZES = ["8", "9", "10", "11"];
export const COLORS = ["Black", "White", "Red", "Blue"];
export const ADDRESS_LABELS = ["Home", "Office", "Other"];
export const ORDER_STEPS = ["Order placed", "Shipped", "In transit", "Delivered"];

const text = (max = 100) => ({ type: "string", max });
const requiredText = (max = 100) => ({ type: "string", max, required: true });
const requiredId = { type: "id", required: true };
const price = { type: "number", required: true };

export const productSchema = {
  title: requiredText(),
  categoryId: { type: "id" },
  brand: { type: "string", values: BRANDS, required: true },
  size: { type: "string", values: SIZES, required: true },
  price,
  color: { type: "string", values: COLORS, required: true },
  image: text(500),
};

export const swiperSchema = {
  name: requiredText(),
  color: text(),
  image: text(500),
  price,
};

export const questionSchema = {
  question: requiredText(255),
  answer: requiredText(1000),
};

export const reviewSchema = {
  productId: { type: "id" },
  title: requiredText(),
  text: { ...text(500), default: "" },
  recommended: { type: "boolean", default: false },
};

export const BCRYPT_COST = 10;
const PAROLA_MIN = 8;
const email = { ...requiredText(), pattern: /^[^\s@]+@[^\s@]+$/ };

export const registerSchema = { nume: requiredText(), email };

export function eroareParola(parola) {
  return typeof parola === "string" && parola.length >= PAROLA_MIN ? null : `Parola trebuie să aibă minimum ${PAROLA_MIN} caractere`;
}

export const userSchema = {
  firstName: requiredText(),
  lastName: requiredText(),
  email,
  phone: { ...text(30), default: "" },
  newsletter: { type: "boolean", default: false },
};

export const addressSchema = {
  label: { type: "string", values: ADDRESS_LABELS, required: true },
  street: requiredText(),
  details: { ...text(), default: "" },
  city: requiredText(),
  postalCode: { ...requiredText(), pattern: /^\d{6}$/ },
  country: requiredText(),
  phone: requiredText(30),
  isDefault: { type: "boolean", default: false },
};

export const orderSchema = {
  number: requiredText(),
  date: requiredText(30),
  status: { type: "string", values: ORDER_STEPS, default: ORDER_STEPS[0] },
  items: {
    type: "list",
    required: true,
    schema: {
      productId: { type: "id" },
      name: requiredText(),
      variant: text(),
      price,
      quantity: requiredId,
      image: text(500),
    },
  },
  delivery: { type: "object", required: true, schema: { title: requiredText(), price } },
  payment: requiredText(),
  address: requiredText(600),
  contact: { type: "object", schema: { name: requiredText(205), email: requiredText(), phone: requiredText(30) } },
};

export function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

const isObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value);

function verificaCamp(nume, valoare, regula) {
  const eroare = (mesaj) => ({ erori: [`${nume} ${mesaj}`] });

  switch (regula.type) {
    case "id": {
      const id = ["number", "string"].includes(typeof valoare) ? parseId(valoare) : null;
      return id ? { valoare: id } : eroare("trebuie să fie un număr întreg pozitiv");
    }
    case "number":
      return Number.isFinite(valoare) && valoare >= 0 ? { valoare } : eroare("trebuie să fie un număr pozitiv");
    case "boolean":
      return typeof valoare === "boolean" ? { valoare } : eroare("trebuie să fie true sau false");
    case "object": {
      if (!isObject(valoare)) return eroare("trebuie să fie un obiect");
      const { erori, date } = valideaza(regula.schema, valoare);
      return erori.length > 0 ? { erori: erori.map((e) => `${nume}.${e}`) } : { valoare: date };
    }
    case "list": {
      if (!Array.isArray(valoare) || valoare.length === 0) return eroare("trebuie să fie o listă cu cel puțin un element");
      const rezultate = valoare.map((element) => verificaCamp(nume, element, { ...regula, type: "object" }));
      const erori = rezultate.flatMap((rezultat) => rezultat.erori ?? []);
      return erori.length > 0 ? { erori } : { valoare: rezultate.map((rezultat) => rezultat.valoare) };
    }
    default: {
      if (typeof valoare !== "string") return eroare("trebuie să fie text");
      const curat = valoare.trim();
      if (regula.required && curat === "") return eroare("este obligatoriu");
      if (regula.values && !regula.values.includes(curat)) return eroare(`trebuie să fie una din: ${regula.values.join(", ")}`);
      if (regula.max && curat.length > regula.max) return eroare(`are maximum ${regula.max} de caractere`);
      if (regula.pattern && !regula.pattern.test(curat)) return eroare("nu are formatul corect");
      return { valoare: curat };
    }
  }
}

export function valideaza(schema, body, { partial = false } = {}) {
  const erori = [];
  const date = {};

  for (const [nume, regula] of Object.entries(schema)) {
    if (body[nume] === undefined) {
      if (partial) continue;
      if (regula.required) erori.push(`${nume} este obligatoriu`);
      else if (regula.default !== undefined) date[nume] = regula.default;
      continue;
    }
    const rezultat = verificaCamp(nume, body[nume], regula);
    if (rezultat.erori) erori.push(...rezultat.erori);
    else date[nume] = rezultat.valoare;
  }

  return { erori, date };
}
