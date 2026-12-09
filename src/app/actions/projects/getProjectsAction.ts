import "server-only";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/app/utils/auth";

const userSelect = { id: true, email: true, name: true } as const;

export async function getProjectsAction() {
  const { userId } = await requireSession();

  const projects = await prisma.project.findMany({
    where: { OR: [{ ownerId: userId }, { members: { some: { userId } } }] },
    include: {
      tasks: { select: { status: true } },
      owner: { select: userSelect },
      members: { include: { user: { select: userSelect } } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return projects.map(({ tasks, ...project }) => {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === "DONE").length;
    return {
      ...project,
      totalTasks,
      completedTasks,
      progress: totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0,
      isOwner: project.ownerId === userId,
    };
  });
}

export type ProjectSummary = Awaited<ReturnType<typeof getProjectsAction>>[number];
