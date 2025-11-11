import { getMenu } from "@/actions/menu.action";
// import OrderForm from "@/components/OrderForm";
import React from "react";
import { CartProvider } from "@/components/cart/CartProvider";
import CartPanel from "@/components/cart/CartPanel";
import AddToCartButton from "@/components/cart/AddToCartButton";
import { ShoppingCart } from "lucide-react";

// Server component
export default async function OrderPage() {
  const menus = await getMenu();

  return (
    <CartProvider>
      <div className="p-4">
        <CartPanel />
        <h1 className="text-2xl font-semibold mb-4">Order Menu</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.isArray(menus) && menus.length > 0 ? (
          menus.map((m: any) => (
            <div key={m.id} className="border rounded-md p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-medium">{m.name}</h2>
                  <p className="text-sm text-muted-foreground">
                    Price: Rp. {m.price}
                  </p>
                </div>
              </div>
              <p className="mt-2 text-sm">Ingredients: {m.ingredientsId}</p>
              <div className="mt-4 flex items-center gap-2">
                {/* <OrderForm menuId={m.id} status={m.status} /> */}
                <AddToCartButton menu={{ id: m.id, name: m.name, price: m.price, status: m.status }} />
              </div>
            </div>
          ))
        ) : (
          <div>No menu items found.</div>
        )}
      </div>
      </div>
    </CartProvider>
  );
}
