import type { Metadata } from "next";
import AuthLayout from "@/components/AuthLayout";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Connexion",
  description:
    "Connectez-vous à Abricot pour retrouver vos projets, vos tâches et la génération de tâches par IA.",
  alternates: { canonical: "/login" },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ registered?: string }>;
}) {
  const { registered } = await searchParams;

  return (
    <AuthLayout title="Connexion" image="/images/login-page.jpg">
      {registered && (
        <p role="status" className="mb-6 rounded-md bg-green-50 p-3 text-sm text-green-900">
          Compte créé avec succès. Vous pouvez vous connecter.
        </p>
      )}
      <LoginForm />
    </AuthLayout>
  );
}
