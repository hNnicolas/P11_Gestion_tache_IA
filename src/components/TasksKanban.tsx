import type { ITask, TaskStatus } from "@/types";
import { STATUS_LABELS } from "@/types";
import StatusBadge from "@/components/ui/StatusBadge";

interface TasksKanbanProps {
  tasks: ITask[];
  onTaskView: (task: ITask) => void;
}

const COLUMNS: TaskStatus[] = ["TODO", "IN_PROGRESS", "DONE"];

export default function TasksKanban({ tasks, onTaskView }: TasksKanbanProps) {
  return (
    <div className="flex flex-col gap-6 md:flex-row">
      {COLUMNS.map((status) => {
        const columnTasks = tasks.filter((t) => t.status === status);
        const headingId = `kanban-${status}`;

        return (
          <section
            key={status}
            aria-labelledby={headingId}
            className="min-w-0 flex-1 rounded-[10px] border border-[#E5E7EB] bg-white p-5 shadow-sm"
          >
            <h3
              id={headingId}
              className="mb-6 flex items-center gap-2 text-[15px] font-semibold text-[#111827]"
            >
              {STATUS_LABELS[status]}
              <span className="min-w-6 rounded-[15px] bg-[#E5E7EB] px-3 py-0.5 text-center text-xs font-medium">
                {columnTasks.length}
                <span className="sr-only"> tâche{columnTasks.length > 1 ? "s" : ""}</span>
              </span>
            </h3>

            {columnTasks.length === 0 ? (
              <p className="text-sm text-(--color-sous-texte) italic">Aucune tâche</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {columnTasks.map((task) => (
                  <li
                    key={task.id}
                    className="min-h-[140px] rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.05)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="min-w-0 flex-1 truncate text-[15px] font-semibold text-[#111827]">
                        {task.title}
                      </h4>
                      <StatusBadge status={task.status} className="shrink-0" />
                    </div>

                    <p className="mt-1 truncate text-[13px] text-(--color-sous-texte)">
                      {task.description || "Aucune description"}
                    </p>

                    <ul className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-(--color-sous-texte)">
                      <li className="flex min-w-0 items-center gap-1">
                        <img src="/images/icons/icon-folder.png" alt="" width={14} height={14} />
                        <span className="sr-only">Projet : </span>
                        <span className="max-w-[120px] truncate">
                          {task.project?.name ?? "Projet inconnu"}
                        </span>
                      </li>
                      {task.dueDate && (
                        <li className="flex items-center gap-1">
                          <img src="/images/icons/icon-calendar.png" alt="" width={14} height={14} />
                          <span className="sr-only">Échéance : </span>
                          {new Date(task.dueDate).toLocaleDateString("fr-FR", {
                            day: "2-digit",
                            month: "short",
                          })}
                        </li>
                      )}
                      <li className="flex items-center gap-1">
                        <img src="/images/icons/icon-message.png" alt="" width={14} height={14} />
                        {task.comments?.length ?? 0}
                        <span className="sr-only"> commentaire(s)</span>
                      </li>
                    </ul>

                    <button
                      type="button"
                      onClick={() => onTaskView(task)}
                      className="mt-5 rounded-lg bg-black px-6 py-3 text-[15px] font-medium text-white hover:bg-gray-800"
                    >
                      Voir<span className="sr-only"> la tâche « {task.title} »</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
