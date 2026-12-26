import assert from "node:assert/strict";
import { saveAddress, removeAddress, setDefaultAddress } from "./addressBook.js";

const defaults = (list) => list.filter((address) => address.isDefault).map((address) => address.id);

const home = { id: "home", isDefault: true };
const office = { id: "office", isDefault: false };
const list = [home, office];

assert.deepEqual(defaults(saveAddress(list, { id: "gym", isDefault: false })), ["home"]);
assert.deepEqual(defaults(saveAddress(list, { id: "gym", isDefault: true })), ["gym"]);
assert.equal(saveAddress(list, { id: "office", isDefault: false, city: "Cluj" }).length, 2);
assert.equal(saveAddress(list, { id: "office", isDefault: false, city: "Cluj" })[1].city, "Cluj");
assert.deepEqual(defaults(saveAddress(list, { id: "home", isDefault: false })), ["home"]);
assert.deepEqual(defaults(saveAddress([], { id: "first", isDefault: false })), ["first"]);
assert.deepEqual(defaults(setDefaultAddress(list, "office")), ["office"]);
assert.deepEqual(defaults(removeAddress(list, "home")), ["office"]);
assert.deepEqual(defaults(removeAddress(list, "office")), ["home"]);
assert.deepEqual(removeAddress([home], "home"), []);

console.log("addressBook: all checks passed");
