"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import CreateTaskModal from "@/components/modals/CreateTaskModal";
import EditProjectModal from "@/components/modals/EditProjectModal";
import EditTaskModal from "@/components/modals/EditTaskModal";
import CreateTaskModalWithIA from "@/components/modals/CreateTaskModalWithIA";
import Comments from "@/components/Comment";
import ApiMessage from "@/components/ApiMessage";
import StatusBadge, { getInitials } from "@/components/ui/StatusBadge";
import { deleteTaskAction } from "@/app/actions/tasks/deleteTaskAction";
import {
  getAllUsersAction,
  UserForClient,
} from "@/app/actions/users/getAllUsersAction";
import type { ProjectDetails } from "@/app/actions/users/getProfileAction";
import { STATUS_LABELS, type ApiResponse, type ITask, type TaskStatus } from "@/types";

type ProjectTask = Omit<ITask, "project">;

const FILTERS: (TaskStatus | "ALL")[] = ["ALL", "TODO", "IN_PROGRESS", "DONE"];

const normalize = (s: string) =>
  s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export default function SingleProjectClient({ project }: { project: ProjectDetails }) {
  const [currentProject, setCurrentProject] = useState(project);
  const [tasks, setTasks] = useState<ProjectTask[]>(() =>
    project.tasks.map((t) => ({
      ...t,
      status: t.status as TaskStatus,
      priority: t.priority as ITask["priority"],
    }))
  );
  const [allUsers, setAllUsers] = useState<UserForClient[]>([]);
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "ALL">("ALL");
  const [query, setQuery] = useState("");
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  const [modal, setModal] = useState<"create" | "ia" | "edit-project" | null>(null);
  const [editingTask, setEditingTask] = useState<ProjectTask | null>(null);
  const [apiResponse, setApiResponse] = useState<ApiResponse | null>(null);

  const { currentUser, userRole } = project;
  const canEditProject = userRole === "OWNER" || userRole === "ADMIN";
  const canEditTasks = userRole === "OWNER" || userRole === "CONTRIBUTOR";

  const members = [
    { id: currentProject.owner.id, name: currentProject.owner.name },
    ...currentProject.members.map((m) => ({ id: m.user.id, name: m.user.name })),
  ];

  useEffect(() => {
    if (modal === "edit-project" && allUsers.length === 0) {
      getAllUsersAction().then(setAllUsers);
    }
  }, [modal, allUsers.length]);

  const q = normalize(query.trim());
  const visibleTasks = tasks.filter(
    (t) =>
      (statusFilter === "ALL" || t.status === statusFilter) &&
      (!q || normalize(`${t.title} ${t.description ?? ""}`).includes(q))
  );

  const toEditableTask = (task: ProjectTask): ITask => ({
    ...task,
    project: {
      id: currentProject.id,
      name: currentProject.name,
      description: currentProject.description,
      ownerId: currentProject.owner.id,
      members,
    },
  });

  const handleDeleteTask = async (task: ProjectTask) => {
    if (!window.confirm(`Supprimer la tâche « ${task.title} » ?`)) return;

    const result = await deleteTaskAction(project.id, task.id);
    if (result.success) setTasks((prev) => prev.filter((t) => t.id !== task.id));
    setApiResponse({ success: result.success, message: result.message });
  };

  return (
    <div className="mx-auto max-w-[1650px] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div className="flex w-full items-center gap-3 md:w-auto">
          <Link
            href="/projects"
            className="shrink-0 rounded-full p-1 hover:bg-gray-100"
          >
            <Image src="/images/icons/button-preview.png" alt="Retour aux projets" width={50} height={50} />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold">{currentProject.name}</h1>
              {canEditProject && (
                <button
                  type="button"
                  onClick={() => setModal("edit-project")}
                  className="rounded-sm text-sm font-medium text-(--color-principal) underline-offset-2 hover:underline"
                >
                  Modifier<span className="sr-only"> le projet</span>
                </button>
              )}
            </div>
            {currentProject.description && (
              <p className="mt-1 text-sm text-(--color-sous-texte) md:text-base">
                {currentProject.description}
              </p>
            )}
          </div>
        </div>

        {canEditTasks && (
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setModal("create")}
              className="rounded-[10px] bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
            >
              Créer une tâche
            </button>
            <button
              type="button"
              onClick={() => setModal("ia")}
              className="flex items-center gap-2 rounded-[10px] bg-(--color-principal) px-3 py-2 text-sm font-medium text-white hover:opacity-90"
            >
              <Image src="/images/icons/star.png" width={14} height={14} alt="" className="brightness-0 invert" />
              Générer avec l&apos;IA
            </button>
          </div>
        )}
      </div>

      <section
        aria-labelledby="contributors-title"
        className="mb-6 flex flex-wrap items-center gap-3 rounded-lg bg-[#F3F4F6] px-4 py-3"
      >
        <h2 id="contributors-title" className="text-sm font-medium">
          Contributeurs : {members.length} personne{members.length > 1 ? "s" : ""}
        </h2>
        <ul className="ml-auto flex flex-wrap gap-3">
          <li className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FFE8D9] font-semibold text-(--color-principal)"
            >
              {getInitials(currentProject.owner.name)}
            </span>
            <span className="rounded-full bg-[#FFE8D9] px-2 py-0.5 text-sm font-medium text-(--color-principal)">
              {currentProject.owner.name} (propriétaire)
            </span>
          </li>
          {currentProject.members.map((member) => (
            <li key={member.user.id} className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#E5E7EB] font-semibold text-gray-800"
              >
                {getInitials(member.user.name)}
              </span>
              <span className="truncate rounded-[10px] bg-[#E5E7EB] px-2 py-0.5 text-sm">
                {member.user.name}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="tasks-title" className="rounded-lg bg-white p-4 shadow-sm">
        <div className="mb-4 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 id="tasks-title" className="text-lg font-semibold">
              Tâches
            </h2>
            <p className="text-sm text-(--color-sous-texte)">
              {visibleTasks.length} sur {tasks.length}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-sm">
              Statut
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as TaskStatus | "ALL")}
                className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm"
              >
                {FILTERS.map((f) => (
                  <option key={f} value={f}>
                    {f === "ALL" ? "Tous" : STATUS_LABELS[f]}
                  </option>
                ))}
              </select>
            </label>

            <search className="flex items-center gap-2 rounded-[5px] border border-gray-300 bg-white px-3 py-1.5">
              <label htmlFor="project-search" className="sr-only">
                Rechercher une tâche
              </label>
              <input
                id="project-search"
                type="search"
                placeholder="Rechercher une tâche"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-32 bg-transparent text-sm text-gray-800 sm:w-48"
              />
              <Image src="/images/icons/search.png" width={14} height={14} alt="" />
            </search>
          </div>
        </div>

        {tasks.length === 0 ? (
          <p className="py-6 text-sm text-gray-700">
            Aucune tâche dans ce projet. Créez-en une ou générez-en avec l&apos;IA.
          </p>
        ) : visibleTasks.length === 0 ? (
          <p className="py-6 text-sm text-gray-700">Aucune tâche ne correspond aux filtres.</p>
        ) : (
          <ul className="flex flex-col gap-4">
            {visibleTasks.map((task) => (
              <li key={task.id}>
                <article
                  aria-labelledby={`task-${task.id}`}
                  className="rounded-lg border border-gray-200 bg-white p-4 transition hover:shadow-md"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 id={`task-${task.id}`} className="text-sm font-semibold">
                        {task.title}
                      </h3>
                      <StatusBadge status={task.status} />
                    </div>
                    {canEditTasks && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingTask(task)}
                          className="rounded px-2 py-1 text-sm text-gray-800 hover:bg-gray-100"
                        >
                          Modifier<span className="sr-only"> la tâche « {task.title} »</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTask(task)}
                          className="rounded px-2 py-1 text-sm text-red-700 hover:bg-red-50"
                        >
                          Supprimer<span className="sr-only"> la tâche « {task.title} »</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {task.description && (
                    <p className="mt-1 text-sm text-(--color-sous-texte)">{task.description}</p>
                  )}

                  {task.assignees.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-(--color-sous-texte)">
                        Assigné à :
                      </span>
                      <ul className="flex flex-wrap gap-2">
                        {task.assignees.map(({ user }) => (
                          <li
                            key={user.id}
                            className="flex items-center gap-1 rounded-full bg-gray-100 px-2 py-1"
                          >
                            <span
                              aria-hidden="true"
                              className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E5E7EB] text-xs font-semibold"
                            >
                              {getInitials(user.name)}
                            </span>
                            <span className="text-sm">{user.name}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {task.dueDate && (
                    <p className="mt-2 text-sm text-(--color-sous-texte)">
                      Échéance :{" "}
                      <time dateTime={new Date(task.dueDate).toISOString()}>
                        {new Date(task.dueDate).toLocaleDateString("fr-FR", {
                          day: "2-digit",
                          month: "long",
                          year: "numeric",
                        })}
                      </time>
                    </p>
                  )}

                  <hr className="my-3 border-gray-200" />

                  <button
                    type="button"
                    onClick={() =>
                      setExpandedComments((prev) => ({ ...prev, [task.id]: !prev[task.id] }))
                    }
                    aria-expanded={!!expandedComments[task.id]}
                    aria-controls={`comments-panel-${task.id}`}
                    className="flex w-full items-center justify-between rounded-md text-sm font-medium text-gray-800"
                  >
                    Commentaires ({task.comments.length})
                    <svg
                      aria-hidden="true"
                      className={`ml-2 h-4 w-4 transition-transform ${
                        expandedComments[task.id] ? "rotate-180" : ""
                      }`}
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M5.23 7.21a.75.75 0 011.06.02L10 11.584l3.71-4.354a.75.75 0 111.14.976l-4 4.7a.75.75 0 01-1.14 0l-4-4.7a.75.75 0 01.02-1.06z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>

                  <div id={`comments-panel-${task.id}`} hidden={!expandedComments[task.id]}>
                    {expandedComments[task.id] && (
                      <Comments
                        initialComments={task.comments}
                        projectId={project.id}
                        taskId={task.id}
                        currentUser={{ userId: currentUser.id, name: currentUser.name }}
                        onCommentsChange={(comments) =>
                          setTasks((prev) =>
                            prev.map((t) => (t.id === task.id ? { ...t, comments } : t))
                          )
                        }
                      />
                    )}
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>

      <CreateTaskModal
        isOpen={modal === "create"}
        setIsOpen={(open) => setModal(open ? "create" : null)}
        projectId={project.id}
        ownerId={currentProject.owner.id}
        members={members}
        onTaskCreated={(task) => {
          setTasks((prev) => [
            {
              ...task,
              status: task.status as TaskStatus,
              priority: task.priority as ITask["priority"],
            },
            ...prev,
          ]);
          setApiResponse({ success: true, message: "Tâche créée" });
        }}
      />

      <CreateTaskModalWithIA
        isOpen={modal === "ia"}
        setIsOpen={(open) => setModal(open ? "ia" : null)}
        projectId={project.id}
        onTasksCreated={(created) => {
          setTasks((prev) => [...(created as ProjectTask[]), ...prev]);
          setApiResponse({
            success: true,
            message: `${created.length} tâche(s) ajoutée(s)`,
          });
        }}
      />

      {modal === "edit-project" && (
        <EditProjectModal
          project={currentProject}
          allUsers={allUsers}
          onClose={() => setModal(null)}
          onUpdate={(updated) => {
            setCurrentProject((prev) => ({ ...prev, ...updated }));
            setApiResponse({ success: true, message: "Projet mis à jour" });
          }}
        />
      )}

      {editingTask && (
        <EditTaskModal
          task={toEditableTask(editingTask)}
          onClose={() => setEditingTask(null)}
          onTaskUpdated={(updated) => {
            setTasks((prev) =>
              prev.map((t) => {
                if (t.id !== updated.id) return t;
                const { project: _project, ...rest } = updated;
                return rest;
              })
            );
            setApiResponse({ success: true, message: "Tâche mise à jour" });
          }}
        />
      )}

      <ApiMessage response={apiResponse} />
    </div>
  );
}
