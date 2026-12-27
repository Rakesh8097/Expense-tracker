const db = require("../config/db");

// 1. Get logged-in user's transactions

const getTransactions = (req, res) => {
    const user_id = req.user.user_id;

    // Get query parameters
    const {
        q,
        category,
        type,
        sort = "transaction_date",
        order = "DESC",
        page = 1,
        limit = 10
    } = req.query;

    // Build SQL conditions
    let sql = `
        SELECT * FROM transactions
        WHERE user_id = ?
    `;

    const params = [user_id];

    // 1. Search by title
    if (q) {
        sql += " AND title LIKE ?";
        params.push(`%${q}%`);
    }

    // 2. Filter by category
    if (category) {
        sql += " AND category = ?";
        params.push(category);
    }

    // 3. Filter by transaction type
    if (type) {
        sql += " AND type = ?";
        params.push(type);
    }

    // 4. Allow only approved sorting columns
    const allowedSortColumns = [
        "transaction_date",
        "amount",
        "title",
        "created_at"
    ];

    const sortColumn = allowedSortColumns.includes(sort)
        ? sort
        : "transaction_date";

    // 5. Allow only ASC or DESC
    const sortOrder = order.toUpperCase() === "ASC"
        ? "ASC"
        : "DESC";

    sql += ` ORDER BY ${sortColumn} ${sortOrder}`;

    // 6. Pagination
    const currentPage = Math.max(parseInt(page, 10) || 1, 1);
    const pageLimit = Math.min(
        Math.max(parseInt(limit, 10) || 10, 1),
        100
    );

    const offset = (currentPage - 1) * pageLimit;

    sql += " LIMIT ? OFFSET ?";
    params.push(pageLimit, offset);

    // Execute query
    db.query(sql, params, (err, results) => {
        if (err) {
            console.error("Transaction fetch error:", err);

            return res.status(500).json({
                message: "Database error"
            });
        }

        res.status(200).json({
            page: currentPage,
            limit: pageLimit,
            count: results.length,
            transactions: results
        });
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

// 5. GET Transactions With User
const getTransactionsWithUser = (req, res) => {
    const user_id = req.user.user_id;

    const sql = `
        SELECT
            t.transaction_id,
            t.title,
            t.amount,
            t.type,
            t.category,
            t.transaction_date,
            t.description,
            u.name,
            u.email
        FROM transactions t
        INNER JOIN users u
        ON t.user_id = u.user_id
        WHERE t.user_id = ?
        ORDER BY t.transaction_date DESC
    `;

    db.query(sql, [user_id], (err, results) => {
        if (err) {
            console.error("JOIN query error:", err);

            return res.status(500).json({
                message: "Failed to fetch transactions with user details"
            });
        }

        return res.status(200).json(results);
    });
};



module.exports = {
    getTransactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    getTransactionsWithUser
};