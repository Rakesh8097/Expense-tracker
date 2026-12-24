const db = require("../config/db");

const getTransaction = (req,res)=>{
    db.query("select * from transactions",(err,result)=>{
        if(err){
            return res.status(500).json({
                message : "Database error"
            });
        }
        res.status(200).json(result);
    });
};

const addTransaction = (req,res)=>{
    const {
        user_id,
        title,
        amount,
        type,
        category,
        transaction_date,
        description} = req.body;
    const sql = `INSERT INTO transactions
        (user_id, title, amount, type, category,
         transaction_date, description)
        VALUES (?, ?, ?, ?, ?, ?, ?)`;
    const values = [
        user_id,
        title,
        amount,
        type,
        category,
        transaction_date,
        description
    ];

    db.query(sql,values,(err,result)=>{
        if(err){
            return res.status(500).json({
                message : "Database error"
            });
        }
        res.status(201).json({
            message : "Transaction added successfully",
            transaction_id : result.insertId
        });
    });    
};

const updateTransaction = (req,res)=>{
    const {id} = req.params;
    const {
        title,
        amount,
        type,
        category,
        transaction_date,
        description} = req.body;
    const sql = `UPDATE transactions
        SET title = ?, amount = ?, type = ?,
            category = ?, transaction_date = ?,
            description = ?
        WHERE transaction_id = ?`;
    const values = [
        title,
        amount,
        type,
        category,
        transaction_date,
        description,
        id];    
    
        db.query(sql,values,(err,results)=>{
            if(err){
                return res.status(500).json({
                    message : "Database eroor"
                });
            }
            if(results.affectedRows === 0){
                return res.status(404).json({
                    message : "Transaction not found"
                });
            }
            res.json({
                message : "Transaction updated successfully"
            });
        });
};

const deleteTransaction = (req, res) => {
    const { id } = req.params;

    const sql = `
        DELETE FROM transactions
        WHERE transaction_id = ?
    `;

    db.query(sql, [id], (err, result) => {
        if (err) {
            console.log("DELETE MySQL Error:", err);

            return res.status(500).json({
                message: "Database error",
                error: err.message
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Transaction not found"
            });
        }

        res.status(200).json({
            message: "Transaction deleted successfully"
        });
    });
};

module.exports =
{
    getTransaction,
    addTransaction,
    updateTransaction,
    deleteTransaction
};