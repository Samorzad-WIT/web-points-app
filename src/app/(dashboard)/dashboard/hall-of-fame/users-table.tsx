"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { pl } from "date-fns/locale";
import Link from "next/link";

import { DataTable } from "@/components/data-table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export interface HallOfFameUser {
  id: string;
  name: string;
  image: string | null;
  createdAt: Date;
  activityCount: number;
}

interface UsersTableProps {
  users: HallOfFameUser[];
  termId?: string;
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter((part) => part.length > 0);

  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return "UŻ";
}

export function UsersTable({ users, termId }: UsersTableProps) {
  const termQuery =
    termId !== undefined && termId !== ""
      ? `?termId=${encodeURIComponent(termId)}`
      : "";

  const columns: ColumnDef<HallOfFameUser>[] = [
    {
      accessorKey: "name",
      header: "Użytkownik",
      cell: ({ row }) => {
        const user = row.original;
        const displayName = user.name.trim() === "" ? "Brak nazwy" : user.name;

        return (
          <Link
            href={`/dashboard/hall-of-fame/${user.id}${termQuery}`}
            className="flex w-fit items-center gap-3 hover:opacity-80"
          >
            <Avatar className="size-8">
              <AvatarImage src={user.image ?? ""} alt={displayName} />
              <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="font-medium">{displayName}</span>
            </div>
          </Link>
        );
      },
    },
    {
      accessorKey: "activityCount",
      header: "Liczba aktywności",
      cell: ({ row }) => {
        return <div className="font-medium">{row.original.activityCount}</div>;
      },
    },
    {
      accessorKey: "createdAt",
      header: "Dołączył",
      cell: ({ row }) => {
        return (
          <div className="text-muted-foreground text-sm">
            {format(row.original.createdAt, "d MMM yyyy", { locale: pl })}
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
