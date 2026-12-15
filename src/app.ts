import express from "express"
import cors from "cors"
import authRoutes from "./routes/auth.ts"
import reportRoutes from "./routes/reports.ts"
import commentRoutes from "./routes/comments.ts"
import categoryRoutes from "./routes/categories.ts"
import buildingRoutes from "./routes/buildings.ts"
import userRoutes from "./routes/users.ts"
import { notFound, handleErrors } from "./middleware/errors.ts"

const app = express()

app.use(cors())
app.use(express.json({ limit: "10mb" }))

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" })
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
