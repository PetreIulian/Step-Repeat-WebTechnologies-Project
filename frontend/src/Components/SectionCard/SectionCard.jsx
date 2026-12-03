import React from "react";
import styles from "./SectionCard.module.css";

const SectionCard = ({ as: Tag = "section", step, title, action, compact = false, children, ...props }) => (
  <Tag className={`${styles.card} ${compact ? styles.compact : ""}`} {...props}>
    <div className={styles['section-heading']}>
      {step && <span className={styles.step}>{step}</span>}
      <h2 className={styles['section-title']}>{title}</h2>
      {action}
    </div>
    {children}
  </Tag>
);

export default SectionCard;
