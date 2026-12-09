"use client";

import { FormEvent, useState } from "react";
import { updatePasswordAction } from "@/app/actions/users/updatePasswordAction";
import Modal from "@/components/ui/Modal";
import FormError from "@/components/ui/FormError";

type Props = {
  onClose: () => void;
  onSuccess: () => void;
};

export default function ChangePasswordModal({ onClose, onSuccess }: Props) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await updatePasswordAction({ currentPassword, newPassword });
      onSuccess();
      onClose();
    } catch (err) {
      setError((err as Error)?.message || "Erreur lors du changement de mot de passe");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen onClose={onClose} title="Changer le mot de passe" className="max-w-[400px]">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label htmlFor="currentPassword" className="small-text mb-1 block">
            Mot de passe actuel
          </label>
          <input
            id="currentPassword"
            type="password"
            autoComplete="current-password"
            className="w-full rounded-lg border border-gray-300 px-4 py-2"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="newPassword" className="small-text mb-1 block">
            Nouveau mot de passe
          </label>
          <input
            id="newPassword"
            type="password"
            autoComplete="new-password"
            aria-describedby="newPassword-hint"
            className="w-full rounded-lg border border-gray-300 px-4 py-2"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <p id="newPassword-hint" className="mt-1 text-xs text-gray-700">
            8 caractères minimum, avec une majuscule, une minuscule et un chiffre.
          </p>
        </div>

        <FormError message={error} />

        <button
          type="submit"
          disabled={loading}
          aria-busy={loading}
          className="rounded-lg bg-black py-2 text-white hover:bg-gray-800 disabled:bg-gray-500"
        >
          {loading ? "Modification…" : "Modifier le mot de passe"}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="text-center text-sm text-gray-700 underline hover:text-black"
        >
          Annuler
        </button>
      </form>
    </Modal>
  );
}
