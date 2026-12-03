import React, { useState } from "react";
import SectionCard from "../../../Components/SectionCard/SectionCard.jsx";
import FormField from "../../../Components/FormField/FormField.jsx";
import SelectionOption from "./SelectionOption.jsx";
import Checkbox from "../../../Components/Checkbox/Checkbox.jsx";
import CreditCardIcon from "../../../Assets/Icons/Checkout/credit-card.svg";
import BanknoteIcon from "../../../Assets/Icons/Checkout/banknote.svg";
import shared from "../../../Styles/Shared.module.css";

const PaymentMethod = () => {
  const [payment, setPayment] = useState("card");
  const [sameBilling, setSameBilling] = useState(true);

  return (
    <SectionCard step="04" title="Payment method" compact>
      <SelectionOption name="payment" value="card" checked={payment === "card"} onChange={() => setPayment("card")} icon={CreditCardIcon} title="Credit or debit card" text="Enter your card details below" />
      {payment === "card" && (
        <>
          <FormField label="Cardholder name *" name="cardholder" autoComplete="cc-name" placeholder="Alex Morgan" required />
          <FormField label="Card number *" name="cardNumber" autoComplete="cc-number" inputMode="numeric" pattern="[0-9 ]{13,23}" title="13 to 19 digits" placeholder="1234  5678  9012  3456" required />
          <div className={shared.row}>
            <FormField label="Expiry date *" name="expiry" autoComplete="cc-exp" pattern="(0[1-9]|1[0-2]) ?/ ?[0-9]{2}" title="MM / YY" placeholder="MM / YY" required />
            <FormField label="Security code *" name="cvc" autoComplete="cc-csc" inputMode="numeric" pattern="[0-9]{3,4}" title="3 or 4 digits" placeholder="CVC" required />
          </div>
        </>
      )}
      <SelectionOption name="payment" value="cash" checked={payment === "cash"} onChange={() => setPayment("cash")} icon={BanknoteIcon} title="Cash on delivery" text="Pay the courier when your order arrives" />
      <Checkbox checked={sameBilling} onChange={setSameBilling}>Billing address is the same as my shipping address</Checkbox>
    </SectionCard>
  );
};

export default PaymentMethod;
