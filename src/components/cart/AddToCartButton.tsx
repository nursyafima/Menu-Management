"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { ShoppingCart } from "lucide-react";
import { useCart } from "./CartProvider";

export default function AddToCartButton({
  menu,
}: {
  menu: { id: string; name: string; price?: number; status?: boolean };
}) {
  const { addItem } = useCart();

  const handleAdd = () => {
    (async () => {
      if (menu.status === false) return;
      try {
        const mod = await import("@/actions/order.action");
        const res = await mod.canAddMenuQuantity(menu.id, 1);
        if (!res.ok) {
          try {
            const toast = (await import("react-hot-toast")).default;
            toast.error("Cannot add to cart: material out of stock");
          } catch (e) {}
          return;
        }
        addItem({ menuId: menu.id, name: menu.name, price: menu.price, quantity: 1, status: menu.status });
        // try to show toast if available
        import("react-hot-toast")
          .then((m) => m.default.success("Added to cart"))
          .catch(() => {});
      } catch (err) {
        console.error("addToCart check failed", err);
      }
    })();
  };

  return (
    <Button onClick={handleAdd} disabled={menu.status === false} className="flex items-center gap-2">
      <ShoppingCart className="w-4 h-4" />
      {menu.status === false ? "Unavailable" : "Add to cart"}
    </Button>
  );
}
