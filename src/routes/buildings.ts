import { Router } from "express"
import type { Response } from "express"
import Building from "../models/Building.ts"
import { protect, restrictTo, type AuthRequest } from "../middleware/auth.ts"

const router = Router()

router.get("/", async (req: AuthRequest, res: Response) => {
  try {
    const { campus } = req.query
    const filter: Record<string, unknown> = {}
    if (campus) filter.campus = campus
    const buildings = await Building.find(filter).sort({ name: 1 })
    res.json(buildings)
  } catch {
    res.status(500).json({ error: "Failed to fetch buildings" })
  }
})

router.get("/:id", async (req: AuthRequest, res: Response) => {
  try {
    const building = await Building.findById(req.params.id)
    if (!building) {
      res.status(404).json({ error: "Building not found" })
      return
    }
    res.json(building)
  } catch {
    res.status(500).json({ error: "Failed to fetch building" })
  }
})

router.post("/", protect, restrictTo("admin"), async (req: AuthRequest, res: Response) => {
  try {
    const { name, code, campus, floors } = req.body
    if (!name || !code) {
      res.status(400).json({ error: "Building name and code are required" })
      return
    }
    const existing = await Building.findOne({ code })
    if (existing) {
      res.status(409).json({ error: "A building with that code already exists" })
      return
    }
    const building = await Building.create({ name, code, campus, floors })
    res.status(201).json(building)
  } catch {
    res.status(500).json({ error: "Failed to create building" })
  }
})

router.put("/:id", protect, restrictTo("admin"), async (req: AuthRequest, res: Response) => {
  try {
    const building = await Building.findByIdAndUpdate(req.params.id, req.body, { new: true })
    if (!building) {
      res.status(404).json({ error: "Building not found" })
      return
    }
    res.json(building)
  } catch {
    res.status(500).json({ error: "Failed to update building" })
  }
})

router.delete("/:id", protect, restrictTo("admin"), async (req: AuthRequest, res: Response) => {
  try {
    const building = await Building.findByIdAndDelete(req.params.id)
    if (!building) {
      res.status(404).json({ error: "Building not found" })
      return
    }
    res.status(204).end()
  } catch {
    res.status(500).json({ error: "Failed to delete building" })
  }
})

export default router

