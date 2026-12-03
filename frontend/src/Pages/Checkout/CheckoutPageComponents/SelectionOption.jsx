import React from "react";
import Icon from "../../../Components/Icon/Icon.jsx";
import RadioIcon from "../../../Assets/Icons/Checkout/radio.svg";
import styles from "./SelectionOption.module.css";

const SelectionOption = ({ name, value, checked, onChange, icon, title, text, price }) => (
  <label className={`${styles['selection-option']} ${checked ? styles.selected : ""}`}>
    <input type="radio" name={name} value={value} className={styles['native-input']} checked={checked} onChange={onChange} />
    {checked ? <Icon src={RadioIcon} size={18} /> : <span className={styles['radio-empty']} />}
    <Icon src={icon} size={24} />
    <span className={styles['option-details']}>
      <span className={styles['option-title']}>{title}</span>
      <span className={styles['option-text']}>{text}</span>
    </span>
    {price !== undefined && <span className={styles['option-price']}>{price} RON</span>}
  </label>
);

export default SelectionOption;
