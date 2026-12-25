const db = require("../config/db");

// 1. Get logged-in user's transactions
const getTransactions = (req, res) => {
    const user_id = req.user.user_id;

    const sql = `
        SELECT * FROM transactions
        WHERE user_id = ?
        ORDER BY transaction_date DESC
    `;

    db.query(sql, [user_id], (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Database error"
            });
        }

        res.status(200).json(results);
    });
};


// 2. Add a transaction
const addTransaction = (req, res) => {
    const user_id = req.user.user_id;

    const {
        title,
        amount,
        type,
        category,
        transaction_date,
        description
    } = req.body;

    if (!title || !amount || !type || !category || !transaction_date) {
        return res.status(400).json({
            message: "Required fields are missing"
        });
    }

    const sql = `
        INSERT INTO transactions
        (user_id, title, amount, type, category, transaction_date, description)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [user_id, title, amount, type, category, transaction_date, description || null],
        (err, results) => {
            if (err) {
                return res.status(500).json({
                    message: "Database error"
                });
            }

            res.status(201).json({
                message: "Transaction added successfully",
                transaction_id: results.insertId
            });
        }
    );
};


// 3. Update a transaction
const updateTransaction = (req, res) => {
    const user_id = req.user.user_id;
    const transaction_id = req.params.id;

    const {
        title,
        amount,
        type,
        category,
        transaction_date,
        description
    } = req.body;

    const sql = `
        UPDATE transactions
        SET title = ?,
            amount = ?,
            type = ?,
            category = ?,
            transaction_date = ?,
            description = ?
        WHERE transaction_id = ? AND user_id = ?
    `;

    db.query(
        sql,
        [
            title,
            amount,
            type,
            category,
            transaction_date,
            description || null,
            transaction_id,
            user_id
        ],
        (err, results) => {
            if (err) {
                return res.status(500).json({
                    message: "Database error"
                });
            }

            if (results.affectedRows === 0) {
                return res.status(404).json({
                    message: "Transaction not found"
                });
            }

            res.status(200).json({
                message: "Transaction updated successfully"
            });
        }
    );
};


// 4. Delete a transaction
const deleteTransaction = (req, res) => {
    const user_id = req.user.user_id;
    const transaction_id = req.params.id;

    const sql = `
        DELETE FROM transactions
        WHERE transaction_id = ? AND user_id = ?
    `;

    db.query(sql, [transaction_id, user_id], (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Database error"
            });
        }

        if (results.affectedRows === 0) {
            return res.status(404).json({
                message: "Transaction not found"
            });
        }

        res.status(200).json({
            message: "Transaction deleted successfully"
        });
    });
};


module.exports = {
    getTransactions,
    addTransaction,
    updateTransaction,
    deleteTransaction
};