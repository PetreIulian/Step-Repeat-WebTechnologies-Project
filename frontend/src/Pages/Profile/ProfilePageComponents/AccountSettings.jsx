import React, { useState } from "react";
import Icon from "../../../Components/Icon/Icon.jsx";
import { useNavigate } from "react-router-dom";
import SectionCard from "../../../Components/SectionCard/SectionCard.jsx";
import ConfirmDialog from "../../../Components/ConfirmDialog/ConfirmDialog.jsx";
import ChangePasswordModal from "./ChangePasswordModal.jsx";
import { useAuth } from "../../../Context/AuthContext.jsx";
import LockIcon from "../../../Assets/Icons/Profile/lock.svg";
import MailIcon from "../../../Assets/Icons/Profile/mail.svg";
import shared from "../../../Styles/Shared.module.css";
import styles from "./AccountSettings.module.css";

const AccountSettings = () => {
  const navigate = useNavigate();
  const { user, updateProfile, deleteAccount } = useAuth();
  const [error, setError] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const mutedButton = `${shared['text-button']} ${shared.regular} ${shared.muted}`;

  const handleNewsletter = (newsletter) => {
    setError("");
    updateProfile({ newsletter }).catch(() => setError("Your preference could not be saved. Please try again."));
  };

  const handleDelete = async () => {
    try {
      await deleteAccount();
      navigate("/");
    } catch {
      setIsDeleting(false);
      setError("Your account could not be deleted. Please try again.");
    }
  };

  return (
    <SectionCard id="settings" title="Account settings">
      {error && <p className={shared['form-error']} role="alert">{error}</p>}
      <div className={styles.setting}>
        <Icon src={LockIcon} size={22} />
        <div className={styles['setting-details']}>
          <span className={styles['setting-title']}>Password</span>
          <span className={shared['muted-text']}>••••••••••••</span>
        </div>
        <button type="button" className={shared['text-button']} onClick={() => setIsChangingPassword(true)}>Change password</button>
      </div>
      <hr className={shared.divider} />
      <label className={`${styles.setting} ${styles.clickable}`}>
        <Icon src={MailIcon} size={22} />
        <span className={styles['setting-details']}>
          <span className={styles['setting-title']}>News &amp; new arrivals</span>
          <span className={shared['small-muted']}>Receive occasional updates from Step &amp; Repeat.</span>
        </span>
        <span className={shared['small-muted']}>{user.newsletter ? "On" : "Off"}</span>
        <input type="checkbox" role="switch" className={styles['native-input']} checked={user.newsletter} onChange={(e) => handleNewsletter(e.target.checked)} />
        <span className={`${styles.toggle} ${user.newsletter ? styles.on : ""}`}><span className={styles.thumb} /></span>
      </label>
      <hr className={shared.divider} />
      <div className={styles['account-controls']}>
        <button type="button" className={mutedButton}>Privacy Policy</button>
        <button type="button" className={mutedButton} onClick={() => setIsDeleting(true)}>Delete my account</button>
      </div>

      <ChangePasswordModal open={isChangingPassword} onClose={() => setIsChangingPassword(false)} />

      <ConfirmDialog
        open={isDeleting}
        title="Delete your account?"
        message="Your account, saved addresses and order history will be permanently deleted. This cannot be undone."
        confirmLabel="Delete account"
        danger
        onConfirm={handleDelete}
        onCancel={() => setIsDeleting(false)}
      />
    </SectionCard>
  );
};

export default AccountSettings;
