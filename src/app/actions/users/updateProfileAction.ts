"use server";

import { prisma } from "@/lib/prisma";
import { requireSession } from "@/app/utils/auth";
import { validateUpdateProfileData } from "@/app/utils/validation";

interface UpdateProfileInput {
  name?: string;
  email?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

export async function updateProfileAction({
  name,
  email,
}: UpdateProfileInput): Promise<User> {
  const { userId } = await requireSession();

  const errors = validateUpdateProfileData({ name, email });
  if (errors.length > 0) throw new Error(errors[0].message);

  const normalizedEmail = email?.trim().toLowerCase();

  if (normalizedEmail) {
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true },
    });
    if (existingUser && existingUser.id !== userId) {
      throw new Error("Un utilisateur avec cet email existe déjà");
    }
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(name !== undefined && { name: name.trim() }),
      ...(normalizedEmail && { email: normalizedEmail }),
    },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return { ...updated, name: updated.name ?? "" };
}
