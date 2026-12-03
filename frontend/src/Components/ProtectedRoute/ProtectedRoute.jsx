import React from "react";
import { Outlet } from "react-router-dom";
import { useAuth } from "../../Context/AuthContext.jsx";
import shared from "../../Styles/Shared.module.css";
import styles from "./ProtectedRoute.module.css";

// Pages behind it need a signed-in user; otherwise it asks to sign in, on the same URL.
const ProtectedRoute = () => {
  const { user, isLoading, openAuth } = useAuth();

  if (isLoading) {
    return (
      <div className={`status-screen ${styles.gate}`}>
        <div className="status-screen__spinner" />
        <p className="status-screen__text">Loading your account…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className={`status-screen ${styles.gate}`}>
        <h1 className={styles.title}>Sign in to continue</h1>
        <p className={shared['muted-text']}>You need an account to see this page.</p>
        <div className={shared['modal-actions']}>
          <button type="button" className={shared['secondary-button']} onClick={() => openAuth("register")}>Create an account</button>
          <button type="button" className={shared['primary-button']} onClick={() => openAuth("signin")}>Sign in</button>
        </div>
      </div>
    );
  }

  return <Outlet />;
};

export default ProtectedRoute;
