import React, { useEffect, useState } from "react";
import SectionCard from "../../../Components/SectionCard/SectionCard.jsx";
import FormField from "../../../Components/FormField/FormField.jsx";
import Checkbox from "../../../Components/Checkbox/Checkbox.jsx";
import Modal from "../../../Components/Modal/Modal.jsx";
import { fetchAddresses } from "../../../Api/api.js";
import shared from "../../../Styles/Shared.module.css";
import styles from "./ShippingAddress.module.css";

const ShippingAddress = ({ user }) => {
  const [addresses, setAddresses] = useState([]);
  const [selected, setSelected] = useState(null); // the saved address the fields start from
  const [isPicking, setIsPicking] = useState(false);
  const [saveAddress, setSaveAddress] = useState(true);

  // starts from the default saved address, if the user has one
  useEffect(() => {
    fetchAddresses(user.id)
      .then((list) => {
        setAddresses(list);
        const fallback = list.find((address) => address.isDefault);
        if (fallback) {
          setSelected(fallback);
          setSaveAddress(false);
        }
      })
      .catch(() => {}); // without saved addresses the form simply starts empty
  }, [user.id]);

  const pick = (address) => {
    setSelected(address);
    setSaveAddress(false);
    setIsPicking(false);
  };

  return (
    <SectionCard
      step="02"
      title="Shipping address"
      action={addresses.length > 0 && (
        <button type="button" className={shared['text-button']} onClick={() => setIsPicking(true)}>Use a saved address</button>
      )}
    >
      {/* key: the fields restart from the picked address */}
      <React.Fragment key={selected?.id ?? "new"}>
        <div className={shared.row}>
          <FormField label="First name *" name="firstName" autoComplete="given-name" defaultValue={user.firstName} placeholder="Alex" required />
          <FormField label="Last name *" name="lastName" autoComplete="family-name" defaultValue={user.lastName} placeholder="Morgan" required />
        </div>
        <FormField label="Street address *" name="street" autoComplete="address-line1" defaultValue={selected?.street} placeholder="Strada Polonă 24" required />
        <div className={shared.row}>
          <FormField label="Apartment, floor, etc. (optional)" name="details" autoComplete="address-line2" defaultValue={selected?.details} placeholder="Apartment 8, floor 2" />
          <FormField label="City *" name="city" autoComplete="address-level2" defaultValue={selected?.city} placeholder="Bucharest" required />
        </div>
        <div className={shared.row}>
          <FormField label="Country *" name="country" options={["Romania"]} defaultValue={selected?.country} required />
          <FormField label="County / district *" name="county" options={["Bucharest", "Cluj", "Iași", "Timiș"]} required />
          <FormField label="Postal code *" name="postalCode" autoComplete="postal-code" inputMode="numeric" pattern="[0-9]{6}" title="6 digits" defaultValue={selected?.postalCode} placeholder="010493" required />
        </div>
      </React.Fragment>
      <Checkbox name="saveAddress" checked={saveAddress} onChange={setSaveAddress}>Save this address to my account</Checkbox>

      <Modal open={isPicking} onClose={() => setIsPicking(false)} title="Your saved addresses" size="small">
        <ul className={styles['address-list']}>
          {addresses.map((address) => (
            <li key={address.id}>
              <button type="button" className={styles['address-option']} onClick={() => pick(address)}>
                <span className={styles['address-label']}>{address.label}{address.isDefault && " · Default"}</span>
                <span className={shared['small-muted']}>{[address.street, address.details, address.city, address.postalCode].filter(Boolean).join(", ")}</span>
              </button>
            </li>
          ))}
        </ul>
      </Modal>
    </SectionCard>
  );
};

export default ShippingAddress;
