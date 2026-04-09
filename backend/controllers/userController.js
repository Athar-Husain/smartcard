// backend/controllers/userController.js
import User from "../models/userModel.js";
import generateCard from "../utils/generateCard.js";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// @desc    Create a new user with uploaded image
// @route   POST /api/users
// @access  Public
export const createUser2 = async (req, res, next) => {
  try {
    const { name, mobile, city, photoBase64 } = req.body;

    if (!name || !mobile || !photoBase64) {
      res.status(400);
      throw new Error("Name, mobile, and photo are required");
    }

    // Save uploaded image
    const uploadedImageName = `upload_${Date.now()}.jpg`;
    const uploadedImagePath = path.join(
      __dirname,
      "../uploads/",
      uploadedImageName,
    );
    const uploadedImageData = Buffer.from(
      photoBase64.replace(/^data:image\/\w+;base64,/, ""),
      "base64",
    );
    fs.writeFileSync(uploadedImagePath, uploadedImageData);

    // Generate card image
    const cardImageName = `card_${Date.now()}.jpg`;
    const cardImagePath = path.join(__dirname, "../cards/", cardImageName);
    await generateCard({
      name,
      mobile,
      city,
      photoPath: uploadedImagePath,
      savePath: cardImagePath,
    });

    // Save user in DB
    const user = await User.create({
      name,
      mobile,
      city,
      uploadedImage: `/uploads/${uploadedImageName}`,
      cardImage: `/cards/${cardImageName}`,
    });

    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
};

export const createUser3 = async (req, res, next) => {
  try {
    const { name, mobile, city } = req.body;

    const file = req.file;
    if (!name || !mobile || !file) {
      res.status(400);
      throw new Error("Name, mobile, and photo are required");
    }
    const uploadedImagePath = file.path;

    const cardImageName = `card_${Date.now()}.jpg`;
    const cardImagePath = path.join(
      __dirname,
      "../public/cards/",
      cardImageName,
    );

    await generateCard({
      name,
      mobile,
      city,
      photoPath: uploadedImagePath,
      savePath: cardImagePath,
    });

    const user = await User.create({
      name,
      mobile,
      city,
      uploadedImage: `/uploads/${file.filename}`,
      cardImage: `/cards/${cardImageName}`,
    });

    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
};

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:5000";

// @desc    Create a new user with uploaded image
// @route   POST /api/users
// @access  Public
export const createUser = async (req, res, next) => {
  try {
    const { name, mobile, city } = req.body;
    const file = req.file;

    if (!name || !mobile || !file) {
      res.status(400);
      throw new Error("Name, mobile, and photo are required");
    }

    const uploadedImagePath = file.path; // physical path on server

    // Generate card
    const cardImageName = `card_${Date.now()}.jpg`;
    const cardImagePath = path.join(
      __dirname,
      "../public/cards/",
      cardImageName,
    );

    await generateCard({
      name,
      mobile,
      city,
      photoPath: uploadedImagePath,
      savePath: cardImagePath,
    });

    // Save user in DB with full URLs
    const user = await User.create({
      name,
      mobile,
      city,
      uploadedImage: `${BACKEND_URL}/uploads/${file.filename}`,
      cardImage: `${BACKEND_URL}/cards/${cardImageName}`,
    });

    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users (for admin)
// @route   GET /api/admin/users
// @access  Admin
export const getAllUsers1 = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    next(error);
  }
};

// backend/controllers/userController.js
// import User from "../models/userModel.js";

// @desc    Get paginated users for dashboard
// @route   GET /api/admin/users?page=&limit=
// @access  Admin
export const getUsers = async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const totalUsers = await User.countDocuments();
    const users = await User.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      users,
      page,
      totalPages: Math.ceil(totalUsers / limit),
      totalUsers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users (admin export or full list)
// @route   GET /api/admin/users/all
// @access  Admin
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a user by ID
// @route   DELETE /api/admin/user/:id
// @access  Admin
export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    // Optional: delete uploaded photo and card from filesystem
    // fs.unlinkSync(path.join(process.cwd(), "public", user.photo));
    // fs.unlinkSync(path.join(process.cwd(), "public", user.cardImage));

    await user.remove();

    res.json({ message: "User deleted successfully" });
  } catch (error) {
    next(error);
  }
};
