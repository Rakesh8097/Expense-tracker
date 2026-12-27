
const bcrypt = require("bcryptjs");
const db = require("../config/db");
const jwt = require("jsonwebtoken");

// Register
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Validate fields
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required."
            });
        }

        // Check existing email
        const checkSql = "SELECT * FROM users WHERE email = ?";

        db.query(checkSql, [email], async (err, results) => {

            if (err) {
                return res.status(500).json({
                    message: "Database error"
                });
            }

            if (results.length > 0) {
                return res.status(409).json({
                    message: "Email already registered."
                });
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(password, 10);

            // Insert user
            const sql = `
                INSERT INTO users (name, email, password)
                VALUES (?, ?, ?)
            `;

            db.query(sql, [name, email, hashedPassword], (err, results) => {

                if (err) {
                    return res.status(500).json({
                        message: "Database error"
                    });
                }

                return res.status(201).json({
                    message: "User registered successfully",
                    user_id: results.insertId
                });
            });
        });

    } catch (err) {
        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


// Login
const loginUser = (req,res)=>{
    try{
        const {email,password} = req.body;

        if(!email||!password){
            return res.status(400).json({
                message : "All fields are required"
            })
        }

        const sql = "select * from users where email=?";

        db.query(sql,[email],async(err,results)=>{
            if(err){
                return res.status(500).json({
                    message : "Database error"
                });
            }
            if(results.length === 0){
                return res.status(401).json({
                    message : "Invalid email or password"
                });
            }

            const user = results[0];

            const isMatch = await bcrypt.compare(password,user.password);

            if(!isMatch){
                return res.status(401).json({
                    message : "Invalid email or password."
                });
            }

            const token = jwt.sign(
            {
               user_id: user.user_id,
               role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
            );

            return res.status(200).json({
              message: "Login successful",
              token: token,
              user: {
                user_id: user.user_id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
        })
    }catch(err){
        return res.status(500).json({
            message : "Internal server error"
        });
    }
}

module.exports = { registerUser,loginUser };