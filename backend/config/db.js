const mysql = require("mysql2");

const db = mysql.createConnection({
    host : "localhost",
    user : "root",
    password : "",
    database : "expense_tracker_db"
});

db.connect((err)=>{
    if(err){
        console.log("Database connectio failed : ",err);
    }else{
        console.log("Database connected successfully");
    }
});

module.exports = db;