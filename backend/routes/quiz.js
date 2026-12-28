const express = require("express");
const db = require("../config/db");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

// START QUIZ
router.get("/start", authenticate, async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT id, question, image, options, correct_answer
            FROM questions
            ORDER BY RAND()
            LIMIT 10
        `);

        if (rows.length < 10) {
            return res.status(400).json({
                message: "Not enough questions"
            });
        }

        const snapshot = rows.map(q => ({
            id: q.id,
            correct_answer: q.correct_answer
        }));

        const [attempt] = await db.execute(
            "INSERT INTO quiz_attempts (user_id, questions) VALUES (?, ?)",
            [req.user.id, JSON.stringify(snapshot)]
        );

        const questions = rows.map(q => ({
            id: q.id,
            question: q.question,
            image: q.image,
            options: typeof q.options === "string"
                ? JSON.parse(q.options)
                : q.options
        }));

        res.set("Cache-Control", "no-store");

        res.json({
            attempt_id: attempt.insertId,
            questions
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "Server error" });
    }
});

// SUBMIT QUIZ
router.post("/submit", authenticate, async (req, res) => {
    const { attempt_id, answers } = req.body || {};

    if (!Number.isInteger(attempt_id) ||
        attempt_id < 1 ||
        !Array.isArray(answers) ||
        answers.length !== 10 ||
        !answers.every(a =>
            Number.isInteger(a) && a >= 0 && a <= 3
        )) {
        return res.status(400).json({
            message: "Invalid submission"
        });
    }

    let connection;

    try {
        connection = await db.getConnection();
        await connection.beginTransaction();

        const [attempts] = await connection.execute(
            `SELECT * FROM quiz_attempts
             WHERE id = ? AND user_id = ?
             FOR UPDATE`,
            [attempt_id, req.user.id]
        );

        if (!attempts.length || attempts[0].submitted) {
            await connection.rollback();

            return res.status(400).json({
                message: "Invalid or already submitted quiz"
            });
        }

        const questions = typeof attempts[0].questions === "string"
            ? JSON.parse(attempts[0].questions)
            : attempts[0].questions;

        let score = 0;

        questions.forEach((q, i) => {
            if (answers[i] === q.correct_answer) {
                score++;
            }
        });

        await connection.execute(
            `INSERT INTO results
             (user_id, score, total_questions)
             VALUES (?, ?, ?)`,
            [req.user.id, score, questions.length]
        );

        await connection.execute(
            "UPDATE quiz_attempts SET submitted = TRUE WHERE id = ?",
            [attempt_id]
        );

        await connection.commit();

        res.json({
            message: "Quiz submitted successfully",
            score,
            total: questions.length,
            percentage: score / questions.length * 100,
            passed: score / questions.length >= 0.7
        });

    } catch (error) {
        if (connection) await connection.rollback();

        console.error(error.message);
        res.status(500).json({ message: "Server error" });

    } finally {
        if (connection) connection.release();
    }
});

module.exports = router;
