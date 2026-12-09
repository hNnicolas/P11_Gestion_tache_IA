import "server-only";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signToken } from "@/app/utils/auth";

interface ILoginUser {
  email: string;
  password: string;
}

export async function loginUser({ email, password }: ILoginUser) {
  if (!email || !password) throw new Error("Tous les champs sont requis.");

  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
  });
  const isValid = user && (await bcrypt.compare(password, user.password));
  if (!isValid) throw new Error("Email ou mot de passe incorrect.");

  const token = signToken({
    userId: user.id,
    email: user.email,
    name: user.name,
  });

  return {
    user: { id: user.id, email: user.email, name: user.name },
    token,
  };
}
