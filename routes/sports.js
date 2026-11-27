
const express = require("express");
const router = express.Router();

const db = require("../config/db");
const verifyToken = require("../middleware/authMiddleware");

// Admin access check
function adminOnly(req, res, next) {
    if (req.user.role !== "admin") {
        return res.status(403).json({
            message: "Access denied. Admin only."
        });
    }

    next();
}

// GET: All Sports
router.get("/", (req, res) => {
    db.query("SELECT * FROM sports ORDER BY id DESC", (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.json(results);
    });
});

// GET: Single Sport
router.get("/:id", (req, res) => {
    db.query(
        "SELECT * FROM sports WHERE id = ?",
        [req.params.id],
        (err, results) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            if (results.length === 0) {
                return res.status(404).json({
                    message: "Sport not found"
                });
            }

            res.json(results[0]);
        }
    );
});

// POST: Add New Sport
router.post("/", verifyToken, adminOnly, (req, res) => {
    const { sport_name, description } = req.body;

    if (!sport_name || !sport_name.trim()) {
        return res.status(400).json({
            message: "Sport name is required"
        });
    }

    const sql = "INSERT INTO sports (sport_name, description) VALUES (?, ?)";

    db.query(
        sql,
        [sport_name.trim(), description || null],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.status(201).json({
                success: true,
                message: "Sport added successfully",
                sportId: result.insertId
            });
        }
    );
});

// PUT: Update Sport
router.put("/:id", verifyToken, adminOnly, (req, res) => {
    const { sport_name, description } = req.body;

    if (!sport_name || !sport_name.trim()) {
        return res.status(400).json({
            message: "Sport name is required"
        });
    }

    const sql = `
        UPDATE sports
        SET sport_name = ?, description = ?
        WHERE id = ?
    `;

    db.query(
        sql,
        [sport_name.trim(), description || null, req.params.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Sport not found"
                });
            }

            res.json({
                success: true,
                message: "Sport updated successfully"
            });
        }
    );
});

// DELETE: Remove Sport
router.delete("/:id", verifyToken, adminOnly, (req, res) => {
    db.query(
        "DELETE FROM sports WHERE id = ?",
        [req.params.id],
        (err, result) => {
            if (err) {
                if (err.code === "ER_ROW_IS_REFERENCED_2") {
                    return res.status(400).json({
                        message: "This sport is linked to teams or players. Remove those records first."
                    });
                }

                return res.status(500).json({ error: err.message });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Sport not found"
                });
            }

            res.json({
                success: true,
                message: "Sport deleted successfully"
            });
        }
    );
});

module.exports = router;
