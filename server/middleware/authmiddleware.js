import jwt from "jsonwebtoken";
import dotenv from 'dotenv'
import pool from "../config/db.js";

dotenv.config()

export const protectRoute = async (req, res, next) => {
  try {
    const token = req.cookies.jwt;

    
    if (!token) {
      return res.status(401).json({ message: "Unauthorized - No Token Provided" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded) {
      return res.status(401).json({ message: "Unauthorized - Invalid Token" });
    }

    //here [[user]] means const user = users[0];
    const [[user]] = await pool.query(
      "SELECT id, full_name, email FROM users WHERE id = ?",
      [decoded.userId]
    );

    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    req.user = user;

    next();
  } catch (error) {
    console.log("Error in protectRoute middleware: ", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};
