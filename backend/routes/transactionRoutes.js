const express = require("express");
const router = express.Router();

const {
    getTransactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    getTransactionsWithUser
} = require("../controllers/transactionController");
const {
    addTransactionWithLog
} = require("../controllers/transactionLogController");

const {
    verifyToken,
    authorizeRoles
} = require("../middleware/authMiddleware");
const transactionValidationRules = require("../validators/transactionValidator");
const validateRequest = require("../middleware/validationMiddleware");
router.post(
    "/with-log",
    verifyToken,
    transactionValidationRules,
    validateRequest,
    addTransactionWithLog
);


// 1. GET all transactions
router.get("/", verifyToken, getTransactions,);

// 2. POST new transaction
router.post("/", verifyToken, transactionValidationRules, validateRequest, addTransaction);

// 3. PUT update transaction
router.put("/:id", verifyToken, transactionValidationRules, validateRequest, updateTransaction);

// 4. DELETE transaction
router.delete("/:id", verifyToken, deleteTransaction);

// 5. GET Transactions With User
router.get(
    "/with-user",
    verifyToken,
    getTransactionsWithUser
);

module.exports = router;

