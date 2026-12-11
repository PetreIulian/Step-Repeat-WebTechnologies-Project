export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

async function send(path, method = "GET", body) {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    const reply = await response.json().catch(() => ({}));
    const error = new Error(reply.error || `Eroare server: ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.status === 204 ? null : response.json();
}

export const fetchSwiper = () => send("/swiper");
export const fetchQuestions = () => send("/questions");
export const fetchShop = () => send("/products");

export async function fetchProduct(id) {
  try {
    return await send(`/products/${id}`);
  } catch (error) {
    if (error.status !== 404) throw error;
    return send(`/swiper/${id}`);
  }
}

export const fetchReviews = (productId) => send(`/reviews?productId=${productId}`, "GET");
export const addReview = (review) => send("/reviews", "POST", review);
export const updateReview = (id, changes) => send(`/reviews/${id}`, "PATCH", changes);
export const deleteReview = (id) => send(`/reviews/${id}`, "DELETE");

export const fetchUser = (id) => send(`/users/${id}`, "GET");
export const fetchUsersByEmail = (email) => send(`/users?email=${encodeURIComponent(email)}`, "GET");
export const createUser = (user) => send("/users", "POST", user);
export const updateUser = (id, changes) => send(`/users/${id}`, "PATCH", changes);
export const deleteUser = (id) => send(`/users/${id}`, "DELETE");

export const fetchAddresses = (userId) => send(`/addresses?userId=${userId}`, "GET");
export const createAddress = (address) => send("/addresses", "POST", address);
export const updateAddress = (id, changes) => send(`/addresses/${id}`, "PATCH", changes);
export const deleteAddress = (id) => send(`/addresses/${id}`, "DELETE");

export const fetchOrders = (userId) => send(`/orders?userId=${userId}`).then((orders) => orders.reverse());
export const createOrder = (order) => send("/orders", "POST", order);
export const deleteOrder = (id) => send(`/orders/${id}`, "DELETE");
