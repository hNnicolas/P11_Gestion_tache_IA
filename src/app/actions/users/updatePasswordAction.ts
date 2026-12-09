"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/app/utils/auth";
import { validateUpdatePasswordData } from "@/app/utils/validation";

export async function updatePasswordAction({
  currentPassword,
  newPassword,
}: {
  currentPassword: string;
  newPassword: string;
}) {
  const { userId } = await requireSession();

  const errors = validateUpdatePasswordData({ currentPassword, newPassword });
  if (errors.length > 0) throw new Error(errors[0].message);

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error("Utilisateur non trouvé");

  const isValid = await bcrypt.compare(currentPassword, user.password);
  if (!isValid) throw new Error("Mot de passe actuel incorrect");

  await prisma.user.update({
    where: { id: userId },
    data: { password: await bcrypt.hash(newPassword, 12) },
  });

  return { success: true };
}
