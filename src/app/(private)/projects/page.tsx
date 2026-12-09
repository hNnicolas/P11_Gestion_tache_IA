import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getUser } from "@/app/actions/users/user";
import { getProjectsAction } from "@/app/actions/projects/getProjectsAction";
import { getAllUsersAction } from "@/app/actions/users/getAllUsersAction";
import ProjectsClient from "./ProjectsClient";

export const metadata: Metadata = { title: "Mes projets" };

export default async function ProjectsPage() {
  const user = await getUser();
  if (!user) redirect("/api/auth/logout");

  const [projects, allUsers] = await Promise.all([
    getProjectsAction(),
    getAllUsersAction(),
  ]);

  return (
    <ProjectsClient
      initialProjects={projects}
      allUsers={allUsers}
      currentUser={{ ...user, name: user.name ?? "" }}
    />
  );
}
