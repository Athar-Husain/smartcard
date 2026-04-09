import express from "express";
import { adminLogin } from "../controllers/adminController.js";
import { deleteUser, getAllUsers, getUsers } from "../controllers/userController.js";
import { protectAdmin } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/login", adminLogin);
router.get("/users", protectAdmin, getUsers);       // paginated
router.get("/users/all", protectAdmin, getAllUsers); // all users
router.delete("/user/:id", protectAdmin, deleteUser);



export default router;
