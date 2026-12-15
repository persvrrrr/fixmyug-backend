import mongoose from "mongoose"

const buildingSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    campus: { type: String, default: "Main Campus", trim: true },
    floors: { type: Number, default: 1 },
  },
  { timestamps: true }
)

export default mongoose.model("Building", buildingSchema)
