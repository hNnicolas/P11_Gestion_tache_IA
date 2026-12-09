"use client";

import { FormEvent, useId, useState } from "react";
import Image from "next/image";
import Modal from "@/components/ui/Modal";
import FormError from "@/components/ui/FormError";
import type { ITask } from "@/types";

type DraftTask = { key: string; title: string; description: string };

type Props = {
  isOpen: boolean;
  setIsOpen: (v: boolean) => void;
  projectId: string;
  onTasksCreated: (tasks: Omit<ITask, "project">[]) => void;
};

export default function CreateTaskModalWithIA({
  isOpen,
  setIsOpen,
  projectId,
  onTasksCreated,
}: Props) {
  const [prompt, setPrompt] = useState("");
  const [drafts, setDrafts] = useState<DraftTask[]>([]);
  const [status, setStatus] = useState<"idle" | "generating" | "saving">(
    "idle"
  );
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const promptId = useId();
  const busy = status !== "idle";

  const close = () => {
    setIsOpen(false);
    setPrompt("");
    setDrafts([]);
    setError(null);
    setNotice(null);
  };

  const handleGenerate = async (e: FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || busy) return;
    setStatus("generating");
    setError(null);
    setNotice(null);

    try {
      const res = await fetch("/api/auth/tasks/ia", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, projectId }),
      });
      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.success) {
        throw new Error(data?.message || "Erreur lors de la génération IA.");
      }
      if (data.duplicate) {
        setNotice(data.message);
        return;
      }
      if (!Array.isArray(data.tasks) || data.tasks.length === 0) {
        setNotice("Aucune tâche générée. Reformulez votre demande.");
        return;
      }

      setDrafts((prev) => [
        ...prev,
        ...data.tasks.map((t: { title: string; description: string }) => ({
          key: crypto.randomUUID(),
          title: t.title,
          description: t.description ?? "",
        })),
      ]);
      setPrompt("");
      setNotice(`${data.tasks.length} tâche(s) proposée(s).`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setStatus("idle");
    }
  };

  const handleAddTasks = async () => {
    if (drafts.length === 0 || busy) return;
    setStatus("saving");
    setError(null);

    try {
      const res = await fetch(`/api/projects/${projectId}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks: drafts.map(({ title, description }) => ({ title, description })),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || "Erreur lors de l'ajout des tâches.");
      }

      onTasksCreated(data.tasks);
      close();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setStatus("idle");
    }
  };

  const updateDraft = (key: string, field: "title" | "description", value: string) =>
    setDrafts((prev) =>
      prev.map((t) => (t.key === key ? { ...t, [field]: value } : t))
    );

  return (
    <Modal
      isOpen={isOpen}
      onClose={close}
      className="max-w-lg min-h-[60vh]"
      icon={<Image src="/images/icons/star.png" width={20} height={20} alt="" />}
      title={drafts.length ? "Tâches proposées" : "Créer une tâche avec l'IA"}
    >
      {drafts.length > 0 && (
        <>
          <ul className="flex flex-1 flex-col gap-4 overflow-y-auto pb-4" aria-label="Tâches générées">
            {drafts.map((task, index) => (
              <li
                key={task.key}
                className="rounded-[20px] border border-[#E5E7EB] bg-white p-5 shadow-sm"
              >
                <label htmlFor={`${task.key}-title`} className="sr-only">
                  Titre de la tâche {index + 1}
                </label>
                <input
                  id={`${task.key}-title`}
                  value={task.title}
                  onChange={(e) => updateDraft(task.key, "title", e.target.value)}
                  className="mb-1 w-full rounded border border-transparent text-lg font-semibold hover:border-gray-200"
                />
                <label htmlFor={`${task.key}-desc`} className="sr-only">
                  Description de la tâche {index + 1}
                </label>
                <textarea
                  id={`${task.key}-desc`}
                  value={task.description}
                  onChange={(e) =>
                    updateDraft(task.key, "description", e.target.value)
                  }
                  rows={3}
                  className="mb-3 w-full resize-none rounded border border-transparent text-sm text-gray-700 hover:border-gray-200"
                />
                <button
                  type="button"
                  onClick={() =>
                    setDrafts((prev) => prev.filter((t) => t.key !== task.key))
                  }
                  className="flex items-center gap-1 text-sm text-gray-700 hover:text-black"
                >
                  <Image src="/images/icons/drop.png" width={16} height={16} alt="" />
                  Retirer<span className="sr-only"> la tâche « {task.title} »</span>
                </button>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={handleAddTasks}
            disabled={busy}
            aria-busy={status === "saving"}
            className="mx-auto mb-3 rounded-full bg-black px-6 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:bg-gray-500"
          >
            {status === "saving"
              ? "Ajout en cours…"
              : `+ Ajouter ${drafts.length} tâche${drafts.length > 1 ? "s" : ""}`}
          </button>
        </>
      )}

      <div className="mt-auto">
        <p role="status" className="mb-2 text-sm text-gray-700 empty:hidden">
          {status === "generating" ? "Génération en cours…" : notice}
        </p>
        <FormError message={error} />

        <form
          onSubmit={handleGenerate}
          className="mt-2 flex items-center gap-2 rounded-[20px] bg-[#F3F4F6] p-3"
        >
          <label htmlFor={promptId} className="sr-only">
            Décrivez les tâches à générer
          </label>
          <input
            id={promptId}
            type="text"
            maxLength={1000}
            placeholder="Décrivez les tâches à ajouter…"
            className="flex-1 bg-transparent px-2 py-2"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            data-autofocus
          />
          <button
            type="submit"
            disabled={busy || !prompt.trim()}
            aria-label="Générer les tâches"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-(--color-principal) disabled:bg-gray-500"
          >
            <Image src="/images/icons/star-white.png" width={14} height={14} alt="" />
          </button>
        </form>
      </div>
    </Modal>
  );
}
