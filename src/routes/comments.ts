import { Router } from "express"
import type { Response } from "express"
import Comment from "../models/Comment.ts"
import Report from "../models/Report.ts"
import { protect, type AuthRequest } from "../middleware/auth.ts"

const router = Router()

router.get("/:reportId", async (req: AuthRequest, res: Response) => {
  try {
    const reportId = req.params.reportId as string
    const report = await Report.findById(reportId)
    if (!report) {
      res.status(404).json({ error: "Report not found" })
      return
    }
    const comments = await Comment.find({ report: reportId })
      .populate("author", "name role avatar")
      .sort({ createdAt: 1 })
    res.json(comments)
  } catch {
    res.status(500).json({ error: "Failed to fetch comments" })
  }
})

router.post("/:reportId", protect, async (req: AuthRequest, res: Response) => {
  try {
    const { text } = req.body
    if (!text || !text.trim()) {
      res.status(400).json({ error: "Comment text is required" })
      return
    }
    if (text.length > 1000) {
      res.status(400).json({ error: "Comment must be under 1000 characters" })
      return
    }

    const reportId = req.params.reportId as string
    const report = await Report.findById(reportId)
    if (!report) {
      res.status(404).json({ error: "Report not found" })
      return
    }

    const doc = await Comment.create({
      text: text.trim(),
      author: req.user!.id,
      report: reportId,
    })

    const populated = await Comment.findById(doc._id).populate("author", "name role avatar")
    res.status(201).json(populated)
  } catch {
    res.status(500).json({ error: "Failed to add comment" })
  }
})

router.delete("/:reportId/:commentId", protect, async (req: AuthRequest, res: Response) => {
  try {
    const comment = await Comment.findById(req.params.commentId)
    if (!comment) {
      res.status(404).json({ error: "Comment not found" })
      return
    }

    const isOwner = comment.author.toString() === req.user!.id
    const isAdmin = req.user!.role === "admin"
    if (!isOwner && !isAdmin) {
      res.status(403).json({ error: "You can only delete your own comments" })
      return
    }

    await comment.deleteOne()
    await Report.findByIdAndUpdate(req.params.reportId, {
      \$inc: { commentCount: -1 },
    })
    res.status(204).end()
  } catch {
    res.status(500).json({ error: "Failed to delete comment" })
  }
})

export default router
