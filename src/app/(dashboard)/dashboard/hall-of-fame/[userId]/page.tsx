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
import { resolveEffectiveTermId } from "@/lib/resolve-effective-term-id";

import { PointsTable } from "./points-table";

interface PageProps {
  params: Promise<{ userId: string }>;
  searchParams: Promise<{ termId?: string | string[] }>;
}

export default async function UserDetailsPage({
  params,
  searchParams,
}: PageProps) {
  const [{ userId }, { termId }] = await Promise.all([params, searchParams]);
  const session = await auth.api.getSession({ headers: await headers() });

  if (session === null) {
    redirect("/login");
  }

  const effectiveTermId = await resolveEffectiveTermId(termId);
  const [user, assignments] = await Promise.all([
    prisma.user.findFirst({
      where: { id: userId, banned: { not: true } },
      select: { id: true, name: true },
    }),
    prisma.pointAssignment.findMany({
      where: {
        userId,
        ...(effectiveTermId === undefined ? {} : { termId: effectiveTermId }),
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        createdAt: true,
        activity: { select: { name: true, description: true } },
      },
    }),
  ]);

  if (user === null) {
    notFound();
  }

  const displayName = user.name.trim() === "" ? "Użytkownik" : user.name;
  const backHref =
    effectiveTermId === undefined
      ? "/dashboard/hall-of-fame"
      : `/dashboard/hall-of-fame?termId=${encodeURIComponent(effectiveTermId)}`;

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
          {assignments.length === 0 ? (
            <p className="text-muted-foreground py-8 text-center">
              Brak aktywności w wybranym semestrze.
            </p>
          ) : (
            <PointsTable assignments={assignments} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
