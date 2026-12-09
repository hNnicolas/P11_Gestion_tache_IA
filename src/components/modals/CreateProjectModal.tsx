"use client";

import { FormEvent, useState } from "react";
import { createProjectAction } from "@/app/actions/projects/createProjectAction";
import Modal from "@/components/ui/Modal";
import ContributorsPicker from "@/components/ui/ContributorsPicker";
import FormError from "@/components/ui/FormError";

type User = { id: string; name: string; email: string };

type Props = {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  currentUser: User;
  allUsers: User[];
  onProjectCreated: (
    project: Awaited<ReturnType<typeof createProjectAction>>
  ) => void;
};

export default function CreateProjectModal({
  isOpen,
  setIsOpen,
  currentUser,
  allUsers,
  onProjectCreated,
}: Props) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [contributorEmails, setContributorEmails] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    setError(null);
    setIsOpen(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const project = await createProjectAction({
        name,
        description: description || undefined,
        contributors: contributorEmails,
      });
      onProjectCreated(project);
      setName("");
      setDescription("");
      setContributorEmails([]);
      close();
    } catch (err) {
      setError((err as Error)?.message || "Impossible de créer le projet.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={close} title="Créer un projet">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <label htmlFor="project-name" className="text-sm font-medium">
          Titre <span aria-hidden="true">*</span>
        </label>
        <input
          id="project-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          required
          data-autofocus
        />

        <label htmlFor="project-description" className="text-sm font-medium">
          Description
        </label>
        <textarea
          id="project-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />

        <ContributorsPicker
          legend="Contributeurs"
          options={allUsers
            .filter((u) => u.id !== currentUser.id)
            .map((u) => ({ id: u.email, name: u.name }))}
          selectedIds={contributorEmails}
          onChange={setContributorEmails}
        />

        <FormError message={error} />

        <button
          type="submit"
          disabled={loading}
          aria-busy={loading}
          className="mt-2 w-fit rounded-[10px] bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:bg-gray-500"
        >
          {loading ? "Création…" : "Ajouter un projet"}
        </button>
      </form>
    </Modal>
  );
}
