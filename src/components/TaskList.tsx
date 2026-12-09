import TaskCard from "@/components/TaskCard";
import type { ITask } from "@/types";

interface TasksListProps {
  tasks: ITask[];
  onTaskView: (task: ITask) => void;
}

export default function TasksList({ tasks, onTaskView }: TasksListProps) {
  return (
    <ul className="flex flex-col gap-4">
      {tasks.map((task) => (
        <li key={task.id}>
          <TaskCard task={task} onTaskView={onTaskView} />
        </li>
      ))}
    </ul>
  );
}
