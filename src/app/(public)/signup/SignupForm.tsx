"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createUser } from "@/app/actions/users/createUser";
import FormError from "@/components/ui/FormError";

const inputClass =
  "rounded-md border border-gray-400 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-(--color-principal)";

export default function SignupForm() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const update = (field: keyof typeof form) =>
    (e: { target: { value: string } }) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await createUser(form);
      router.push("/login?registered=1");
    } catch (err) {
      setError((err as Error).message || "Une erreur est survenue");
      setLoading(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        <label htmlFor="name" className="text-sm font-medium">
          Nom complet
        </label>
        <input
          id="name"
          type="text"
          value={form.name}
          onChange={update("name")}
          required
          autoComplete="name"
          className={inputClass}
        />

        <label htmlFor="email" className="mt-3 text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          type="email"
          value={form.email}
          onChange={update("email")}
          required
          autoComplete="email"
          className={inputClass}
        />

        <label htmlFor="password" className="mt-3 text-sm font-medium">
          Mot de passe
        </label>
        <input
          id="password"
          type="password"
          value={form.password}
          onChange={update("password")}
          required
          minLength={8}
          autoComplete="new-password"
          aria-describedby="password-hint"
          className={inputClass}
        />
        <p id="password-hint" className="text-xs text-gray-700">
          8 caractères minimum, avec une majuscule, une minuscule et un chiffre.
        </p>

        <FormError message={error} />

        <button
          type="submit"
          disabled={loading}
          aria-busy={loading}
          className="mx-auto mt-5 block w-full max-w-xs rounded-[15px] bg-black py-4 text-white transition-colors hover:bg-gray-800 disabled:bg-gray-600"
        >
          {loading ? "Création du compte…" : "S’inscrire"}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-gray-700">
        Déjà inscrit ?{" "}
        <Link
          href="/login"
          className="font-medium text-(--color-principal) underline underline-offset-2"
        >
          Se connecter
        </Link>
      </p>
    </>
  );
}
