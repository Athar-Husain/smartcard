import express from "express";
import multer from "multer";
import path from "path";
import {
  createUser,
  deleteUser,
  getAllUsers,
  getUsers,
} from "../controllers/userController.js";
import { protectAdmin } from "../middlewares/authMiddleware.js";

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(process.cwd(), "public", "uploads"));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `upload_${Date.now()}${ext}`);
  },
});

const upload = multer({ storage });

const router = express.Router();

router.post("/", upload.single("photo"), createUser);
// router.get("/", getUsers); // paginated
router.get("/", protectAdmin, getUsers); // paginated
// router.get("/all", getAllUsers); // all users
router.get("/all", protectAdmin, getAllUsers); // all users
router.delete("/:id", protectAdmin, deleteUser);

export default router;
