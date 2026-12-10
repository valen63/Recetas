"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/* =========================================================
   Torre de Pasteles
   Una capa de pastel cuelga de una cuerda y se balancea.
   Toca la pantalla (o pulsa espacio) para soltarla y apílala
   sobre las anteriores sin que el pastel se derrumbe.
   ========================================================= */

// ---- Medidas del mundo (en píxeles lógicos del canvas) ----
const W = 360;
const H = 560;
const GROUND = 70; // distancia desde abajo de la pantalla hasta la mesa
const LAYER_W = 120;
const LAYER_H = 34;
const STAND_W = 150; // plato del pastel
const STAND_TOP = 22; // altura del plato sobre la mesa
const ROPE = 130; // largo de la cuerda
const SWING = 0.6; // ángulo máximo del balanceo (radianes)
const GRAVITY = 1800;
const MAX_LIVES = 3;
const MAX_LEAN = 45; // inclinación promedio a partir de la cual se derrumba
const PERFECT = 6; // margen en px para un "¡Perfecto!"

const SCORES_KEY = "pastelGame:scores";
const MAX_SCORES = 10;

// ---- Sabores ----
type Flavor = { name: string; body: string; shade: string; icing: string };
const FLAVORS: Flavor[] = [
  { name: "chocolate", body: "#7b4a2e", shade: "#5e3620", icing: "#f3e3d3" },
  { name: "fresa", body: "#f4a3b8", shade: "#dc8098", icing: "#ffffff" },
  { name: "vainilla", body: "#f3d9a4", shade: "#dcbc7c", icing: "#ff9ec4" },
  { name: "menta", body: "#a8e6cf", shade: "#7fcbb0", icing: "#5b3a29" },
  { name: "arándano", body: "#b39ddb", shade: "#9479c4", icing: "#f8f0ff" },
];
const SPRINKLES = ["#ff5c8a", "#ffd23f", "#3bceac", "#5c7cfa", "#ffffff"];

// ---- Tipos ----
type Piece = { flavor: number; seed: number };
type Layer = Piece & { x: number };
type Falling = Piece & { x: number; y: number; vy: number };
type Debris = Piece & {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
};
type EndReason = "lives" | "collapse";
type Game = {
  t: number;
  swingT: number;
  layers: Layer[];
  hanging: Piece | null;
  falling: Falling | null;
  debris: Debris[];
  cam: number;
  nextIn: number;
  lives: number;
  score: number;
  combo: number;
  stacked: number;
  popup: { text: string; t: number } | null;
  endReason: EndReason | null;
  endT: number;
  finished: boolean;
};

type Screen = "menu" | "playing" | "scores" | "over";
type ScoreEntry = { score: number; layers: number; date: number };
type Result = { entry: ScoreEntry; rank: number; reason: EndReason };

// ---- Utilidades ----
function rng(seed: number) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randomPiece(): Piece {
  return {
    flavor: Math.floor(Math.random() * FLAVORS.length),
    seed: Math.floor(Math.random() * 1e9),
  };
}

function newGame(): Game {
  return {
    t: 0,
    swingT: Math.random() * Math.PI * 2,
    layers: [],
    hanging: randomPiece(),
    falling: null,
    debris: [],
    cam: 0,
    nextIn: 0,
    lives: MAX_LIVES,
    score: 0,
    combo: 0,
    stacked: 0,
    popup: null,
    endReason: null,
    endT: 0,
    finished: false,
  };
}

/** Pasa una altura del mundo (0 = mesa) a una coordenada Y de pantalla. */
const toScreenY = (g: Game, worldY: number) => H - GROUND - (worldY - g.cam);

/** Inclinación promedio del pastel respecto al centro del plato. */
function leanOf(layers: Layer[]) {
  if (!layers.length) return 0;
  return layers.reduce((s, l) => s + (l.x - W / 2), 0) / layers.length;
}

