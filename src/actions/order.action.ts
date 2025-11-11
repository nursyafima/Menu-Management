"use server";

import { getUserId } from "./user.action";
import { prisma } from "@/lib/prisma";

type CanAddResult = {
  ok: boolean;
  shortages?: Array<{ id: string; name: string; stock: number; required: number }>;
};

/**
 * Check if a single menu can be added with the requested quantity.
 * This checks each material used by the menu to ensure stock >= quantity.
 */
export async function canAddMenuQuantity(menuId: string, quantity = 1): Promise<CanAddResult> {
  try {
    const menu = await prisma.menu.findUnique({ where: { id: menuId } });
    if (!menu) return { ok: false };

    const raw = String(menu.ingredientsId || "").trim();
    if (!raw) return { ok: false };
    const ids = raw.split(",").map((s) => s.trim()).filter(Boolean);
    if (ids.length === 0) return { ok: false };

    const materials = await prisma.materials.findMany({ where: { id: { in: ids } } });
    const shortages: CanAddResult["shortages"] = [];
    for (const m of materials) {
      const required = quantity; // assume 1 unit of each material per menu
      if (m.stock < required) {
        shortages.push({ id: m.id, name: m.name, stock: m.stock, required });
      }
    }
    if (shortages.length > 0) return { ok: false, shortages };
    return { ok: true };
  } catch (err) {
    console.error("canAddMenuQuantity error", err);
    return { ok: false };
  }
}

/**
 * Checkout for multiple cart items.
 * Aggregates required quantities per material across the cart, validates stock,
 * and then decrements stock in a single transaction. Returns ok or throws.
 */
export async function checkoutCart(items: Array<{ menuId: string; quantity: number }>) {
  if (!Array.isArray(items) || items.length === 0) return { ok: false };
  const userId = await getUserId();

  // Aggregate required quantities per material id
  const reqMap: Record<string, number> = {};
  const menuCache: Record<string, any> = {};
  for (const it of items) {
    const menu = await prisma.menu.findUnique({ where: { id: it.menuId } });
    if (!menu) throw new Error(`Menu not found: ${it.menuId}`);
    menuCache[it.menuId] = menu;
    const ids = String(menu.ingredientsId || "").split(",").map((s) => s.trim()).filter(Boolean);
    for (const id of ids) {
      reqMap[id] = (reqMap[id] || 0) + it.quantity; // 1 material unit per menu unit
    }
  }

  const materialIds = Object.keys(reqMap);
  if (materialIds.length === 0) throw new Error("No materials found for cart items");

  // Run a transaction to validate and decrement stocks atomically
  const result = await prisma.$transaction(async (tx) => {
    const materials = await tx.materials.findMany({ where: { id: { in: materialIds } } });
    const shortages: Array<{ id: string; name: string; stock: number; required: number }> = [];
    for (const m of materials) {
      const required = reqMap[m.id] || 0;
      if (m.stock < required) shortages.push({ id: m.id, name: m.name, stock: m.stock, required });
    }
    if (shortages.length > 0) {
      return { ok: false, shortages };
    }

    // perform updates
    const updates = materials.map((m) =>
      tx.materials.update({ where: { id: m.id }, data: { stock: m.stock - (reqMap[m.id] || 0) } })
    );
    await Promise.all(updates);

    // Log orders (or persist if you add an Order model)
    const orders = items.map((it) => ({ id: `order_${Date.now()}_${it.menuId}`, menuId: it.menuId, quantity: it.quantity, userId: userId ?? "", createdAt: new Date().toISOString() }));
    for (const o of orders) console.log("New order created:", o);

    return { ok: true, orders };
  });

  if (!result.ok) return result;
  return result;
}

// backward-compatible: single-item order
export async function createOrder(data: { menuId: string; quantity?: number }) {
  return checkoutCart([{ menuId: data.menuId, quantity: data.quantity ?? 1 }]);
}
