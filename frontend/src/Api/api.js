export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

const TOKEN_KEY = "token";

export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

export const setToken = (token) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
  }
};

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler;
};

async function send(path, method = "GET", body) {
  const token = getToken();
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    if (response.status === 401 && token && !path.startsWith("/auth/")) onUnauthorized();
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

export const login = (email, parola) => send("/auth/login", "POST", { email, parola });
export const register = (nume, email, parola) => send("/auth/register", "POST", { nume, email, parola });
export const fetchMe = () => send("/auth/me");

export const updateMe = (changes) => send("/users/me", "PATCH", changes);
export const updatePassword = (parolaCurenta, parolaNoua) => send("/users/me/password", "PATCH", { parolaCurenta, parolaNoua });
export const deleteMe = () => send("/users/me", "DELETE");

export const fetchAddresses = () => send("/addresses");
export const createAddress = (address) => send("/addresses", "POST", address);
export const updateAddress = (id, changes) => send(`/addresses/${id}`, "PATCH", changes);
export const deleteAddress = (id) => send(`/addresses/${id}`, "DELETE");

export const fetchOrders = () => send("/orders").then((orders) => orders.reverse());
export const createOrder = (order) => send("/orders", "POST", order);
