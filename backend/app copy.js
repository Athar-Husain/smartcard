import express from "express";
import morgan from "morgan";
import helmet from "helmet";
import cors from "cors";
import bodyParser from "body-parser";
import path from "path";
import { fileURLToPath } from "url";
import userRoutes from "./routes/userRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import { notFound, errorHandler } from "./middlewares/errorMiddleware.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middlewares
app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(bodyParser.json({ limit: "10mb" }));
app.use(bodyParser.urlencoded({ extended: true }));

// Static file serving for uploads and cards
// app.use("/uploads", express.static(path.join(__dirname, "uploads")));
// app.use("/cards", express.static(path.join(__dirname, "cards")));


app.use("/uploads", express.static("./public/uploads"));
app.use("/generated", express.static("./public/generated"));

// Routes
app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);

// Error middlewares
app.use(notFound);
app.use(errorHandler);

app.get("/", (req, res) => res.send("AI Photobooth Running 🚀"));

export default app;
