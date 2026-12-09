"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/app/utils/auth";
import { canDeleteProject } from "@/app/utils/permissions";
import {
  sendSuccess,
  sendError,
  sendAuthError,
  sendServerError,
} from "@/app/utils/response";

export async function deleteProjectAction(projectId: string) {
  try {
    const session = await getSession();
    if (!session) return sendAuthError("Non authentifié");

    if (!(await canDeleteProject(session.userId, projectId)))
      return sendError(
        "Seul le propriétaire peut supprimer ce projet",
        "Forbidden",
        403
      );

    await prisma.project.delete({ where: { id: projectId } });

    return sendSuccess("Projet supprimé avec succès");
  } catch (err) {
    console.error("deleteProjectAction error:", err);
    return sendServerError("Erreur interne du serveur");
  }
}
