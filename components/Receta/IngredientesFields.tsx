"use client";

import { useState } from "react";

export interface Ingredient {
  name: string;
  amount: string;
  unit: string;
  section?: string;
}
// Función para convertir a Title Case
const toTitleCase = (str: string): string => {
  if (!str) return str;
  return str
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

export const UNITS = [
  "Unidades",
  "Tazas",
  "Cucharadas",
  "Tsp",
  "Cucharaditas",
  "Oz",
  "Litros (L)",
  "Mililitros (mL)",
  "Kilogramos (kg)",
  "Gramos (g)",
  "Pizca",
  "Al gusto",
] as const;

interface IngredientsFieldsProps {
  ingredients: Ingredient[];
  onIngredientsChange: (ingredients: Ingredient[]) => void;
}

export default function IngredientsFields({
  ingredients,
  onIngredientsChange,
}: IngredientsFieldsProps) {
  const [newIngredient, setNewIngredient] = useState<Ingredient>({
    name: "",
    amount: "",
    unit: "",
    section: "",
  });

  const [sections, setSections] = useState<string[]>([]);
  const [hasSections, setHasSections] = useState(false);
  const [newSection, setNewSection] = useState("");

  const handleToggleSections = () => {
    setHasSections(!hasSections);

    if (!hasSections) {
      const updated = ingredients.map((ing) => ({
        ...ing,
        section: "General",
      }));
      onIngredientsChange(updated);
    } else {
      // Al desactivar el toggle de secciones, limpiar todas las secciones
      onIngredientsChange(ingredients.map((ing) => ({ ...ing, section: "" })));
      setSections([]);
    }
  };

  const addSection = () => {
    const trimmedName = newSection.trim();
    if (!trimmedName || sections.includes(trimmedName)) return;

    const updatedSections = [...sections, trimmedName];
    setSections(updatedSections);
    setNewSection("");

    // Asignar la nueva sección al ingrediente actual
    if (newIngredient.name.trim()) {
      setNewIngredient((prev) => ({ ...prev, section: trimmedName }));
    }
  };

  const removeSection = (sectionName: string) => {
    setSections(sections.filter((s) => s !== sectionName));

    // Remover el ingrediente en esa sección
    const filtered = ingredients.filter((ing) => ing.section !== sectionName);
    onIngredientsChange(filtered);
  };

  const addIngredient = () => {
    // Validar que el nombre no esté vacío
    if (!newIngredient.name.trim()) return;
    // Validar que la cantidad no esté vacía si no es "Al gusto"
    if (newIngredient.unit !== "Al gusto" && !newIngredient.amount.trim())
      return;
    const ingredientToAdd = {
      ...newIngredient,
      name: toTitleCase(newIngredient.name), // Asegurar formato al guardar
      unit: newIngredient.unit.trim() || UNITS[0],
      section: hasSections
        ? newIngredient.section || sections[sections.length - 1] || ""
        : "",
    };

    onIngredientsChange([...ingredients, ingredientToAdd]);
    setNewIngredient({ name: "", amount: "", unit: "", section: "" });
  };

  const removeIngredient = (index: number) => {
    onIngredientsChange(ingredients.filter((_, i) => i !== index));
  };

  const updateNewIngredientField = (field: keyof Ingredient, value: string) => {
    setNewIngredient((prev) => ({ ...prev, [field]: value }));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addIngredient();
    }
  };

  return (
    <div style={{ marginBottom: "20px" }}>
      {/* Toggle: ¿Dividido en secciones? */}
      <div className="flex items-center gap-3 mb-4">
        <span className="text-main">
          ¿Tu receta está dividida en más de una sección? Ej: Masa, Cobertura,
          Relleno, etc.
        </span>
        <button
          type="button"
          onClick={handleToggleSections}
          className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
            hasSections ? "bg-[var(--form-bt1)]" : "bg-gray-500"
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
              hasSections ? "translate-x-7" : "translate-x-0"
            }`}
          />
        </button>
      </div>

      {/* ====== MODO CON SECCIONES ====== */}
      {hasSections && (
        <div className="mb-4">
          <h4 className="text-main mb-2 font-medium">
            Secciones de la receta {/* Lista de secciones */}
            {sections.length > 0 && (
              <div className="flex items-center gap-2 mb-3 mt-3">
                {sections.map((sectionName) => (
                  <div
                    key={sectionName}
                    onClick={() => removeSection(sectionName)}
                    className="border-main cursor-pointer inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-card/50 text-main hover:bg-black/26 hover:text-red-700 font-bold transition-colors"
                  >
                    <span>{sectionName}</span>
                    <span className="text-red-500">×</span>
                  </div>
                ))}
              </div>
            )}
          </h4>

          <div className="flex gap-2 items-center mb-3 flex-wrap">
            <input
              type="text"
              placeholder="Nombre de la sección (ej: Masa, Cobertura...)"
              value={newSection}
              onChange={(e) => setNewSection(toTitleCase(e.target.value))}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addSection();
                }
              }}
              className="flex-1 px-4 py-3 rounded-lg bg-card text-main border border-white/10 focus:outline-none focus:ring-2 focus:ring-brand"
            />
            <button
              type="button"
              onClick={addSection}
              className="px-4 py-3 rounded-lg bg-[var(--form-bt1)] text-white font-bold hover:opacity-90 hover:scale-105 cursor-pointer transition-all duration-200"
            >
              + Agregar sección
            </button>
          </div>
        </div>
      )}

      {/* ====== FORMULARIO INGREDIENTE ====== */}
      {(!hasSections || sections.length > 0) && (
        <div className="flex gap-2 items-center mb-2 flex-wrap space-y-2">
          <input
            type="text"
            placeholder="Ingrediente"
            value={newIngredient.name}
            onChange={(e) =>
              updateNewIngredientField("name", toTitleCase(e.target.value))
            }
            onKeyDown={handleKeyPress}
            className="w-1/4 px-4 py-3 rounded-lg bg-card text-main border border-white/10 focus:outline-none focus:ring-2 focus:ring-brand"
          />
          <input
            type="number"
            placeholder="Cantidad"
            value={newIngredient.amount}
            onChange={(e) => updateNewIngredientField("amount", e.target.value)}
            onKeyDown={handleKeyPress}
            className="w-1/5 px-4 py-3 rounded-lg bg-card text-main border border-white/10 focus:outline-none focus:ring-2 focus:ring-brand"
          />
          <select
            value={newIngredient.unit}
            onChange={(e) => updateNewIngredientField("unit", e.target.value)}
            onKeyDown={handleKeyPress}
            className="w-1/4 px-4 py-3 rounded-lg bg-card text-main border border-white/10 focus:outline-none focus:ring-2 focus:ring-brand"
          >
            {UNITS.map((unit) => (
              <option key={unit} value={unit}>
                {unit}
              </option>
            ))}
          </select>

          {/* Select de sección */}
          {hasSections && sections.length > 0 && (
            <select
              value={newIngredient.section}
              onChange={(e) =>
                updateNewIngredientField("section", e.target.value)
              }
              onKeyDown={handleKeyPress}
              className="w-1/4 px-4 py-3 rounded-lg bg-card text-main border border-white/10 focus:outline-none focus:ring-2 focus:ring-brand"
            >
              {sections.map((sectionName) => (
                <option key={sectionName} value={sectionName}>
                  {sectionName}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={addIngredient}
            className="px-4 py-3 rounded-lg bg-[var(--form-bt1)] text-white font-bold hover:opacity-90 hover:scale-105 cursor-pointer transition-all duration-200"
          >
            + Agregar ingrediente
          </button>
        </div>
      )}

      {/* JSON preview 
      <div style={{ marginTop: "20px" }}>
        <h3 style={{ color: "#fff", marginBottom: "10px" }}>JSON</h3>
        <pre
          style={{
            background: "#f4f4f8",
            padding: "15px",
            borderRadius: "8px",
            overflow: "auto",
            color: "#333",
          }}
        >
          {JSON.stringify(ingredients, null, 2)}
        </pre>
      </div>*/}
    </div>
  );
}
