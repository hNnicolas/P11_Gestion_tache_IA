"use server";

import { prisma } from "@/lib/prisma";
import { canModifyTasks } from "@/app/utils/permissions";
import { validateUpdateTaskData } from "@/app/utils/validation";
import { updateTaskAssignments } from "@/app/utils/taskAssigments";
import { getSession } from "@/app/utils/auth";
import {
  sendSuccess,
  sendError,
  sendValidationError,
  sendServerError,
  sendAuthError,
} from "@/app/utils/response";
import type { TaskPriority, TaskStatus } from "@/types";

export type UpdateTaskInput = {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string;
  assigneeIds?: string[];
};

const userSelect = { id: true, name: true, email: true } as const;

export const updateTaskAction = async (
  projectId: string,
  taskId: string,
  data: UpdateTaskInput
) => {
  try {
    const session = await getSession();
    if (!session) return sendAuthError("Utilisateur non authentifié");

    if (!(await canModifyTasks(session.userId, projectId)))
      return sendError(
        "Vous n'avez pas les permissions pour modifier la tâche",
        undefined,
        403
      );

    const errors = validateUpdateTaskData(data);
    if (errors.length > 0) {
      return sendValidationError(
        "Erreur de validation dans les données envoyées",
        errors
      );
    }

    const task = await prisma.task.findFirst({
      where: { id: taskId, projectId },
      select: { id: true },
    });
    if (!task) return sendError("Tâche introuvable", undefined, 404);

    if (data.assigneeIds !== undefined) {
      const projectInfo = await prisma.project.findUnique({
        where: { id: projectId },
        select: { ownerId: true, members: { select: { userId: true } } },
      });
      if (!projectInfo) return sendError("Projet introuvable", undefined, 404);

      const memberIds = new Set([
        projectInfo.ownerId,
        ...projectInfo.members.map((m) => m.userId),
      ]);
      const assigneeIds = data.assigneeIds.filter((id) => memberIds.has(id));
      await updateTaskAssignments(taskId, assigneeIds);
    }

    const fullTask = await prisma.task.update({
      where: { id: taskId },
      data: {
        title: data.title?.trim(),
        description:
          data.description !== undefined ? data.description.trim() : undefined,
        status: data.status,
        priority: data.priority,
        dueDate:
          data.dueDate !== undefined
            ? data.dueDate
              ? new Date(data.dueDate)
              : null
            : undefined,
      },
      include: {
        project: { select: { id: true, name: true, description: true } },
        assignees: { include: { user: { select: userSelect } } },
        comments: {
          include: { author: { select: { id: true, name: true } } },
          orderBy: { createdAt: "asc" },
        },
      },
    });

    return sendSuccess("Tâche mise à jour avec succès", {
      ...fullTask,
      status: fullTask.status as TaskStatus,
      priority: fullTask.priority as TaskPriority,
    });
  } catch (err) {
    console.error("[ERROR updateTaskAction]", err);
    return sendServerError("Erreur serveur");
  }
};
