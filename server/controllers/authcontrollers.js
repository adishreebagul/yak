import pool from "../config/db.js";
import dotenv from 'dotenv'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

dotenv.config()

export const signup = async (req, res) => {
    const { fullName, email, password } = req.body;

    try {
        if (!fullName || !email || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters" });
        }

        const [existingUser] = await pool.query(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        if (existingUser.length > 0) {
            return res.status(400).json({ message: "User already exists, please login" });
        }

        const [existingUsername] = await pool.query(
            "SELECT * FROM users WHERE full_name = ?",
            [fullName]
        );

        if (existingUsername.length > 0) {
            return res.status(400).json({ message: "This name is already taken" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const [result] = await pool.query(
            "INSERT INTO users (full_name, email, password) VALUES (?, ?, ?)",
            [fullName, email, hashedPassword]
        );

        if (result.affectedRows === 1) {

            const token = jwt.sign({ userId: result.insertId }, process.env.JWT_SECRET, {
                expiresIn: "7d",
            });

            res.cookie("jwt", token, {
                maxAge: 7 * 24 * 60 * 60 * 1000, // Miliseconds
                httpOnly: true, // prevent XSS attacks cross-site scripting attacks
                sameSite: "strict", // CSRF attacks cross-site request forgery attacks
                secure: process.env.NODE_ENV !== "development",
            });

            res.status(201).json({
                id: result.insertId,
                fullName,
                email
            });
        } else {
            res.status(400).json({ message: "Invalid user data" });
        }

    } catch (error) {
        console.error("Error in signup controller", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
}

export const login = async (req, res) => {
    const { email, password } = req.body;

    try {

        const [users] = await pool.query(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        if (users.length === 0) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const user = users[0];


        const isPasswordCorrect = await bcrypt.compare(password, user.password);
        if (!isPasswordCorrect) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
            expiresIn: "7d",
        });

        res.cookie("jwt", token, {
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
            httpOnly: true, // Prevents JavaScript access (protects against XSS)
            sameSite: "strict", // Prevents CSRF attacks
            secure: process.env.NODE_ENV !== "development", // Uses HTTPS in production
        });


        res.status(200).json({
            id: user.id,
            fullName: user.full_name,
            email: user.email,
            profilePic: user.profilePic
        });

    } catch (error) {
        console.error("Error in login controller", error.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

export const logout = (req, res) => {
    try {
        res.cookie("jwt", "", { maxAge: 0 });
        res.status(200).json({ message: "Logged out successfully" });
    } catch (error) {
        console.log("Error in logout controller", error.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

export const checkAuth = async (req, res) => {
    try {
        const token = req.cookies.jwt;
        if (!token) return res.status(401).json({ message: "Not authenticated" });

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const [users] = await pool.query("SELECT id, full_name, email, profilePic FROM users WHERE id = ?", [decoded.userId]);
        const user = users[0];
        res.status(200).json({
            id: user.id,
            fullName: user.full_name,
            email: user.email,
            profilePic: user.profilePic
        });
    } catch (error) {
        console.error("Auth check error", error.message);
        res.status(401).json({ message: "Invalid token" });
    }
};


