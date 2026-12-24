const express = require("express");
const cors = require("cors");
const db = require("./config/db");
const transactionRoutes = require("../backend/routes/transactionRoutes");
const app = express();

app.use(cors());
app.use(express.json());

app.get("/",(req,res)=>{
    return res.send("Expense Tracker API is running");
});

app.use("/api/transactions", transactionRoutes);

app.listen(3000,()=>{
    console.log("Server run on 3000 port");
});
