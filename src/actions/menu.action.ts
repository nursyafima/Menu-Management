"use server";

import { revalidatePath } from "next/cache";
import { getUserId } from "./user.action";
import { prisma } from "@/lib/prisma";
import { getMaterialById } from "./material.action";

export async function getMenu(searchParams?: string) {
  try {
    const currentUserId = await getUserId();
    const whereClause: any = {
      userId: currentUserId,
    };
    if (searchParams) {
      whereClause.name = { contains: searchParams, mode: "insensitive" };
    }

    const menuItems = await prisma.menu.findMany();
    return menuItems;
  } catch (error) {
    console.error("Error fetching menu items:", error);
    throw error;
  }
}

export async function getMenuById(id: string) {
  try {
    const menuItem = await prisma.menu.findUnique({
      where: { id },
    });
    return menuItem;
  } catch (error) {
    console.error("Error fetching menu item by id:", error);
    throw error;
  }
}

export async function editMenu(
  id: string,
  data: {
    name?: string;
    price?: number;
    ingredients?: string;
    userId?: string;
    status?: boolean;
  }
) {
  try {
    const ing = String(data.ingredients || "");
    const tokens = String(data.ingredients || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const ids = tokens.map((t) => (t.includes(":") ? t.split(":")[0] : t));

    const materials = await prisma.materials.findMany({
      where: { id: { in: ids } },
    });
    const ingredientsName = materials.map((m) => m.name).join(",");
    const ingCount = materials.map((m) => m.status).join(",");

    if (ingCount.includes("false")) {
      data.status = false;
    }

    if (!data.userId) {
      data.userId = await getUserId();
    }
    const updated = await prisma.menu.update({
      where: { id },
      data: {
        name: data.name,
        userId: data.userId,
        status: data.status || false,
        price: data.price,
        ingredients: ing,
        ingredientsId: ingredientsName,
        updatedAt: new Date(),
      },
    });
    revalidatePath("/menu");
    return updated;
  } catch (error) {
    console.error("Error editing menu:", error);
    throw error;
  }
}

export async function createMenu(data: {
  name: string;
  userId?: string;
  status?: boolean;
  price: number;
  ingredients: string;
}) {
  const tokens = String(data.ingredients || "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const ids = tokens.map((t) => (t.includes(":") ? t.split(":")[0] : t));

  // fetch materials in bulk
  const materials = await prisma.materials.findMany({
    where: { id: { in: ids } },
  });
  const ingredientsName = materials.map((m) => m.name).join(",");

  const countMenu = await getMenu();
  let newId = countMenu.length + 1;
  if (checkMenuIdExists(String(newId)) != null) {
    newId = countMenu.length + 2;
  }

  const ingCount = materials.map((m) => m.status).join(",");

  if (ingCount.includes("false")) {
    data.status = false;
  }
  try {
    if (!data.userId) {
      data.userId = await getUserId();
    }
    const created = await prisma.menu.create({
      data: {
        id: String(newId),
        name: data.name,
        userId: data.userId ?? "",
        status: data.status || false,
        price: data.price,
        ingredients: data.ingredients,
        ingredientsId: ingredientsName,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
    revalidatePath("/menu");
    return created;
  } catch (error) {
    console.error("Error creating menu:", error);
    throw error;
  }
}

export async function deleteMenu(id: string) {
  try {
    const currentUserId = await getUserId();
    if (!currentUserId) return;

    const deletedMaterial = await prisma.menu.delete({
      where: { id },
    });
    revalidatePath("/menu");
    return deletedMaterial;
  } catch (error) {
    console.error("Error deleting Menu:", error);
    throw error;
  }
}

async function checkMenuIdExists(menuId: string) {
  try {
    const menu = await prisma.menu.findUnique({
      where: {
        id: menuId,
      },
      select: {
        id: true,
      },
    });

    // If 'material' is not null, the record exists.
    return menu !== null;
  } catch (error) {
    console.error("Error checking menu ID existence:", error);
    return false;
  }
}
