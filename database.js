const Database = require("better-sqlite3");
const path = require("path");

// Open the database
const dbPath = process.env.DB_PATH || path.join(__dirname, "student_portal.db");
const db = new Database(dbPath);

// Enable foreign keys
db.pragma("foreign_keys = ON");

// Create Students table
db.exec(`
    CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_name TEXT NOT NULL,
        class_name TEXT NOT NULL,
        roll_number TEXT,
        admission_number TEXT UNIQUE,
        date_of_birth TEXT,
        email TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);
// Create admins table
db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

console.log("Admins table created successfully!");

console.log("Database ready!");

// Export database so server.js can use it
module.exports = db;