import mongoose from "mongoose";

const ItemSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
}, { timestamps: true });

export default mongoose.models.Item || mongoose.model("Item", ItemSchema);
