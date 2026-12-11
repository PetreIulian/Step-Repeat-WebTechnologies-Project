import { useEffect, useState } from "react";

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
    }
  }, [key, value]);

  return [value, setValue];
};

export const describeVariant = (product) =>
  product.variant ?? [product.color, product.size && `Size ${product.size}`].filter(Boolean).join(" · ");
