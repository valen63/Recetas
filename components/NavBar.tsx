"use client";
import "../app/globals.css";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function NavBar() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return <button disabled className="theme-toggle-skeleton" />;

  const isDark = resolvedTheme === "dark";

  return (
    <>
      <div className="navback max-w"></div>
      <nav className="fixed top-0 left-0 right-0 z-50 flex justify-between items-center p-4 bg-base/80 backdrop-blur-sm border-b border-white/10">
        <a href="/">
          <img
            src={isDark ? "/imagen/BigotitosD.png" : "/imagen/Bigotitos.png"}
            alt="Logo"
            className="h-10 w-auto"
            style={{ height: "50px" }}
          />
        </a>
        <button
          onClick={() => setTheme(isDark ? "light" : "dark")}
          aria-label="Cambiar tema"
          className="theme-toggle"
        >
          <span className="theme-toggle-icon">
            {isDark ? (
              <svg
                className="theme-toggle-icon"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            ) : (
              <svg
                className="theme-toggle-icon"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </span>
        </button>
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Abrir menú"
          className="w-10 h-10 flex items-center justify-center rounded-lg bg-card hover:opacity-80 transition border border-[var(--text)]"
        >
          <div className="flex flex-col gap-1.5">
            <span
              className={`block w-6 h-0.75 rounded-full transition-transform duration-300 hamb${
                menuOpen ? "rotate-45 translate-y-2" : ""
              }`}
            />
            <span
              className={`block w-6 h-0.75 rounded-full hamb transition-opacity duration-300 ${
                menuOpen ? "opacity-0" : ""
              }`}
            />
            <span
              className={`block w-6 h-0.75 rounded-full hamb transition-transform duration-300 ${
                menuOpen ? "-rotate-45 -translate-y-2" : ""
              }`}
            />
          </div>
        </button>
      </nav>
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* --- Menú lateral derecho --- */}
      <div
        className={`fixed top-0 right-0 z-50 h-full w-64 bg-base border-l border-white/10 shadow-2xl transition-transform duration-300 ${
          menuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex flex-col p-6 gap-4 mt-16">
          <a
            href="/CrearReceta"
            onClick={() => setMenuOpen(false)}
            className="text-main hover:text-brand transition font-medium text-lg py-2 border-b border-[var(--text)]"
          >
            Crear Receta
          </a>
        </div>
      </div>
    </>
  );
}
