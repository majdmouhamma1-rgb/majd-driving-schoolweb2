const jwt = require("jsonwebtoken");
const db = require("../config/db");

async function authenticate(req, res, next) {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Authentication required"
        });
    }

    try {
        const token = header.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );

        const [users] = await db.execute(
            "SELECT id, name, email, role FROM users WHERE id = ?",
            [decoded.id]
        );

        if (!users.length) {
            return res.status(401).json({
                message: "Account not found"
            });
        }

        req.user = users[0];
        next();

    } catch (error) {
        if (error.name === "JsonWebTokenError" ||
            error.name === "TokenExpiredError") {
            return res.status(401).json({
                message: "Invalid or expired token"
            });
        }

        res.status(500).json({
            message: "Server error"
        });
    }
}

function adminOnly(req, res, next) {
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({
            message: "Administrator access required"
        });
    }

    next();
}

module.exports = { authenticate, adminOnly };
