import "./globals.css";
import { NavBar } from "@/components/NavBar";

export default function Home() {
  return (
    <main className="min-h-screen bg-base">
      <NavBar className="navbar" />
      <div className="bg-card p-6 max-w h-10">
      </div>
      <section className="p-6">
        <div className="bg-card rounded-xl p-6 max-w-md">
          <h2 className="text-brand font-semibold">Proyecto destacado</h2>
          <p className="text-main mt-2">Fondo y letras cambian solos.</p>
        </div>
      </section>
    </main>
  );
}
