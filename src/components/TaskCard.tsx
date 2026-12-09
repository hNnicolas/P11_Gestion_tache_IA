import type { ITask } from "@/types";
import StatusBadge from "@/components/ui/StatusBadge";

type Props = {
  task: ITask;
  onTaskView: (task: ITask) => void;
};

export default function TaskCard({ task, onTaskView }: Props) {
  const commentCount = task.comments?.length ?? 0;

  return (
    <article
      aria-labelledby={`task-title-${task.id}`}
      className="flex flex-col items-start justify-between gap-4 rounded-xl border border-[#EFF0F3] bg-white p-6 shadow-sm md:flex-row md:items-center"
    >
      <div className="flex max-w-[820px] flex-col gap-2">
        <h3 id={`task-title-${task.id}`} className="text-base font-semibold text-black">
          {task.title}
        </h3>
        <p className="small-text">{task.description || "Pas de description"}</p>

        <ul className="small-text mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px]">
          <li className="flex items-center gap-2">
            <img src="/images/icons/icon-folder.png" alt="" width={16} height={16} />
            <span className="sr-only">Projet : </span>
            {task.project?.name ?? "Projet inconnu"}
          </li>
          <li className="flex items-center gap-2">
            <img src="/images/icons/icon-calendar.png" alt="" width={16} height={16} />
            <span className="sr-only">Échéance : </span>
            {task.dueDate
              ? new Date(task.dueDate).toLocaleDateString("fr-FR", {
                  day: "numeric",
                  month: "long",
                })
              : "Pas de date"}
          </li>
          <li className="flex items-center gap-2">
            <img src="/images/icons/icon-message.png" alt="" width={16} height={16} />
            {commentCount} commentaire{commentCount > 1 ? "s" : ""}
          </li>
        </ul>
      </div>

      <div className="flex min-w-[130px] flex-col items-start gap-4 md:items-end">
        <StatusBadge status={task.status} />
        <button
          type="button"
          onClick={() => onTaskView(task)}
          className="rounded-[10px] bg-black px-6 py-2 text-sm text-white shadow-md hover:bg-gray-800"
        >
          Voir<span className="sr-only"> la tâche « {task.title} »</span>
        </button>
      </div>
    </article>
  );
}
