const express = require("express");
const db = require("../config/db");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

router.get("/my-results", authenticate, async (req, res) => {
    try {
        const [rows] = await db.execute(`
            SELECT id, score, total_questions, completed_at
            FROM results
            WHERE user_id = ?
            ORDER BY completed_at DESC
        `, [req.user.id]);

        const results = rows.map(r => ({
            ...r,
            percentage: r.score / r.total_questions * 100,
            passed: r.score / r.total_questions >= 0.7
        }));

        const total = results.length;
        const passed = results.filter(r => r.passed).length;

        const average = total
            ? results.reduce((sum, r) => sum + r.percentage, 0) / total
            : 0;

        const best = total
            ? Math.max(...results.map(r => r.percentage))
            : 0;

        res.json({
            total_quizzes: total,
            passed_quizzes: passed,
            failed_quizzes: total - passed,
            average_score: Math.round(average * 100) / 100,
            best_score: best,
            history: results
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;
