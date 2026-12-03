import React from "react";
import { Link } from "react-router-dom";
import SectionCard from "../../../Components/SectionCard/SectionCard.jsx";
import { orderTotal, formatRon } from "../../../Utils/orders.js";
import shared from "../../../Styles/Shared.module.css";
import styles from "./OrderConfirmation.module.css";

const OrderConfirmation = ({ order, firstName }) => (
  <SectionCard title={`Thank you, ${firstName}!`}>
    <p className={shared['muted-text']}>
      Your order <strong className={styles.number}>#{order.number}</strong> has been placed. You can follow it from your account.
    </p>
    <div className={styles.summary}>
      <span>{order.items.reduce((sum, item) => sum + item.quantity, 0)} items · {order.delivery.title}</span>
      <span className={styles.total}>{formatRon(orderTotal(order))}</span>
    </div>
    <div className={styles.actions}>
      <Link to="/shop" className={shared['secondary-button']}>Continue shopping</Link>
      <Link to="/profile#orders" className={shared['primary-button']}>View my orders</Link>
    </div>
  </SectionCard>
);

export default OrderConfirmation;
