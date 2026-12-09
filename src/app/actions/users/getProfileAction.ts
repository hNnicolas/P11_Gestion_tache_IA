import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/app/actions/users/user";
import { getUserProjectRole } from "@/app/utils/permissions";

const userSelect = { id: true, name: true, email: true } as const;

export const getProjectByIdAction = cache(async (projectId: string) => {
  const user = await getUser();
  if (!user || !projectId) return null;

  const role = await getUserProjectRole(user.id, projectId);
  if (!role) return null;

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      owner: { select: userSelect },
      members: { include: { user: { select: userSelect } } },
      tasks: {
        include: {
          assignees: { include: { user: { select: userSelect } } },
          comments: {
            include: { author: { select: { id: true, name: true } } },
            orderBy: { createdAt: "asc" },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!project) return null;

  return {
    ...project,
    userRole: role,
    currentUser: { id: user.id, name: user.name ?? "", email: user.email },
  };
});

export type ProjectDetails = NonNullable<
  Awaited<ReturnType<typeof getProjectByIdAction>>
>;
