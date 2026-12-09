import { prisma } from "@/lib/prisma";

export const updateTaskAssignments = async (
  taskId: string,
  assigneeIds: string[]
): Promise<void> => {
  await prisma.$transaction([
    prisma.taskAssignee.deleteMany({ where: { taskId } }),
    prisma.taskAssignee.createMany({
      data: assigneeIds.map((userId) => ({ taskId, userId })),
    }),
  ]);
};
