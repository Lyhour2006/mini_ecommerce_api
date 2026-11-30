const express = require("express");
const router = express.Router();
const db = require("../config/database");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const authMiddleware = require("../middleware/authMiddleware");

// POST - Create a new user
router.post("/register", async (req, res) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    try {
        const { name, email, password } = req.body;

        // Validate required fields
        if (!name || !email || !password) {
            return res.status(400).json({
                status: "error",
                message: "Name, email, and password are required"
            });
        }
        // Check if the email already exists
        const [existingUser] = await db.query(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        if (!emailRegex.test(email)) {
            return res.status(400).json({
                status: "error",
                message: "Please provide a valid email address"
            });
}

        if (existingUser.length > 0) {
            return res.status(400).json({
                status: "error",
                message: "Email already exists"
            });
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert the new user into the database
        const [result] = await db.query(
            `INSERT INTO users (name, email, password) 
            VALUES (?, ?, ?)`,
            [name, email, hashedPassword]
        );

        res.status(201).json({
            status: "success",
            message: "User created successfully",
            data: {
                id: result.insertId,
                name,
                email
            }
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            status: "error",
            message: "Registration failed"
        });
    }
});

// GET - Get current logged-in user
router.get("/profile", authMiddleware, async (req, res) => {
    try {
        const [users] = await db.query(
            "SELECT id, name, email, role FROM users WHERE id = ?",
            [req.user.id]
        );

        if (users.length === 0){
            return res.status(404).json({
                status: "error",
                message: "User not found"
            });
        }

        res.status(200).json({
            status: "success",
            data: users[0]
        });
    } catch (error){
        console.error(error);

        res.status(500).json({
            status: "error",
            message: "Failed to retrieve profile"
        });
    }
});

// POST - User login
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate required fields
        if (!email || !password) {
            return res.status(400).json({
                status: "error",
                message: "Email and password are required"
            });
        }

        //Find the user by email
        const [users] = await db.query(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json({
                    status: "error",
                    message: "Invalid email or password!"
                });
        }
        const user = users[0];

        //Compare password with hashed password
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                status: "error",
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );
        res.status(200).json({
            status: "success",
            message: "Login successful",
            token: token,
            data: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error("LOGIN ERROR: ", error);

        res.status(500).json({
            status: "error",
            message: "Login failed"
        });
    }
});


module.exports = router;