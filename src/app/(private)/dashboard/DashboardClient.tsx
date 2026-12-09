"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import CreateProjectModal from "@/components/modals/CreateProjectModal";
import EditTaskModal from "@/components/modals/EditTaskModal";
import TasksList from "@/components/TaskList";
import TasksKanban from "@/components/TasksKanban";
import type { UserForClient } from "@/app/actions/users/getAllUsersAction";
import type { ITask } from "@/types";

type Props = {
  user: { id: string; name: string; email: string };
  initialTasks: ITask[];
  allUsers: UserForClient[];
};

const VIEWS = [
  { id: "LIST", label: "Liste", icon: "/images/icons/icon-liste.png" },
  { id: "KANBAN", label: "Kanban", icon: "/images/icons/icon-kanban.png" },
] as const;

const normalize = (s: string) =>
  s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export default function DashboardClient({ user, initialTasks, allUsers }: Props) {
  const router = useRouter();
  const [tasks, setTasks] = useState(initialTasks);
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"LIST" | "KANBAN">("LIST");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<ITask | null>(null);

  const q = normalize(query.trim());
  const visibleTasks = q
    ? tasks.filter((t) =>
        normalize(`${t.title} ${t.description ?? ""}`).includes(q)
      )
    : tasks;

  const handleTaskUpdated = (updated: ITask) => {
    const stillAssigned = updated.assignees.some((a) => a.user.id === user.id);
    setTasks((prev) =>
      stillAssigned
        ? prev.map((t) => (t.id === updated.id ? updated : t))
        : prev.filter((t) => t.id !== updated.id)
    );
  };

  return (
    <div className="flex flex-col items-center px-4 py-10 pb-20 md:px-6 lg:px-8">
      <div className="flex w-full max-w-[1500px] flex-col gap-6 md:flex-row md:items-start md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-(--color-principal)">
            Tableau de bord
          </h1>
          <p className="small-text mt-4">
            Bonjour {user.name}, voici un aperçu de vos projets et tâches
          </p>
          <div
            role="group"
            aria-label="Mode d'affichage des tâches"
            className="mt-6 flex flex-wrap items-center gap-3"
          >
            {VIEWS.map((v) => (
              <button
                key={v.id}
                type="button"
                aria-pressed={view === v.id}
                onClick={() => setView(v.id)}
                className={`flex items-center gap-2 rounded-[10px] px-4 py-2 font-medium text-(--color-principal) ${
                  view === v.id ? "bg-[#FFE8D9]" : "bg-white hover:bg-[#FFF4EC]"
                }`}
              >
                <img src={v.icon} alt="" width={20} height={20} className="h-5 w-5" />
                {v.label}
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="w-fit rounded-[10px] bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          + Créer un projet
        </button>
      </div>

      <section
        aria-labelledby="assigned-tasks-title"
        className="mt-6 w-full max-w-[1500px] rounded-[10px] border border-[#E5E7EB] bg-white px-4 py-6 shadow-sm md:px-6 lg:px-8"
      >
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="assigned-tasks-title" className="text-lg font-semibold">
              Mes tâches assignées
            </h2>
            <p className="small-text mt-1">Par ordre de priorité</p>
          </div>
          <search className="flex items-center gap-2 rounded-[7px] border border-gray-300 bg-white px-3 py-1.5">
            <label htmlFor="dashboard-search" className="sr-only">
              Rechercher une tâche
            </label>
            <input
              id="dashboard-search"
              type="search"
              placeholder="Rechercher une tâche…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-48 bg-transparent p-2 text-sm text-gray-800"
            />
            <img src="/images/icons/search.png" alt="" width={16} height={16} />
          </search>
        </div>

        <p role="status" className="sr-only">
          {q ? `${visibleTasks.length} tâche(s) trouvée(s)` : ""}
        </p>

        {tasks.length === 0 ? (
          <p className="text-sm text-gray-700">
            Aucune tâche ne vous est assignée pour le moment.
          </p>
        ) : visibleTasks.length === 0 ? (
          <p className="text-sm text-gray-700">
            Aucune tâche ne correspond à « {query} ».
          </p>
        ) : view === "LIST" ? (
          <TasksList tasks={visibleTasks} onTaskView={setSelectedTask} />
        ) : (
          <TasksKanban tasks={visibleTasks} onTaskView={setSelectedTask} />
        )}
      </section>

      {selectedTask && (
        <EditTaskModal
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onTaskUpdated={handleTaskUpdated}
        />
      )}

      <CreateProjectModal
        isOpen={isModalOpen}
        setIsOpen={setIsModalOpen}
        currentUser={user}
        allUsers={allUsers}
        onProjectCreated={(project) => router.push(`/projects/${project.id}`)}
      />
    </div>
  );
}
