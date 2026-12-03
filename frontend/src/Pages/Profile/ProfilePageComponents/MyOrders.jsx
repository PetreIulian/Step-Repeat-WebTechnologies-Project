import React, { useEffect, useState } from "react";
import SectionCard from "../../../Components/SectionCard/SectionCard.jsx";
import Modal from "../../../Components/Modal/Modal.jsx";
import OrderRow from "./OrderRow.jsx";
import OrderDetailsModal from "./OrderDetailsModal.jsx";
import { fetchOrders } from "../../../Api/api.js";
import shared from "../../../Styles/Shared.module.css";

const RECENT_COUNT = 3;

const OrderList = ({ orders, onOpen }) => orders.map((order, index) => (
  <React.Fragment key={order.id}>
    {index > 0 && <hr className={shared.divider} />}
    <OrderRow order={order} onOpen={onOpen} />
  </React.Fragment>
));

const MyOrders = ({ userId }) => {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("loading"); // "loading" | "ready" | "error"
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    fetchOrders(userId)
      .then((list) => {
        setOrders(list);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, [userId]);

  const openOrder = (order) => {
    setShowAll(false);
    setSelectedOrder(order);
  };

  const content = {
    loading: <p className={shared['muted-text']}>Loading your orders…</p>,
    error: <p className={shared['form-error']}>Your orders could not be loaded. Is the API running?</p>,
    ready: orders.length === 0
      ? <p className={shared['muted-text']}>You have not placed any orders yet.</p>
      : <OrderList orders={orders.slice(0, RECENT_COUNT)} onOpen={openOrder} />,
  }[status];

  return (
    <SectionCard
      id="orders"
      title="My orders"
      action={orders.length > RECENT_COUNT && (
        <button type="button" className={shared['text-button']} onClick={() => setShowAll(true)}>View all orders</button>
      )}
    >
      {content}

      <Modal open={showAll} onClose={() => setShowAll(false)} title={`All orders (${orders.length})`} size="large">
        <OrderList orders={orders} onOpen={openOrder} />
      </Modal>

      <OrderDetailsModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
    </SectionCard>
  );
};

export default MyOrders;
