import React, { useState } from "react";
import Icon from "../../../Components/Icon/Icon.jsx";
import { Link } from "react-router-dom";
import { useCart } from "../../../Context/CartContext.jsx";
import Checkbox from "../../../Components/Checkbox/Checkbox.jsx";
import ArrowRightIcon from "../../../Assets/Icons/Checkout/arrow-right.svg";
import LockIcon from "../../../Assets/Icons/Checkout/lock.svg";
import shared from "../../../Styles/Shared.module.css";
import styles from "./OrderSummary.module.css";

const OrderSummary = ({ delivery, isSubmitting, error }) => {
  const { cartItems, subtotal, totalItems } = useCart();
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const total = subtotal + delivery.price;

  return (
    <aside className={styles.summary}>
      <div className={styles['summary-heading']}>
        <h2 className={styles['summary-title']}>Your order</h2>
        <span className={shared['muted-text']}>{totalItems} items</span>
      </div>

      {cartItems.length === 0 ? (
        <p className={shared['muted-text']}>Your bag is empty. <Link to="/shop" className={shared['text-button']}>Go to shop</Link></p>
      ) : (
        cartItems.map((item) => (
          <React.Fragment key={item.id}>
            <div className={styles.product}>
              <img src={item.image} alt={item.name} className={styles['product-image']} />
              <div className={styles['product-details']}>
                <span className={styles['product-name']}>{item.name}</span>
                <span className={shared['small-muted']}>{item.variant}</span>
                <span className={styles['price-row']}>
                  <span className={styles['product-price']}>{item.price} RON</span>
                  <span className={shared['small-muted']}>Qty: {item.quantity}</span>
                </span>
              </div>
            </div>
            <hr className={shared.divider} />
          </React.Fragment>
        ))
      )}

      <div className={styles['price-breakdown']}>
        <div className={styles['summary-line']}>
          <span className={shared['muted-text']}>Subtotal</span>
          <span className={styles['summary-amount']}>{subtotal.toLocaleString()} RON</span>
        </div>
        <div className={styles['summary-line']}>
          <span className={shared['muted-text']}>{delivery.title}</span>
          <span className={styles['summary-amount']}>{delivery.price} RON</span>
        </div>
      </div>
      <hr className={shared.divider} />
      <div className={`${styles['summary-line']} ${styles['total-line']}`}>
        <span>Total</span>
        <span className={styles['total-amount']}>{total.toLocaleString()} RON</span>
      </div>
      <p className={shared['small-muted']}>All amounts are shown in RON.</p>

      <Checkbox checked={acceptedTerms} onChange={setAcceptedTerms}>I agree to the Terms &amp; Conditions and have read the Privacy Policy.</Checkbox>

      <button type="submit" className={styles['action-button']} disabled={!acceptedTerms || cartItems.length === 0 || isSubmitting}>
        {isSubmitting ? "Placing order…" : `Place order · ${total.toLocaleString()} RON`}
        <Icon src={ArrowRightIcon} size={18} />
      </button>
      {error && <p className={shared['form-error']} role="alert">{error}</p>}
      <p className={styles['payment-note']}>
        <Icon src={LockIcon} size={15} />
        Demo checkout · payment preview
      </p>
    </aside>
  );
};

export default OrderSummary;
