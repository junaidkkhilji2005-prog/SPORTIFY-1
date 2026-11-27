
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

// GET: All Players
router.get("/", (req, res) => {
    const sql = `
        SELECT
            players.*,
            sports.sport_name,
            teams.team_name
        FROM players
        LEFT JOIN sports ON players.sport_id = sports.id
        LEFT JOIN teams ON players.team_id = teams.id
        ORDER BY players.id DESC
    `;

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.json(results);
    });
});

// POST: Add Player
router.post("/", verifyToken, adminOnly, (req, res) => {
    const {
        full_name,
        age,
        sport_id,
        team_id,
        position
    } = req.body;

    if (!full_name || !full_name.trim() || !age || !sport_id) {
        return res.status(400).json({
            message: "Name, age and sport are required."
        });
    }

    const sql = `
        INSERT INTO players
        (full_name, age, sport_id, team_id, position)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            full_name.trim(),
            age,
            sport_id,
            team_id || null,
            position || null
        ],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.status(201).json({
                success: true,
                message: "Player added successfully.",
                playerId: result.insertId
            });
        }
    );
});

// PUT: Update Player
router.put("/:id", verifyToken, adminOnly, (req, res) => {
    const {
        full_name,
        age,
        sport_id,
        team_id,
        position
    } = req.body;

    if (!full_name || !full_name.trim() || !age || !sport_id) {
        return res.status(400).json({
            message: "Name, age and sport are required."
        });
    }

    const sql = `
        UPDATE players
        SET full_name = ?,
            age = ?,
            sport_id = ?,
            team_id = ?,
            position = ?
        WHERE id = ?
    `;

    db.query(
        sql,
        [
            full_name.trim(),
            age,
            sport_id,
            team_id || null,
            position || null,
            req.params.id
        ],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Player not found."
                });
            }

            res.json({
                success: true,
                message: "Player updated successfully."
            });
        }
    );
});

// DELETE: Remove Player
router.delete("/:id", verifyToken, adminOnly, (req, res) => {
    db.query(
        "DELETE FROM players WHERE id = ?",
        [req.params.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Player not found."
                });
            }

            res.json({
                success: true,
                message: "Player deleted successfully."
            });
        }
    );
});

module.exports = router;
