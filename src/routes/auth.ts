import { Router } from "express"
import type { Request, Response } from "express"
import User from "../models/User.ts"
import { signToken } from "../utils/token.ts"
import { protect, type AuthRequest } from "../middleware/auth.ts"

const router = Router()

router.post("/register", async (req: Request, res: Response) => {
  try {
    const { name, email, password, studentId } = req.body
    if (!name || !email || !password) {
      res.status(400).json({ error: "Name, email and password are required" })
      return
    }
    if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string") {
      res.status(400).json({ error: "Invalid input types" })
      return
    }
    if (name.length > 100 || email.length > 100 || password.length > 128) {
      res.status(400).json({ error: "Input too long" })
      return
    }

    const exists = await User.findOne({ email })
    if (exists) {
      res.status(409).json({ error: "Email already registered" })
      return
    }

    const user = await User.create({ name, email, password, studentId })
    const token = signToken(user._id.toString())

    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, studentId: user.studentId },
    })
  } catch (err) {
    res.status(500).json({ error: "Registration failed" })
  }
})

router.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      res.status(400).json({ error: "Email and password are required" })
      return
    }

    const user = await User.findOne({ email }).select("+password")
    if (!user) {
      res.status(401).json({ error: "Wrong email or password" })
      return
    }

    const match = await (user as any).comparePassword(password)
    if (!match) {
      res.status(401).json({ error: "Wrong email or password" })
      return
    }

    const token = signToken(user._id.toString())

    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, studentId: user.studentId },
    })
  } catch (err) {
    res.status(500).json({ error: "Login failed" })
  }
})

router.get("/me", protect, async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user!.id)
    if (!user) {
      res.status(404).json({ error: "User not found" })
      return
    }
    res.json({ id: user._id, name: user.name, email: user.email, role: user.role, studentId: user.studentId, avatar: user.avatar })
  } catch {
    res.status(500).json({ error: "Failed to get profile" })
  }
})

export default router
