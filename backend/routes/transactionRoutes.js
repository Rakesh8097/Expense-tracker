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

/**
 * @swagger
 * tags:
 *   name: Transactions
 *   description: Expense and income transaction management
 */


/**
 * @swagger
 * /api/transactions:
 *   get:
 *     summary: Get all transactions
 *     tags: [Transactions]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Search transactions
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [income, expense]
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           enum: [ASC, DESC]
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Transactions fetched successfully
 *       401:
 *         description: Unauthorized
 */
// 1. GET all transactions
router.get("/", verifyToken, getTransactions,);


/**
 * @swagger
 * /api/transactions:
 *   post:
 *     summary: Add a new transaction
 *     tags: [Transactions]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - amount
 *               - type
 *               - category
 *               - transaction_date
 *             properties:
 *               title:
 *                 type: string
 *                 example: Grocery Shopping
 *               amount:
 *                 type: number
 *                 example: 1500
 *               type:
 *                 type: string
 *                 enum: [income, expense]
 *                 example: expense
 *               category:
 *                 type: string
 *                 example: Food
 *               transaction_date:
 *                 type: string
 *                 format: date
 *                 example: "2026-12-27"
 *               description:
 *                 type: string
 *                 example: Monthly grocery expenses
 *     responses:
 *       201:
 *         description: Transaction created
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
// 2. POST new transaction
router.post("/", verifyToken, transactionValidationRules, validateRequest, addTransaction);


/**
 * @swagger
 * /api/transactions/{id}:
 *   put:
 *     summary: Update a transaction
 *     tags: [Transactions]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: Electricity Bill
 *               amount:
 *                 type: number
 *                 example: 1200
 *               type:
 *                 type: string
 *                 enum: [income, expense]
 *               category:
 *                 type: string
 *                 example: Bills
 *               transaction_date:
 *                 type: string
 *                 format: date
 *                 example: "2026-12-27"
 *               description:
 *                 type: string
 *                 example: December electricity bill
 *     responses:
 *       200:
 *         description: Transaction updated
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Transaction not found
 */
// 3. PUT update transaction
router.put("/:id", verifyToken, transactionValidationRules, validateRequest, updateTransaction);



/**
 * @swagger
 * /api/transactions/{id}:
 *   delete:
 *     summary: Delete a transaction
 *     tags: [Transactions]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Transaction deleted
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Transaction not found
 */
// 4. DELETE transaction
router.delete("/:id", verifyToken, deleteTransaction);



/**
 * @swagger
 * /api/transactions/with-user:
 *   get:
 *     summary: Get transactions with user details
 *     tags: [Transactions]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Transactions with user details fetched
 *       401:
 *         description: Unauthorized
 */
// 5. GET Transactions With User
router.get(
    "/with-user",
    verifyToken,
    getTransactionsWithUser
);

module.exports = router;

