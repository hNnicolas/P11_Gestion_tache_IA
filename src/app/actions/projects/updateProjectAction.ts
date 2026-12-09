"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { canModifyProject } from "@/app/utils/permissions";
import { requireSession } from "@/app/utils/auth";

export type UpdateProjectInput = {
  projectId: string;
  name?: string;
  description?: string;
  memberIds?: string[];
};

const userSelect = { id: true, name: true, email: true } as const;

export async function updateProjectAction(input: UpdateProjectInput) {
  const { projectId, name, description } = input;
  const { userId } = await requireSession();

  if (!(await canModifyProject(userId, projectId))) {
    throw new Error("Vous n'avez pas les droits pour modifier ce projet.");
  }

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { ownerId: true },
  });
  if (!project) throw new Error("Projet non trouvé.");

  const memberIds = input.memberIds?.filter((id) => id !== project.ownerId);

  const updatedProject = await prisma.project.update({
    where: { id: projectId },
    data: {
      name: name?.trim() || undefined,
      description: description?.trim() || null,
      members: memberIds
        ? {
            deleteMany: { userId: { notIn: memberIds } },
            connectOrCreate: memberIds.map((id) => ({
              where: { userId_projectId: { userId: id, projectId } },
              create: { userId: id, role: "CONTRIBUTOR" },
            })),
          }
        : undefined,
    },
    include: {
      owner: { select: userSelect },
      members: { include: { user: { select: userSelect } } },
    },
  });

  revalidatePath(`/projects/${projectId}`);

  return { updatedProject };
}
