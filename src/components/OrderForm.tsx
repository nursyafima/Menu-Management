// "use client";

// import React from "react";
// import { Button } from "./ui/button";

// export default function OrderForm({ menuId, status }: { menuId: string; status?: boolean }) {
//   const [qty, setQty] = React.useState(1);
//   const [loading, setLoading] = React.useState(false);

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);
//     try {
//       const { createOrder } = await import("@/actions/order.action");
//       const res = await createOrder({ menuId, quantity: qty });
//       try {
//         const toastModule = await import("react-hot-toast");
//         const toast = toastModule.default;
//         if (res?.ok) toast.success("Order placed");
//         else toast.error("Failed to place order");
//       } catch (e) {
//         // ignore toast import errors
//       }
//     } catch (err) {
//       console.error(err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <form onSubmit={handleSubmit} className="flex items-center gap-2">
//       <input
//         type="number"
//         min={1}
//         value={qty}
//         onChange={(e) => setQty(Number(e.target.value))}
//         className="w-20 border rounded px-2 py-1"
//       />
//       <Button type="submit" disabled={loading || status === false} className="px-3 py-1 rounded">
//         {loading ? "Ordering..." : status === false ? "Unavailable" : "Order"}
//       </Button>
//     </form>
//   );
// }
