import { Crown } from "lucide-react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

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

interface PageProps {
  searchParams: Promise<{ termId?: string }>;
}

export default async function HallOfFamePage({ searchParams }: PageProps) {
  const { termId } = await searchParams;

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session === null) {
    redirect("/login");
  }

  let effectiveTermId = termId;
  if (effectiveTermId === undefined || effectiveTermId === "") {
    const activeTerm = await prisma.term.findFirst({
      where: { isActive: true },
    });

    if (activeTerm === null) {
      const latestTerm = await prisma.term.findFirst({
        orderBy: { startDate: "desc" },
      });
      effectiveTermId = latestTerm?.id;
    } else {
      effectiveTermId = activeTerm.id;
    }
  }

  const termFilter =
    effectiveTermId === undefined ? undefined : { termId: effectiveTermId };

  const [usersData, activityCounts] = await Promise.all([
    prisma.user.findMany({
      select: {
        id: true,
        name: true,
        image: true,
        createdAt: true,
      },
    }),
    prisma.pointAssignment.groupBy({
      by: ["userId"],
      where: termFilter,
      _count: { id: true },
    }),
  ]);

  const activityCountMap = new Map<string, number>();
  for (const agg of activityCounts) {
    activityCountMap.set(agg.userId, agg._count.id);
  }

  const usersWithStats = usersData
    .map((user) => ({
      ...user,
      activityCount: activityCountMap.get(user.id) ?? 0,
    }))
    .toSorted(
      (a, b) =>
        b.activityCount - a.activityCount || a.name.localeCompare(b.name, "pl"),
    );

  return (
    <div className="space-y-6">
      <DashboardHeader
        heading="Hall of fame"
        text="Zobacz aktywności wszystkich członków samorządu!"
        icon={Crown}
      />
      <Card>
        <CardHeader>
          <CardTitle>Wszyscy użytkownicy</CardTitle>
          <CardDescription>
            Łącznie {usersWithStats.length} użytkowników w systemie
          </CardDescription>
        </CardHeader>
        <CardContent>
          <UsersTable users={usersWithStats} termId={termId} />
        </CardContent>
      </Card>
    </div>
  );
}
