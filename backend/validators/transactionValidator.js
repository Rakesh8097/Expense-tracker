
const { body } = require("express-validator");

const transactionValidationRules = [
    body("title")
        .trim()
        .notEmpty()
        .withMessage("Title is required")
        .isLength({ max: 200 })
        .withMessage("Title cannot exceed 200 characters"),

    body("amount")
        .notEmpty()
        .withMessage("Amount is required")
        .bail()
        .isFloat({ gt: 0 })
        .withMessage("Amount must be greater than zero"),

    body("type")
        .notEmpty()
        .withMessage("Transaction type is required")
        .bail()
        .isIn(["income", "expense"])
        .withMessage("Type must be income or expense"),

    body("category")
        .trim()
        .notEmpty()
        .withMessage("Category is required")
        .isLength({ max: 100 })
        .withMessage("Category cannot exceed 100 characters"),

    body("transaction_date")
        .notEmpty()
        .withMessage("Transaction date is required")
        .bail()
        .isISO8601({ strict: true })
        .withMessage("Enter a valid date in YYYY-MM-DD format"),

    body("description")
        .optional({ values: "null" })
        .isString()
        .withMessage("Description must be text")
];

module.exports = transactionValidationRules;
