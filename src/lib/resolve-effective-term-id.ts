import { prisma } from "@/lib/prisma";

export async function resolveEffectiveTermId(
  rawTermId: string | string[] | undefined,
): Promise<string | undefined> {
  const terms = await prisma.term.findMany({
    orderBy: { startDate: "desc" },
    select: { id: true, isActive: true },
  });

  const termId = typeof rawTermId === "string" ? rawTermId : undefined;

  return (
    terms.find((term) => term.id === termId)?.id ??
    terms.find((term) => term.isActive)?.id ??
    terms[0]?.id
  );
}
