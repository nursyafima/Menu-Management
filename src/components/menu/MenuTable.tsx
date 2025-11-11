"use client";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "../ui/button";
import { Plus, Search, SquarePen, Trash2 } from "lucide-react";
import { Input } from "../ui/input";
import Link from "next/link";
import { useState } from "react";
import { getMaterial } from "@/actions/material.action";
import { Skeleton } from "../ui/skeleton";
import CreateDialog from "./CreateDialog";
import EditDialog from "./EditDialog";
import DeleteDialog from "./DeleteDialog";
import { getMenu } from "@/actions/menu.action";

type Menu = Awaited<ReturnType<typeof getMenu>>;

interface InventoryTableProps {
  menus: Menu;
}
export default function TableDemo({ menus }: InventoryTableProps) {
  const [searchParam, setSearchParam] = useState("");
  if (!menus) {
    return (
      <div className="w-full space-y-4">
        <div className="flex items-center gap-2 py-4">
          <Skeleton className="h-10 w-full max-w-sm" />
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-10 w-32" />
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <Skeleton className="w-full h-4" />
              </TableHead>
              <TableHead>
                <Skeleton className="w-full h-4" />
              </TableHead>
              <TableHead>
                <Skeleton className="w-full h-4" />
              </TableHead>
              <TableHead>
                <Skeleton className="w-full h-4" />
              </TableHead>
              <TableHead>
                <Skeleton className="w-full h-4" />
              </TableHead>
              <TableHead className="text-right">
                <Skeleton className="w-full h-4" />
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell>
                  <Skeleton className="w-full h-4" />
                </TableCell>
                <TableCell>
                  <Skeleton className="w-full h-4" />
                </TableCell>
                <TableCell>
                  <Skeleton className="w-full h-4" />
                </TableCell>
                <TableCell>
                  <Skeleton className="w-full h-4" />
                </TableCell>
                <TableCell>
                  <Skeleton className="w-full h-4" />
                </TableCell>
                <TableCell className="text-right">
                  <Skeleton className="w-full h-4" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex items-center justify-between gap-2 py-4">
        <div className="relative max-w-sm w-full">
          <Input
            placeholder="Filter Materials..."
            className="pl-10"
            value={searchParam}
            onChange={(e) => setSearchParam(e.target.value)}
          />
          <Search className="absolute h-4 w-4 left-3 top-1/2 transform -translate-y-1/2" />
        </div>
        <div>
          {/* <Button variant="default" className="flex items-center gap-2" asChild>
            <Link href="/">
              <Plus className="w-4 h-4" />
              <span className="hidden lg:inline">Menu</span>
            </Link>
          </Button> */}
          <CreateDialog />
        </div>
      </div>
      <Table>
        {/* <TableCaption>A list of your recent invoices.</TableCaption> */}
        <TableHeader>
          <TableRow>
            <TableHead className="w-[100px] text-center">Id</TableHead>
            <TableHead className="text-center">Name</TableHead>
            <TableHead className="text-center">Ingredients</TableHead>
            <TableHead className="text-center">Status</TableHead>
            <TableHead className="text-center">Price</TableHead>
            <TableHead className="text-center">Edit</TableHead>
            <TableHead className="text-center">Delete</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {menus.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center py-6">
                No menus found.
              </TableCell>
            </TableRow>
          ) : (
            menus.map((menu) => (
              <TableRow key={menu.id}>
                <TableCell className="font-medium text-center">
                  {menu.id}
                </TableCell>
                <TableCell className="text-center">{menu.name}</TableCell>
                <TableCell className="text-center">{menu.ingredientsId}</TableCell>
                <TableCell className="text-center">
                  {menu.status ? "Available" : "Unavailable"}
                </TableCell>
                <TableCell className="text-center">Rp. {menu.price}</TableCell>
                <TableCell className="text-center">
                  {/* <Button variant="default" asChild>
                    <Link href="/">
                    <SquarePen className="w-4 h-4" />
                      <span className="hidden lg:inline">Edit</span>
                    </Link>
                  </Button> */}
                  <EditDialog menuId={menu} />
                </TableCell>
                <TableCell className="text-center">
                  <DeleteDialog menu={menu} />
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
