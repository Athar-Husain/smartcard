import express from "express";
import morgan from "morgan";
import helmet from "helmet";
import cors from "cors";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

import userRoutes from "./routes/userRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import { notFound, errorHandler } from "./middlewares/errorMiddleware.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

console.log("FRONTEND_URL1", process.env.FRONTEND_URL1);

// Ensure public/uploads and public/cards directories exist
const uploadsDir = path.join(process.cwd(), "public", "uploads");
const cardsDir = path.join(process.cwd(), "public", "cards");

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

if (!fs.existsSync(cardsDir)) {
  fs.mkdirSync(cardsDir, { recursive: true });
}

// -------------------- CORS --------------------
const whitelist = [
  "http://localhost:5173",
  "https://your-production-domain.com",
];

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin || whitelist.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
};

app.use(cors(corsOptions));

// -------------------- Middlewares --------------------
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);

if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// -------------------- Static file serving --------------------
app.use("/uploads", express.static(uploadsDir));
app.use("/cards", express.static(cardsDir));

// -------------------- Routes --------------------
app.get("/", (req, res) => res.send("AI Photobooth Running 🚀"));
app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);

// -------------------- Error middlewares --------------------
app.use(notFound);
app.use(errorHandler);

export default app;
