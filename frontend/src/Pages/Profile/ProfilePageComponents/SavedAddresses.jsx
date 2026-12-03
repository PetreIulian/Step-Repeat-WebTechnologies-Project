import React, { useEffect, useState } from "react";
import Icon from "../../../Components/Icon/Icon.jsx";
import SectionCard from "../../../Components/SectionCard/SectionCard.jsx";
import ConfirmDialog from "../../../Components/ConfirmDialog/ConfirmDialog.jsx";
import AddressFormModal from "./AddressFormModal.jsx";
import HouseIcon from "../../../Assets/Icons/Profile/house.svg";
import BuildingIcon from "../../../Assets/Icons/Profile/building.svg";
import { fetchAddresses, createAddress, updateAddress, deleteAddress } from "../../../Api/api.js";
import { saveAddress, removeAddress, setDefaultAddress } from "../addressBook.js";
import shared from "../../../Styles/Shared.module.css";
import styles from "./SavedAddresses.module.css";

// Saves only the addresses whose default flag changed between two versions of the list.
const syncDefaults = (before, after) => Promise.all(
  after
    .filter((address) => before.find((old) => old.id === address.id)?.isDefault !== address.isDefault)
    .map((address) => updateAddress(address.id, { isDefault: address.isDefault })),
);

const SavedAddresses = ({ user }) => {
  const [addresses, setAddresses] = useState([]);
  const [status, setStatus] = useState("loading"); // "loading" | "ready" | "error"
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(undefined); // undefined: closed, null: new address, object: that address
  const [removing, setRemoving] = useState(null);
  const secondaryButton = `${shared['text-button']} ${shared.regular}`;

  useEffect(() => {
    fetchAddresses(user.id)
      .then((list) => {
        setAddresses(list);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, [user.id]);

  // Runs one change against the API, then shows the resulting list.
  const run = async (change) => {
    setError("");
    try {
      setAddresses(await change());
    } catch {
      setError("The change could not be saved. Please try again.");
    }
  };

  const handleSave = (fields) => run(async () => {
    const saved = fields.id
      ? await updateAddress(fields.id, fields)
      : await createAddress({ ...fields, userId: user.id });
    const withSaved = fields.id ? addresses.map((address) => (address.id === saved.id ? saved : address)) : [...addresses, saved];
    const next = saveAddress(withSaved, saved);
    await syncDefaults(withSaved, next);
    setEditing(undefined);
    return next;
  });

  const handleSetDefault = (id) => run(async () => {
    const next = setDefaultAddress(addresses, id);
    await syncDefaults(addresses, next);
    return next;
  });

  const handleRemove = () => run(async () => {
    await deleteAddress(removing.id);
    const next = removeAddress(addresses, removing.id);
    await syncDefaults(addresses, next);
    setRemoving(null);
    return next;
  });

  const renderList = () => {
    if (status === "loading") return <p className={shared['muted-text']}>Loading your addresses…</p>;
    if (status === "error") return <p className={shared['form-error']}>Your addresses could not be loaded. Is the API running?</p>;
    if (addresses.length === 0) return <p className={shared['muted-text']}>You have no saved addresses yet.</p>;
    return (
      <div className={styles.addresses}>
        {addresses.map((address) => (
          <div key={address.id} className={`${styles.address} ${address.isDefault ? styles['default-address'] : ""}`}>
            <div className={styles['address-heading']}>
              <span className={styles['address-name']}>
                <Icon src={address.label === "Home" ? HouseIcon : BuildingIcon} size={18} />
                {address.label}
              </span>
              {address.isDefault && <span className={styles['default-badge']}>Default shipping &amp; billing</span>}
            </div>
            <div className={styles['address-details']}>
              <span className={styles['address-person']}>{user.firstName} {user.lastName}</span>
              <p className={styles['address-lines']}>
                <span>{[address.street, address.details].filter(Boolean).join(", ")}</span>
                <span>{address.city}, {address.postalCode}, {address.country}</span>
              </p>
              <span className={styles['address-lines']}>{address.phone}</span>
            </div>
            <div className={styles['address-actions']}>
              <button type="button" className={shared['text-button']} onClick={() => setEditing(address)}>Edit address</button>
              {!address.isDefault && (
                <>
                  <button type="button" className={secondaryButton} onClick={() => handleSetDefault(address.id)}>Set as default</button>
                  <button type="button" className={`${secondaryButton} ${shared.muted}`} onClick={() => setRemoving(address)}>Remove</button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <SectionCard
      id="addresses"
      title="Saved addresses"
      action={<button type="button" className={shared['text-button']} onClick={() => setEditing(null)}>+ Add new address</button>}
    >
      {error && <p className={shared['form-error']} role="alert">{error}</p>}
      {renderList()}

      <AddressFormModal
        open={editing !== undefined}
        address={editing}
        isOnlyAddress={addresses.length === 0}
        onSave={handleSave}
        onClose={() => setEditing(undefined)}
      />

      <ConfirmDialog
        open={removing !== null}
        title="Remove address?"
        message={removing ? `The “${removing.label}” address at ${removing.street} will be removed from your account.` : ""}
        confirmLabel="Remove"
        danger
        onConfirm={handleRemove}
        onCancel={() => setRemoving(null)}
      />
    </SectionCard>
  );
};

export default SavedAddresses;
