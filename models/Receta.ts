import mongoose from "mongoose";

const RecetaSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true },
  ingredientes: { type: [String], default: [] },
  tiempoMinutos: { type: Number, default: 0 },
  pasos: { type: String, default: "" },
  imagen: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Receta ||
  mongoose.model("Receta", RecetaSchema);