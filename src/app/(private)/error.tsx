"use client";

import { useEffect } from "react";

export default function PrivateError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="text-2xl font-semibold">Une erreur est survenue</h1>
      <p className="mt-4 text-gray-700">
        Impossible de charger cette page pour le moment. Réessayez dans quelques
        instants.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 rounded-[10px] bg-black px-5 py-2 text-white hover:bg-gray-800"
      >
        Réessayer
      </button>
    </div>
  );
}
