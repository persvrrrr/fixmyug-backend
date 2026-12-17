import mongoose from "mongoose"

const reportSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    building: { type: mongoose.Schema.Types.ObjectId, ref: "Building", required: true },
    room: { type: String, default: "", trim: true },
    images: [{ type: String }],
    status: {
      type: String,
      enum: ["pending", "in-progress", "resolved", "rejected"],
      default: "pending",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium",
    },
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
)

reportSchema.index({ status: 1, category: 1 })
reportSchema.index({ building: 1, status: 1 })
reportSchema.index({ reporter: 1, createdAt: -1 })
reportSchema.index({ title: "text", description: "text" })

export default mongoose.model("Report", reportSchema)
