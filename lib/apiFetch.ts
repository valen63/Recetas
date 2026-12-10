// Envoltorio de fetch para llamar a la API del proyecto.
// Si la respuesta es un error 500, avisa a toda la app con un evento
// para que se pueda abrir el minijuego de pasteles.

export const API_ERROR_500_EVENT = "api:error-500";

export type ApiError500Detail = {
  url: string;
  method: string;
  message: string;
};

export async function apiFetch(
  url: string,
  init?: RequestInit
): Promise<Response> {
  const res = await fetch(url, init);

  if (res.status === 500 && typeof window !== "undefined") {
    let message = "Error interno del servidor";
    try {
      // clone() para no consumir el cuerpo: quien llamó aún puede leerlo
      const data = await res.clone().json();
      if (data?.error) message = String(data.error);
    } catch {
      // La respuesta no era JSON: se queda el mensaje genérico
    }

    window.dispatchEvent(
      new CustomEvent<ApiError500Detail>(API_ERROR_500_EVENT, {
        detail: {
          url,
          method: (init?.method ?? "GET").toUpperCase(),
          message,
        },
      })
    );
  }

  return res;
}
