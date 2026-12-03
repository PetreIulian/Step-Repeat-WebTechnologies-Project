// Pure helpers for the saved-addresses list.
// Rule: while the list is not empty, exactly one address is the default.

export const setDefaultAddress = (addresses, id) =>
  addresses.map((address) => ({ ...address, isDefault: address.id === id }));

// Adds a new address or replaces the one with the same id.
export const saveAddress = (addresses, address) => {
  const exists = addresses.some((item) => item.id === address.id);
  const list = exists ? addresses.map((item) => (item.id === address.id ? address : item)) : [...addresses, address];
  const defaultId = address.isDefault ? address.id : (list.find((item) => item.isDefault) ?? list[0]).id;
  return setDefaultAddress(list, defaultId);
};

export const removeAddress = (addresses, id) => {
  const list = addresses.filter((address) => address.id !== id);
  const hasDefault = list.some((address) => address.isDefault);
  return list.length > 0 && !hasDefault ? setDefaultAddress(list, list[0].id) : list;
};
