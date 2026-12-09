import type { Metadata } from "next";
import AuthLayout from "@/components/AuthLayout";
import SignupForm from "./SignupForm";

export const metadata: Metadata = {
  title: "Inscription",
  description:
    "Créez votre compte Abricot pour organiser vos projets et vos tâches en équipe.",
  alternates: { canonical: "/signup" },
};

export default function SignupPage() {
  return (
    <AuthLayout title="Inscription" image="/images/signup-page.jpg">
      <SignupForm />
    </AuthLayout>
  );
}
