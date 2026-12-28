const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");
const db = require("../config/db");

const router = express.Router();

// SIGNUP
router.post("/signup", [
    body("name").trim().isLength({ min: 2, max: 100 }),
    body("email").isEmail().isLength({ max: 255 }).normalizeEmail(),
    body("password").isString().isLength({ min: 8 })
        .custom(value => Buffer.byteLength(value, "utf8") <= 72)
], async (req, res) => {

    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            message: "Invalid signup information", errors: errors.array().map(e => ({ field: e.path, message: e.msg }))
        });
    }

    try {
        const { name, email, password } = req.body;

        const hash = await bcrypt.hash(password, 12);

        await db.execute(
            `INSERT INTO users
            (name, email, password_hash, role)
            VALUES (?, ?, ?, 'user')`,
            [name, email, hash]
        );

        res.status(201).json({
            message: "Account created successfully"
        });

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        res.status(500).json({
            message: "Server error"
        });
    }
});

// LOGIN
router.post("/login", [
    body("email").isEmail().normalizeEmail(),
    body("password").isString().notEmpty()
        .custom(value => Buffer.byteLength(value, "utf8") <= 72)
], async (req, res) => {

    if (!validationResult(req).isEmpty()) {
        return res.status(400).json({
            message: "Invalid login information"
        });
    }

    try {
        const { email, password } = req.body;

        const [users] = await db.execute(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        const user = users[0];

        if (!user || !(await bcrypt.compare(
            password, user.password_hash
        ))) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "24h", algorithm: "HS256" }
        );

        res.json({
            message: "Login successful",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error"
        });
    }
});

module.exports = router;

