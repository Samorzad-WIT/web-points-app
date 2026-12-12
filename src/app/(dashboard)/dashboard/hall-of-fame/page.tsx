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
import { resolveEffectiveTermId } from "@/lib/resolve-effective-term-id";

import { UsersTable } from "./users-table";

interface PageProps {
  searchParams: Promise<{ termId?: string | string[] }>;
}

export default async function HallOfFamePage({ searchParams }: PageProps) {
  const { termId } = await searchParams;
  const session = await auth.api.getSession({ headers: await headers() });
  if (session === null) {
    redirect("/login");
  }

  const effectiveTermId = await resolveEffectiveTermId(termId);
  const activityCounts = await prisma.pointAssignment.groupBy({
    by: ["userId"],
    where:
      effectiveTermId === undefined ? undefined : { termId: effectiveTermId },
    _count: { id: true },
  });
  const users = await prisma.user.findMany({
    where: {
      banned: { not: true },
      id: { in: activityCounts.map((aggregate) => aggregate.userId) },
    },
    select: { id: true, name: true, createdAt: true },
  });
  const counts = new Map(
    activityCounts.map((item) => [item.userId, item._count.id]),
  );
  const usersWithStats = users
    .map((user) => ({ ...user, activityCount: counts.get(user.id) ?? 0 }))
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
          <CardTitle>Aktywni użytkownicy</CardTitle>
          <CardDescription>
            Łącznie {usersWithStats.length} użytkowników w rankingu
          </CardDescription>
        </CardHeader>
        <CardContent>
          {usersWithStats.length === 0 ? (
            <p className="text-muted-foreground py-8 text-center">
              Brak aktywności w wybranym semestrze.
            </p>
          ) : (
            <UsersTable users={usersWithStats} termId={effectiveTermId} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
