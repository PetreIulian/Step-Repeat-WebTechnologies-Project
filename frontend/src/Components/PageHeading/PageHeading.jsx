import React from "react";
import Icon from "../Icon/Icon.jsx";
import { Link } from "react-router-dom";
import ChevronRightIcon from "../../Assets/Icons/chevron-right-small.svg";
import styles from "./PageHeading.module.css";

const PageHeading = ({ crumbs, title, subtitle, children }) => (
  <>
    <nav className={styles.breadcrumb} aria-label="Breadcrumb">
      {crumbs.map((crumb, index) => (
        <React.Fragment key={crumb.label}>
          {index > 0 && <Icon src={ChevronRightIcon} size={14} />}
          {crumb.to ? (
            <Link to={crumb.to}>{crumb.label}</Link>
          ) : (
            <span className={index === crumbs.length - 1 ? styles['breadcrumb-current'] : ""}>{crumb.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>

    <div className={styles['page-heading']}>
      <div className={styles.introduction}>
        <h1 className={styles['page-title']}>{title}</h1>
        <p className={styles['page-subtitle']}>{subtitle}</p>
      </div>
      <div className={styles['heading-action']}>{children}</div>
    </div>
  </>
);

export default PageHeading;
