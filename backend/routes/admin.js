const express = require("express");
const db = require("../config/db");
const { authenticate, adminOnly } = require("../middleware/auth");

const router = express.Router();

router.use(authenticate, adminOnly);

router.get("/dashboard", async (req, res) => {
    try {
        const [users] = await db.query(
            "SELECT COUNT(*) AS total FROM users WHERE role = 'user'"
        );

        const [questions] = await db.query(
            "SELECT COUNT(*) AS total FROM questions"
        );

        const [stats] = await db.query(`
            SELECT
                COUNT(*) AS total_quizzes,
                COALESCE(AVG(score / total_questions * 100), 0)
                    AS average_score,
                COALESCE(SUM(score / total_questions >= 0.7), 0)
                    AS passed_quizzes
            FROM results
        `);

        const [students] = await db.query(`
            SELECT
                u.id,
                u.name,
                u.email,
                COUNT(r.id) AS total_quizzes,
                COALESCE(ROUND(AVG(
                    r.score / r.total_questions * 100
                ), 2), 0) AS average_score
            FROM users u
            LEFT JOIN results r ON u.id = r.user_id
            WHERE u.role = 'user'
            GROUP BY u.id, u.name, u.email
            ORDER BY u.id
        `);

        res.json({
            total_students: Number(users[0].total),
            total_questions: Number(questions[0].total),
            total_quizzes: Number(stats[0].total_quizzes),
            average_score: Number(Number(stats[0].average_score).toFixed(2)),
            passed_quizzes: Number(stats[0].passed_quizzes),
            failed_quizzes: Number(stats[0].total_quizzes) -
                Number(stats[0].passed_quizzes),
            students
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;
