export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface IUser {
  id: string;
  email: string;
  name: string;
}

export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE" | "CANCELLED";
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export const STATUS_LABELS: Record<TaskStatus, string> = {
  TODO: "À faire",
  IN_PROGRESS: "En cours",
  DONE: "Terminée",
  CANCELLED: "Annulée",
};

export interface ITask {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  projectId: string;
  project: {
    id: string;
    name: string;
    description: string | null;
    ownerId?: string;
    members?: { id: string; name: string | null }[];
  };
  assignees: {
    user: {
      id: string;
      name: string | null;
      email: string;
    };
  }[];
  comments: {
    id: string;
    content: string;
    author: {
      id: string;
      name: string | null;
    };
    createdAt: Date;
    updatedAt: Date;
  }[];
  priority: TaskPriority;
  dueDate: Date | null;
  creatorId: string;
}

export interface IComment {
  id: string;
  taskId: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  author: {
    id: string;
    name: string | null;
  };
}
