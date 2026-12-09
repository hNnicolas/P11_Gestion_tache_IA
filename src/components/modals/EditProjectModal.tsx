"use client";

import { FormEvent, useState } from "react";
import { updateProjectAction } from "@/app/actions/projects/updateProjectAction";
import Modal from "@/components/ui/Modal";
import ContributorsPicker from "@/components/ui/ContributorsPicker";
import FormError from "@/components/ui/FormError";
import type { UserForClient } from "@/app/actions/users/getAllUsersAction";

type UpdatedProject = Awaited<
  ReturnType<typeof updateProjectAction>
>["updatedProject"];

type Props = {
  project: {
    id: string;
    name: string;
    description: string | null;
    owner: { id: string };
    members: { user: { id: string } }[];
  };
  allUsers: UserForClient[];
  onClose: () => void;
  onUpdate: (project: UpdatedProject) => void;
};

export default function EditProjectModal({
  project,
  allUsers,
  onClose,
  onUpdate,
}: Props) {
  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(project.description ?? "");
  const [memberIds, setMemberIds] = useState(
    project.members.map((m) => m.user.id)
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { updatedProject } = await updateProjectAction({
        projectId: project.id,
        name,
        description,
        memberIds,
      });
      onUpdate(updatedProject);
      onClose();
    } catch (err) {
      setError((err as Error)?.message || "Impossible de modifier le projet.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen onClose={onClose} title="Modifier le projet">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <label htmlFor="edit-project-name" className="text-sm font-medium">
          Nom du projet <span aria-hidden="true">*</span>
        </label>
        <input
          id="edit-project-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          required
          data-autofocus
        />

        <label htmlFor="edit-project-description" className="text-sm font-medium">
          Description
        </label>
        <textarea
          id="edit-project-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm"
        />

        <ContributorsPicker
          legend="Contributeurs (en plus du propriétaire)"
          options={allUsers
            .filter((u) => u.id !== project.owner.id)
            .map((u) => ({ id: u.id, name: u.name }))}
          selectedIds={memberIds}
          onChange={setMemberIds}
        />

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
