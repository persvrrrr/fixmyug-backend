import mongoose from "mongoose"

export function isValidId(id: unknown): boolean {
  return typeof id === "string" && mongoose.isValidObjectId(id)
}

export function sanitizeString(val: unknown, maxLen = 500): string {
  if (typeof val !== "string") return ""
  return val.trim().slice(0, maxLen)
}
