import { Router } from "express"
import type { Response } from "express"
import User from "../models/User.ts"
import { protect, restrictTo, type AuthRequest } from "../middleware/auth.ts"

const router = Router()

router.get("/", protect, restrictTo("admin"), async (_req: AuthRequest, res: Response) => {
  try {
    const users = await User.find().sort({ createdAt: -1 })
    res.json(users)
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
