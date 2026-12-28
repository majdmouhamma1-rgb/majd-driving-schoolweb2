const express = require("express");
const { authenticate, adminOnly } = require("../middleware/auth");

const router = express.Router();

router.get("/profile", authenticate, (req, res) => {
    res.json(req.user);
});

router.get("/admin", authenticate, adminOnly, (req, res) => {
    res.json({
        message: "Administrator access granted"
    });
});

module.exports = router;
