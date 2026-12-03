import React from "react";
import Icon from "../../Components/Icon/Icon.jsx";
import { Link } from "react-router-dom";
import Footer from "../../Components/Footer/Footer.jsx";
import PageHeading from "../../Components/PageHeading/PageHeading.jsx";
import AccountSidebar from "./ProfilePageComponents/AccountSidebar.jsx";
import PersonalInformation from "./ProfilePageComponents/PersonalInformation.jsx";
import MyOrders from "./ProfilePageComponents/MyOrders.jsx";
import SavedAddresses from "./ProfilePageComponents/SavedAddresses.jsx";
import AccountSettings from "./ProfilePageComponents/AccountSettings.jsx";
import ArrowRightIcon from "../../Assets/Icons/Profile/arrow-right.svg";
import { useAuth } from "../../Context/AuthContext.jsx";
import styles from "./Profile.module.css";

const BREADCRUMB = [{ label: "Home", to: "/" }, { label: "My account" }];

const Profile = () => {
  // ProtectedRoute only renders this page for a signed-in user
  const { user } = useAuth();

  return (
  <>
    <div className={styles['profile-page']} id="overview">
      <PageHeading crumbs={BREADCRUMB} title="My account" subtitle={`Welcome back, ${user.firstName}. Your next step starts here.`}>
        <Link to="/shop">
          Continue shopping
          <Icon src={ArrowRightIcon} size={18} />
        </Link>
      </PageHeading>

      <div className={styles.columns}>
        <AccountSidebar user={user} />

        <div className={styles.overview}>
          <PersonalInformation user={user} />
          <MyOrders userId={user.id} />
          <SavedAddresses user={user} />
          <AccountSettings />
        </div>
      </div>
    </div>
    <Footer />
  </>
  );
};

export default Profile;
