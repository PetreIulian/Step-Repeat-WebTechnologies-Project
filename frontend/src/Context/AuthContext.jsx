import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import * as api from "../Api/api.js";

const withMessage = (status, message) => (error) => {
  throw error.status === status ? new Error(message) : error;
};

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(() => Boolean(api.getToken()));
  const [authModal, setAuthModal] = useState(null);

  const signOut = useCallback(() => {
    api.setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    api.setUnauthorizedHandler(signOut);
    if (!api.getToken()) return;
    api.fetchMe()
      .then(setUser)
      .catch((error) => {
        if (error.status === 401) signOut();
      })
      .finally(() => setIsLoading(false));
  }, [signOut]);

  const startSession = ({ token, user: account }) => {
    api.setToken(token);
    setUser(account);
    setAuthModal(null);
  };

  const signIn = async (email, password) =>
    startSession(await api.login(email, password).catch(withMessage(401, "Wrong email or password.")));

  const register = async ({ name, email, password }) =>
    startSession(await api.register(name, email, password).catch(withMessage(409, "An account with this email already exists.")));

  const updateProfile = async (changes) =>
    setUser(await api.updateMe(changes).catch(withMessage(409, "Another account already uses this email.")));

  const changePassword = (currentPassword, newPassword) =>
    api.updatePassword(currentPassword, newPassword).catch(withMessage(403, "The current password is not correct."));

  const deleteAccount = async () => {
    await api.deleteMe();
    signOut();
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, authModal, openAuth: setAuthModal, signIn, register, signOut, updateProfile, changePassword, deleteAccount }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
