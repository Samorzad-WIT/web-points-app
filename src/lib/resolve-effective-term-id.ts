import { prisma } from "@/lib/prisma";

export async function resolveEffectiveTermId(
  rawTermId: string | string[] | undefined,
): Promise<string | undefined> {
  const terms = await prisma.term.findMany({
    orderBy: { startDate: "desc" },
    select: { id: true, isActive: true },
  });

  // Use the first repeated param, matching URLSearchParams.get() in TermSelector
  const termId = Array.isArray(rawTermId) ? rawTermId[0] : rawTermId;

  return (
    terms.find((term) => term.id === termId)?.id ??
    terms.find((term) => term.isActive)?.id ??
    terms[0]?.id
  );
}
