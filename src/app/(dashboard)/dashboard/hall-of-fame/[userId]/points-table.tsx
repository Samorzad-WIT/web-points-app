"use client";

import type { ColumnDef } from "@tanstack/react-table";

import { DataTable } from "@/components/data-table";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export interface HallOfFameAssignment {
  id: string;
  createdAt: Date;
  activity: { name: string; description: string | null };
}

interface PointsTableProps {
  assignments: HallOfFameAssignment[];
}

const dateFormatter = new Intl.DateTimeFormat("pl-PL", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Europe/Warsaw",
});

const columns: ColumnDef<HallOfFameAssignment>[] = [
  {
    id: "activity",
    accessorFn: (row) => row.activity.name,
    header: "Aktywność",
    cell: ({ row }) => (
      <span className="font-medium">{row.original.activity.name}</span>
    ),
  },
  {
    id: "description",
    accessorFn: (row) => row.activity.description ?? "",
    header: "Opis",
    cell: ({ row }) => {
      const description = row.original.activity.description?.trim();
      return description === undefined || description === "" ? null : (
        <Popover>
          <PopoverTrigger
            openOnHover
            closeDelay={150}
            className="text-muted-foreground block w-full cursor-pointer text-left text-xs"
          >
            <span className="line-clamp-1">{description}</span>
          </PopoverTrigger>
          <PopoverContent
            align="start"
            className="max-h-64 w-80 overflow-y-auto break-words whitespace-pre-wrap"
          >
            {description}
          </PopoverContent>
        </Popover>
      );
    },
  },
  {
    accessorKey: "createdAt",
    header: "Data",
    cell: ({ row }) => (
      <span>{dateFormatter.format(row.original.createdAt)}</span>
    ),
  },
];

export function PointsTable({ assignments }: PointsTableProps) {
  return (
    <DataTable
      columns={columns}
      data={assignments}
      searchKey="activity"
      searchPlaceholder="Szukaj aktywności..."
    />
  );
}
