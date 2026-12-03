import React, { useState } from "react";
import Icon from "../../Components/Icon/Icon.jsx";
import { Link } from "react-router-dom";
import Footer from "../../Components/Footer/Footer.jsx";
import PageHeading from "../../Components/PageHeading/PageHeading.jsx";
import CheckoutProgress from "./CheckoutPageComponents/CheckoutProgress.jsx";
import CustomerDetails from "./CheckoutPageComponents/CustomerDetails.jsx";
import ShippingAddress from "./CheckoutPageComponents/ShippingAddress.jsx";
import DeliveryMethod from "./CheckoutPageComponents/DeliveryMethod.jsx";
import PaymentMethod from "./CheckoutPageComponents/PaymentMethod.jsx";
import OrderSummary from "./CheckoutPageComponents/OrderSummary.jsx";
import OrderConfirmation from "./CheckoutPageComponents/OrderConfirmation.jsx";
import { useAuth } from "../../Context/AuthContext.jsx";
import { useCart } from "../../Context/CartContext.jsx";
import { createOrder, createAddress, fetchAddresses } from "../../Api/api.js";
import { buildOrder } from "../../Utils/orders.js";
import ArrowLeftIcon from "../../Assets/Icons/Checkout/arrow-left.svg";
import TruckIcon from "../../Assets/Icons/Checkout/truck.svg";
import PackageIcon from "../../Assets/Icons/Checkout/package.svg";
import shared from "../../Styles/Shared.module.css";
import styles from "./Checkout.module.css";

const DELIVERY_OPTIONS = [
  { id: "standard", icon: TruckIcon, title: "Standard delivery", text: "Courier delivery to your address", price: 20 },
  { id: "express", icon: PackageIcon, title: "Express delivery", text: "Priority courier delivery", price: 35 },
];

const BREADCRUMB = [{ label: "Home", to: "/" }, { label: "Shopping bag" }, { label: "Checkout" }];

// Saves the shipping address to the account unless the same one is already saved.
const saveShippingAddress = async (fields, user) => {
  const saved = await fetchAddresses(user.id);
  const isKnown = saved.some((address) => address.street === fields.street && address.postalCode === fields.postalCode);
  if (isKnown) return;
  await createAddress({
    userId: user.id,
    label: saved.length === 0 ? "Home" : "Other",
    street: fields.street,
    details: fields.details,
    city: fields.city,
    postalCode: fields.postalCode,
    country: fields.country,
    phone: fields.phone,
    isDefault: saved.length === 0,
  });
};

const Checkout = () => {
  const { user, signOut, openAuth } = useAuth();
  const { cartItems, clearCart } = useCart();
  const [deliveryId, setDeliveryId] = useState("standard");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [placedOrder, setPlacedOrder] = useState(null);
  const delivery = DELIVERY_OPTIONS.find((option) => option.id === deliveryId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    setError("");
    setIsSubmitting(true);
    try {
      const order = await createOrder(buildOrder({ fields, cartItems, delivery, userId: user.id }));
      if (fields.saveAddress) await saveShippingAddress(fields, user);
      clearCart();
      setPlacedOrder(order);
      window.scrollTo(0, 0);
    } catch {
      setError("Your order could not be placed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const switchUser = () => {
    signOut();
    openAuth("signin");
  };

  return (
    <>
      <form className={styles['checkout-page']} onSubmit={handleSubmit}>
        <PageHeading crumbs={BREADCRUMB} title="Checkout" subtitle="One step closer to your next favorite pair.">
          <Link to="/shop">
            <Icon src={ArrowLeftIcon} size={18} />
            Back to shopping bag
          </Link>
        </PageHeading>

        <CheckoutProgress step={placedOrder ? 3 : 2} />

        {placedOrder ? (
          <OrderConfirmation order={placedOrder} firstName={user.firstName} />
        ) : (
          <div className={styles.columns}>
            <div className={styles['form-column']}>
              <CustomerDetails user={user} onSwitchUser={switchUser} />
              <ShippingAddress user={user} />
              <DeliveryMethod options={DELIVERY_OPTIONS} selectedId={deliveryId} onSelect={setDeliveryId} />
              <PaymentMethod />
              <p className={shared.note}>* Required fields. Payment details are not charged: only the last 4 card digits are saved with the order.</p>
            </div>

            <OrderSummary delivery={delivery} isSubmitting={isSubmitting} error={error} />
          </div>
        )}
      </form>
      <Footer />
    </>
  );
};

export default Checkout;
