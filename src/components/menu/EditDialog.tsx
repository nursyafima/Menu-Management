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
import { Plus, Sprout, SquarePen } from "lucide-react";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { useState, useEffect } from "react";
import { Textarea } from "../ui/textarea";
import toast from "react-hot-toast";
import {
  createMaterial,
  editMaterial,
  getMaterialById,
  getMaterial,
} from "@/actions/material.action";
import { getUserId } from "@/actions/user.action";
import { editMenu, getMenuById } from "@/actions/menu.action";
import {
  MultiSelect,
  MultiSelectTrigger,
  MultiSelectValue,
  MultiSelectContent,
  MultiSelectGroup,
  MultiSelectItem,
} from "../ui/multi-select";
// import ImageUpload from "./ImageUpload";

type Menu = Awaited<ReturnType<typeof getMenuById>>;

interface EditDialogProps {
  menuId: Menu;
}

export default function EditDialog({ menuId }: EditDialogProps) {
  const [formData, setFormData] = useState({
    name: menuId?.name.trim() || "",
    userId: menuId?.userId || "",
    status: menuId?.status || true,
    id: menuId?.id,
    price: menuId?.price || 1,
    ingredients: (menuId as any)?.ingredients ?? [] as string[],
  });

  const [materialsList, setMaterialsList] = useState<Array<{ id: string; name: string }>>([]);

  

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const id = await getUserId();
        if (mounted && id) {
          setFormData((p) => ({ ...p, userId: id }));
        }
        // fetch materials for multi-select
        try {
          const mats = await getMaterial();
          if (mounted && Array.isArray(mats)) {
            setMaterialsList(mats.map((m: any) => ({ id: m.id, name: m.name })));
          }
        } catch (err) {
          console.error("failed to fetch materials for multi-select", err);
        }
      } catch (err) {
        console.error("failed to get user id", err);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleChange = (field: string, value: string | number) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("Name is required");
      return;
    }
    try {
      const id = menuId?.id ?? formData.id;
      if (!id) {
        toast.error("Invalid menu id");
        return;
      }
      const payload = {
        name: formData.name,
        price: formData.price,
        userId: formData.userId,
        status: formData.status,
        ingredients: formData.ingredients,
      };
      const newMenu = await editMenu(id, payload);
      toast.success("Menu Edited");
    } catch (error) {
      toast.error("Failed to Edit Menu");
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="default" asChild>
          <span>
            <SquarePen className="w-4 h-4" />
            Edit
          </span>
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Edit Menus</AlertDialogTitle>
          <AlertDialogDescription>
            Fill out the form below to edit an existing menu in your inventory.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="">
            <div>
              <Label className="py-5" htmlFor="name">
                Name
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="Enter name"
                required
                value={formData.name}
                onChange={(e) => handleChange("name", e.target.value)}
              />
            </div>
          </div>
          <div className="">
            <div>
              <Label className="py-5" htmlFor="price">
                Price
              </Label>
              <Input
                id="price"
                type="number"
                placeholder="Enter price quantity"
                value={formData.price}
                onChange={(e) => handleChange("price", Number(e.target.value))}
              />
              {/* <Input id="userId" className="hidden" value={currentUserId}></Input> */}
            </div>
          </div>

          <div className="pb-5">
            <div>
              <Label className="py-5" htmlFor="ingredients">
                Ingredients
              </Label>
              <MultiSelect
                defaultValues={formData.ingredients}
                onValuesChange={(vals) =>
                  setFormData((p) => ({ ...p, ingredients: vals }))
                }
              >
                <MultiSelectTrigger className="w-full">
                  <MultiSelectValue
                    placeholder="Select Ingredients"
                    clickToRemove={false}
                  />
                </MultiSelectTrigger>
                <MultiSelectContent>
                  <MultiSelectGroup>
                    {materialsList.map((m) => (
                      <MultiSelectItem key={m.id} value={m.id}>
                        {m.name}
                      </MultiSelectItem>
                    ))}
                  </MultiSelectGroup>
                </MultiSelectContent>
              </MultiSelect>
            </div>
          </div>
          {/*Image Upload*/}
          {/* <div className="py-5">
          <ImageUpload
            endpoint="postImage"
            value={formData.imageUrl}
            onChange={(url) => {
              handleChange("imageUrl", url);
            }}
          />
          </div> */}

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              type="submit"
              disabled={formData.name.trim() === ""}
            >
              Submit
            </AlertDialogAction>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
