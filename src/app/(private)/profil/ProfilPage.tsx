"use client";

import { FormEvent, useState } from "react";
import { updateProfileAction } from "@/app/actions/users/updateProfileAction";
import ApiMessage from "@/components/ApiMessage";
import ChangePasswordModal from "@/components/ChangePasswordModal";
import { ApiResponse } from "@/types";
import { useUser } from "@/context/UserContext";

export default function ProfilPageClient() {
  const { user, setUser } = useUser();
  const [firstName, ...rest] = (user?.name ?? "").split(" ");
  const [prenom, setPrenom] = useState(firstName ?? "");
  const [nom, setNom] = useState(rest.join(" "));
  const [email, setEmail] = useState(user?.email ?? "");
  const [loading, setLoading] = useState(false);
  const [apiResponse, setApiResponse] = useState<ApiResponse | null>(null);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  const handleUpdateProfile = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const updated = await updateProfileAction({
        name: `${prenom.trim()} ${nom.trim()}`.trim(),
        email,
      });
      setUser(updated);
      setApiResponse({ success: true, message: "Profil mis à jour !" });
    } catch (err) {
      setApiResponse({
        success: false,
        message: "Impossible de mettre à jour le profil",
        error: (err as Error).message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-4 py-6 pb-24 md:px-6">
      <ApiMessage response={apiResponse} />

      <section
        aria-labelledby="profile-title"
        className="mx-auto mt-6 max-w-[1500px] rounded-[10px] border border-[#E5E7EB] bg-white p-6 shadow-sm md:p-12"
      >
        <h1 id="profile-title" className="text-xl font-semibold text-black">
          Mon compte
        </h1>
        <p className="mt-1 mb-10 text-(--color-sous-texte)">{user?.name}</p>

        <form className="flex flex-col gap-6" onSubmit={handleUpdateProfile}>
          <div>
            <label htmlFor="nom" className="small-text mb-2 block">
              Nom
            </label>
            <input
              id="nom"
              type="text"
              autoComplete="family-name"
              className="h-12 w-full rounded-lg border border-gray-300 px-4"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              required
            />
          </div>

          <div>
            <label htmlFor="prenom" className="small-text mb-2 block">
              Prénom
            </label>
            <input
              id="prenom"
              type="text"
              autoComplete="given-name"
              className="h-12 w-full rounded-lg border border-gray-300 px-4"
              value={prenom}
              onChange={(e) => setPrenom(e.target.value)}
              required
            />
          </div>

          <div>
            <label htmlFor="email" className="small-text mb-2 block">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              className="h-12 w-full rounded-lg border border-gray-300 px-4"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            aria-busy={loading}
            className="mt-6 w-fit rounded-lg bg-black px-6 py-3 text-sm text-white hover:bg-gray-800 disabled:bg-gray-500"
          >
            {loading ? "Enregistrement…" : "Modifier les informations"}
          </button>
        </form>

        <div className="mt-12 border-t border-gray-200 pt-8">
          <button
            type="button"
            onClick={() => setIsPasswordModalOpen(true)}
            className="rounded-lg bg-gray-200 px-6 py-3 text-sm text-gray-900 hover:bg-gray-300"
          >
            Changer le mot de passe
          </button>
        </div>
      </section>

      {isPasswordModalOpen && (
        <ChangePasswordModal
          onClose={() => setIsPasswordModalOpen(false)}
          onSuccess={() =>
            setApiResponse({ success: true, message: "Mot de passe mis à jour !" })
          }
        />
      )}
    </div>
  );
}
