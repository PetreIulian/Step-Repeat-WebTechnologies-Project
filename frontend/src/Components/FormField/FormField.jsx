import React from "react";
import Icon from "../Icon/Icon.jsx";
import ChevronDownIcon from "../../Assets/Icons/chevron-down.svg";
import styles from "./FormField.module.css";

const FormField = ({ label, options, ...controlProps }) => (
  <label className={styles['form-field']}>
    <span className={styles['field-label']}>{label}</span>
    {options ? (
      <span className={styles['select-wrapper']}>
        <select className={styles.input} {...controlProps}>
          {options.map((option) => <option key={option}>{option}</option>)}
        </select>
        <Icon src={ChevronDownIcon} size={16} className={styles['select-icon']} />
      </span>
    ) : (
      <input className={styles.input} {...controlProps} />
    )}
  </label>
);

export default FormField;
