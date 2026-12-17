import { Router } from "express"
import type { Response } from "express"
import User from "../models/User.ts"
import { protect, restrictTo, type AuthRequest } from "../middleware/auth.ts"

const router = Router()

router.get("/", protect, restrictTo("admin"), async (req: AuthRequest, res: Response) => {
  try {
    const filter: Record<string, unknown> = {}
    if (req.query.role) filter.role = req.query.role

    const page = Math.max(1, Number(req.query.page) || 1)
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20))
    const skip = (page - 1) * limit

    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(filter),
    ])
    res.json({ users, total, page, pages: Math.ceil(total / limit) })
  } catch {
    res.status(500).json({ error: "Failed to fetch users" })
  }
})

router.patch("/:id/role", protect, restrictTo("admin"), async (req: AuthRequest, res: Response) => {
  try {
    const { role } = req.body
    if (!role || !["student", "admin", "maintenance"].includes(role)) {
      res.status(400).json({ error: "Valid role is required (student, admin, maintenance)" })
      return
    }
    if (req.params.id === req.user!.id) {
      res.status(400).json({ error: "You cannot change your own role" })
      return
    }
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true })
    if (!user) {
      res.status(404).json({ error: "User not found" })
      return
    }
    res.json(user)
  } catch {
    res.status(500).json({ error: "Failed to update role" })
  }
})

export default router

