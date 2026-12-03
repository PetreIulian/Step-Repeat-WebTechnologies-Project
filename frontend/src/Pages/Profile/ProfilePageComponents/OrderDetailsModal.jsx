import React from "react";
import Modal from "../../../Components/Modal/Modal.jsx";
import Icon from "../../../Components/Icon/Icon.jsx";
import CheckIcon from "../../../Assets/Icons/Checkout/check.svg";
import { ORDER_STEPS, orderSubtotal, formatRon, formatDate } from "../../../Utils/orders.js";
import shared from "../../../Styles/Shared.module.css";
import styles from "./OrderDetailsModal.module.css";

const OrderDetailsModal = ({ order, onClose }) => {
  if (!order) return null;

  const currentStep = ORDER_STEPS.indexOf(order.status);
  const subtotal = orderSubtotal(order);

  return (
    <Modal open onClose={onClose} title={`Order #${order.number}`} size="large">
      <p className={shared['muted-text']}>Placed on {formatDate(order.date)}</p>

      <ol className={styles.timeline} aria-label="Order status">
        {ORDER_STEPS.map((step, index) => {
          const state = index < currentStep ? styles.done : index === currentStep ? styles.current : "";
          return (
            <li key={step} className={`${styles.step} ${state}`} aria-current={index === currentStep ? "step" : undefined}>
              <span className={styles.marker}>{index <= currentStep && <Icon src={CheckIcon} size={15} />}</span>
              <span className={styles['step-label']}>{step}</span>
            </li>
          );
        })}
      </ol>

      <ul className={styles.items}>
        {order.items.map((item, index) => (
          <li key={`${item.name}-${index}`} className={styles.item}>
            <img src={item.image} alt={item.name} className={styles['item-image']} />
            <div className={styles['item-details']}>
              <span className={styles['item-name']}>{item.name}</span>
              <span className={shared['small-muted']}>{[item.variant, `Qty: ${item.quantity}`].filter(Boolean).join(" · ")}</span>
            </div>
            <span className={styles['item-price']}>{formatRon(item.price * item.quantity)}</span>
          </li>
        ))}
      </ul>

      <div className={styles.info}>
        <div className={styles['info-block']}>
          <span className={styles['info-title']}>Shipping address</span>
          <span className={shared['muted-text']}>{order.address}</span>
        </div>
        <div className={styles['info-block']}>
          <span className={styles['info-title']}>Payment &amp; delivery</span>
          <span className={shared['muted-text']}>{order.payment}</span>
          <span className={shared['muted-text']}>{order.delivery.title}</span>
        </div>
      </div>

      <div className={styles.summary}>
        <div className={styles['summary-line']}>
          <span className={shared['muted-text']}>Subtotal</span>
          <span>{formatRon(subtotal)}</span>
        </div>
        <div className={styles['summary-line']}>
          <span className={shared['muted-text']}>{order.delivery.title}</span>
          <span>{formatRon(order.delivery.price)}</span>
        </div>
        <hr className={shared.divider} />
        <div className={`${styles['summary-line']} ${styles.total}`}>
          <span>Total</span>
          <span>{formatRon(subtotal + order.delivery.price)}</span>
        </div>
      </div>
    </Modal>
  );
};

export default OrderDetailsModal;
