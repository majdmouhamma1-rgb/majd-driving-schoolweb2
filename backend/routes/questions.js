const express = require("express");
const db = require("../config/db");
const { authenticate, adminOnly } = require("../middleware/auth");

const router = express.Router();

router.use(authenticate, adminOnly);

function validQuestion(q) {
    return typeof q.question === "string" &&
        q.question.trim().length > 0 &&
        q.question.length <= 5000 &&
        typeof q.image === "string" &&
        /^signs\/sign-\d{3}\.png$/.test(q.image) &&
        Array.isArray(q.options) &&
        q.options.length === 4 &&
        q.options.every(o =>
            typeof o === "string" &&
            o.trim().length > 0 &&
            o.length <= 500
        ) &&
        Number.isInteger(q.correct_answer) &&
        q.correct_answer >= 0 &&
        q.correct_answer <= 3;
}

// READ
router.get("/", async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT * FROM questions ORDER BY id"
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

// CREATE
router.post("/", async (req, res) => {
    const q = req.body || {};

    if (!validQuestion(q)) {
        return res.status(400).json({
            message: "Invalid question information"
        });
    }

    try {
        const [result] = await db.execute(
            `INSERT INTO questions
            (question, image, options, correct_answer)
            VALUES (?, ?, ?, ?)`,
            [
                q.question,
                q.image,
                JSON.stringify(q.options),
                q.correct_answer
            ]
        );

        res.status(201).json({
            message: "Question created successfully",
            id: result.insertId
        });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

// UPDATE
router.put("/:id", async (req, res) => {
    const q = req.body || {};

    if (!validQuestion(q)) {
        return res.status(400).json({
            message: "Invalid question information"
        });
    }

    try {
        const [result] = await db.execute(
            `UPDATE questions SET
            question = ?, image = ?,
            options = ?, correct_answer = ?
            WHERE id = ?`,
            [
                q.question,
                q.image,
                JSON.stringify(q.options),
                q.correct_answer,
                req.params.id
            ]
        );

        if (!result.affectedRows) {
            return res.status(404).json({
                message: "Question not found"
            });
        }

        res.json({
            message: "Question updated successfully"
        });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

// DELETE
router.delete("/:id", async (req, res) => {
    try {
        const [result] = await db.execute(
            "DELETE FROM questions WHERE id = ?",
            [req.params.id]
        );

        if (!result.affectedRows) {
            return res.status(404).json({
                message: "Question not found"
            });
        }

        res.json({
            message: "Question deleted successfully"
        });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;
