// Self-check for addressBook.js — run with: node src/Pages/Profile/addressBook.check.js
import assert from "node:assert/strict";
import { saveAddress, removeAddress, setDefaultAddress } from "./addressBook.js";

const defaults = (list) => list.filter((address) => address.isDefault).map((address) => address.id);

const home = { id: "home", isDefault: true };
const office = { id: "office", isDefault: false };
const list = [home, office];

// adding a non-default address keeps the current default
assert.deepEqual(defaults(saveAddress(list, { id: "gym", isDefault: false })), ["home"]);
// adding a default address takes the default over
assert.deepEqual(defaults(saveAddress(list, { id: "gym", isDefault: true })), ["gym"]);
// editing keeps the list length and replaces in place
assert.equal(saveAddress(list, { id: "office", isDefault: false, city: "Cluj" }).length, 2);
assert.equal(saveAddress(list, { id: "office", isDefault: false, city: "Cluj" })[1].city, "Cluj");
// unticking default on the only default still leaves one default
assert.deepEqual(defaults(saveAddress(list, { id: "home", isDefault: false })), ["home"]);
// the first address ever saved becomes the default
assert.deepEqual(defaults(saveAddress([], { id: "first", isDefault: false })), ["first"]);
// set as default moves the badge
assert.deepEqual(defaults(setDefaultAddress(list, "office")), ["office"]);
// removing the default hands it to the first remaining address
assert.deepEqual(defaults(removeAddress(list, "home")), ["office"]);
// removing a non-default address keeps the default
assert.deepEqual(defaults(removeAddress(list, "office")), ["home"]);
// removing the last address leaves an empty list
assert.deepEqual(removeAddress([home], "home"), []);

console.log("addressBook: all checks passed");
