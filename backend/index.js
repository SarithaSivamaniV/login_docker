const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
require("dotenv").config(); // 🔥 IMPORTANT

const app = express();

app.use(cors());
app.use(express.json());

// 🔹 MySQL Connection using .env
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

// 🔁 Retry logic (Docker friendly)
const connectDB = () => {
  db.connect((err) => {
    if (err) {
      console.log("❌ MySQL not ready, retrying...");
      setTimeout(connectDB, 3000);
    } else {
      console.log("✅ MySQL Connected");
    }
  });
};

connectDB();

// 📩 Contact API
app.post("/api/contact", (req, res) => {
  const { name, email, message } = req.body;

  const sql =
    "INSERT INTO contact_messages (name, email, message) VALUES (?, ?, ?)";

  db.query(sql, [name, email, message], (err) => {
    if (err) {
      console.log("❌ Insert error:", err);
      return res.status(500).json({ message: "Database error" });
    }

    res.json({ message: "Message saved successfully" });
  });
});

// 🚀 Server
app.listen(process.env.PORT, () => {
  console.log(`🚀 Backend running on port ${process.env.PORT}`);
});
