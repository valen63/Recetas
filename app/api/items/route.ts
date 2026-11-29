import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Item from "@/models/Item";

export async function GET() {
  try {
    await connectDB();
    const items = await Item.find();
    return NextResponse.json(items);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  await connectDB();
  const body = await req.json();
  const item = await Item.create(body);
  return NextResponse.json(item, { status: 201 });
}