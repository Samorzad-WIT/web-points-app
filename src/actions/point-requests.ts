"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { getActiveTerm } from "@/actions/terms";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const MAX_NOTES_LENGTH = 500;
const MAX_LINE_LENGTH = 200;
const MAX_REJECTION_COMMENT_LENGTH = 400;

function validateNotesLength(notes: string): string | null {
  if (notes.length > MAX_NOTES_LENGTH) {
    return `Opis nie może przekraczać ${String(MAX_NOTES_LENGTH)} znaków`;
  }

  const hasTooLongLine = notes
    .split("\n")
    .some((line) => line.length > MAX_LINE_LENGTH);

  if (hasTooLongLine) {
    return `Pojedyncza linia w opisie nie może przekraczać ${String(MAX_LINE_LENGTH)} znaków`;
  }

  return null;
}

export async function createPointRequest(data: {
  activityId: string;
  points: number;
  notes?: string;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session === null) {
    return { error: "Musisz być zalogowany" };
  }

  const trimmedNotes = data.notes?.trim();
  const normalizedNotes =
    trimmedNotes !== undefined && trimmedNotes !== ""
      ? trimmedNotes
      : undefined;

  if (normalizedNotes !== undefined) {
    const notesError = validateNotesLength(normalizedNotes);
    if (notesError !== null) {
      return { error: notesError };
    }
  }

  const { term: activeTerm } = await getActiveTerm();
  if (activeTerm === null) {
    return { error: "Brak aktywnego semestru" };
  }

  const activity = await prisma.activity.findUnique({
    where: { id: data.activityId },
  });

  if (activity === null) {
    return { error: "Aktywność nie istnieje" };
  }

  if (!activity.isActive) {
    return { error: "Ta aktywność jest nieaktywna" };
  }

  if (activity.type === "FIXED") {
    if (data.points !== activity.fixedPoints) {
      return {
        error: `Ta aktywność wymaga dokładnie ${String(activity.fixedPoints)} punktów`,
      };
    }
  } else {
    if (
      data.points < (activity.minPoints ?? 0) ||
      data.points > (activity.maxPoints ?? 0)
    ) {
      return {
        error: `Punkty muszą mieścić się w przedziale ${String(activity.minPoints ?? 0)} - ${String(activity.maxPoints ?? 0)}`,
      };
    }
  }

  const request = await prisma.pointRequest.create({
    data: {
      userId: session.user.id,
      activityId: data.activityId,
      termId: activeTerm.id,
      points: data.points,
      notes: normalizedNotes ?? null,
    },
  });

  revalidatePath("/dashboard/requests");
  revalidatePath("/(dashboard)", "layout");

  return { request };
}

export async function getMyPointRequests() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session === null) {
    return { error: "Musisz być zalogowany" };
  }

  const requests = await prisma.pointRequest.findMany({
    where: { userId: session.user.id },
    include: {
      activity: { select: { id: true, name: true } },
      term: { select: { id: true, name: true } },
      reviewedBy: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return { requests };
}

export async function getPendingPointRequests() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session === null) {
    return { error: "Musisz być zalogowany" };
  }

  const role = session.user.role ?? "user";
  if (role !== "moderator" && role !== "admin") {
    return { error: "Brak uprawnień" };
  }

  const requests = await prisma.pointRequest.findMany({
    where: { status: "PENDING" },
    include: {
      user: { select: { id: true, name: true, email: true } },
      activity: { select: { id: true, name: true } },
      term: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  return { requests };
}

export async function approvePointRequest(
  requestId: string,
  modifiedPoints?: number,
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session === null) {
    return { error: "Musisz być zalogowany" };
  }

  const role = session.user.role ?? "user";
  if (role !== "moderator" && role !== "admin") {
    return { error: "Brak uprawnień" };
  }

  const request = await prisma.pointRequest.findUnique({
    where: { id: requestId },
  });

  if (request === null) {
    return { error: "Wniosek nie istnieje" };
  }

  if (request.status !== "PENDING") {
    return { error: "Ten wniosek został już rozpatrzony" };
  }

  const finalPoints = modifiedPoints ?? request.points;

  await prisma.pointAssignment.create({
    data: {
      userId: request.userId,
      activityId: request.activityId,
      assignedById: session.user.id,
      termId: request.termId,
      points: finalPoints,
      notes: request.notes,
    },
  });

  await prisma.pointRequest.update({
    where: { id: requestId },
    data: {
      status: "APPROVED",
      reviewedById: session.user.id,
      points: finalPoints,
    },
  });

  revalidatePath("/dashboard/ranking");
  revalidatePath("/(dashboard)", "layout");

  return { success: true };
}

export async function rejectPointRequest(
  requestId: string,
  reviewNote?: string,
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session === null) {
    return { error: "Musisz być zalogowany" };
  }

  const role = session.user.role ?? "user";
  if (role !== "moderator" && role !== "admin") {
    return { error: "Brak uprawnień" };
  }

  const trimmedNote = reviewNote?.trim();
  const normalizedNote =
    trimmedNote !== undefined && trimmedNote !== "" ? trimmedNote : undefined;

  if (
    normalizedNote !== undefined &&
    normalizedNote.length > MAX_REJECTION_COMMENT_LENGTH
  ) {
    return {
      error: `Powód odrzucenia nie może przekraczać ${String(MAX_REJECTION_COMMENT_LENGTH)} znaków`,
    };
  }

  const request = await prisma.pointRequest.findUnique({
    where: { id: requestId },
  });

  if (request === null) {
    return { error: "Wniosek nie istnieje" };
  }

  if (request.status !== "PENDING") {
    return { error: "Ten wniosek został już rozpatrzony" };
  }

  await prisma.pointRequest.update({
    where: { id: requestId },
    data: {
      status: "REJECTED",
      reviewedById: session.user.id,
      reviewNote: normalizedNote ?? null,
    },
  });

  revalidatePath("/(dashboard)", "layout");

  return { success: true };
}

export async function getPendingPointRequestsCount(role?: string | null) {
  let userRole = role;

  if (userRole === undefined) {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (session === null) {
      return 0;
    }

    userRole = session.user.role;
  }

  const normalizedRole = userRole ?? "user";
  if (normalizedRole !== "moderator" && normalizedRole !== "admin") {
    return 0;
  }

  try {
    return await prisma.pointRequest.count({
      where: { status: "PENDING" },
    });
  } catch (error) {
    console.error("Nie udało się pobrać liczby oczekujących zgłoszeń:", error);
    return 0;
  }
}
