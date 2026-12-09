"use server";

import { prisma } from "@/lib/prisma";
import { requireSession } from "@/app/utils/auth";

export interface CreateProjectInput {
  name: string;
  description?: string;
  contributors?: string[];
}

const userSelect = { id: true, name: true, email: true } as const;

export async function createProjectAction(input: CreateProjectInput) {
  const { userId } = await requireSession();

  const name = input.name?.trim();
  if (!name) throw new Error("Le titre du projet est requis");

  const emails = [...new Set(input.contributors ?? [])].map((e) =>
    e.toLowerCase()
  );
  const contributorUsers = emails.length
    ? await prisma.user.findMany({
        where: { email: { in: emails }, id: { not: userId } },
        select: { id: true },
      })
    : [];

  const project = await prisma.project.create({
    data: {
      name,
      description: input.description?.trim() || null,
      ownerId: userId,
      members: {
        create: contributorUsers.map((u) => ({
          userId: u.id,
          role: "CONTRIBUTOR",
        })),
      },
    },
    include: {
      owner: { select: userSelect },
      members: { include: { user: { select: userSelect } } },
    },
  });

  return {
    ...project,
    totalTasks: 0,
    completedTasks: 0,
    progress: 0,
    isOwner: true,
  };
}
