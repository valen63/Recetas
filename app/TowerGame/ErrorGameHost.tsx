"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { API_ERROR_500_EVENT, type ApiError500Detail } from "@/lib/apiFetch";

// El juego solo se descarga cuando se abre la ventana (no pesa en la carga normal)
const PastelGame = dynamic(
  () => import("./PastelGame").then((m) => m.PastelGame),
  {
    ssr: false,
    loading: () => (
      <div className="flex aspect-[9/14] w-full items-center justify-center rounded-xl bg-base text-sm opacity-70">
        Horneando el juego… 🎂
      </div>
    ),
  }
);

// Ventana que se abre sola cuando apiFetch detecta un error 500.
export function ErrorGameHost() {
  const [error, setError] = useState<ApiError500Detail | null>(null);

  // Escuchar el aviso de error 500
  useEffect(() => {
    const onError = (e: Event) =>
      setError((e as CustomEvent<ApiError500Detail>).detail);
    window.addEventListener(API_ERROR_500_EVENT, onError);
    return () => window.removeEventListener(API_ERROR_500_EVENT, onError);
  }, []);

  // Mientras está abierta: Escape cierra y la página de fondo no hace scroll
  useEffect(() => {
    if (!error) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setError(null);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [error]);

  if (!error) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="error-game-title"
        className="w-full max-w-sm max-h-full overflow-y-auto rounded-2xl bg-card text-main shadow-2xl border border-white/10 p-5"
      >
        <h2 id="error-game-title" className="text-xl font-bold">
          ¡Ups! Se nos quemó el horno 🔥
        </h2>

        <p className="mt-2 text-sm opacity-80">
          El servidor respondió con un error 500 en{" "}
          <span className="font-mono">
            {error.method} {error.url}
          </span>
          :
        </p>
        <p className="mt-1 text-sm font-mono text-red-500 break-words">
          {error.message}
        </p>

        <p className="mt-4 font-medium">
          Mientras tanto, arma el pastel más alto que puedas.
        </p>

        {/* El ancho se limita para que el juego quepa en pantallas bajas */}
        <div
          className="mx-auto mt-3"
          style={{ maxWidth: "min(100%, calc((100dvh - 280px) * 9 / 14))" }}
        >
          <PastelGame />
        </div>

        <button
          type="button"
          onClick={() => setError(null)}
          className="mt-4 w-full rounded-lg py-3 px-6 font-medium text-white bg-[var(--accent)] hover:opacity-90 transition"
        >
          Cerrar
        </button>
      </div>
    </div>
  );
}
