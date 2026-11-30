"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { pl } from "date-fns/locale";
import Link from "next/link";

import { DataTable } from "@/components/data-table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { User } from "@/types";

type HallOfFameUser = User & { activityCount: number };

interface UsersTableProps {
  users: HallOfFameUser[];
}

export function UsersTable({ users }: UsersTableProps) {
  const columns: ColumnDef<HallOfFameUser>[] = [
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
      header: () => <div className="text-center">Liczba aktywności</div>,
      cell: ({ row }) => {
        return <div className="text-center">{row.original.activityCount}</div>;
      },
    },
    {
      accessorKey: "createdAt",
      header: () => <div className="text-center">Dołączył</div>,
      cell: ({ row }) => {
        return (
          <div className="text-muted-foreground text-center text-sm">
            {format(row.getValue("createdAt"), "d MMM yyyy", { locale: pl })}
          </div>
        );
      },
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={users}
      searchKey="name"
      searchPlaceholder="Szukaj użytkownika..."
    />
  );
}
