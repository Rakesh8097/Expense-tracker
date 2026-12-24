const express = require("express");
const router = express.Router();

const {
    getTransaction,
    addTransaction,
    updateTransaction,
    deleteTransaction
} = require("../controllers/transactionController");

router.get("/",getTransaction);
router.post("/",addTransaction);
router.put("/:id",updateTransaction);
router.delete("/:id",deleteTransaction);

module.exports = router;