/** Desplazamiento visual (solo dibujo) para que un pastel inclinado tiemble. */
function swayOf(g: Game, i: number) {
  const r = Math.min(1, Math.abs(leanOf(g.layers)) / MAX_LEAN);
  return Math.sin(g.t * 2.4) * r * i * 0.5;
}

/** Posición de la capa que cuelga de la cuerda (en pantalla). */
function hangPos(g: Game) {
  const a = SWING * Math.sin(g.swingT);
  return {
    x: W / 2 + ROPE * Math.sin(a),
    top: 10 + ROPE * Math.cos(a),
    rot: -a * 0.15,
  };
}

// ---- Puntuaciones locales ----
function loadScores(): ScoreEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const data = JSON.parse(localStorage.getItem(SCORES_KEY) ?? "[]");
    if (!Array.isArray(data)) return [];
    return data
      .filter(
        (e): e is ScoreEntry =>
          typeof e?.score === "number" &&
          typeof e?.layers === "number" &&
          typeof e?.date === "number"
      )
      .slice(0, MAX_SCORES);
  } catch {
    return [];
  }
}

function saveScore(entry: ScoreEntry) {
  const list = [...loadScores(), entry]
    .sort((a, b) => b.score - a.score || b.layers - a.layers || a.date - b.date)
    .slice(0, MAX_SCORES);
  try {
    localStorage.setItem(SCORES_KEY, JSON.stringify(list));
  } catch {
    // Sin espacio o almacenamiento bloqueado: se juega igual
  }
  return { list, rank: list.indexOf(entry) };
}

// ---- Lógica del juego ----
function dropLayer(g: Game) {
  if (!g.hanging || g.falling || g.endReason) return;
  const p = hangPos(g);
  const bottom = p.top + LAYER_H;
  g.falling = {
    ...g.hanging,
    x: p.x,
    y: g.cam + (H - GROUND) - bottom,
    vy: 0,
  };
  g.hanging = null;
}

function land(g: Game, f: Falling, topY: number) {
  const n = g.layers.length;
  const supX = n ? g.layers[n - 1].x : W / 2;
  const supW = n ? LAYER_W : STAND_W;
  const dx = f.x - supX;
  const overlap = LAYER_W / 2 + supW / 2 - Math.abs(dx);
  const piece = { flavor: f.flavor, seed: f.seed };

  g.falling = null;
  g.nextIn = 0.35;

  // Fallo: casi no toca la capa de abajo y se cae
  if (overlap < LAYER_W * 0.35) {
    const dir = Math.sign(dx) || 1;
    g.debris.push({ ...piece, x: f.x, y: topY, vx: dir * 90, vy: 120, rot: 0, vr: dir * 3.5 });
    g.lives -= 1;
    g.combo = 0;
    g.popup = { text: "¡Se cayó!", t: 0.9 };
    if (g.lives <= 0) {
      g.endReason = "lives";
      g.endT = 1.1;
    }
    return;
  }

  // Acierto
  const perfect = Math.abs(dx) < PERFECT;
  g.layers.push({ ...piece, x: perfect ? supX : f.x });
  g.stacked += 1;
  g.score += 10;
  if (perfect) {
    g.combo += 1;
    g.score += 5 * g.combo;
    g.popup = { text: g.combo > 1 ? `¡Perfecto! x${g.combo}` : "¡Perfecto!", t: 0.9 };
  } else {
    g.combo = 0;
  }

  // ¿Quedó demasiado chueco?
  const lean = leanOf(g.layers);
  if (g.layers.length >= 3 && Math.abs(lean) > MAX_LEAN) {
    const dir = Math.sign(lean);
    g.layers.forEach((l, i) =>
      g.debris.push({
        flavor: l.flavor,
        seed: l.seed,
        x: l.x + swayOf(g, i),
        y: STAND_TOP + i * LAYER_H,
        vx: dir * (40 + i * 12 + Math.random() * 40),
        vy: 60 + Math.random() * 80,
        rot: 0,
        vr: dir * (0.8 + Math.random() * 1.5),
      })
    );
    g.layers = [];
    g.endReason = "collapse";
    g.endT = 1.6;
    g.popup = { text: "¡Se derrumbó!", t: 1.5 };
  }
}

