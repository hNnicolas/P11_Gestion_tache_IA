"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/app/utils/auth";

export type UserForClient = {
  id: string;
  email: string;
  name: string;
};

export async function getAllUsersAction(): Promise<UserForClient[]> {
  try {
    if (!(await getSession())) return [];

    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true },
      orderBy: { name: "asc" },
    });

    return users.map((u) => ({
      id: u.id,
      email: u.email,
      name: u.name ?? "Utilisateur",
    }));
  } catch (err) {
    console.error("Erreur getAllUsersAction:", err);
    return [];
  }
}
