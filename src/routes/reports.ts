import { Router } from "express"
import type { Response } from "express"
import Report from "../models/Report.ts"
import { protect, restrictTo, type AuthRequest } from "../middleware/auth.ts"
import { isValidId } from "../utils/validate.ts"

const router = Router()

router.get("/", async (req: AuthRequest, res: Response) => {
  try {
    const filter: Record<string, unknown> = {}
    if (req.query.status) filter.status = req.query.status
    if (req.query.category) filter.category = req.query.category
    if (req.query.building) filter.building = req.query.building
    if (req.query.priority) filter.priority = req.query.priority
    if (req.query.q) {
      const searchRegex = new RegExp(String(req.query.q), "i")
      filter.$or = [{ title: searchRegex }, { description: searchRegex }]
    }
    if (req.query.createdAfter || req.query.createdBefore) {
      filter.createdAt = {} as Record<string, Date>
      if (req.query.createdAfter) {
        (filter.createdAt as Record<string, Date>).$gte = new Date(String(req.query.createdAfter))
      }
      if (req.query.createdBefore) {
        (filter.createdAt as Record<string, Date>).$lte = new Date(String(req.query.createdBefore))
      }
    }

    const page = Math.max(1, Number(req.query.page) || 1)
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10))
    const skip = (page - 1) * limit

    const sortOptions: Record<string, Record<string, 1 | -1>> = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      priority: { priority: -1, createdAt: -1 },
    }
    const sortKey = String(req.query.sort || "newest")
    const sortOrder = sortOptions[sortKey] || sortOptions.newest

    const [reports, total] = await Promise.all([
      Report.find(filter)
        .populate("category", "name icon")
        .populate("building", "name code")
        .populate("reporter", "name email")
        .populate("assignedTo", "name")
        .sort(sortOrder)
        .skip(skip)
        .limit(limit),
      Report.countDocuments(filter),
    ])

    res.json({ reports, total, page, pages: Math.ceil(total / limit) })
  } catch {
    res.status(500).json({ error: "Failed to fetch reports" })
  }
})

router.get("/stats/overview", protect, restrictTo("admin"), async (_req: AuthRequest, res: Response) => {
  try {
    const [total, pending, inProgress, resolved] = await Promise.all([
      Report.countDocuments(),
      Report.countDocuments({ status: "pending" }),
      Report.countDocuments({ status: "in-progress" }),
      Report.countDocuments({ status: "resolved" }),
    ])
    res.json({ total, pending, inProgress, resolved })
  } catch {
    res.status(500).json({ error: "Failed to get stats" })
  }
})

router.get("/:id", async (req: AuthRequest, res: Response) => {
  try {
    if (!isValidId(req.params.id)) {
      res.status(400).json({ error: "Invalid report ID" })
      return
    }
    const report = await Report.findById(req.params.id)
      .populate("category", "name icon")
      .populate("building", "name code campus")
      .populate("reporter", "name email studentId")
      .populate("assignedTo", "name email")
    if (!report) {
      res.status(404).json({ error: "Report not found" })
      return
    }
    res.json(report)
  } catch {
    res.status(500).json({ error: "Failed to fetch report" })
  }
})

router.post("/", protect, async (req: AuthRequest, res: Response) => {
  try {
    const { title, description, category, building, room, priority, images } = req.body
    if (!title || !description || !category || !building) {
      res.status(400).json({ error: "Title, description, category and building are required" })
      return
    }
    if (title.length < 5 || title.length > 150) {
      res.status(400).json({ error: "Title must be between 5 and 150 characters" })
      return
    }
    if (description.length < 10 || description.length > 2000) {
      res.status(400).json({ error: "Description must be between 10 and 2000 characters" })
      return
    }
    if (priority && !["low", "medium", "high", "critical"].includes(priority)) {
      res.status(400).json({ error: "Priority must be low, medium, high or critical" })
      return
    }

    const report = await Report.create({
      title,
      description,
      category,
      building,
      room: room || "",
      priority: priority || "medium",
      images: images || [],
      reporter: req.user!.id,
    })

    const populated = await report.populate([
      { path: "category", select: "name icon" },
      { path: "building", select: "name code" },
      { path: "reporter", select: "name email" },
    ])

    res.status(201).json(populated)
  } catch {
    res.status(500).json({ error: "Failed to create report" })
  }
})

router.patch("/:id", protect, async (req: AuthRequest, res: Response) => {
  try {
    const report = await Report.findById(req.params.id)
    if (!report) {
      res.status(404).json({ error: "Report not found" })
      return
    }

    const isOwner = report.reporter.toString() === req.user!.id
    const isStaff = req.user!.role === "admin" || req.user!.role === "maintenance"

    if (!isOwner && !isStaff) {
      res.status(403).json({ error: "You can only edit your own reports" })
      return
    }

    const allowed = isStaff
      ? ["title", "description", "category", "building", "room", "status", "priority", "assignedTo", "images"]
      : ["title", "description", "category", "building", "room", "images"]

    const updates: Record<string, unknown> = {}
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key]
    }

    if (updates.status === "resolved") {
      updates.resolvedAt = new Date()
    }

    const updated = await Report.findByIdAndUpdate(req.params.id, updates, { new: true })
      .populate("category", "name icon")
      .populate("building", "name code")
      .populate("reporter", "name email")
      .populate("assignedTo", "name")

    res.json(updated)
  } catch {
    res.status(500).json({ error: "Failed to update report" })
  }
})

router.delete("/:id", protect, async (req: AuthRequest, res: Response) => {
  try {
    const report = await Report.findById(req.params.id)
    if (!report) {
      res.status(404).json({ error: "Report not found" })
      return
    }

    const isOwner = report.reporter.toString() === req.user!.id
    const isAdmin = req.user!.role === "admin"

    if (!isOwner && !isAdmin) {
      res.status(403).json({ error: "You can only delete your own reports" })
      return
    }

    await report.deleteOne()
    res.status(204).end()
  } catch {
    res.status(500).json({ error: "Failed to delete report" })
  }
})


export default router
