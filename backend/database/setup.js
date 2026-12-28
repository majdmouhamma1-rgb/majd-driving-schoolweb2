const fs = require("fs");
const db = require("../config/db");

async function setup() {
    try {
        const sql = fs.readFileSync(
            __dirname + "/schema.sql", "utf8"
        );

        for (const statement of sql.split(";")) {
            if (statement.trim()) {
                await db.query(statement);
            }
        }

        console.log("All tables created successfully!");
        const [tables] = await db.query("SHOW TABLES");
        console.table(tables);
    } catch (error) {
        console.error(error.code || error.message);
        process.exitCode = 1;
    } finally {
        await db.end();
    }
}

setup();
