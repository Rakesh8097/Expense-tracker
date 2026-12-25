const express = require("express");
const router = express.Router();

const {
    getTransaction,
    addTransaction,
    updateTransaction,
    deleteTransaction
} = require("../controllers/transactionController");
const verfyToken = require("../middleware/authMiddleware");

router.get("/", verifyToken, getTransactions);
router.post("/", verifyToken, addTransaction);
router.put("/:id", verifyToken, updateTransaction);
router.delete("/:id", verifyToken, deleteTransaction);

module.exports = router;

