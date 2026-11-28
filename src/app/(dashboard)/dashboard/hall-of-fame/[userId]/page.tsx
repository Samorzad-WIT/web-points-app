import { User as UserIcon } from "lucide-react";
import { headers } from "next/headers";
import { notFound } from "next/navigation";

import { getUserPointAssignments } from "@/actions/points";
import { getUser } from "@/actions/users";
import { DashboardHeader } from "@/components/dashboard-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { auth } from "@/lib/auth";

import { PointsTable } from "./points-table";

interface PageProps {
  params: Promise<{ userId: string }>;
}

export default async function UserDetailsPage({ params }: PageProps) {
  const { userId } = await params;
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session?.user.role !== "admin" && session?.user.role !== "moderator") {
    return notFound();
  }

  const [{ user }, { assignments }] = await Promise.all([
    getUser(userId),
    getUserPointAssignments(userId),
  ]);

  if (user === undefined) {
    return notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <DashboardHeader
          heading={user.name}
          text="Szczegóły użytkownika i historia punktów"
          icon={UserIcon}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Historia punktów</CardTitle>
          <CardDescription>
            Historia wszystkich punktów przyznanych temu użytkownikowi
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PointsTable assignments={assignments} />
        </CardContent>
      </Card>
    </div>
  );
}
