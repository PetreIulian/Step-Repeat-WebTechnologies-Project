import React, { useState } from "react";
import Modal from "../Modal/Modal.jsx";
import FormField from "../FormField/FormField.jsx";
import { useAuth } from "../../Context/AuthContext.jsx";
import shared from "../../Styles/Shared.module.css";
import styles from "./AuthModal.module.css";

const MIN_PASSWORD_LENGTH = 8;

const AuthForm = ({ mode, onSwitch }) => {
  const { signIn, register } = useAuth();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isRegister = mode === "register";

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    if (isRegister && fields.password !== fields.confirm) {
      setError("The passwords do not match.");
      return;
    }
    setError("");
    setIsSubmitting(true);
    try {
      await (isRegister ? register(fields) : signIn(fields.email, fields.password));
    } catch (err) {
      setError(err.message);
      setIsSubmitting(false);
    }
  };

  return (
    <form className={shared['form-stack']} onSubmit={handleSubmit}>
      <p className={shared['muted-text']}>
        {isRegister ? "Create an account to save your addresses and follow your orders." : "Sign in for a smoother checkout and keep track of your next favorite pair."}
      </p>
      {isRegister && (
        <div className={shared.row}>
          <FormField label="First name *" name="firstName" autoComplete="given-name" required />
          <FormField label="Last name *" name="lastName" autoComplete="family-name" required />
        </div>
      )}
      <FormField label="Email address *" type="email" name="email" autoComplete="email" required />
      <FormField
        label="Password *"
        type="password"
        name="password"
        autoComplete={isRegister ? "new-password" : "current-password"}
        minLength={isRegister ? MIN_PASSWORD_LENGTH : undefined}
        required
      />
      {isRegister && <FormField label="Confirm password *" type="password" name="confirm" autoComplete="new-password" required />}
      {error && <p className={shared['form-error']} role="alert">{error}</p>}
      <button type="submit" className={shared['primary-button']} disabled={isSubmitting}>
        {isSubmitting ? "Please wait…" : isRegister ? "Create account" : "Sign in"}
      </button>
      <p className={styles.switch}>
        {isRegister ? "Already have an account?" : "New to Step & Repeat?"}{" "}
        <button type="button" className={shared['text-button']} onClick={onSwitch}>
          {isRegister ? "Sign in" : "Create an account"}
        </button>
      </p>
    </form>
  );
};

const AuthModal = () => {
  const { authModal, openAuth } = useAuth();
  const isRegister = authModal === "register";

  return (
    <Modal open={authModal !== null} onClose={() => openAuth(null)} title={isRegister ? "Create an account" : "Welcome back"} size="small">
      <AuthForm key={authModal} mode={authModal} onSwitch={() => openAuth(isRegister ? "signin" : "register")} />
    </Modal>
  );
};

export default AuthModal;
