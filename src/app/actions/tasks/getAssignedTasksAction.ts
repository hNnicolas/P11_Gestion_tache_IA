"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/app/utils/auth";
import type { ITask, TaskPriority, TaskStatus } from "@/types";

const PRIORITY_RANK: Record<string, number> = {
  URGENT: 0,
  HIGH: 1,
  MEDIUM: 2,
  LOW: 3,
};

export async function getAssignedTasksAction(): Promise<ITask[]> {
  const session = await getSession();
  if (!session) return [];

  try {
    const tasks = await prisma.task.findMany({
      where: { assignees: { some: { userId: session.userId } } },
      include: {
        project: {
          select: {
            id: true,
            name: true,
            description: true,
            ownerId: true,
            owner: { select: { id: true, name: true } },
            members: { select: { user: { select: { id: true, name: true } } } },
          },
        },
        assignees: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
        comments: {
          include: { author: { select: { id: true, name: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { dueDate: "asc" },
    });

    return tasks
      .map(({ project: { owner, members, ...project }, ...task }) => ({
        ...task,
        project: {
          ...project,
          members: [owner, ...members.map((m) => m.user)],
        },
        status: task.status as TaskStatus,
        priority: task.priority as TaskPriority,
      }))
      .sort(
        (a, b) =>
          (PRIORITY_RANK[a.priority] ?? 9) - (PRIORITY_RANK[b.priority] ?? 9)
      );
  } catch (err) {
    console.error("Erreur getAssignedTasksAction:", err);
    return [];
  }
}
