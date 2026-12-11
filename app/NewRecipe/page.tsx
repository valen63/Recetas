import { RecipeForm } from "@/components/Receta/RecipeForm";
import connectDB from "@/lib/db";
import { NavBar } from "@/components/NavBar";

export default async function RecetasPage() {
  // No necesitas buscar recetas aquí, el formulario las crea
  return (
    <main className="min-h-screen bg-base p-6">
      <NavBar />
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-main mb-8">
          Nueva Receta
        </h1>
        <RecipeForm />
      </div>
    </main>
  );
}