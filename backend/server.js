
const express = require("express");
require("dotenv").config();

const cors = require("cors");

const transactionRoutes = require("./routes/transactionRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
    return res.send("Expense Tracker API is running");
});

// API routes
app.use("/api/transactions", transactionRoutes);
app.use("/api/auth", authRoutes);

// Server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
