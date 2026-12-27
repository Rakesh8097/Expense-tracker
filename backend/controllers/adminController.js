const db = require("../config/db");

const getAllUsers = (req, res) => {
    const sql = `
        SELECT user_id, name, email, role, created_at
        FROM users
    `;

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Database error"
            });
        }

        return res.status(200).json({
            message: "Users fetched successfully",
            users: results
        });
    });
};

module.exports = { getAllUsers };