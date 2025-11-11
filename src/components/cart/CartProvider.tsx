"use client";

import React from "react";

export type CartItem = {
  menuId: string;
  name: string;
  price?: number;
  quantity: number;
  status?: boolean;
};

type CartContextValue = {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (menuId: string) => void;
  updateQty: (menuId: string, qty: number) => void;
  clearCart: () => void;
};

const CartContext = React.createContext<CartContextValue | null>(null);

const CART_KEY = "app_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<CartItem[]>([]);

  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch (e) {
      console.error("Failed to load cart", e);
    }
  }, []);

  React.useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch (e) {
      console.error("Failed to persist cart", e);
    }
  }, [items]);

  const addItem = (item: CartItem) => {
    setItems((prev) => {
      const found = prev.find((p) => p.menuId === item.menuId);
      if (found) {
        return prev.map((p) => (p.menuId === item.menuId ? { ...p, quantity: p.quantity + item.quantity } : p));
      }
      return [...prev, item];
    });
  };

  const removeItem = (menuId: string) => setItems((prev) => prev.filter((p) => p.menuId !== menuId));

  const updateQty = (menuId: string, qty: number) =>
    setItems((prev) => prev.map((p) => (p.menuId === menuId ? { ...p, quantity: qty } : p)));

  const clearCart = () => setItems([]);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQty, clearCart }}>{children}</CartContext.Provider>
  );
}

export function useCart() {
  const ctx = React.useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
