export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult<T> {
  success: boolean;
  errors?: ValidationError[];
  data?: T;
}

export interface Ingredient {
  name: string;
  amount: number | string;
  section: string;
  unit: string;
}

export interface RecipeFormData {
  name: string;
  description: string;
  ingredients: Ingredient[];
  timeMinutes: string;
  steps: string;
  kword: string;
  image: string[];
}

export interface RecipePayload {
  nombre: string;
  descripcion: string;
  ingredientes: Array<{
    name: string;
    amount: number;
    section: string;
    unit: string;
  }>;
  tiempoMinutos: number;
  pasos: string;
  kword: string[];
  imagen: string[];
}

export function validateRecipeForm(
  formData: RecipeFormData
): ValidationResult<RecipePayload> {
  const errors: ValidationError[] = [];

  // --- 1. Name debe existir ---
  if (!formData.name || formData.name.trim() === "") {
    errors.push({
      field: "name",
      message: "El nombre de la receta es obligatorio.",
    });
  }

  // --- 2. Descripción: capitalizar primera letra después de cada punto ---
  let description = formData.description;
  if (description) {
    description = description
      .split(". ")
      .map((sentence) => {
        const trimmed = sentence.trim();
        if (trimmed === "") return "";
        return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
      })
      .join(". ");
  }

  // --- 3. Ingredientes: al menos 1, cada item con name, amount, section, unit ---
  if (!Array.isArray(formData.ingredients) || formData.ingredients.length === 0) {
    errors.push({
      field: "ingredients",
      message: "Debe haber al menos un ingrediente.",
    });
  } else {
    const ingredientErrors: string[] = [];
    formData.ingredients.forEach((ing, index) => {
      if (!ing.name || ing.name.trim() === "") {
        ingredientErrors.push(`Ingrediente #${index + 1}: name es obligatorio.`);
      }
      if (!ing.unit || ing.unit.trim() === "") {
        ingredientErrors.push(`Ingrediente #${index + 1}: unit es obligatorio.`);
      }

      // amount: debe ser número o transformarse a número, EXCEPTO si unit es "Al gusto"
      if (ing.unit?.trim() === "Al gusto") {
        // amount puede ser vacío o texto libre
        ing.amount = ing.amount ?? "";
      } else {
        if (ing.amount === "" || ing.amount === null || ing.amount === undefined) {
          ingredientErrors.push(`Ingrediente #${index + 1}: amount no puede estar vacío.`);
        } else {
          const parsed = Number(ing.amount);
          if (isNaN(parsed)) {
            ingredientErrors.push(`Ingrediente #${index + 1}: amount debe ser un número.`);
          } else {
            // reemplazar amount por número
            ing.amount = parsed;
          }
        }
      }
    });

    if (ingredientErrors.length > 0) {
      errors.push(...ingredientErrors.map((msg) => ({ field: "ingredients", message: msg })));
    }
  }

  // --- 4. Tiempo de preparación: número mayor que 0 ---
  const timeNum = Number(formData.timeMinutes);
  if (isNaN(timeNum) || timeNum <= 0) {
    errors.push({
      field: "timeMinutes",
      message: "El tiempo de preparación debe ser un número mayor que 0.",
    });
  }

  // --- 5. Pasos: no vacío y al menos 5 palabras ---
  const steps = formData.steps?.trim() ?? "";
  const wordCount = steps.split(/\s+/).filter((w) => w.length > 0).length;
  if (steps === "") {
    errors.push({
      field: "steps",
      message: "Los pasos son obligatorios.",
    });
  } else if (wordCount < 5) {
    errors.push({
      field: "steps",
      message: "Los pasos deben tener al menos 5 palabras.",
    });
  }

  // --- 6. Palabras clave: debe ser string ---
  const kword = formData.kword ?? "";
  if (typeof kword !== "string") {
    errors.push({
      field: "kword",
      message: "Las palabras clave deben ser un texto.",
    });
  }

  // --- 7. Imágenes: debe ser array, no es obligatorio ---
  const image = formData.image ?? [];
  if (!Array.isArray(image)) {
    errors.push({
      field: "image",
      message: "Las imágenes deben ser un array.",
    });
  }

  // --- Si hay errores, devolverlos ---
  if (errors.length > 0) {
    return {
      success: false,
      errors,
    };
  }

  // --- Construir el payload limpio ---
  const payload: RecipePayload = {
    nombre: formData.name.trim(),
    descripcion: description.trim(),
    ingredientes: formData.ingredients.map((ing) => ({
      name: ing.name.trim(),
      amount: ing.amount as number,
      section: ing.section.trim(),
      unit: ing.unit.trim(),
    })),
    tiempoMinutos: timeNum,
    pasos: steps,
    kword: kword
      .split(",")
      .map((kw) => kw.trim())
      .filter((kw) => kw.length > 0),
    imagen: image,
  };

  return {
    success: true,
    data: payload,
  };
}
