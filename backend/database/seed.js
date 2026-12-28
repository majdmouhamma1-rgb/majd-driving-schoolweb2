const fs = require("fs");
const path = require("path");
const db = require("../config/db");

async function seed() {
    let connection;

    try {
        const source = fs.readFileSync(
            path.join(__dirname, "../../src/data/questions.js"),
            "utf8"
        );

        const start = source.indexOf("export const questions =");
        if (start === -1) {
            throw new Error("Questions not found");
        }

        const data = source.slice(start)
            .replace("export const questions =", "const questions =");

        function sign(number) {
            return "signs/sign-" +
                String(number).padStart(3, "0") + ".png";
        }

        const questions = new Function(
            "sign",
            data + "\nreturn questions;"
        )(sign);

        if (questions.length !== 25) {
            throw new Error("Expected 25 questions");
        }

        connection = await db.getConnection();
        await connection.beginTransaction();

        const [rows] = await connection.query(
            "SELECT COUNT(*) AS total FROM questions"
        );

        if (rows[0].total > 0) {
            throw new Error("Questions already exist. Import cancelled.");
        }

        for (const q of questions) {
            await connection.execute(
                `INSERT INTO questions
                (question, image, options, correct_answer)
                VALUES (?, ?, ?, ?)`,
                [
                    q.question,
                    q.image,
                    JSON.stringify(q.options),
                    q.answer
                ]
            );
        }

        await connection.commit();

        console.log("25 questions imported successfully!");

        const [result] = await connection.query(
            "SELECT COUNT(*) AS total FROM questions"
        );

        console.table(result);

    } catch (error) {
        if (connection) await connection.rollback();
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        if (connection) connection.release();
        await db.end();
    }
}

seed();