/** Avanza el juego dt segundos. Devuelve true cuando la partida terminó. */
function update(g: Game, dt: number) {
  g.t += dt;
  const n = g.layers.length;
  g.swingT += dt * Math.min(1.8 + n * 0.07, 3.4); // más alto = más rápido

  if (!g.hanging && !g.falling && !g.endReason) {
    g.nextIn -= dt;
    if (g.nextIn <= 0) g.hanging = randomPiece();
  }

  if (g.falling) {
    const f = g.falling;
    f.vy -= GRAVITY * dt;
    f.y += f.vy * dt;
    const topY = STAND_TOP + n * LAYER_H;
    if (f.y <= topY) land(g, f, topY);
  }

  for (const d of g.debris) {
    d.vy -= GRAVITY * dt;
    d.x += d.vx * dt;
    d.y += d.vy * dt;
    d.rot += d.vr * dt;
  }
  g.debris = g.debris.filter((d) => d.y > g.cam - GROUND - 120);

  const target = Math.max(0, g.layers.length * LAYER_H - 220);
  g.cam += (target - g.cam) * Math.min(1, dt * 4);

  if (g.popup) {
    g.popup.t -= dt;
    if (g.popup.t <= 0) g.popup = null;
  }

  if (g.endReason) {
    g.endT -= dt;
    if (g.endT <= 0) return true;
  }
  return false;
}

// ---- Dibujo ----
function drawLayer(
  ctx: CanvasRenderingContext2D,
  cx: number,
  bottomY: number,
  piece: Piece,
  rot = 0
) {
  const f = FLAVORS[piece.flavor];
  const r = rng(piece.seed);
  const w = LAYER_W;
  const h = LAYER_H;

  ctx.save();
  ctx.translate(cx, bottomY - h / 2);
  ctx.rotate(rot);

  // Bizcocho
  ctx.fillStyle = f.body;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 7);
  ctx.fill();
  ctx.fillStyle = f.shade;
  ctx.beginPath();
  ctx.roundRect(-w / 2, h / 2 - 7, w, 7, [0, 0, 7, 7]);
  ctx.fill();

  // Glaseado con chorreados
  ctx.fillStyle = f.icing;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, 10, [7, 7, 0, 0]);
  ctx.fill();
  for (let k = 0; k < 7; k++) {
    const x = -w / 2 + 8 + (k * (w - 16)) / 6;
    const len = 5 + r() * 10;
    ctx.beginPath();
    ctx.roundRect(x - 4, -h / 2 + 6, 8, len, 4);
    ctx.fill();
  }

  // Chispas de colores
  for (let k = 0; k < 9; k++) {
    ctx.fillStyle = SPRINKLES[Math.floor(r() * SPRINKLES.length)];
    const x = -w / 2 + 6 + r() * (w - 12);
    const y = -h / 2 + 2 + r() * 5;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(r() * Math.PI);
    ctx.fillRect(-2, -0.75, 4, 1.5);
    ctx.restore();
  }

  ctx.restore();
}

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.beginPath();
  ctx.arc(x, y, 14 * s, 0, Math.PI * 2);
  ctx.arc(x + 16 * s, y - 8 * s, 18 * s, 0, Math.PI * 2);
  ctx.arc(x + 34 * s, y, 14 * s, 0, Math.PI * 2);
  ctx.fill();
}

