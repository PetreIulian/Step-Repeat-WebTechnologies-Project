import { useEffect, useState } from "react";

// useState that is also kept in localStorage, so it survives a page reload.
// Storage can be blocked (private mode): then it behaves like a plain useState.
export const useStoredState = (key, initialValue) => {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // storage full or blocked: keep the value in memory only
    }
  }, [key, value]);

  return [value, setValue];
};

// "Black · Size 8" from what the shop and swiper products carry
export const describeVariant = (product) =>
  product.variant ?? [product.color, product.size && `Size ${product.size}`].filter(Boolean).join(" · ");
