"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import FormError from "@/components/ui/FormError";

const inputClass =
  "rounded-md border border-gray-400 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-(--color-principal)";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Erreur de connexion");

      router.replace("/dashboard");
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        <label htmlFor="email" className="text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
          aria-invalid={!!error}
          aria-describedby={error ? "login-error" : undefined}
          className={inputClass}
        />

        <label htmlFor="password" className="mt-3 text-sm font-medium">
          Mot de passe
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
          aria-invalid={!!error}
          aria-describedby={error ? "login-error" : undefined}
          className={inputClass}
        />

        <FormError id="login-error" message={error} />

        <button
          type="submit"
          disabled={loading}
          aria-busy={loading}
          className="mx-auto mt-5 block w-full max-w-xs rounded-[15px] bg-black py-4 text-white transition-colors hover:bg-gray-800 disabled:bg-gray-600"
        >
          {loading ? "Connexion en cours…" : "Se connecter"}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-gray-700">
        Pas encore inscrit ?{" "}
        <Link
          href="/signup"
          className="font-medium text-(--color-principal) underline underline-offset-2"
        >
          Créer un compte
        </Link>
      </p>
    </>
  );
}
