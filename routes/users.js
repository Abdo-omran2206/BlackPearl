import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import connection from "../db/connection.js";
import { v4 as uuidv4 } from "uuid";

const router = express.Router();

// User registration route
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body || {};

  if (!name || !email || !password) {
    return res
      .status(400)
      .json({ message: "Name, email, and password are required" });
  }

  try {
    // Check if the user already exists

    const [rows] = await connection
      .promise()
      .query("SELECT id FROM users WHERE email = ? LIMIT 1", [email]);

    if (Array.isArray(rows) && rows.length > 0) {
      return res.status(409).json({ message: "Email is already in use" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userId = uuidv4();
    const [insertResult] = await connection
      .promise()
      .query(
        "INSERT INTO users (name,userId, email, password) VALUES (?,?, ?, ?)",
        [name, userId, email, passwordHash]
      );

    let token = null;
    if (process.env.JWT_SECRET) {
      token = jwt.sign(
        { userId: insertResult.insertId, email },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );
    }

    return res.status(201).json({
      message: "User created successfully",
      userId: userId,
      token,
    });
  } catch (err) {
    console.error("❌ Error while registering user:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    // Look up the user by email
    const [users] = await connection
      .promise()
      .query(
        "SELECT id, name, password,userId FROM users WHERE email = ? LIMIT 1",
        [email]
      );

    if (!Array.isArray(users) || users.length === 0) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const user = users[0];

    // Compare password hashes
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    let token = null;
    if (process.env.JWT_SECRET) {
      token = jwt.sign(
        { userId: user.id, email: email },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );
    }

    return res.status(200).json({
      message: "Login successful",
      userId: user.userId,
      name: user.name,
      token,
    });
  } catch (err) {
    console.error("❌ Error while logging in user:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
