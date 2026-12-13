import mongoose from "mongoose";

const RecetaSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  ingredients: {
    type: [
      {
        name: { type: String, required: true, trim: true },
        amount: { type: Number, default: null },
        section: { type: String, default: "" },
        unit: { type: String, default: "" },
      },
    ],
    required: true,
  },
  timeMinutes: { type: Number, default: 0 },
  steps: { type: String, default: "" },
  image: { type: [String], default: [] },
  kword: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Receta || mongoose.model("Receta", RecetaSchema);
