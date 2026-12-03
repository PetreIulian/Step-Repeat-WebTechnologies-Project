import React, { createContext, useContext, useEffect, useState } from "react";
import { fetchUser, fetchUsersByEmail, createUser, updateUser, deleteUser, fetchAddresses, deleteAddress, fetchOrders, deleteOrder } from "../Api/api.js";

const SESSION_KEY = "userId";

const readSession = () => {
  try {
    return localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
};

const writeSession = (id) => {
  try {
    if (id) localStorage.setItem(SESSION_KEY, id);
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    // storage blocked (private mode): the session just lasts until reload
  }
};

// SHA-256 of salt + password, so db.json never holds a password in plain text
const hashPassword = async (password, salt) => {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(salt + password));
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
};

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(() => Boolean(readSession()));
  const [authModal, setAuthModal] = useState(null); // "signin" | "register" | null

  useEffect(() => {
    const id = readSession();
    if (!id) return;
    fetchUser(id)
      .then(setUser)
      .catch(() => writeSession(null))
      .finally(() => setIsLoading(false));
  }, []);

  const startSession = (account) => {
    writeSession(account.id);
    setUser(account);
    setAuthModal(null);
  };

  const signIn = async (email, password) => {
    const [account] = await fetchUsersByEmail(email.trim().toLowerCase());
    if (!account || account.passwordHash !== await hashPassword(password, account.salt)) {
      throw new Error("Wrong email or password.");
    }
    startSession(account);
  };

  const register = async ({ firstName, lastName, email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await fetchUsersByEmail(normalizedEmail);
    if (existing.length > 0) throw new Error("An account with this email already exists.");
    const salt = crypto.randomUUID();
    const account = await createUser({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: normalizedEmail,
      phone: "",
      memberSince: new Date().toISOString(),
      newsletter: false,
      salt,
      passwordHash: await hashPassword(password, salt),
    });
    startSession(account);
  };

  const signOut = () => {
    writeSession(null);
    setUser(null);
  };

  const updateProfile = async (changes) => setUser(await updateUser(user.id, changes));

  const changePassword = async (currentPassword, newPassword) => {
    if (user.passwordHash !== await hashPassword(currentPassword, user.salt)) {
      throw new Error("The current password is not correct.");
    }
    const salt = crypto.randomUUID();
    setUser(await updateUser(user.id, { salt, passwordHash: await hashPassword(newPassword, salt) }));
  };

  // json-server has no cascade delete, so the user's addresses and orders go first
  const deleteAccount = async () => {
    const [addresses, orders] = await Promise.all([fetchAddresses(user.id), fetchOrders(user.id)]);
    await Promise.all([...addresses.map((address) => deleteAddress(address.id)), ...orders.map((order) => deleteOrder(order.id))]);
    await deleteUser(user.id);
    signOut();
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, authModal, openAuth: setAuthModal, signIn, register, signOut, updateProfile, changePassword, deleteAccount }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
