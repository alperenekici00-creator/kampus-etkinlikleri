import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/user-model.js";

// POST /auth/register
export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body ?? {};

    if (!name || !email || !password) {
      return res.status(400).json({ error: { message: "Name, email and password are required" } });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: { message: "Password must be at least 6 characters long" } });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({ error: { message: "User with this email already exists" } });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash });
    
    res.status(201).json(user);
  } catch (err) {
    next(err);
  }
}

// POST /auth/login
export async function login(req, res, next) {
  try {
    const { email, password } = req.body ?? {};

    if (!email || !password) {
      return res.status(400).json({ error: { message: "Email and password are required" } });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ error: { message: "Invalid email or password" } });
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({ error: { message: "Invalid email or password" } });
    }

    const token = jwt.sign(
      { sub: user._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.json({ token, user });
  } catch (err) {
    next(err);
  }
}

// GET /auth/me
export async function getMe(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(401).json({ error: { message: "User not found" } });
    }
    res.json(user);
  } catch (err) {
    next(err);
  }
}
