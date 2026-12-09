import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { callMistral } from "@/lib/mistral";
import { getSession } from "@/app/utils/auth";
import { canCreateTasks } from "@/app/utils/permissions";

export const maxDuration = 60;

const MODELS = ["mistral-small-latest", "open-mistral-nemo"];
const MAX_PROMPT_LENGTH = 1000;

function parseGeneratedIntoTasks(generated: string) {
  const joined = generated.replace(/\r/g, "").trim();

  let blocks = joined
    .split(/\n-{3,}\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  if (blocks.length <= 1) {
    blocks = joined
      .split(/\n\s*\n/)
      .map((b) => b.trim())
      .filter(Boolean);
  }

  if (blocks.length <= 1) {
    const numbered = joined
      .split(/\n(?=\d+[).\s])/)
      .map((b) => b.trim())
      .filter(Boolean);
    if (numbered.length > 1) blocks = numbered;
  }

  return blocks.map((block) => {
    const [first, ...restLines] = block.split("\n");
    const title =
      first
        ?.trim()
        .replace(/^[-\d.)\s]+/, "")
        .replace(/[*#]/g, "")
        .slice(0, 80) || "Tâche IA";
    return { title, description: restLines.join("\n").trim() };
  });
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session)
      return NextResponse.json(
        { success: false, message: "Non authentifié" },
        { status: 401 }
      );

    const body = await req.json().catch(() => null);
    const prompt = String(body?.prompt ?? "").trim();
    const projectId = String(body?.projectId ?? "");

    if (!prompt)
      return NextResponse.json(
        { success: false, message: "Prompt manquant" },
        { status: 400 }
      );
    if (prompt.length > MAX_PROMPT_LENGTH)
      return NextResponse.json(
        {
          success: false,
          message: `Le prompt ne doit pas dépasser ${MAX_PROMPT_LENGTH} caractères`,
        },
        { status: 400 }
      );
    if (!projectId)
      return NextResponse.json(
        { success: false, message: "projectId manquant" },
        { status: 400 }
      );

    if (!(await canCreateTasks(session.userId, projectId)))
      return NextResponse.json(
        { success: false, message: "Accès refusé au projet" },
        { status: 403 }
      );

    const existing = await prisma.task.findMany({
      where: { projectId },
      select: { title: true, description: true },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    const normalizedPrompt = prompt.toLowerCase();
    if (existing.some((t) => t.title.toLowerCase().trim() === normalizedPrompt)) {
      return NextResponse.json({
        success: true,
        duplicate: true,
        message: "Cette tâche existe déjà dans le projet.",
      });
    }

    const context = existing
      .map(
        (t) =>
          `- ${t.title}${
            t.description ? `: ${t.description.replace(/\n/g, " ")}` : ""
          }`
      )
      .join("\n")
      .slice(0, 4000);

    const fullPrompt = [
      "CONTEXTE (tâches existantes du projet) :",
      context || "Aucune tâche existante.",
      "",
      "INSTRUCTIONS :",
      "Génère de nouvelles tâches à partir de la demande, sans dupliquer les tâches existantes.",
      "Chaque tâche : ligne 1 = titre (max 80 caractères), lignes suivantes = description (pas de markdown).",
      "Sépare les tâches par une ligne vide.",
      "",
      "DEMANDE :",
      prompt,
    ].join("\n");

    let generated = "";
    for (const model of MODELS) {
      try {
        generated = await callMistral(model, fullPrompt);
        if (generated) break;
      } catch (err) {
        console.warn(`[IA] model ${model} failed:`, (err as Error)?.message);
      }
    }

    if (!generated) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Le service IA est momentanément indisponible. Réessayez dans quelques instants.",
        },
        { status: 503 }
      );
    }

    const tasks = parseGeneratedIntoTasks(generated);
    return NextResponse.json({ success: true, tasks });
  } catch (err) {
    console.error("/api/auth/tasks/ia error:", err);
    return NextResponse.json(
      { success: false, message: "Erreur interne" },
      { status: 500 }
    );
  }
}
