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

const mysql = require("mysql2");
require("dotenv").config();

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 4000),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,

    // Enable secure TLS connection to TiDB Cloud
    ssl: {
        minVersion: "TLSv1.2"
    }
});

db.connect((err) => {
    if (err) {
        console.log("Database connection failed:", err);
    } else {
        console.log("Database connected successfully");
    }
});

module.exports = db;
  