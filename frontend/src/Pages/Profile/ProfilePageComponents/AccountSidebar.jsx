import React, { useState } from "react";
import Icon from "../../../Components/Icon/Icon.jsx";
import { Link, useNavigate } from "react-router-dom";
import ConfirmDialog from "../../../Components/ConfirmDialog/ConfirmDialog.jsx";
import ChevronRightNavIcon from "../../../Assets/Icons/Profile/chevron-right-nav.svg";
import LayoutGridIcon from "../../../Assets/Icons/Profile/layout-grid.svg";
import UserRoundIcon from "../../../Assets/Icons/Profile/user-round.svg";
import PackageIcon from "../../../Assets/Icons/Profile/package.svg";
import MapPinIcon from "../../../Assets/Icons/Profile/map-pin.svg";
import SettingsIcon from "../../../Assets/Icons/Profile/settings.svg";
import LogOutIcon from "../../../Assets/Icons/Profile/log-out.svg";
import MessageCircleIcon from "../../../Assets/Icons/Profile/message-circle.svg";
import { useAuth } from "../../../Context/AuthContext.jsx";
import { formatDate } from "../../../Utils/orders.js";
import shared from "../../../Styles/Shared.module.css";
import styles from "./AccountSidebar.module.css";

const NAV_LINKS = [
  { href: "#overview", icon: LayoutGridIcon, label: "Account overview" },
  { href: "#personal-information", icon: UserRoundIcon, label: "Personal information" },
  { href: "#orders", icon: PackageIcon, label: "My orders" },
  { href: "#addresses", icon: MapPinIcon, label: "Saved addresses" },
  { href: "#settings", icon: SettingsIcon, label: "Account settings" },
];

const AccountSidebar = ({ user }) => {
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const [activeLink, setActiveLink] = useState("#overview");
  const [isSigningOut, setIsSigningOut] = useState(false);

  return (
    <aside className={styles.sidebar}>
      <div className={styles.identity}>
        <span className={styles.avatar}>{user.firstName[0]}{user.lastName[0]}</span>
        <div className={styles['identity-details']}>
          <span className={styles['identity-name']}>{user.firstName} {user.lastName}</span>
          <span className={shared['small-muted']}>{user.email}</span>
          <span className={shared['small-muted']}>Member since {formatDate(user.memberSince, { month: "long", year: "numeric" })}</span>
        </div>
      </div>

      <nav className={styles['account-nav']} aria-label="Account">
        {NAV_LINKS.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className={`${styles['nav-link']} ${activeLink === link.href ? styles.active : ""}`}
            onClick={() => setActiveLink(link.href)}
          >
            <Icon src={link.icon} size={19} />
            <span className={styles['nav-label']}>{link.label}</span>
            {activeLink === link.href && <Icon src={ChevronRightNavIcon} size={16} />}
          </a>
        ))}
        <hr className={shared.divider} />
        <button type="button" className={styles['nav-link']} onClick={() => setIsSigningOut(true)}>
          <Icon src={LogOutIcon} size={19} />
          <span className={styles['nav-label']}>Sign out</span>
        </button>
      </nav>

      <div className={styles['help-card']}>
        <Icon src={MessageCircleIcon} size={24} className={styles['help-icon']} />
        <h2 className={styles['help-title']}>Need a hand?</h2>
        <p className={styles['help-text']}>Questions about your order or your account?</p>
        <Link to="/contact" className={styles['help-link']}>Help &amp; contact</Link>
      </div>

      <ConfirmDialog
        open={isSigningOut}
        title="Sign out?"
        message="You will need to sign in again to see your orders and saved addresses."
        confirmLabel="Sign out"
        onConfirm={() => { signOut(); navigate("/"); }}
        onCancel={() => setIsSigningOut(false)}
      />
    </aside>
  );
};

export default AccountSidebar;
