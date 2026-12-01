"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { pl } from "date-fns/locale";

import { DataTable } from "@/components/data-table";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export interface HallOfFameAssignment {
  id: string;
  notes: string | null;
  createdAt: Date;
  activity: {
    id: string;
    name: string;
  };
}

interface PointsTableProps {
  assignments: HallOfFameAssignment[];
}

export function PointsTable({ assignments }: PointsTableProps) {
  const columns: ColumnDef<HallOfFameAssignment>[] = [
    {
      id: "activity",
      accessorFn: (row) => row.activity.name,
      header: "Aktywność",
      cell: ({ row }) => {
        const assignment = row.original;
        return (
          <div className="flex max-w-xs flex-col">
            <span className="font-medium">{assignment.activity.name}</span>
          </div>
        );
      },
    },
    {
      id: "description",
      accessorFn: (row) => row.notes ?? "",
      header: "Opis",
      cell: ({ row }) => {
        const assignment = row.original;
        return (
          <div className="flex max-w-lg">
            {assignment.notes === null || assignment.notes === "" ? null : (
              <Popover>
                <PopoverTrigger
                  openOnHover
                  closeDelay={150}
                  className="text-muted-foreground block w-full cursor-pointer text-left text-xs"
                >
                  <span className="line-clamp-1">{assignment.notes}</span>
                </PopoverTrigger>
                <PopoverContent
                  align="start"
                  className="max-h-64 w-80 overflow-y-auto break-words whitespace-pre-wrap"
                >
                  {assignment.notes}
                </PopoverContent>
              </Popover>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "createdAt",
      header: "Data",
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
      data={assignments}
      searchKey="activity"
      searchPlaceholder="Szukaj aktywności..."
    />
  );
}
