import React from "react";
import Icon from "../../../Components/Icon/Icon.jsx";
import SectionCard from "../../../Components/SectionCard/SectionCard.jsx";
import FormField from "../../../Components/FormField/FormField.jsx";
import UserRoundIcon from "../../../Assets/Icons/Checkout/user-round.svg";
import shared from "../../../Styles/Shared.module.css";
import styles from "./CustomerDetails.module.css";

const CustomerDetails = ({ user, onSwitchUser }) => (
  <SectionCard step="01" title="Customer details">
    <div className={styles['signed-in']}>
      <Icon src={UserRoundIcon} size={20} />
      <span className={styles['signed-in-text']}>Signed in as {user.firstName} {user.lastName}</span>
      <button type="button" className={shared['text-button']} onClick={onSwitchUser}>Not you?</button>
    </div>
    <div className={shared.row}>
      <FormField label="Email address *" type="email" name="email" autoComplete="email" defaultValue={user.email} placeholder="alex.morgan@example.com" required />
      <FormField label="Phone number *" type="tel" name="phone" autoComplete="tel" defaultValue={user.phone} placeholder="+40 712 345 678" required />
    </div>
  </SectionCard>
);

export default CustomerDetails;
