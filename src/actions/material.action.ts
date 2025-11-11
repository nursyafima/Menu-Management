// import { tr } from "date-fns/locale";
"use server";
import { revalidatePath } from "next/cache";
import { getUserId } from "./user.action";
import { prisma } from "@/lib/prisma";

export async function getMaterial(searchParams?: string) {
  try {
    const currentUserId = await getUserId();
    const whereClause: any = {
      userId: currentUserId,
    };

    if (searchParams) {
      whereClause.name = { contains: searchParams, mode: "insensitive" };
    }

    const materials = await prisma.materials.findMany();
    // console.log("getMaterial: fetched", materials.length, "materials");
    // revalidatePath("/");
    return materials;
  } catch (error) {
    console.log("Error fetching material:", error);
    return [];
  }
}

export async function createMaterial(data: {
  name: string;
  stock: number;
  userId?: string;
  status?: boolean;
}) {
  const countMaterial = await getMaterial();
  let newId = countMaterial.length + 1;
  if (checkMaterialIdExists(String(newId)) != null) {
    newId = countMaterial.length + 2;
  }
  try {
    if (data.stock === 0 || (data.stock !== undefined && data.stock < 0)) {
      data.status = false;
    } else {
      data.status = true;
    }
    if (!data.userId) {
      data.userId = await getUserId();
    }
    const created = await prisma.materials.create({
      data: {
        id: String(newId),
        name: data.name,
        stock: data.stock,
        userId: data.userId ?? "",
        status: data.status,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
    try {
      revalidatePath("/materials");
    } catch (_) {}
    return created;
  } catch (err) {
    console.error("createMaterial error", err);
    throw err;
  }
}

export async function getMaterialById(id: string) {
  return await prisma.materials.findUnique({
    where: { id },
  });
}

export async function editMaterial(
  id: string,
  data: {
    name?: string;
    stock?: number;
    status?: boolean;
    userId?: string;
  }
) {
  if (data.stock === 0 || (data.stock !== undefined && data.stock < 0)) {
    data.status = false;
  }
  if (!data.userId) {
    data.userId = await getUserId();
  }
  try {
    const updated = await prisma.materials.update({
      where: { id },
      data: {
        name: data.name,
        stock: data.stock,
        status: data.status,
        userId: data.userId,
        updatedAt: new Date(),
      },
    });
    try {
      revalidatePath("/materials");
    } catch (_) {}
    return updated;
  } catch (err) {
    console.error("editMaterial error", err);
    throw err;
  }
}

export async function deleteMaterial(id: string) {
  try {
    const currentUserId = await getUserId();
    if (!currentUserId) return;

    const deletedMaterial = await prisma.materials.delete({
      where: { id },
    });
    revalidatePath("/materials");
    return deletedMaterial;
  } catch (error) {
    console.error("Error deleting Material:", error);
    throw error;
  }
}

async function checkMaterialIdExists(materialId: string) {
  try {
    const material = await prisma.materials.findUnique({
      where: {
        id: materialId,
      },
      select: {
        id: true,
      },
    });

    // If 'material' is not null, the record exists.
    return material !== null;
  } catch (error) {
    console.error("Error checking material ID existence:", error);
    return false;
  }
}
