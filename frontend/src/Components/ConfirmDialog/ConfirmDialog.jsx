import React from "react";
import Modal from "../Modal/Modal.jsx";
import shared from "../../Styles/Shared.module.css";

const ConfirmDialog = ({ open, title, message, confirmLabel, danger = false, onConfirm, onCancel }) => (
  <Modal open={open} onClose={onCancel} title={title} size="small">
    <p className={shared['muted-text']}>{message}</p>
    <div className={shared['modal-actions']}>
      <button type="button" className={shared['secondary-button']} onClick={onCancel}>Cancel</button>
      <button type="button" className={danger ? shared['danger-button'] : shared['primary-button']} onClick={onConfirm}>{confirmLabel}</button>
    </div>
  </Modal>
);

export default ConfirmDialog;
