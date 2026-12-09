"use client";

import Link from "next/link";
import { useState } from "react";
import CreateProjectModal from "@/components/modals/CreateProjectModal";
import ApiMessage from "@/components/ApiMessage";
import { deleteProjectAction } from "@/app/actions/projects/deleteProjectAction";
import { getInitials } from "@/components/ui/StatusBadge";
import type { ProjectSummary } from "@/app/actions/projects/getProjectsAction";
import type { UserForClient } from "@/app/actions/users/getAllUsersAction";
import type { ApiResponse } from "@/types";

type Props = {
  initialProjects: ProjectSummary[];
  allUsers: UserForClient[];
  currentUser: UserForClient;
};

export default function ProjectsClient({
  initialProjects,
  allUsers,
  currentUser,
}: Props) {
  const [projects, setProjects] = useState(initialProjects);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [apiResponse, setApiResponse] = useState<ApiResponse | null>(null);

  const handleDeleteProject = async (project: ProjectSummary) => {
    if (!confirm(`Voulez-vous vraiment supprimer le projet « ${project.name} » ?`))
      return;

    const response = await deleteProjectAction(project.id);
    if (response.success) {
      setProjects((prev) => prev.filter((p) => p.id !== project.id));
    }
    setApiResponse({
      success: response.success,
      message: response.message,
    });
  };

  return (
    <div className="mx-auto w-full max-w-[1550px] px-4 py-6 md:px-6 lg:px-8">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="mt-8 mb-5 text-2xl font-bold">Mes projets</h1>
          <p className="text-sm">Gérez vos projets</p>
        </div>
        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="rounded-[10px] bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          + Créer un projet
        </button>
      </div>

      {projects.length === 0 ? (
        <p className="text-gray-700">
          Vous n&apos;avez encore aucun projet. Créez-en un pour commencer.
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => {
            const teamSize = 1 + project.members.length;
            return (
              <li
                key={project.id}
                className="relative flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition focus-within:ring-2 focus-within:ring-(--color-principal) hover:shadow-md"
              >
                <div>
                  <h2 className="pr-20 text-lg font-semibold">
                    <Link
                      href={`/projects/${project.id}`}
                      className="outline-none after:absolute after:inset-0 after:rounded-xl after:content-['']"
                    >
                      {project.name}
                    </Link>
                  </h2>
                  <p className="mt-1 line-clamp-2 text-sm text-(--color-sous-texte)">
                    {project.description || "Aucune description"}
                  </p>
                </div>

                <div className="mt-5">
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span id={`progress-${project.id}`} className="font-medium">
                      Progression
                    </span>
                    <span className="font-semibold">{project.progress}%</span>
                  </div>
                  <div
                    role="progressbar"
                    aria-labelledby={`progress-${project.id}`}
                    aria-valuenow={project.progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="h-2.5 w-full rounded-full bg-gray-200"
                  >
                    <div
                      className="h-2.5 rounded-full bg-(--color-principal) transition-all duration-500"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                  <p className="mt-1 text-xs text-(--color-sous-texte)">
                    {project.completedTasks}/{project.totalTasks} tâches terminées
                  </p>
                </div>

                <div className="mt-6">
                  <p className="mb-3 flex items-center gap-2 text-sm text-(--color-sous-texte)">
                    <img src="/images/icons/team.png" alt="" width={20} height={20} />
                    Équipe ({teamSize})
                  </p>
                  <ul className="flex flex-wrap items-center gap-2" aria-label="Membres de l'équipe">
                    <li className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FFE8D9] text-sm font-semibold text-(--color-principal)"
                      >
                        {getInitials(project.owner.name)}
                      </span>
                      <span className="rounded-full bg-[#FFE8D9] px-2 py-0.5 text-sm font-medium text-(--color-principal)">
                        <span className="sr-only">{project.owner.name}, </span>
                        Propriétaire
                      </span>
                    </li>
                    {project.members.map((member) => (
                      <li
                        key={member.user.id}
                        title={member.user.name ?? undefined}
                        className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-gray-100 text-sm font-semibold text-gray-800"
                      >
                        <span aria-hidden="true">{getInitials(member.user.name)}</span>
                        <span className="sr-only">{member.user.name}, contributeur</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {project.isOwner && (
                  <button
                    type="button"
                    onClick={() => handleDeleteProject(project)}
                    className="absolute top-3 right-3 z-10 rounded bg-red-700 px-2 py-1 text-xs text-white hover:bg-red-800"
                  >
                    Supprimer<span className="sr-only"> le projet « {project.name} »</span>
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <CreateProjectModal
        isOpen={isCreateModalOpen}
        setIsOpen={setIsCreateModalOpen}
        currentUser={currentUser}
        allUsers={allUsers}
        onProjectCreated={(project) => {
          setProjects((prev) => [project, ...prev]);
          setApiResponse({ success: true, message: "Projet créé avec succès" });
        }}
      />
      <ApiMessage response={apiResponse} />
    </div>
  );
}
