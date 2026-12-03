//Part 1

console.log("THIS IS MY APP.JS FILE");

const express = require("express");
const session = require("express-session");
const path = require("path");
const db = require("./Database/db");

const app = express();
const PORT = process.env.PORT || 3000;

// =======================================
// Middleware
// =======================================

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(
    session({
        secret: "college-management",
        resave: false,
        saveUninitialized: true,
        cookie: {
            maxAge: 1000 * 60 * 60 // 1 Hour
        }
    })
);

// =======================================
// Static Folder
// =======================================

app.use(express.static(path.join(__dirname, "public")));

// =======================================
// Home Route
// =======================================

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// =======================================
// Test Route
// =======================================

app.get("/test", (req, res) => {
    res.send("Test Route Working");
});

// =======================================
// Add Student
// =======================================

app.post("/add-student", (req, res) => {

    console.log("POST Route Called");
    console.log(req.body);

    const {
        name,
        roll_no,
        course,
        phone,
        email,
        address
    } = req.body;

    const sql = `
        INSERT INTO students
        (name, roll_no, course, phone, email, address)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [name, roll_no, course, phone, email, address],
        (err, result) => {

            if (err) {
                console.error("Database Error:", err);
                return res.status(500).send("Database Error");
            }

            res.send("Student Added Successfully");

        }
    );

});

// =======================================
// Get All Students
// =======================================

app.get("/students", (req, res) => {

    const sql = "SELECT * FROM students ORDER BY id DESC";

    db.query(sql, (err, result) => {

        if (err) {
            console.error("Database Error:", err);
            return res.status(500).json([]);
        }

        res.json(result);

    });

}); // end

// Part 2

// =======================================
// Admin Login
// =======================================

app.post("/login", (req, res) => {

    const { username, password } = req.body;

    const sql =
        "SELECT * FROM admin WHERE username = ? AND password = ?";

    db.query(sql, [username, password], (err, result) => {

        if (err) {
            console.error("Database Error:", err);
            return res.status(500).send("Database Error");
        }

        if (result.length > 0) {

            req.session.user = username;

            return res.redirect("/dashboard");

        }

        res.send("Invalid Username or Password");

    });

});

// =======================================
// Dashboard Data
// =======================================

app.get("/dashboard-data", (req, res) => {

    let dashboard = {};

    db.query(
        "SELECT COUNT(*) AS total FROM students",
        (err, students) => {

            if (err) {
                console.error(err);
                return res.status(500).send("Database Error");
            }

            dashboard.students = students[0].total;

            db.query(
                "SELECT COUNT(*) AS total FROM teachers",
                (err, teachers) => {

                    if (err) {
                        console.error(err);
                        return res.status(500).send("Database Error");
                    }

                    dashboard.teachers = teachers[0].total;

                    db.query(
                        "SELECT COUNT(*) AS total FROM courses",
                        (err, courses) => {

                            if (err) {
                                console.error(err);
                                return res.status(500).send("Database Error");
                            }

                            dashboard.courses = courses[0].total;

                            res.json(dashboard);

                        }
                    );

                }
            );

        }
    );

});

// =======================================
// Get Single Student
// =======================================

app.get("/student/:id", (req, res) => {

    const sql = "SELECT * FROM students WHERE id = ?";

    db.query(sql, [req.params.id], (err, result) => {

        if (err) {
            console.error(err);
            return res.status(500).send("Database Error");
        }

        if (result.length === 0) {
            return res.status(404).send("Student Not Found");
        }

        res.json(result[0]);

    });

});

// =======================================
// Update Student
// =======================================

app.post("/update-student", (req, res) => {

    const {
        id,
        name,
        roll_no,
        course,
        phone,
        email,
        address
    } = req.body;

    const sql = `
        UPDATE students
        SET
            name = ?,
            roll_no = ?,
            course = ?,
            phone = ?,
            email = ?,
            address = ?
        WHERE id = ?
    `;

    db.query(
        sql,
        [name, roll_no, course, phone, email, address, id],
        (err) => {

            if (err) {
                console.error(err);
                return res.status(500).send("Update Failed");
            }

            res.redirect("/students.html");

        }
    );

});

// =======================================
// Delete Student
// =======================================

app.post("/delete-student/:id", (req, res) => {

    const id = req.params.id;

    const sql = "DELETE FROM students WHERE id = ?";

    db.query(sql, [id], (err) => {

        if (err) {

            console.error(err);

            return res.status(500).json({
                success: false,
                message: "Database Error"
            });

        }

        res.json({
            success: true,
            message: "Student Deleted Successfully"
        });

    });

});

// =======================================
// Search Students
// =======================================

app.get("/search-student", (req, res) => {

    const search = req.query.search || "";

    const sql = `
        SELECT *
        FROM students
        WHERE
            name LIKE ?
            OR roll_no LIKE ?
            OR course LIKE ?
        ORDER BY id DESC
    `;

    const value = `%${search}%`;

    db.query(sql, [value, value, value], (err, result) => {

        if (err) {
            console.error(err);
            return res.status(500).json([]);
        }

        res.json(result);

    });

});

// =======================================
// Student Details
// =======================================

app.get("/student-details/:id", (req, res) => {

    const id = req.params.id;

    const sql = "SELECT * FROM students WHERE id = ?";

    db.query(sql, [id], (err, result) => {

        if (err) {
            console.error(err);
            return res.status(500).send("Database Error");
        }

        if (result.length === 0) {
            return res.status(404).send("Student Not Found");
        }

        res.json(result[0]);

    });

}); // part 2 end

// =======================================
// Part 3
// =======================================

// =======================================
// Get All Teachers
// =======================================

app.get("/teachers", (req, res) => {

    const sql = "SELECT * FROM teachers ORDER BY id DESC";

    db.query(sql, (err, result) => {

        if (err) {
            console.error(err);
            return res.status(500).json([]);
        }

        res.json(result);

    });

});

// =======================================
// Add Teacher
// =======================================

app.post("/add-teacher", (req, res) => {

    const {
        name,
        teacher_id,
        department,
        phone,
        email,
        address
    } = req.body;

    const sql = `
        INSERT INTO teachers
        (name, teacher_id, department, phone, email, address)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [name, teacher_id, department, phone, email, address],
        (err) => {

            if (err) {
                console.error(err);
                return res.status(500).send("Database Error");
            }

            res.redirect("/teachers.html");

        }
    );

});

