
const express = require("express");
const router = express.Router();

const db = require("../config/db");
const verifyToken = require("../middleware/authMiddleware");

// Admin Permission
function adminOnly(req, res, next) {

    if (req.user.role !== "admin") {
        return res.status(403).json({
            message: "Access denied. Admin only."
        });
    }

    next();
}

// Match Details Query
const matchQuery = `
    SELECT
        matches.*,
        sports.sport_name,
        t1.team_name AS team1_name,
        t2.team_name AS team2_name
    FROM matches
    LEFT JOIN sports ON matches.sport_id = sports.id
    LEFT JOIN teams t1 ON matches.team1_id = t1.id
    LEFT JOIN teams t2 ON matches.team2_id = t2.id
`;

// Validate Match Data
async function validateMatch(data) {

    const {
        sport_id,
        team1_id,
        team2_id,
        match_date,
        match_time,
        venue,
        status
    } = data;

    if (!sport_id || !team1_id || !team2_id ||
        !match_date || !match_time || !venue) {

        return "Please fill all required fields.";
    }

    if (Number(team1_id) === Number(team2_id)) {
        return "Please select two different teams.";
    }

    const allowedStatus = [
        "Upcoming",
        "Ongoing",
        "Completed",
        "Cancelled"
    ];

    if (status && !allowedStatus.includes(status)) {
        return "Invalid match status.";
    }

    const [teams] = await db.promise().query(
        `SELECT id FROM teams
         WHERE sport_id = ?
         AND id IN (?, ?)`,
        [sport_id, team1_id, team2_id]
    );

    if (teams.length !== 2) {
        return "Both teams must belong to the selected sport.";
    }

    return null;
}

// GET All Matches
router.get("/", (req, res) => {

    db.query(
        matchQuery + " ORDER BY match_date ASC, match_time ASC",
        (err, results) => {

            if (err) {
                return res.status(500).json({
                    message: err.message
                });
            }

            res.json(results);
        }
    );
});

// GET Single Match
router.get("/:id", (req, res) => {

    db.query(
        matchQuery + " WHERE matches.id = ?",
        [req.params.id],
        (err, results) => {

            if (err) {
                return res.status(500).json({
                    message: err.message
                });
            }

            if (results.length === 0) {
                return res.status(404).json({
                    message: "Match not found."
                });
            }

            res.json(results[0]);
        }
    );
});

// ADD New Match
router.post("/", verifyToken, adminOnly, async (req, res) => {

    try {

        const error = await validateMatch(req.body);

        if (error) {
            return res.status(400).json({
                message: error
            });
        }

        const {
            sport_id,
            team1_id,
            team2_id,
            match_date,
            match_time,
            venue,
            status,
            result
        } = req.body;

        const sql = `
            INSERT INTO matches
            (sport_id, team1_id, team2_id,
            match_date, match_time, venue, status, result)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const [response] = await db.promise().query(sql, [
            sport_id,
            team1_id,
            team2_id,
            match_date,
            match_time,
            venue,
            status || "Upcoming",
            result || null
        ]);

        res.status(201).json({
            success: true,
            message: "Match added successfully.",
            matchId: response.insertId
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
});

// UPDATE Match
router.put("/:id", verifyToken, adminOnly, async (req, res) => {

    try {

        const error = await validateMatch(req.body);

        if (error) {
            return res.status(400).json({
                message: error
            });
        }

        const {
            sport_id,
            team1_id,
            team2_id,
            match_date,
            match_time,
            venue,
            status,
            result
        } = req.body;

        const sql = `
            UPDATE matches SET
                sport_id = ?,
                team1_id = ?,
                team2_id = ?,
                match_date = ?,
                match_time = ?,
                venue = ?,
                status = ?,
                result = ?
            WHERE id = ?
        `;

        const [response] = await db.promise().query(sql, [
            sport_id,
            team1_id,
            team2_id,
            match_date,
            match_time,
            venue,
            status || "Upcoming",
            result || null,
            req.params.id
        ]);

        if (response.affectedRows === 0) {
            return res.status(404).json({
                message: "Match not found."
            });
        }

        res.json({
            success: true,
            message: "Match updated successfully."
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
});

// DELETE Match
router.delete("/:id", verifyToken, adminOnly, (req, res) => {

    db.query(
        "DELETE FROM matches WHERE id = ?",
        [req.params.id],
        (err, response) => {

            if (err) {
                return res.status(500).json({
                    message: err.message
                });
            }

            if (response.affectedRows === 0) {
                return res.status(404).json({
                    message: "Match not found."
                });
            }

            res.json({
                success: true,
                message: "Match deleted successfully."
            });
        }
    );
});

module.exports = router;
