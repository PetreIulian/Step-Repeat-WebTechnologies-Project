import React, { useState } from "react";
import SectionCard from "../../../Components/SectionCard/SectionCard.jsx";
import FormField from "../../../Components/FormField/FormField.jsx";
import { useAuth } from "../../../Context/AuthContext.jsx";
import { fetchUsersByEmail } from "../../../Api/api.js";
import shared from "../../../Styles/Shared.module.css";
import styles from "./PersonalInformation.module.css";

const PersonalInformation = ({ user }) => {
  const { updateProfile } = useAuth();
  const [status, setStatus] = useState({ type: "idle", message: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    const changes = {
      firstName: fields.firstName.trim(),
      lastName: fields.lastName.trim(),
      email: fields.email.trim().toLowerCase(),
      phone: fields.phone.trim(),
    };
    setStatus({ type: "saving", message: "" });
    try {
      if (changes.email !== user.email) {
        const owners = await fetchUsersByEmail(changes.email);
        if (owners.some((owner) => owner.id !== user.id)) throw new Error("Another account already uses this email.");
      }
      await updateProfile(changes);
      setStatus({ type: "saved", message: "Your details have been saved." });
    } catch (err) {
      setStatus({ type: "error", message: err.message });
    }
  };

  return (
    <SectionCard as="form" id="personal-information" title="Personal information" onSubmit={handleSubmit}>
      <div className={shared.row}>
        <FormField label="First name *" name="firstName" autoComplete="given-name" defaultValue={user.firstName} required />
        <FormField label="Last name *" name="lastName" autoComplete="family-name" defaultValue={user.lastName} required />
      </div>
      <div className={shared.row}>
        <FormField label="Email address *" type="email" name="email" autoComplete="email" defaultValue={user.email} required />
        <FormField label="Phone number" type="tel" name="phone" autoComplete="tel" defaultValue={user.phone} />
      </div>
      <div className={styles['card-actions']}>
        <p className={status.type === "error" ? shared['form-error'] : shared['small-muted']} role={status.type === "error" ? "alert" : "status"}>
          {status.message || "Keep your details up to date for your next order."}
        </p>
        <button type="submit" className={shared['primary-button']} disabled={status.type === "saving"}>
          {status.type === "saving" ? "Saving…" : "Save changes"}
        </button>
      </div>
    </SectionCard>
  );
};

export default PersonalInformation;
