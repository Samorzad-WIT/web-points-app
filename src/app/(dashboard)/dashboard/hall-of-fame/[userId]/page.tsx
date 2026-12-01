import { ArrowLeft, User as UserIcon } from "lucide-react";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { DashboardHeader } from "@/components/dashboard-header";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

import { PointsTable } from "./points-table";

interface PageProps {
  params: Promise<{ userId: string }>;
  searchParams: Promise<{ termId?: string }>;
}

export default async function UserDetailsPage({
  params,
  searchParams,
}: PageProps) {
  const [{ userId }, { termId }] = await Promise.all([params, searchParams]);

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

  const [user, assignments] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
      },
    }),
    prisma.pointAssignment.findMany({
      where: {
        userId,
        ...termFilter,
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        notes: true,
        createdAt: true,
        activity: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    }),
  ]);

  if (user === null) {
    notFound();
  }

  const displayName = user.name.trim() === "" ? "Użytkownik" : user.name;
  const backHref =
    termId !== undefined && termId !== ""
      ? `/dashboard/hall-of-fame?termId=${encodeURIComponent(termId)}`
      : "/dashboard/hall-of-fame";

  return (
    <div className="space-y-6">
      <DashboardHeader
        heading={displayName}
        text="Lista aktywności tego użytkownika w wybranym semestrze"
        icon={UserIcon}
      >
        <Link
          href={backHref}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <ArrowLeft className="size-4" />
          Powrót do Hall of fame
        </Link>
      </DashboardHeader>

      <Card>
        <CardHeader>
          <CardTitle>Historia aktywności</CardTitle>
          <CardDescription>
            Historia aktywności przyznanych temu użytkownikowi w wybranym
            semestrze
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PointsTable assignments={assignments} />
        </CardContent>
      </Card>
    </div>
  );
}
