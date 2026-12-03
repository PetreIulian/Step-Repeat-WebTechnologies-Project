import React, { useState } from "react";
import Modal from "../../../Components/Modal/Modal.jsx";
import FormField from "../../../Components/FormField/FormField.jsx";
import { useAuth } from "../../../Context/AuthContext.jsx";
import shared from "../../../Styles/Shared.module.css";

const MIN_LENGTH = 8;

const validate = ({ current, next, confirm }) => {
  if (next.length < MIN_LENGTH) return `The new password needs at least ${MIN_LENGTH} characters.`;
  if (next !== confirm) return "The new passwords do not match.";
  if (next === current) return "The new password must be different from the current one.";
  return "";
};

// Mounted fresh every time the popup opens, so no password stays in memory after it closes.
const ChangePasswordForm = ({ onClose }) => {
  const { changePassword } = useAuth();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    const message = validate(fields);
    setError(message);
    if (message) return;
    setIsSubmitting(true);
    try {
      await changePassword(fields.current, fields.next);
      setIsDone(true);
    } catch (err) {
      setError(err.message);
      setIsSubmitting(false);
    }
  };

  if (isDone) {
    return (
      <>
        <p className={shared['muted-text']}>Your password has been updated.</p>
        <div className={shared['modal-actions']}>
          <button type="button" className={shared['primary-button']} onClick={onClose}>Done</button>
        </div>
      </>
    );
  }

  return (
    <form className={shared["form-stack"]} onSubmit={handleSubmit}>
      <FormField label="Current password *" type="password" name="current" autoComplete="current-password" required />
      <FormField label="New password *" type="password" name="next" autoComplete="new-password" minLength={MIN_LENGTH} required />
      <FormField label="Confirm new password *" type="password" name="confirm" autoComplete="new-password" required />
      <p className={shared['small-muted']}>Use at least {MIN_LENGTH} characters.</p>
      {error && <p className={shared['form-error']} role="alert">{error}</p>}
      <div className={shared['modal-actions']}>
        <button type="button" className={shared['secondary-button']} onClick={onClose}>Cancel</button>
        <button type="submit" className={shared['primary-button']} disabled={isSubmitting}>{isSubmitting ? "Updating…" : "Update password"}</button>
      </div>
    </form>
  );
};

const ChangePasswordModal = ({ open, onClose }) => (
  <Modal open={open} onClose={onClose} title="Change password" size="small">
    <ChangePasswordForm onClose={onClose} />
  </Modal>
);

export default ChangePasswordModal;
