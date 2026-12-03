import React, { useState } from "react";
import Modal from "../../../Components/Modal/Modal.jsx";
import FormField from "../../../Components/FormField/FormField.jsx";
import Checkbox from "../../../Components/Checkbox/Checkbox.jsx";
import shared from "../../../Styles/Shared.module.css";

const LABELS = ["Home", "Office", "Other"];

// The form itself, mounted fresh every time the popup opens so it starts from `address`.
const AddressForm = ({ address, isOnlyAddress, onSave, onCancel }) => {
  const [isDefault, setIsDefault] = useState(address?.isDefault ?? isOnlyAddress);

  const handleSubmit = (e) => {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    // a new address gets its id from the API
    onSave(address ? { ...fields, id: address.id, isDefault } : { ...fields, isDefault });
  };

  return (
    <form className={shared["form-stack"]} onSubmit={handleSubmit}>
      <div className={shared.row}>
        <FormField label="Label *" name="label" options={LABELS} defaultValue={address?.label ?? "Home"} required />
        <FormField label="Phone number *" type="tel" name="phone" autoComplete="tel" defaultValue={address?.phone} placeholder="+40 712 345 678" required />
      </div>
      <FormField label="Street address *" name="street" autoComplete="address-line1" defaultValue={address?.street} placeholder="Strada Polonă 24" required />
      <FormField label="Apartment, floor, etc. (optional)" name="details" autoComplete="address-line2" defaultValue={address?.details} placeholder="apartment 8, floor 2" />
      <div className={shared.row}>
        <FormField label="City *" name="city" autoComplete="address-level2" defaultValue={address?.city} placeholder="Bucharest" required />
        <FormField label="Postal code *" name="postalCode" autoComplete="postal-code" inputMode="numeric" pattern="[0-9]{6}" title="6 digits" defaultValue={address?.postalCode} placeholder="010493" required />
        <FormField label="Country *" name="country" options={["Romania"]} defaultValue={address?.country} required />
      </div>
      <Checkbox checked={isDefault} onChange={setIsDefault}>Use as my default shipping &amp; billing address</Checkbox>
      <div className={shared['modal-actions']}>
        <button type="button" className={shared['secondary-button']} onClick={onCancel}>Cancel</button>
        <button type="submit" className={shared['primary-button']}>{address ? "Save address" : "Add address"}</button>
      </div>
    </form>
  );
};

// `address` is null when adding a new one.
const AddressFormModal = ({ open, address, isOnlyAddress, onSave, onClose }) => (
  <Modal open={open} onClose={onClose} title={address ? "Edit address" : "Add new address"}>
    <AddressForm address={address} isOnlyAddress={isOnlyAddress} onSave={onSave} onCancel={onClose} />
  </Modal>
);

export default AddressFormModal;
