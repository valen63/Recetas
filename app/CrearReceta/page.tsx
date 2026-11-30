import { RecetaForm } from "@/components/RecetaForm";
import connectDB from "@/lib/db";

export default async function RecetasPage() {
  // No necesitas buscar recetas aquí, el formulario las crea
  return (
    <main className="min-h-screen bg-base p-6">
      <div className="max-w-lg mx-auto">
        <h1 className="text-3xl font-bold text-main mb-8">
          Nueva Receta
        </h1>
        <RecetaForm />
      </div>
    </main>
  );
}