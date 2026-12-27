
const db = require("../config/db");

const addTransactionWithLog = async (req, res) => {
    const {
        title,
        amount,
        type,
        category,
        transaction_date,
        description
    } = req.body;

    // Get authenticated user's ID
    const user_id = req.user.user_id;

    // Get one connection from the pool
    const connection = await db.promise().getConnection();

    try {
        // 1. Start transaction
        await connection.beginTransaction();

        // 2. Insert transaction
        const [transactionResult] = await connection.query(
            `INSERT INTO transactions
            (user_id, title, amount, type, category, transaction_date, description)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                user_id,
                title,
                amount,
                type,
                category,
                transaction_date,
                description || null
            ]
        );

        const transaction_id = transactionResult.insertId;

       // 3. Insert audit log
        await connection.query(
            `INSERT INTO transaction_logs
            (transaction_id, user_id, action)
            VALUES (?, ?, ?)`,
            [transaction_id, user_id, "TRANSACTION_CREATED"]
        );

        // 4. Save both operations
        await connection.commit();

        return res.status(201).json({
            message: "Transaction and audit log added successfully",
            transaction_id
        });

    } catch (error) {

        // 5. Undo changes if any operation fails
        await connection.rollback();

        console.error("Transaction error:", error);

        return res.status(500).json({
            message: "Transaction failed. Changes rolled back."
        });

    } finally {
        // 6. Release connection
        connection.release();
    }
};

module.exports = { addTransactionWithLog };
