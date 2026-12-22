"use client";

import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";

import { DataTable } from "@/components/data-table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export interface HallOfFameUser {
  id: string;
  name: string;
  createdAt: Date;
  activityCount: number;
}

interface UsersTableProps {
  users: HallOfFameUser[];
  termId?: string;
}

const dateFormatter = new Intl.DateTimeFormat("pl-PL", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Europe/Warsaw",
});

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
    termId === undefined ? "" : `?termId=${encodeURIComponent(termId)}`;
  const columns: ColumnDef<HallOfFameUser>[] = [
    {
      accessorKey: "name",
      header: "Użytkownik",
      cell: ({ row }) => {
        const user = row.original;
        const displayName = user.name.trim() === "" ? "Użytkownik" : user.name;
        return (
          <Link
            href={`/dashboard/hall-of-fame/${encodeURIComponent(user.id)}${termQuery}`}
            className="flex w-fit items-center gap-3 hover:opacity-80"
          >
            <Avatar className="size-8" aria-hidden="true">
              <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
            </Avatar>
            <span className="font-medium">{displayName}</span>
          </Link>
        );
      },
    },
    {
      accessorKey: "activityCount",
      header: "Liczba aktywności",
      cell: ({ row }) => (
        <span className="font-medium">{row.original.activityCount}</span>
      ),
    },
    {
      accessorKey: "createdAt",
      header: "Data dołączenia",
      cell: ({ row }) => (
        <span>{dateFormatter.format(row.original.createdAt)}</span>
      ),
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
