import type { Request, Response, NextFunction } from "express"
import jwt from "jsonwebtoken"
import User from "../models/User.ts"

export interface AuthRequest extends Request {
  user?: { id: string; role: string }
}

export async function protect(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (!header?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Not logged in" })
    return
  }

  try {
    const token = header.split(" ")[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string }
    const user = await User.findById(decoded.id).select("role")
    if (!user) {
      res.status(401).json({ error: "User no longer exists" })
      return
    }
    req.user = { id: user._id.toString(), role: user.role }
    next()
  } catch {
    res.status(401).json({ error: "Invalid token" })
  }
}

export function restrictTo(...roles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({ error: "You do not have permission" })
      return
    }
    next()
  }
}
