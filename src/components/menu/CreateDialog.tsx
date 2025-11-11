"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { createMenu } from "@/actions/menu.action";
import { getUserId } from "@/actions/user.action";
import { getMaterial } from "@/actions/material.action";
import {
  MultiSelect,
  MultiSelectTrigger,
  MultiSelectValue,
  MultiSelectContent,
  MultiSelectGroup,
  MultiSelectItem,
} from "../ui/multi-select";

export default function CreateMenuDialog() {
  const [formData, setFormData] = useState({
    name: "",
    price: 1000,
    stock: 1,
    userId: "",
    status: true,
    ingredients: [] as string[],
  });

  const [materialsList, setMaterialsList] = useState<Array<{ id: string; name: string }>>([]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const id = await getUserId();
        if (mounted && id) setFormData((p) => ({ ...p, userId: id }));
      } catch (err) {
        console.error("failed to get user id", err);
      }
      try {
        const mats = await getMaterial();
        if (mounted && Array.isArray(mats)) {
          setMaterialsList(mats.map((m: any) => ({ id: m.id, name: m.name })));
        }
      } catch (err) {
        console.error("failed to fetch materials", err);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleChange = (field: string, value: string | number | string[]) => {
    setFormData({ ...formData, [field]: value } as any);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("Name is required");
      return;
    }
    if (!formData.price || Number(formData.price) <= 0) {
      toast.error("Price must be greater than 0");
      return;
    }
    if (!formData.ingredients || formData.ingredients.length === 0) {
      toast.error("Please select at least one ingredient");
      return;
    }

    try {
      const payload = {
        name: formData.name,
        stock: formData.stock,
        price: formData.price,
        userId: formData.userId,
        status: formData.status,
        ingredients: formData.ingredients.join(","),
      };
      const created = await createMenu(payload);
      toast.success("Menu created");
      // reset
      setFormData({ name: "", price: 1, stock: 1, userId: formData.userId, status: true, ingredients: [] });
    } catch (err) {
      console.error("create menu error", err);
      toast.error("Failed to create menu");
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="default" className="ml-auto font-bold flex items-center gap-2" asChild>
          <span>
            <Plus className="w-4 h-4" />
            Create Menu
          </span>
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Create Menu</AlertDialogTitle>
          <AlertDialogDescription>Create a new menu item with ingredients.</AlertDialogDescription>
        </AlertDialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="py-3">
            <Label className="py-3" htmlFor="name">Name</Label>
            <Input id="name" value={formData.name} onChange={(e) => handleChange("name", e.target.value)} required />
          </div>
          <div className="py-3">
            <Label className="py-3" htmlFor="price">Price</Label>
            <Input id="price" type="number" value={formData.price} onChange={(e) => handleChange("price", Number(e.target.value))} required />
          </div>
          <div className="py-3">
            <Label className="py-3" htmlFor="ingredients">Ingredients</Label>
            <MultiSelect defaultValues={formData.ingredients} onValuesChange={(vals) => handleChange("ingredients", vals)}>
              <MultiSelectTrigger className="w-full">
                <MultiSelectValue placeholder="Select ingredients" />
              </MultiSelectTrigger>
              <MultiSelectContent>
                <MultiSelectGroup>
                  {materialsList.map((m) => (
                    <MultiSelectItem key={m.id} value={m.id} badgeLabel={m.name[0]}>
                      {m.name}
                    </MultiSelectItem>
                  ))}
                </MultiSelectGroup>
              </MultiSelectContent>
            </MultiSelect>
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction type="submit" disabled={formData.name.trim() === "" || formData.ingredients.length === 0}>
              Create
            </AlertDialogAction>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

