require("dotenv").config();

const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/auth");

const app = express();

if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing");
}

app.use(cors({
    origin: [
        "http://localhost:5173",
        "http://localhost:5174",
        "https://majdmouhamma1-rgb.github.io"
    ]
}));

app.use(express.json({ limit: "100kb" }));

app.get("/", (req, res) => {
    res.json({
        message: "DriveSmart API is running"
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", require("./routes/users"));
app.use("/api/questions", require("./routes/questions"));
app.use("/api/quiz", require("./routes/quiz"));
app.use("/api/results", require("./routes/results"));
app.use("/api/admin", require("./routes/admin"));

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`DriveSmart server running on port ${PORT}`);
});





