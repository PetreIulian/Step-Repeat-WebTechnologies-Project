import React from "react";
import SectionCard from "../../../Components/SectionCard/SectionCard.jsx";
import SelectionOption from "./SelectionOption.jsx";
import shared from "../../../Styles/Shared.module.css";

const DeliveryMethod = ({ options, selectedId, onSelect }) => (
  <SectionCard step="03" title="Delivery method" compact>
    {options.map((option) => (
      <SelectionOption key={option.id} name="delivery" value={option.id} checked={selectedId === option.id} onChange={() => onSelect(option.id)} {...option} />
    ))}
    <p className={shared.note}>Demo options and delivery fees. Availability and timing are confirmed when ordering.</p>
  </SectionCard>
);

export default DeliveryMethod;
