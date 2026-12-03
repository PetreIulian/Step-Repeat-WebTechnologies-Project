import React from "react";
import styles from "./Icon.module.css";

const Icon = ({ src, size, className = "" }) => (
  <span
    aria-hidden="true"
    className={`${styles.icon} ${className}`}
    style={{ width: size, height: size, WebkitMaskImage: `url("${src}")`, maskImage: `url("${src}")` }}
  />
);

export default Icon;
