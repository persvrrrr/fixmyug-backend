import express from "express"
import cors from "cors"
import helmet from "helmet"
import rateLimit from "express-rate-limit"
import mongoSanitize from "express-mongo-sanitize"
import authRoutes from "./routes/auth.ts"
import reportRoutes from "./routes/reports.ts"
import commentRoutes from "./routes/comments.ts"
import categoryRoutes from "./routes/categories.ts"
import buildingRoutes from "./routes/buildings.ts"
import userRoutes from "./routes/users.ts"
import { notFound, handleErrors } from "./middleware/errors.ts"
import { requestLogger } from "./middleware/logger.ts"

const app = express()

app.use(requestLogger)
app.use(helmet())
app.use(cors({
  origin: process.env.CORS_ORIGIN || "https://fixmyug-frontend-alpha.vercel.app",
  credentials: true,
}))
app.use(express.json({ limit: "1mb" }))
app.use((req, _res, next) => {
  if (req.body) mongoSanitize.sanitize(req.body)
  next()
})

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: "Too many attempts, try again later" },
})
app.use("/api/auth", authLimiter)

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  })
})

app.use("/api/auth", authRoutes)
app.use("/api/reports", reportRoutes)
app.use("/api/comments", commentRoutes)
app.use("/api/categories", categoryRoutes)
app.use("/api/buildings", buildingRoutes)
app.use("/api/users", userRoutes)

app.use(notFound)
app.use(handleErrors)

export default app
