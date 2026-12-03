import React from "react";
import Icon from "../../../Components/Icon/Icon.jsx";
import ArrowRightSmallIcon from "../../../Assets/Icons/Profile/arrow-right-small.svg";
import { orderTotal, formatRon, formatDate } from "../../../Utils/orders.js";
import shared from "../../../Styles/Shared.module.css";
import styles from "./OrderRow.module.css";

const summarize = (order) => {
  const count = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const countLabel = `${count} ${count === 1 ? "item" : "items"}`;
  if (order.items.length === 1) {
    const [item] = order.items;
    return { name: item.name, details: [countLabel, item.variant].filter(Boolean).join(" · ") };
  }
  return { name: order.items.map((item) => item.name).join(" + "), details: countLabel };
};

const OrderRow = ({ order, onOpen }) => {
  const { name, details } = summarize(order);
  const isDelivered = order.status === "Delivered";

  return (
    <article className={styles.order}>
      <div className={styles['order-meta']}>
        <div className={styles['order-reference']}>
          <span className={styles['order-id']}>#{order.number}</span>
          <span className={shared['small-muted']}>{formatDate(order.date)}</span>
        </div>
        <span className={`${styles['order-status']} ${isDelivered ? styles.delivered : ""}`}>{order.status}</span>
      </div>
      <div className={styles['order-content']}>
        <div className={styles['order-products']}>
          {order.items.map((item, index) => <img key={`${item.name}-${index}`} src={item.image} alt="" className={styles['order-image']} />)}
        </div>
        <div className={styles['order-details']}>
          <span className={styles['order-name']}>{name}</span>
          <span className={shared['small-muted']}>{details}</span>
        </div>
        <span className={styles['order-total']}>{formatRon(orderTotal(order))}</span>
        <button type="button" className={styles['order-action']} onClick={() => onOpen(order)}>
          {isDelivered ? "View order" : "Track order"}
          <Icon src={ArrowRightSmallIcon} size={14} />
        </button>
      </div>
    </article>
  );
};

export default OrderRow;
