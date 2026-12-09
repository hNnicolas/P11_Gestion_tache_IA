"use client";

import { FormEvent, useState } from "react";
import { createTaskAction } from "@/app/actions/tasks/createTaskAction";
import Modal from "@/components/ui/Modal";
import ContributorsPicker from "@/components/ui/ContributorsPicker";
import StatusPicker from "@/components/ui/StatusPicker";
import FormError from "@/components/ui/FormError";
import type { TaskStatus } from "@/types";

type Member = { id: string; name: string | null };

type Props = {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  projectId: string;
  ownerId: string;
  members: Member[];
  onTaskCreated: (task: Awaited<ReturnType<typeof createTaskAction>>) => void;
};

const EMPTY_FORM = { title: "", description: "", dueDate: "" };

export default function CreateTaskModal({
  isOpen,
  setIsOpen,
  projectId,
  ownerId,
  members,
  onTaskCreated,
}: Props) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [assigneeIds, setAssigneeIds] = useState<string[]>([]);
  const [status, setStatus] = useState<TaskStatus>("TODO");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (field: keyof typeof EMPTY_FORM) =>
    (e: { target: { value: string } }) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));

  const close = () => {
    setError(null);
    setIsOpen(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const task = await createTaskAction(projectId, {
        title: form.title,
        description: form.description || undefined,
        dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : undefined,
        priority: "MEDIUM",
        assigneeIds,
        status,
      });
      onTaskCreated(task);
      setForm(EMPTY_FORM);
      setAssigneeIds([]);
      setStatus("TODO");
      close();
    } catch (err) {
      setError((err as Error)?.message || "Impossible de créer la tâche.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={close} title="Créer une tâche">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <label htmlFor="new-task-title" className="text-sm font-medium">
          Titre <span aria-hidden="true">*</span>
        </label>
        <input
          id="new-task-title"
          value={form.title}
          onChange={update("title")}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          required
          data-autofocus
        />

        <label htmlFor="new-task-description" className="text-sm font-medium">
          Description
        </label>
        <textarea
          id="new-task-description"
          value={form.description}
          onChange={update("description")}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />

        <label htmlFor="new-task-due" className="text-sm font-medium">
          Échéance
        </label>
        <input
          type="date"
          id="new-task-due"
          value={form.dueDate}
          onChange={update("dueDate")}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />

        <ContributorsPicker
          legend="Assigné à"
          options={members.map((m) => ({
            id: m.id,
            name: m.name ?? "Utilisateur",
            hint: m.id === ownerId ? "Propriétaire" : undefined,
          }))}
          selectedIds={assigneeIds}
          onChange={setAssigneeIds}
          emptyLabel="Moi (par défaut)"
        />

        <StatusPicker value={status} onChange={setStatus} />

        <FormError message={error} />

        <button
          type="submit"
          disabled={loading}
          aria-busy={loading}
          className="mt-2 w-fit rounded-[10px] bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:bg-gray-500"
        >
          {loading ? "Création…" : "+ Ajouter une tâche"}
        </button>
      </form>
    </Modal>
  );
}
