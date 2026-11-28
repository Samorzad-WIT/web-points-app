"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { pl } from "date-fns/locale";
import { MoreHorizontal, Trash } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { deletePointAssignment } from "@/actions/points";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Spinner } from "@/components/ui/spinner";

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
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const [assignmentToDelete, setAssignmentToDelete] =
    useState<Assignment | null>(null);

  const handleDelete = async () => {
    if (assignmentToDelete === null) {
      return;
    }

    setIsLoading(assignmentToDelete.id);
    try {
      const result = await deletePointAssignment(assignmentToDelete.id);
      if (result.error === undefined) {
        toast.success("Przydzielenie punktów zostało usunięte");
      } else {
        toast.error(result.error);
      }
    } catch {
      toast.error("Wystąpił błąd");
    } finally {
      setIsLoading(null);
      setAssignmentToDelete(null);
    }
  };

  const columns: ColumnDef<Assignment>[] = [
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
      accessorFn: (row) => row.assignedBy.name ?? row.assignedBy.email,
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

  return (
    <>
      <DataTable columns={columns} data={assignments} />
    </>
  );
}
