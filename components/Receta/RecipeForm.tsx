"use client";
import { useState } from "react";
import IngredientesFields, { IngredienteRow } from "./IngredientesFields";
import { validateRecipeForm } from "./Validation";
import IngBoard from "./IngBoard";

export function RecipeForm() {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    ingredients: [] as IngredienteRow[],
    timeMinutes: "",
    steps: "",
    image: [] as string[],
    kword: "",
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [sections, setSections] = useState<string[]>([]);
  const [hasSections, setHasSections] = useState(false);
  const handleIngredientesChange = (ingredients: IngredienteRow[]) => {
    const ordenados = ingredients.sort((a, b) =>
      a.section.localeCompare(b.section),
    );
    setFormData((prev) => ({
      ...prev,
      ingredients: ordenados,
    }));
  };
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      Promise.all(
        Array.from(files).map(
          (file) =>
            new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result as string);
              reader.onerror = () => reject(reader.error);
              reader.readAsDataURL(file);
            }),
        ),
      ).then((images) => {
        setFormData((prev) => ({ ...prev, image: images }));
      });
    }
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    const validation = validateRecipeForm(formData);
    if (!validation.success) {
      setError(validation.errors![0].message);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/public/recipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          ingredients: formData.ingredients ?? [],
          timeMinutes: Number(formData.timeMinutes),
          steps: formData.steps,
          image: formData.image ?? [],
        }),
      });

      if (!res.ok) {
        console.log(res);
        throw new Error();
      }
      setSuccess(true);
      setFormData({
        name: "",
        description: "",
        ingredients: [],
        timeMinutes: "",
        steps: "",
        image: [],
        kword: "",
      });

      setTimeout(() => setSuccess(false), 13000);
    } catch (err: any) {
      setError(
        "Hubo un error inesperado al crear la receta, por favor intenta de nuevo. Si el problema persiste, contacta al administrador.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-row-reverse justify-center w-full gap-3">
      <IngBoard
        ingredients={formData.ingredients}
        onIngredientsChange={handleIngredientesChange}
        hasSections={hasSections}
        setSections={setSections}
        sections={sections}
      />
      <div className="w-48/100 mx-auto">
        <form onSubmit={handleSubmit} className="space-y-6">
          <h1 className="text-4xl font-bold text-main mb-1">Nueva Receta</h1>
          <h5 className="text-main text-sm">
            Los campos marcados como * son obligatorios
          </h5>
          {/* Nombre */}
          <div>
            <label htmlFor="name" className="block text-brand font-medium mb-2">
              Nombre de la receta *
            </label>
            <input
              id="name"
              type="text"
              required
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="Ej: Tortilla de papas"
              className="w-full px-4 py-3 rounded-lg bg-card text-main border border-white/10 focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </div>

          {/* Descripcion */}
          <div>
            <label
              htmlFor="description"
              className="block text-brand font-medium mb-2"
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
            <label className="block text-brand font-medium mb-2">
              Ingredientes *
            </label>
            <IngredientesFields
              ingredients={formData.ingredients}
              onIngredientsChange={handleIngredientesChange}
              hasSections={hasSections}
              setHasSections={setHasSections}
              sections={sections}
              setSections={setSections}
            />
          </div>

          {/* Tiempo */}
          <div>
            <label
              htmlFor="timeMinutes"
              className="block text-brand font-medium mb-2"
            >
              Tiempo de preparacion (minutos)*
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
            <label
              htmlFor="steps"
              className="block text-brand font-medium mb-2"
            >
              Pasos *
            </label>
            <textarea
              id="steps"
              rows={6}
              value={formData.steps}
              onChange={(e) =>
                setFormData({ ...formData, steps: e.target.value })
              }
              placeholder={
                hasSections
                  ? "Para varias secciones te recomendamos este formato:\nMasa:\n1.Mezclar la harina con el agua...\n2. Precalentar el horno a 180°C...\nRelleno:\n1. Cortar la papa en rodajas...\n2. Calentar aceite..."
                  : "1. Cortar la papa en rodajas...\n2. Calentar aceite..."
              }
              className="w-full px-4 py-3 rounded-lg bg-card text-main border border-white/10 focus:outline-none focus:ring-2 focus:ring-brand resize-none"
            />
          </div>

          {/* Key Words */}
          <div>
            <label
              htmlFor="kword"
              className="block text-brand font-medium mb-2"
            >
              Palabras clave
            </label>
            ¿Quisieras agregar una pabalabras clave que describan tu receta?
            Separalas por comas
            <input
              id="kword"
              type="text"
              value={formData.kword}
              onChange={(e) =>
                setFormData({ ...formData, kword: e.target.value })
              }
              className="mt-2 w-full px-4 py-3 rounded-lg bg-card text-main border border-white/10 focus:outline-none focus:ring-2 focus:ring-brand"
              placeholder="Ej: Papa, Tortilla, España, Almuerzo "
            />
          </div>

          {/* Imagen*/}
          <label className="block text-brand mb-2 font-medium ">
            Imagen de la receta
          </label>
          <div className="mb-4 flex items-end">
            {/* Input de archivo */}
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="block w-full text-sm text-main file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[var(--form-bt1)] file:text-white hover:file:opacity-90"
            />
          </div>
          {/* Preview de la imagen */}
          {formData.image.length > 0 && (
            <div className="mb-3 flex gap-3">
              {formData.image.map((image, index) => (
                <img
                  key={index}
                  src={image}
                  alt="Preview"
                  className="max-w-xs h-8 rounded-lg object-cover"
                />
              ))}
            </div>
          )}

          {/* Mensajes */}
          {success && <p className="success-message">Receta guardada exitosamente</p>}
          {error && <p className="error-message">{error}</p>}
          {/* Botón */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-6 rounded-lg bg-form-bt1 text-white font-medium hover:opacity-90 transition disabled:opacity-50"
          >
            {loading ? "Guardando..." : "Crear receta"}
          </button>
        </form>
      </div>
    </div>
  );
}
