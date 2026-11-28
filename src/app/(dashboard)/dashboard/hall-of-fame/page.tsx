import { Users } from "lucide-react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { getUsers } from "@/actions/users";
import { DashboardHeader } from "@/components/dashboard-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

import { UsersTable } from "./users-table";

export default async function UsersPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session?.user.role !== "admin" && session?.user.role !== "moderator") {
    redirect("/dashboard");
  }

  const { users } = await getUsers();
  const activityCounts = await prisma.pointAssignment.groupBy({
    by: ["userId"],
    orderBy: {
      ["userId"]: "asc",
    },
    _count: { id: true },
  });
  const statsMap = new Map(
    activityCounts.map((agg) => [
      agg.userId,
      {
        activityCount: agg._count.id,
      },
    ]),
  );

  const usersWithStats = users.map((user) => ({
    ...user,
    activityCount: statsMap.get(user.id)?.activityCount ?? 0,
  }));
  return (
    <div className="space-y-6">
      <DashboardHeader
        heading="Użytkownicy"
        text="Zobacz aktywności wszystkich członków samorządu!"
        icon={Users}
      />
      <Card>
        <CardHeader>
          <CardTitle>Wszyscy użytkownicy</CardTitle>
          <CardDescription>
            Łącznie {users.length} użytkowników w systemie
          </CardDescription>
        </CardHeader>
        <CardContent>
          <UsersTable users={usersWithStats} />
        </CardContent>
      </Card>
    </div>
  );
}