function draw(ctx: CanvasRenderingContext2D, g: Game, hud: boolean) {
  // Cielo: de día abajo, de noche cuanto más alto es el pastel
  const night = Math.min(1, g.cam / 2500);
  const day = ctx.createLinearGradient(0, 0, 0, H);
  day.addColorStop(0, "#bfe3ff");
  day.addColorStop(1, "#ffe3ec");
  ctx.fillStyle = day;
  ctx.fillRect(0, 0, W, H);
  if (night > 0) {
    const nightGrad = ctx.createLinearGradient(0, 0, 0, H);
    nightGrad.addColorStop(0, "#120b2b");
    nightGrad.addColorStop(1, "#3a2a5e");
    ctx.globalAlpha = night;
    ctx.fillStyle = nightGrad;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#ffffff";
    const r = rng(7);
    for (let i = 0; i < 40; i++) {
      ctx.fillRect(r() * W, r() * H, 1.5, 1.5);
    }
    ctx.globalAlpha = 1;
  }

  // Nubes con paralaje
  ctx.fillStyle = `rgba(255,255,255,${0.85 - night * 0.6})`;
  for (let k = 0; k < 30; k++) {
    const wy = 260 + k * 300;
    const y = H - GROUND - (wy - g.cam * 0.6);
    if (y < -40 || y > H + 40) continue;
    const x = ((k * 137) % 280) + 10;
    drawCloud(ctx, x, y, 0.8 + ((k * 31) % 5) / 10);
  }

  // Mesa
  const tableY = toScreenY(g, 0);
  if (tableY < H) {
    ctx.fillStyle = "#8b5a3c";
    ctx.fillRect(0, tableY, W, H - tableY);
    ctx.fillStyle = "#a86f4c";
    ctx.fillRect(0, tableY, W, 6);
  }

  // Plato con pie
  const plateY = toScreenY(g, STAND_TOP);
  if (plateY < H + 20) {
    ctx.fillStyle = "#e4dcef";
    ctx.beginPath();
    ctx.moveTo(W / 2 - 16, plateY + 8);
    ctx.lineTo(W / 2 + 16, plateY + 8);
    ctx.lineTo(W / 2 + 34, tableY);
    ctx.lineTo(W / 2 - 34, tableY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f7f3fb";
    ctx.strokeStyle = "#cfc6dc";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(W / 2 - STAND_W / 2, plateY, STAND_W, 8, 4);
    ctx.fill();
    ctx.stroke();
  }

  // Pastel apilado
  g.layers.forEach((l, i) => {
    const bottom = toScreenY(g, STAND_TOP + i * LAYER_H);
    if (bottom < -10 || bottom - LAYER_H > H) return;
    drawLayer(ctx, l.x + swayOf(g, i), bottom, l);
  });

  // Cereza en la capa de arriba
  const top = g.layers[g.layers.length - 1];
  if (top) {
    const i = g.layers.length - 1;
    const cy = toScreenY(g, STAND_TOP + g.layers.length * LAYER_H);
    const cx = top.x + swayOf(g, i);
    ctx.strokeStyle = "#3f7d3a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 7);
    ctx.quadraticCurveTo(cx + 4, cy - 16, cx + 9, cy - 18);
    ctx.stroke();
    ctx.fillStyle = "#e0284f";
    ctx.beginPath();
    ctx.arc(cx, cy - 5, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.beginPath();
    ctx.arc(cx - 2, cy - 7, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Capas que se caen
  for (const d of g.debris) {
    drawLayer(ctx, d.x, toScreenY(g, d.y), d, d.rot);
  }
  if (g.falling) {
    drawLayer(ctx, g.falling.x, toScreenY(g, g.falling.y), g.falling);
  }

  // Riel, cuerda y capa colgando
  ctx.fillStyle = "#6b4f3a";
  ctx.fillRect(0, 0, W, 10);
  ctx.beginPath();
  ctx.arc(W / 2, 10, 5, 0, Math.PI * 2);
  ctx.fill();
  if (g.hanging) {
    const p = hangPos(g);
    ctx.strokeStyle = "#4a3426";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2, 10);
    ctx.lineTo(p.x, p.top);
    ctx.stroke();
    ctx.fillStyle = "#9a9a9a";
    ctx.beginPath();
    ctx.arc(p.x, p.top, 3.5, 0, Math.PI * 2);
    ctx.fill();
    drawLayer(ctx, p.x, p.top + LAYER_H, g.hanging, p.rot);
  }

  if (!hud) return;

  // Marcador
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.roundRect(10, 18, 112, 52, 10);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "600 11px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("PUNTOS", 20, 34);
  ctx.font = "800 24px system-ui, sans-serif";
  ctx.fillText(String(g.score), 20, 61);

  // Vidas y capas
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.roundRect(W - 112, 18, 102, 52, 10);
  ctx.fill();
  ctx.textAlign = "right";
  ctx.font = "18px system-ui, sans-serif";
  for (let i = 0; i < MAX_LIVES; i++) {
    ctx.fillStyle = i < g.lives ? "#ff4d6d" : "rgba(255,255,255,0.3)";
    ctx.fillText("♥", W - 20 - (MAX_LIVES - 1 - i) * 22, 42);
  }
  ctx.fillStyle = "#ffffff";
  ctx.font = "600 12px system-ui, sans-serif";
  ctx.fillText(`Capas: ${g.layers.length}`, W - 20, 62);

  // Medidor de equilibrio
  const lean = Math.max(-1, Math.min(1, leanOf(g.layers) / MAX_LEAN));
  const barW = 160;
  const barX = W / 2 - barW / 2;
  const barY = H - 26;
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.font = "600 11px system-ui, sans-serif";
  ctx.fillText("EQUILIBRIO", W / 2, barY - 8);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, 10, 5);
  ctx.fill();
  const danger = Math.abs(lean);
  ctx.fillStyle = danger < 0.5 ? "#3bceac" : danger < 0.8 ? "#ffd23f" : "#ff4d6d";
  ctx.beginPath();
  ctx.arc(W / 2 + (lean * barW) / 2, barY + 5, 7, 0, Math.PI * 2);
  ctx.fill();

  // Mensaje flotante
  if (g.popup) {
    ctx.globalAlpha = Math.min(1, g.popup.t * 2);
    ctx.font = "800 26px system-ui, sans-serif";
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(0,0,0,0.45)";
    ctx.strokeText(g.popup.text, W / 2, 120 - (0.9 - g.popup.t) * 20);
    ctx.fillStyle = "#ffffff";
    ctx.fillText(g.popup.text, W / 2, 120 - (0.9 - g.popup.t) * 20);
    ctx.globalAlpha = 1;
  }
}

// ---- Componente ----
const btnPrimary =
  "w-44 rounded-lg py-2.5 font-semibold text-white bg-[var(--accent)] shadow-lg hover:opacity-90 active:scale-95 transition";
const btnSecondary =
  "w-44 rounded-lg py-2.5 font-semibold text-slate-900 bg-white/90 shadow-lg hover:bg-white active:scale-95 transition";

export function PastelGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game>(newGame());
  const screenRef = useRef<Screen>("menu");
  const [screen, setScreenState] = useState<Screen>("menu");
  const [scores, setScores] = useState<ScoreEntry[]>(() => loadScores());
  const [result, setResult] = useState<Result | null>(null);

  const setScreen = useCallback((s: Screen) => {
    screenRef.current = s;
    setScreenState(s);
  }, []);

  const start = useCallback(() => {
    gameRef.current = newGame();
    setResult(null);
    setScreen("playing");
  }, [setScreen]);

  const finish = useCallback(
    (g: Game) => {
      const entry: ScoreEntry = { score: g.score, layers: g.stacked, date: Date.now() };
      const { list, rank } = saveScore(entry);
      setScores(list);
      setResult({ entry, rank, reason: g.endReason ?? "lives" });
      setScreen("over");
    },
    [setScreen]
  );

  const drop = useCallback(() => {
    if (screenRef.current === "playing") dropLayer(gameRef.current);
  }, []);

  // Bucle del juego
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      const g = gameRef.current;
      const playing = screenRef.current === "playing";
      const ended = update(g, dt);
      if (ended && playing && !g.finished) {
        g.finished = true;
        finish(g);
      }
      draw(ctx, g, playing || screenRef.current === "over");
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [finish]);

  // Teclado: espacio o Enter sueltan la capa
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (screenRef.current !== "playing") return;
      if (e.code === "Space" || e.key === "Enter") {
        e.preventDefault();
        if (!e.repeat) drop();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drop]);

  const best = scores[0]?.score ?? 0;

  return (
    <div className="relative w-full aspect-[9/14] overflow-hidden rounded-xl select-none">
      <canvas
        ref={canvasRef}
        onPointerDown={(e) => {
          e.preventDefault();
          drop();
        }}
        className="absolute inset-0 h-full w-full touch-none"
        aria-label="Juego Torre de Pasteles: toca o pulsa espacio para soltar cada capa"
      />

      {screen === "menu" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/35 text-white text-center p-6">
          <div className="text-5xl">🎂</div>
          <h3 className="text-2xl font-extrabold drop-shadow">Torre de Pasteles</h3>
          <p className="text-sm opacity-90 mb-2">
            Toca o pulsa <kbd className="rounded bg-white/20 px-1">espacio</kbd> para soltar
            cada capa. ¡No dejes que se derrumbe!
          </p>
          <button type="button" onClick={start} className={btnPrimary} autoFocus>
            Empezar
          </button>
          <button type="button" onClick={() => setScreen("scores")} className={btnSecondary}>
            Puntuaciones
          </button>
          {best > 0 && <p className="text-xs opacity-80 mt-1">Récord: {best} puntos</p>}
        </div>
      )}

      {screen === "scores" && (
        <div className="absolute inset-0 flex flex-col bg-black/70 text-white p-5">
          <h3 className="text-xl font-extrabold text-center mb-3">🏆 Mejores 10</h3>
          {scores.length === 0 ? (
            <p className="flex-1 flex items-center justify-center text-center text-sm opacity-80">
              Aún no hay puntuaciones.
              <br />
              ¡Juega una partida!
            </p>
          ) : (
            <ol className="flex-1 space-y-1.5 overflow-y-auto text-sm">
              {scores.map((s, i) => (
                <li
                  key={`${s.date}-${i}`}
                  className={`flex items-center gap-3 rounded-lg px-3 py-1.5 ${
                    result && s.date === result.entry.date ? "bg-[var(--accent)]" : "bg-white/10"
                  }`}
                >
                  <span className="w-6 font-bold">
                    {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `${i + 1}.`}
                  </span>
                  <span className="flex-1 font-bold">{s.score} pts</span>
                  <span className="opacity-80">{s.layers} capas</span>
                  <span className="w-16 text-right text-xs opacity-70">
                    {new Date(s.date).toLocaleDateString("es", { day: "2-digit", month: "2-digit" })}
                  </span>
                </li>
              ))}
            </ol>
          )}
          <div className="mt-3 flex justify-center">
            <button type="button" onClick={() => setScreen("menu")} className={btnSecondary} autoFocus>
              Volver
            </button>
          </div>
        </div>
      )}

      {screen === "over" && result && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/55 text-white text-center p-6">
          <h3 className="text-2xl font-extrabold drop-shadow">
            {result.reason === "collapse" ? "¡El pastel se derrumbó!" : "¡Sin vidas!"}
          </h3>
          <p className="text-4xl font-extrabold">{result.entry.score}</p>
          <p className="text-sm opacity-90 -mt-2">puntos · {result.entry.layers} capas</p>
          {result.rank >= 0 && (
            <p className="rounded-full bg-white/15 px-3 py-1 text-sm font-semibold">
              {result.rank === 0 ? "🏆 ¡Nuevo récord!" : `Entraste al puesto #${result.rank + 1}`}
            </p>
          )}
          <button type="button" onClick={start} className={`${btnPrimary} mt-2`} autoFocus>
            Jugar otra vez
          </button>
          <button type="button" onClick={() => setScreen("scores")} className={btnSecondary}>
            Puntuaciones
          </button>
          <button
            type="button"
            onClick={() => {
              gameRef.current = newGame();
              setScreen("menu");
            }}
            className="text-sm underline opacity-80 hover:opacity-100"
          >
            Menú
          </button>
        </div>
      )}
    </div>
  );
}
