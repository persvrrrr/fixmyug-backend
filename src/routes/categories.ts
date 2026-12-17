import { Router } from "express"
import type { Response } from "express"
import Category from "../models/Category.ts"
import { protect, restrictTo, type AuthRequest } from "../middleware/auth.ts"

const router = Router()

router.get("/", async (_req: AuthRequest, res: Response) => {
  try {
    const categories = await Category.find().sort({ name: 1 })
    res.json(categories)
  } catch {
    res.status(500).json({ error: "Failed to fetch categories" })
  }
})

router.get("/:id", async (req: AuthRequest, res: Response) => {
  try {
    const category = await Category.findById(req.params.id)
    if (!category) {
      res.status(404).json({ error: "Category not found" })
      return
    }
    res.json(category)
  } catch {
    res.status(500).json({ error: "Failed to fetch category" })
  }
})

router.post("/", protect, restrictTo("admin"), async (req: AuthRequest, res: Response) => {
  try {
    const { name, description, icon } = req.body
    if (!name) {
      res.status(400).json({ error: "Category name is required" })
      return
    }
    const exists = await Category.findOne({ name })
    if (exists) {
      res.status(409).json({ error: "Category with this name already exists" })
      return
    }
    const category = await Category.create({ name, description, icon })
    res.status(201).json(category)
  } catch {
    res.status(500).json({ error: "Failed to create category" })
  }
})

router.put("/:id", protect, restrictTo("admin"), async (req: AuthRequest, res: Response) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true })
    if (!category) {
      res.status(404).json({ error: "Category not found" })
      return
    }
    res.json(category)
  } catch {
    res.status(500).json({ error: "Failed to update category" })
  }
})

router.delete("/:id", protect, restrictTo("admin"), async (req: AuthRequest, res: Response) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id)
    if (!category) {
      res.status(404).json({ error: "Category not found" })
      return
    }
    res.status(204).end()
  } catch {
    res.status(500).json({ error: "Failed to delete category" })
  }
})

export default router