// =======================================
// Get All Courses
// =======================================

app.get("/courses", (req, res) => {

    const sql = "SELECT * FROM courses ORDER BY id DESC";

    db.query(sql, (err, result) => {

        if (err) {
            console.error(err);
            return res.status(500).json([]);
        }

        res.json(result);

    });

});

// =======================================
// Add Course
// =======================================

app.post("/add-course", (req, res) => {

    const {
        course_name,
        course_code,
        department,
        duration,
        teacher_name
    } = req.body;

    const sql = `
        INSERT INTO courses
        (course_name, course_code, department, duration, teacher_name)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            course_name,
            course_code,
            department,
            duration,
            teacher_name
        ],
        (err) => {

            if (err) {
                console.error(err);
                return res.status(500).send("Database Error");
            }

            res.redirect("/courses.html");

        }
    );

});

// =======================================
// Login Middleware
// =======================================

function checkLogin(req, res, next) {

    if (req.session.user) {
        next();
    } else {
        res.redirect("/login.html");
    }

}

// =======================================
// Dashboard
// =======================================

app.get("/dashboard", checkLogin, (req, res) => {

    res.sendFile(path.join(__dirname, "public", "dashboard.html"));

});

// =======================================
// Logout
// =======================================

app.get("/logout", (req, res) => {

    req.session.destroy(() => {

        res.redirect("/login.html");

    });

});

// =======================================
// 404 Page
// =======================================

app.use((req, res) => {

    res.status(404).send("404 - Page Not Found");

});

// =======================================
// Start Server
// =======================================

app.listen(PORT, () => {

    console.log(`Server running on http://localhost:${PORT}`);

});