import React from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import SectionCard from "../../Components/SectionCard/SectionCard.jsx";
import { AuthForm } from "../../Components/AuthModal/AuthModal.jsx";
import { useAuth } from "../../Context/AuthContext.jsx";
import shared from "../../Styles/Shared.module.css";
import styles from "./Auth.module.css";

const Auth = ({ mode }) => {
  const { user, isLoading } = useAuth();
  const { state } = useLocation();
  const navigate = useNavigate();
  const isRegister = mode === "register";

  if (isLoading) return null;
  if (user) return <Navigate to={state?.from ?? "/"} replace />;

  return (
    <div className={styles.page}>
      <SectionCard title={isRegister ? "Create an account" : "Welcome back"}>
        <AuthForm key={mode} mode={mode} onSwitch={() => navigate(isRegister ? "/login" : "/register", { state })} />
        {!isRegister && <p className={shared.note}>Demo account: alex.morgan@example.com / parola123</p>}
      </SectionCard>
    </div>
  );
};

export default Auth;
