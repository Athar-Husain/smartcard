import express from "express";
import morgan from "morgan";
import helmet from "helmet";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

import userRoutes from "./routes/userRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import { notFound, errorHandler } from "./middlewares/errorMiddleware.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

console.log("FRONTEND_URL1", process.env.FRONTEND_URL1);

// -------------------- CORS --------------------
// Whitelist of allowed origins
const whitelist = [
  "http://localhost:5173", // React frontend
  "https://your-production-domain.com",
];

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin || whitelist.indexOf(origin) !== -1) {
      callback(null, true); // allow request
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true, // allow cookies if needed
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

// Static folders
app.use("/uploads", express.static("./public/uploads"));
app.use("/cards", express.static("./public/cards"));

// -------------------- Routes --------------------
app.get("/", (req, res) => res.send("AI Photobooth Running 🚀"));
app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);

// -------------------- Error middlewares --------------------
app.use(notFound);
app.use(errorHandler);

export default app;
