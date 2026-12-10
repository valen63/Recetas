"use client";
import { useState } from "react";
import { apiFetch } from "@/lib/apiFetch";

export function RecetaForm() {
  const [formData, setFormData] = useState({
    nombre: "",
    ingredientes: "",
    tiempoMinutos: "",
    pasos: "",
    imagen: "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      const res = await apiFetch("/api/public/recetas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: formData.nombre,
          ingredientes: formData.ingredientes
            ? formData.ingredientes
                .split("\n")
                .map((i) => i.trim())
                .filter(Boolean)
            : [],
          tiempoMinutos: Number(formData.tiempoMinutos),
          pasos: formData.pasos,
          imagen: formData.imagen,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Error al crear receta");
      }

      setSuccess(true);
      setFormData({
        nombre: "",
        ingredientes: "",
        tiempoMinutos: "",
        pasos: "",
        imagen: "",
      });

      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Nombre */}
      <div>
        <label htmlFor="nombre" className="block text-main font-medium mb-2">
          Nombre de la receta
        </label>
        <input
          id="nombre"
          type="text"
          required
          value={formData.nombre}
          onChange={(e) =>
            setFormData({ ...formData, nombre: e.target.value })
          }
          placeholder="Ej: Tortilla de papas"
          className="w-full px-4 py-3 rounded-lg bg-card text-main border border-white/10 focus:outline-none focus:ring-2 focus:ring-brand"
        />
      </div>

      {/* Ingredientes (uno por línea) */}
      <div>
        <label
          htmlFor="ingredientes"
          className="block text-main font-medium mb-2"
        >
          Ingredientes (uno por línea)
        </label>
        <textarea
          id="ingredientes"
          rows={5}
          value={formData.ingredientes}
          onChange={(e) =>
            setFormData({ ...formData, ingredientes: e.target.value })
          }
          placeholder={"2 huevos\n1 papa grande\nSal y pimienta"}
          className="w-full px-4 py-3 rounded-lg bg-card text-main border border-white/10 focus:outline-none focus:ring-2 focus:ring-brand resize-none"
        />
      </div>

      {/* Tiempo */}
      <div>
        <label htmlFor="tiempo" className="block text-main font-medium mb-2">
          Tiempo (minutos)
        </label>
        <input
          id="tiempo"
          type="number"
          min="0"
          value={formData.tiempoMinutos}
          onChange={(e) =>
            setFormData({
              ...formData,
              tiempoMinutos: e.target.value,
            })
          }
          placeholder="20"
          className="w-full px-4 py-3 rounded-lg bg-card text-main border border-white/10 focus:outline-none focus:ring-2 focus:ring-brand"
        />
      </div>

      {/* Pasos */}
      <div>
        <label htmlFor="pasos" className="block text-main font-medium mb-2">
          Pasos
        </label>
        <textarea
          id="pasos"
          rows={6}
          value={formData.pasos}
          onChange={(e) =>
            setFormData({ ...formData, pasos: e.target.value })
          }
          placeholder="1. Cortar la papa en rodajas...&#10;2. Calentar aceite..."
          className="w-full px-4 py-3 rounded-lg bg-card text-main border border-white/10 focus:outline-none focus:ring-2 focus:ring-brand resize-none"
        />
      </div>

      {/* Imagen (URL) */}
      <div>
        <label htmlFor="imagen" className="block text-main font-medium mb-2">
          URL de imagen (opcional)
        </label>
        <input
          id="imagen"
          type="url"
          value={formData.imagen}
          onChange={(e) =>
            setFormData({ ...formData, imagen: e.target.value })
          }
          placeholder="https://ejemplo.com/foto.jpg"
          className="w-full px-4 py-3 rounded-lg bg-card text-main border border-white/10 focus:outline-none focus:ring-2 focus:ring-brand"
        />
      </div>

      {/* Botón */}
      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 px-6 rounded-lg bg-brand text-white font-medium hover:opacity-90 transition disabled:opacity-50"
      >
        {loading ? "Guardando..." : "Crear receta"}
      </button>

      {/* Mensajes */}
      {success && (
        <p className="text-green-500 text-center font-medium">
          ✅ Receta guardada exitosamente
        </p>
      )}
      {error && (
        <p className="text-red-500 text-center font-medium">{error}</p>
      )}
    </form>
  );
}