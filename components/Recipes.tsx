// components/Recipes.tsx
"use client";

import { useState, useEffect } from "react";
import { apiFetch } from "@/lib/apiFetch";

export function Recipes() {
  const [recetas, setRecetas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargarRecetas() {
      try {
        const res = await apiFetch("/api/public/recetas");
        
        if (!res.ok) {
          const errorData = await res.json().catch(() => ({}));
          console.log(errorData); 
          throw new Error(errorData.error || `Error ${res.status}`);
        }
        
        const data = await res.json();
        setRecetas(Array.isArray(data) ? data : []);
      } catch (e: any) {
        console.error("Error cargando recetas:", e);
        setError(e.message || "Error al cargar recetas");
      } finally {
        setLoading(false);
      }
    }

    cargarRecetas();
  }, []);

  if (loading) return <div>Cargando...</div>;
  if (error) {
    return <div style={{ color: "red" }}>Error</div>;
  }

  return (
    <div>
      {recetas.length === 0 ? (
        <p>No hay recetas</p>
      ) : (
        recetas.map((r: any) => (
          <div key={r._id}>
            <h2>{r.nombre}</h2>
            {r.descripcion && <p>{r.descripcion}</p>}
          </div>
        ))
      )}
    </div>
  );
}