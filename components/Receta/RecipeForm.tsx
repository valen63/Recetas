"use client";
import { useState } from "react";
import IngredientesFields, { IngredienteRow } from "./IngredientesFields";

export function RecipeForm() {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    ingredients: [] as IngredienteRow[],
    timeMinutes: "",
    steps: "",
    image: "",
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleIngredientesChange = (ingredients: IngredienteRow[]) => {
    setFormData((prev) => ({
      ...prev,
      ingredients: ingredients,
    }));
  };
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        // reader.result es un string base64 que puedes guardar en formData.image
        setFormData((prev) => ({
          ...prev,
          image: reader.result as string,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      const res = await fetch("/api/recetas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: formData.nombre,
          ingredientes: formData.ingredientes ? formData.ingredientes : [],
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
        descripcion: "",
        ingredientes: [],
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
        <label htmlFor="name" className="block text-main font-medium mb-2">
          Nombre de la receta
        </label>
        <input
          id="name"
          type="text"
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Ej: Tortilla de papas"
          className="w-full px-4 py-3 rounded-lg bg-card text-main border border-white/10 focus:outline-none focus:ring-2 focus:ring-brand"
        />
      </div>

      {/* Descripcion */}
      <div>
        <label
          htmlFor="description"
          className="block text-main font-medium mb-2"
        >
          Descripción
        </label>
        <textarea
          id="description"
          rows={3}
          value={formData.description}
          onChange={(e) =>
            setFormData({ ...formData, description: e.target.value })
          }
          placeholder="¿Quisieras agregar una descripcion? Ej: La tortilla de papas es un plato tradicional español. Me encanta porque es fácil de preparar y siempre está deliciosa, y es perfecta para compartir en familia."
          className="w-full px-4 py-3 rounded-lg bg-card text-main border border-white/10 focus:outline-none focus:ring-2 focus:ring-brand resize-none"
        />
      </div>

      {/* Ingredientes */}
      <div>
        <label className="block text-main font-medium mb-2">Ingredientes</label>
        <IngredientesFields
          ingredients={formData.ingredients}
          onIngredientsChange={handleIngredientesChange}
        />
      </div>

      {/* Tiempo */}
      <div>
        <label htmlFor="timeMinutes" className="block text-main font-medium mb-2">
          Tiempo (minutos)
        </label>
        <input
          id="timeMinutes"
          type="number"
          min="0"
          value={formData.timeMinutes}
          onChange={(e) =>
            setFormData({
              ...formData,
              timeMinutes: e.target.value,
            })
          }
          placeholder="20"
          className="w-full px-4 py-3 rounded-lg bg-card text-main border border-white/10 focus:outline-none focus:ring-2 focus:ring-brand"
        />
      </div>

      {/* Pasos */}
      <div>
        <label htmlFor="steps" className="block text-main font-medium mb-2">
          Pasos
        </label>
        <textarea
          id="steps"
          rows={6}
          value={formData.steps}
          onChange={(e) => setFormData({ ...formData, steps: e.target.value })}
          placeholder="1. Cortar la papa en rodajas...&#10;2. Calentar aceite..."
          className="w-full px-4 py-3 rounded-lg bg-card text-main border border-white/10 focus:outline-none focus:ring-2 focus:ring-brand resize-none"
        />
      </div>

      {/* Imagen*/}
      <label className="block text-main mb-2 font-medium">
        Imagen de la receta
      </label>
      <div className="mb-4 flex items-end">
        {/* Input de archivo */}
        <input
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="block w-full text-sm text-main
      file:mr-4 file:py-2 file:px-4
      file:rounded-lg file:border-0
      file:text-sm file:font-semibold
      file:bg-[var(--form-bt1)] file:text-white
      hover:file:opacity-90"
        />
      </div>
      {/* Preview de la imagen */}
      {formData.image && (
        <div className="mb-3">
          <img
            src={formData.image}
            alt="Preview"
            className="max-w-xs h-25 rounded-lg object-cover"
          />
        </div>
      )}

      {/* Mensajes */}
      {success && (
        <p className="text-green-500 text-center font-medium">
          ✅ Receta guardada exitosamente
        </p>
      )}
      {error && <p className="text-red-500 text-center font-medium">{error}</p>}
      {/* Botón */}
      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 px-6 rounded-lg bg-form-bt1 text-white font-medium hover:opacity-90 transition disabled:opacity-50"
      >
        {loading ? "Guardando..." : "Crear receta"}
      </button>
    </form>
  );
}
