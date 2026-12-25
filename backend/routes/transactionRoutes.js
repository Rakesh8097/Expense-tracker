const express = require("express");
const router = express.Router();

const {
    getTransactions,
    addTransaction,
    updateTransaction,
    deleteTransaction
} = require("../controllers/transactionController");
const verfyToken = require("../middleware/authMiddleware");

router.get("/", verfyToken, getTransactions,);
router.post("/", verfyToken, addTransaction);
router.put("/:id", verfyToken, updateTransaction);
router.delete("/:id", verfyToken, deleteTransaction);

module.exports = router;

