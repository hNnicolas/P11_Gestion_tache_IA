import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProjectByIdAction } from "@/app/actions/users/getProfileAction";
import SingleProjectClient from "./SingleProjectClient";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await getProjectByIdAction((await params).id);
  return { title: project?.name ?? "Projet introuvable" };
}

export default async function SingleProjectPage({ params }: Props) {
  const project = await getProjectByIdAction((await params).id);
  if (!project) notFound();

  return <SingleProjectClient project={project} />;
}
