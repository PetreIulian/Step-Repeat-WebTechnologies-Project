import React from "react";
import Icon from "../Icon/Icon.jsx";
import CheckSmallIcon from "../../Assets/Icons/Checkout/check-small.svg";
import styles from "./Checkbox.module.css";

const Checkbox = ({ name, checked, onChange, children }) => (
  <label className={styles['checkbox-option']}>
    <input type="checkbox" name={name} className={styles['native-input']} checked={checked} onChange={(e) => onChange(e.target.checked)} />
    <span className={`${styles.checkbox} ${checked ? styles.checked : ""}`}>
      {checked && <Icon src={CheckSmallIcon} size={13} />}
    </span>
    <span>{children}</span>
  </label>
);

export default Checkbox;
