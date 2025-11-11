"use client";

import React from "react";
import { useCart } from "./CartProvider";
import { Button } from "@/components/ui/button";
// icon not used here

export default function CartPanel() {
  const { items, removeItem, updateQty, clearCart } = useCart();
  const [loading, setLoading] = React.useState(false);

  const total = items.reduce((s, it) => s + (it.price ?? 0) * it.quantity, 0);

  const handleCheckout = async () => {
    if (items.length === 0) return;
    setLoading(true);
    try {
      const mod = await import("@/actions/order.action");
      const res = await mod.checkoutCart(items.map((it) => ({ menuId: it.menuId, quantity: it.quantity })));
      if (!res.ok) {
        try {
          const toastModule = await import("react-hot-toast");
          toastModule.default.error("Checkout failed: insufficient stock");
        } catch (e) {}
        return;
      }
      try {
        const toastModule = await import("react-hot-toast");
        toastModule.default.success("Checkout complete");
      } catch (e) {}
      clearCart();
    } catch (err) {
      console.error(err);
      try {
        const toastModule = await import("react-hot-toast");
        toastModule.default.error("Checkout failed");
      } catch (e) {}
    } finally {
      setLoading(false);
    }
  };

  if (!items || items.length === 0)
    return;

  return (
    <div className="fixed right-4 bottom-4 w-80 bg-background/90 border p-4 rounded shadow-lg">
      <div>
        <h3 className="font-medium mb-2">Cart</h3>
      </div>
      <div className="space-y-2 max-h-48 overflow-auto">
        {items.map((it) => (
          <div key={it.menuId} className="flex items-center justify-between">
            <div className="flex-1">
              <div className="font-medium">{it.name}</div>
              <div className="text-sm text-muted-foreground">
                {it.quantity} x {it.price ?? "-"}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                value={it.quantity}
                onChange={async (e) => {
                  const newQty = Math.max(1, Number(e.target.value) || 1);
                  try {
                    const mod = await import("@/actions/order.action");
                    const res = await mod.canAddMenuQuantity(it.menuId, newQty);
                    if (!res.ok) {
                      try {
                        const toastModule = await import("react-hot-toast");
                        toastModule.default.error("Cannot increase quantity: insufficient stock");
                      } catch (e) {}
                      return;
                    }
                    updateQty(it.menuId, newQty);
                  } catch (err) {
                    console.error(err);
                  }
                }}
                className="w-16 border rounded px-2 py-1"
              />
              <Button
                variant="destructive"
                onClick={() => removeItem(it.menuId)}
              >
                Remove
              </Button>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between">
        <div className="font-medium">Total</div>
        <div className="font-semibold">{total}</div>
      </div>
      <div className="mt-3 flex justify-end gap-2">
        <Button variant="secondary" onClick={() => clearCart()}>
          Clear
        </Button>
        <Button onClick={handleCheckout} disabled={loading}>
          {loading ? "Checking out..." : "Checkout"}
        </Button>
      </div>
    </div>
  );
}
