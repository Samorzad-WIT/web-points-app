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

interface Assignment {
  id: string;
  points: number;
  notes: string | null;
  createdAt: Date;
  user: {
    id: string;
    name: string | null;
    email: string;
  };
  activity: {
    id: string;
    name: string;
  };
  assignedBy: {
    id: string;
    name: string | null;
    email: string;
  };
}

interface PointsTableProps {
  assignments: Assignment[];
}

export function PointsTable({ assignments }: PointsTableProps) {
  const columns: ColumnDef<Assignment>[] = [
    {
      id: "activity",
      accessorFn: (row) => row.activity.name,
      header: () => <div className="text-center">Aktywność</div>,
      cell: ({ row }) => {
        const assignment = row.original;
        return (
          <div className="flex flex-col text-center">
            <span className="font-medium">{assignment.activity.name}</span>
          </div>
        );
      },
    },
    {
      id: "description",
      accessorFn: (row) => row.assignedBy.name ?? row.assignedBy.email,
      header: () => <div className="mx-auto text-center">Opis</div>,
      cell: ({ row }) => {
        const assignment = row.original;
        return (
          <div className="mx-auto flex max-w-sm text-center">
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
                  className="max-h-64 overflow-y-auto break-words whitespace-pre-wrap"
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
            {format(row.getValue("createdAt"), "d MMM yyyy", { locale: pl })}
          </div>
        );
      },
    },
  ];

  return <DataTable columns={columns} data={assignments} />;
}
