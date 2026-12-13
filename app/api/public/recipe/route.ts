import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Receta from "@/models/Receta";

// GET: listar recetas
export async function GET() {
  try {
    await connectDB();
    const recetas = await Receta.find().sort({ createdAt: -1 });
    // return NextResponse.json(recetas);
    return NextResponse.json([]);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// POST: crear receta
export async function POST(req: Request) {
  try {
    await connectDB();
    const body = await req.json();
    console.log(body);
    const nueva = await Receta.create({
      name: body.name,
      description: body.description,
      ingredients: body.ingredients || [],
      timeMinutes: body.timeMinutes || 0,
      steps: body.steps || "",
      image: body.image || [],
      kword: body.kword || "",
    });
    return NextResponse.json(nueva, { status: 201 });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}