"use client";

import { useEffect, useState } from "react";
import { ApiResponse } from "@/types";

interface ApiMessageProps {
  response: ApiResponse | null;
  duration?: number;
}

export default function ApiMessage({
  response,
  duration = 6000,
}: ApiMessageProps) {
  const [dismissed, setDismissed] = useState<ApiResponse | null>(null);

  useEffect(() => {
    if (!response) return;
    const timer = setTimeout(() => setDismissed(response), duration);
    return () => clearTimeout(timer);
  }, [response, duration]);

  const visible = response && dismissed !== response;
  const isSuccess = response?.success;

  return (
    <div
      role={isSuccess ? "status" : "alert"}
      aria-live={isSuccess ? "polite" : "assertive"}
      aria-atomic="true"
      className="pointer-events-none fixed top-5 right-5 z-60 w-full max-w-xs"
    >
      {visible && (
        <div
          className={`pointer-events-auto rounded border-l-4 p-4 shadow ${
            isSuccess
              ? "border-green-600 bg-green-50 text-green-900"
              : "border-red-600 bg-red-50 text-red-900"
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-semibold">{isSuccess ? "Succès" : "Erreur"}</p>
              <p className="text-sm">{response.message}</p>
              {response.error && (
                <p className="mt-1 text-xs text-gray-700">{response.error}</p>
              )}
            </div>
            <button
              type="button"
              aria-label="Fermer la notification"
              onClick={() => setDismissed(response)}
              className="rounded px-1 text-sm font-bold text-gray-700 hover:text-black"
            >
              <span aria-hidden="true">✕</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
