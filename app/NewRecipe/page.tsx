import { RecipeForm } from "@/components/Receta/RecipeForm";
import connectDB from "@/lib/db";
import { NavBar } from "@/components/NavBar";

export default async function RecetasPage() {
  // No necesitas buscar recetas aquí, el formulario las crea
  return (
    <main className="min-h-screen bg-base p-6">
      <NavBar />
      <RecipeForm />
    </main>
  );
}
