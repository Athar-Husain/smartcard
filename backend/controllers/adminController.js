import jwt from "jsonwebtoken";

// Hardcoded admin credentials
const ADMIN_USERNAME = process.env.ADMIN_USERNAME;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

// @desc    Admin login
// @route   POST /api/admin/login
export const adminLogin1 = async (req, res, next) => {
  console.log("Admin", ADMIN_USERNAME, ADMIN_PASSWORD);
  try {
    const { email, password } = req.body;
    if (email !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
      res.status(401);
      throw new Error("Invalid credentials");
    }

    const token = jwt.sign({ username }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });
    res.json({ token });
  } catch (error) {
    next(error);
  }
};

export const adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body; // match frontend
    if (email !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
      res.status(401);
      throw new Error("Invalid credentials");
    }

    const token = jwt.sign({ username: email }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    res.json({ token });
  } catch (error) {
    next(error);
  }
};
