const express = require("express");
const path = require("path");
const db = require("./database");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const cors = require("cors");
const app = express();
app.use(cors({
    origin: "https://raj-vinayak.github.io",
    credentials: true
}));
const PORT = process.env.PORT || 3000;
// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET || "local-development-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 1000 * 60 * 60
    }
}));
app.use(express.json());
// Admin authentication middleware
function requireAdmin(req, res, next) {

    if (!req.session.adminId) {
        return res.status(401).json({
            error: "Unauthorized. Admin login required."
        });
    }

    next();
}
// Serve the website frontend
app.use(express.static(path.join(__dirname, "StudentPortal-Website")));
// Home route
app.get("/", (req, res) => {
    res.send("Student Portal Backend is running!");
});

// Status API
app.get("/api/status", (req, res) => {
    res.json({
        message: "Backend is working successfully!",
        status: "Online"
    });
});

// Register a student
app.post("/api/students", (req, res) => {

    const {
        student_name,
        class_name,
        roll_number,
        admission_number,
        date_of_birth,
        email
    } = req.body;

    // Check required fields
    if (!student_name || !class_name) {
        return res.status(400).json({
            error: "Student name and class are required."
        });
    }

    try {
        const statement = db.prepare(`
            INSERT INTO students (
                student_name,
                class_name,
                roll_number,
                admission_number,
                date_of_birth,
                email
            )
            VALUES (?, ?, ?, ?, ?, ?)
        `);

        const result = statement.run(
            student_name,
            class_name,
            roll_number || null,
            admission_number || null,
            date_of_birth || null,
            email || null
        );

        res.status(201).json({
            message: "Student registered successfully!",
            student_id: result.lastInsertRowid
        });

    } catch (error) {
        res.status(500).json({
            error: "Unable to register student.",
            details: error.message
        });
    }
});

// Get all students
app.get("/api/students", requireAdmin, (req, res) => {
    const students = db.prepare(
        "SELECT * FROM students ORDER BY id DESC"
    ).all();

    res.json(students);
});
app.get("/api/students/:admissionNumber", (req, res) => {

    const admissionNumber = req.params.admissionNumber;

    const student = db.prepare(`
        SELECT * FROM students
        WHERE admission_number = ?
    `).get(admissionNumber);

    if (!student) {
        return res.status(404).json({
            error: "Student not found"
        });
    }

    res.json(student);

});
// Delete a student using their admission number

app.delete("/api/students/:admissionNumber", requireAdmin, (req, res) => {

    const admissionNumber = req.params.admissionNumber;

    const result = db.prepare(`
        DELETE FROM students
        WHERE admission_number = ?
    `).run(admissionNumber);

    if (result.changes === 0) {
        return res.status(404).json({
            error: "Student not found"
        });
    }

    res.json({
        message: "Student deleted successfully"
    });

});

/* ================================
   ADMIN LOGIN API
================================ */

app.post("/api/admin/login", async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                error: "Username and password are required."
            });
        }

        const admin = db.prepare(
            "SELECT * FROM admins WHERE username = ?"
        ).get(username.trim());

        if (!admin) {
            return res.status(401).json({
                error: "Invalid username or password."
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            admin.password_hash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                error: "Invalid username or password."
            });
        }

        req.session.adminId = admin.id;
        req.session.adminUsername = admin.username;

        res.json({
            message: "Admin login successful!",
            username: admin.username
        });

    } catch (error) {
        console.error("Admin login error:", error);

        res.status(500).json({
            error: "Server error during login."
        });
    }
});

/* ================================
   CHECK ADMIN SESSION
================================ */

app.get("/api/admin/check", (req, res) => {
    if (req.session.adminId) {
        return res.json({
            authenticated: true,
            username: req.session.adminUsername
        });
    }

    res.json({
        authenticated: false
    });
});


/* ================================
   ADMIN LOGOUT API
================================ */

app.post("/api/admin/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            console.error("Logout error:", error);

            return res.status(500).json({
                error: "Unable to logout."
            });
        }

        res.clearCookie("connect.sid");

        res.json({
            message: "Admin logged out successfully."
        });
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});