import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getUser } from "@/app/actions/users/user";
import { getAllUsersAction } from "@/app/actions/users/getAllUsersAction";
import { getAssignedTasksAction } from "@/app/actions/tasks/getAssignedTasksAction";
import DashboardClient from "./DashboardClient";

export const metadata: Metadata = { title: "Tableau de bord" };

export default async function DashboardPage() {
  const user = await getUser();
  if (!user) redirect("/api/auth/logout");

  const [tasks, allUsers] = await Promise.all([
    getAssignedTasksAction(),
    getAllUsersAction(),
  ]);

  return (
    <DashboardClient
      user={{ ...user, name: user.name ?? "" }}
      initialTasks={tasks}
      allUsers={allUsers}
    />
  );
}
