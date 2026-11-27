
const express = require("express");
const router = express.Router();

const db = require("../config/db");

const verifyToken = require("../middleware/authMiddleware");

// Admin Dashboard Statistics
router.get("/stats", verifyToken, async (req, res) => {

    if (req.user.role !== "admin") {

        return res.status(403).json({
            message: "Access denied. Admin only."
        });
    }

    try {

        const [users] = await db.promise().query(
            "SELECT COUNT(*) AS total FROM users"
        );

        const [sports] = await db.promise().query(
            "SELECT COUNT(*) AS total FROM sports"
        );

        const [teams] = await db.promise().query(
            "SELECT COUNT(*) AS total FROM teams"
        );

        const [players] = await db.promise().query(
            "SELECT COUNT(*) AS total FROM players"
        );

        const [matches] = await db.promise().query(
            "SELECT COUNT(*) AS total FROM matches"
        );

        res.json({

            success: true,

            stats: {

                totalUsers: users[0].total,

                totalSports: sports[0].total,

                totalTeams: teams[0].total,

                totalPlayers: players[0].total,

                totalMatches: matches[0].total

            }

        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;
