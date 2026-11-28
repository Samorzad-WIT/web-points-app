"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { pl } from "date-fns/locale";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

import { deleteUser, updateUserRole } from "@/actions/users";
import { DataTable } from "@/components/data-table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { User } from "@/types";

interface UsersTableProps {
  users: User[];
}

export function UsersTable({ users }: UsersTableProps) {
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  const handleRoleChange = async (
    userId: string,
    newRole: "user" | "moderator" | "admin",
  ) => {
    setIsLoading(userId);
    try {
      const result = await updateUserRole(userId, newRole);
      if (result.error === undefined) {
        toast.success("Rola użytkownika została zaktualizowana");
      } else {
        toast.error(result.error);
      }
    } catch {
      toast.error("Wystąpił błąd");
    } finally {
      setIsLoading(null);
    }
  };

  const handleDeleteUser = async () => {
    if (userToDelete === null) {
      return;
    }

    setIsLoading(userToDelete.id);
    try {
      const result = await deleteUser(userToDelete.id);
      if (result.error === undefined) {
        toast.success("Użytkownik został usunięty");
      } else {
        toast.error(result.error);
      }
    } catch {
      toast.error("Wystąpił błąd");
    } finally {
      setIsLoading(null);
      setUserToDelete(null);
    }
  };

  const columns: ColumnDef<User>[] = [
    {
      accessorKey: "name",
      header: "Użytkownik",
      cell: ({ row }) => {
        const user = row.original;
        return (
          <Link
            href={`/dashboard/hall-of-fame/${user.id}`}
            className="flex w-fit items-center gap-3 hover:opacity-80"
          >
            <Avatar className="size-8">
              <AvatarFallback>
                {(() => {
                  if (user.name != null) {
                    const parts = user.name.split(" ");
                    if (parts.length >= 2) {
                      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
                    }
                    return user.name.slice(0, 2).toUpperCase();
                  }
                  return user.email.slice(0, 2).toUpperCase();
                })()}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="font-medium">{user.name ?? "Brak nazwy"}</span>
            </div>
          </Link>
        );
      },
    },
    {
      accessorKey: "activityCount",
      header: "Liczba aktywności",
      cell: ({ row }) => {
        return <div>{row.original.activityCount}</div>;
      },
    },
    {
      accessorKey: "createdAt",
      header: "Dołączył",
      cell: ({ row }) => {
        return (
          <div className="text-muted-foreground text-sm">
            {format(row.getValue("createdAt"), "d MMM yyyy", { locale: pl })}
          </div>
        );
      },
    },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        data={users}
        searchKey="name"
        searchPlaceholder="Szukaj użytkownika..."
      />
    </>
  );
}
