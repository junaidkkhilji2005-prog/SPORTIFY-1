
const express = require("express");
const router = express.Router();

const db = require("../config/db");
const verifyToken = require("../middleware/authMiddleware");

function adminOnly(req, res, next) {
    if (req.user.role !== "admin") {
        return res.status(403).json({
            message: "Access denied. Admin only."
        });
    }
    next();
}

// GET: All Teams
router.get("/", (req, res) => {
    const sql = `
        SELECT teams.*, sports.sport_name
        FROM teams
        LEFT JOIN sports ON teams.sport_id = sports.id
        ORDER BY teams.id DESC
    `;

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(results);
    });
});

// POST: Add Team
router.post("/", verifyToken, adminOnly, (req, res) => {
    const { team_name, sport_id, coach_name } = req.body;

    if (!team_name || !team_name.trim() || !sport_id) {
        return res.status(400).json({
            message: "Team name and sport are required."
        });
    }

    const sql = `
        INSERT INTO teams (team_name, sport_id, coach_name)
        VALUES (?, ?, ?)
    `;

    db.query(
        sql,
        [team_name.trim(), sport_id, coach_name || null],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.status(201).json({
                success: true,
                message: "Team added successfully.",
                teamId: result.insertId
            });
        }
    );
});

// PUT: Update Team
router.put("/:id", verifyToken, adminOnly, (req, res) => {
    const { team_name, sport_id, coach_name } = req.body;

    if (!team_name || !team_name.trim() || !sport_id) {
        return res.status(400).json({
            message: "Team name and sport are required."
        });
    }

    const sql = `
        UPDATE teams
        SET team_name = ?, sport_id = ?, coach_name = ?
        WHERE id = ?
    `;

    db.query(
        sql,
        [team_name.trim(), sport_id, coach_name || null, req.params.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Team not found."
                });
            }

            res.json({
                success: true,
                message: "Team updated successfully."
            });
        }
    );
});

// DELETE: Remove Team
router.delete("/:id", verifyToken, adminOnly, (req, res) => {
    db.query(
        "DELETE FROM teams WHERE id = ?",
        [req.params.id],
        (err, result) => {
            if (err) {
                if (err.code === "ER_ROW_IS_REFERENCED_2") {
                    return res.status(400).json({
                        message: "This team has players. Remove or reassign those players first."
                    });
                }

                return res.status(500).json({ error: err.message });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Team not found."
                });
            }

            res.json({
                success: true,
                message: "Team deleted successfully."
            });
        }
    );
});

module.exports = router;
