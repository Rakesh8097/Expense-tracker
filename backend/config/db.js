// const mysql = require("mysql2");
// require("dotenv").config();

// const db = mysql.createConnection({
//     host : process.env.DB_HOST,
//     user : process.env.DB_USER,
//     password : process.env.DB_PASSWORD,
//     database : process.env.DB_DATABASE
// });

// db.connect((err)=>{
//     if(err){
//         console.log("Database connectio failed : ",err);
//     }else{
//         console.log("Database connected successfully");
//     }
// });

// module.exports = db;


// const mysql = require("mysql2");
// require("dotenv").config();

// const db = mysql.createConnection({
//     host: process.env.DB_HOST,
//     port: Number(process.env.DB_PORT || 4000),
//     user: process.env.DB_USER,
//     password: process.env.DB_PASSWORD,
//     database: process.env.DB_DATABASE,

//     ssl: {
//         minVersion: "TLSv1.2"
//     }
// });

// db.connect((err) => {
//     if (err) {
//         console.log("Database connection failed:", err);
//     } else {
//         console.log("TiDB Cloud connected successfully!");
//     }
// });

// module.exports = db;


const mysql = require("mysql2");
require("dotenv").config();

const db = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 4000),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,

    ssl: {
        minVersion: "TLSv1.2"
    },

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Test database connection
db.getConnection((err, connection) => {
    if (err) {
        console.log("Database connection failed:", err);
    } else {
        console.log("TiDB Cloud connected successfully!");
        connection.release();
    }
});

module.exports = db;

  