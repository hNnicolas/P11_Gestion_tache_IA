"use client";

import { FormEvent, useState } from "react";
import { updateTaskAction } from "@/app/actions/tasks/updateTaskAction";
import Modal from "@/components/ui/Modal";
import ContributorsPicker from "@/components/ui/ContributorsPicker";
import StatusPicker from "@/components/ui/StatusPicker";
import FormError from "@/components/ui/FormError";
import type { ITask, TaskStatus } from "@/types";

type Props = {
  task: ITask;
  onClose: () => void;
  onTaskUpdated: (task: ITask) => void;
};

const toDateInput = (date: Date | string | null) =>
  date ? new Date(date).toISOString().substring(0, 10) : "";

export default function EditTaskModal({ task, onClose, onTaskUpdated }: Props) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? "");
  const [dueDate, setDueDate] = useState(toDateInput(task.dueDate));
  const [status, setStatus] = useState<TaskStatus>(task.status);
  const [assigneeIds, setAssigneeIds] = useState(
    task.assignees.map((a) => a.user.id)
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const members = task.project.members ?? task.assignees.map((a) => a.user);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await updateTaskAction(task.projectId, task.id, {
        title,
        description,
        dueDate: dueDate ? new Date(dueDate).toISOString() : "",
        status,
        assigneeIds,
      });
      if (!res.success || !res.data) throw new Error(res.message);

      onTaskUpdated({
        ...res.data,
        project: { ...res.data.project, members: task.project.members },
      });
      onClose();
    } catch (err) {
      setError((err as Error)?.message || "Impossible d'enregistrer la tâche.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen onClose={onClose} title="Modifier la tâche">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <label htmlFor="edit-task-title" className="text-sm font-medium">
          Titre <span aria-hidden="true">*</span>
        </label>
        <input
          id="edit-task-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          required
          data-autofocus
        />

        <label htmlFor="edit-task-description" className="text-sm font-medium">
          Description
        </label>
        <textarea
          id="edit-task-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm"
        />

        <label htmlFor="edit-task-due" className="text-sm font-medium">
          Échéance
        </label>
        <input
          type="date"
          id="edit-task-due"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm"
        />

        <ContributorsPicker
          legend="Assigné à"
          options={members.map((m) => ({
            id: m.id,
            name: m.name ?? "Utilisateur",
            hint: m.id === task.project.ownerId ? "Propriétaire" : undefined,
          }))}
          selectedIds={assigneeIds}
          onChange={setAssigneeIds}
        />

        <StatusPicker value={status} onChange={setStatus} />

        <FormError message={error} />

        <button
          type="submit"
          disabled={loading}
          aria-busy={loading}
          className="mt-2 w-fit rounded-[10px] bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:bg-gray-500"
        >
          {loading ? "Enregistrement…" : "Enregistrer"}
        </button>
      </form>
    </Modal>
  );
}
