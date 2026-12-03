import React from "react";
import Icon from "../../../Components/Icon/Icon.jsx";
import CheckIcon from "../../../Assets/Icons/Checkout/check.svg";
import styles from "./CheckoutProgress.module.css";

const STAGES = ["Shopping bag", "Details & payment", "Confirmation"];

// `step` is the current stage, counted from 1
const CheckoutProgress = ({ step }) => (
  <ol className={styles.progress}>
    {STAGES.map((stage, index) => {
      const number = index + 1;
      const isDone = number < step;
      const isCurrent = number === step;
      return (
        <React.Fragment key={stage}>
          {index > 0 && <li className={styles['progress-divider']} aria-hidden="true" />}
          <li
            className={`${styles['progress-stage']} ${isCurrent ? styles.current : ""} ${number > step ? styles.upcoming : ""}`}
            aria-current={isCurrent ? "step" : undefined}
          >
            <span className={`${styles['stage-marker']} ${isDone ? styles.completed : ""} ${isCurrent ? styles.active : ""}`}>
              {isDone ? <Icon src={CheckIcon} size={15} /> : number}
            </span>
            {stage}
          </li>
        </React.Fragment>
      );
    })}
  </ol>
);

export default CheckoutProgress;
