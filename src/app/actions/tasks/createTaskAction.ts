"use server";

import { prisma } from "@/lib/prisma";
import { requireSession } from "@/app/utils/auth";
import { canCreateTasks } from "@/app/utils/permissions";
import type { TaskPriority, TaskStatus } from "@/types";

export type CreateTaskInput = {
  title: string;
  description?: string;
  dueDate?: string;
  priority?: TaskPriority;
  assigneeIds: string[];
  status?: TaskStatus;
};

const userSelect = { id: true, name: true, email: true } as const;

export async function createTaskAction(projectId: string, data: CreateTaskInput) {
  const { userId } = await requireSession();

  if (!(await canCreateTasks(userId, projectId)))
    throw new Error("Vous n'avez pas la permission de créer une tâche.");

  const title = data.title?.trim();
  if (!title) throw new Error("Le titre est requis");

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { ownerId: true, members: { select: { userId: true } } },
  });
  if (!project) throw new Error("Projet introuvable");

  const memberIds = new Set([
    project.ownerId,
    ...project.members.map((m) => m.userId),
  ]);
  const assigneeIds = (data.assigneeIds ?? []).filter((id) =>
    memberIds.has(id)
  );
  if (assigneeIds.length === 0) assigneeIds.push(userId);

  const task = await prisma.task.create({
    data: {
      title,
      description: data.description?.trim() || null,
      priority: data.priority ?? "MEDIUM",
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      status: data.status ?? "TODO",
      projectId,
      creatorId: userId,
      assignees: { create: assigneeIds.map((id) => ({ userId: id })) },
    },
    include: {
      assignees: { include: { user: { select: userSelect } } },
      comments: {
        include: { author: { select: { id: true, name: true } } },
      },
    },
  });

  return task;
}
