import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/app/utils/auth";
import { canCreateTasks } from "@/app/utils/permissions";

const MAX_TASKS_PER_REQUEST = 20;

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    const { projectId } = await params;

    const session = await getSession();
    if (!session)
      return NextResponse.json(
        { success: false, message: "Non authentifié" },
        { status: 401 }
      );

    if (!(await canCreateTasks(session.userId, projectId)))
      return NextResponse.json(
        { success: false, message: "Accès refusé au projet" },
        { status: 403 }
      );

    const body = await req.json().catch(() => null);
    const items: { title?: string; description?: string }[] = Array.isArray(
      body?.tasks
    )
      ? body.tasks
      : [];
    const tasks = items
      .map((t) => ({
        title: String(t?.title ?? "").trim().slice(0, 200),
        description: String(t?.description ?? "").trim() || null,
      }))
      .filter((t) => t.title)
      .slice(0, MAX_TASKS_PER_REQUEST);

    if (tasks.length === 0)
      return NextResponse.json(
        { success: false, message: "Au moins une tâche avec un titre est requise" },
        { status: 400 }
      );

    const created = await prisma.$transaction(
      tasks.map((t) =>
        prisma.task.create({
          data: {
            ...t,
            projectId,
            creatorId: session.userId,
            assignees: { create: [{ userId: session.userId }] },
          },
          include: {
            assignees: {
              include: {
                user: { select: { id: true, name: true, email: true } },
              },
            },
            comments: {
              include: { author: { select: { id: true, name: true } } },
            },
          },
        })
      )
    );

    return NextResponse.json({ success: true, tasks: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/projects/[projectId]/tasks error:", err);
    return NextResponse.json(
      { success: false, message: "Erreur interne" },
      { status: 500 }
    );
  }
}
