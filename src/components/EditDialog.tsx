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
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { useState, useEffect } from "react";
import { Textarea } from "./ui/textarea";
import toast from "react-hot-toast";
import { createMaterial, editMaterial, getMaterialById } from "@/actions/material.action";
import { getUserId } from "@/actions/user.action";
// import ImageUpload from "./ImageUpload";

type Material = Awaited<ReturnType<typeof getMaterialById>>;

interface EditDialogProps {
  materialId: Material;
}

export default function EditDialog({ materialId }: EditDialogProps) {
  const [formData, setFormData] = useState({
    name: materialId?.name.trim() || "",
    stock: materialId?.stock || 1,
    userId: materialId?.userId || "",
    status: materialId?.status || true,
    id: materialId?.id,
  });

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const id = await getUserId();
        if (mounted && id) {
          setFormData((p) => ({ ...p, userId: id }));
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
      const id = materialId?.id ?? formData.id;
      if (!id) {
        toast.error("Invalid material id");
        return;
      }
      const newMaterial = await editMaterial(id, formData);
      toast.success("Material Edited");
    } catch (error) {
      toast.error("Failed to Edit Material");
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          variant="default"
          asChild
        >
          <span>
            <SquarePen className="w-4 h-4" />
            Edit
          </span>
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Edit Materials</AlertDialogTitle>
          <AlertDialogDescription>
            Fill out the form below to edit an existing material in your inventory.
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
          <div className="pb-5">
            <div>
              <Label className="py-5" htmlFor="stock">
                Stock
              </Label>
              <Input
                id="stock"
                type="number"
                placeholder="Enter stock quantity"
                value={formData.stock}
                onChange={(e) => handleChange("stock", Number(e.target.value))}
              />
              {/* <Input id="userId" className="hidden" value={currentUserId}></Input> */}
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
              <AlertDialogAction type="submit" disabled={formData.name.trim() === ""}>
                Submit
              </AlertDialogAction>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
