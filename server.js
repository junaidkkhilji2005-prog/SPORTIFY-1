
const express = require("express");
const dotenv = require("dotenv");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

dotenv.config();

const app = express();

// Security Middleware
app.use(
    helmet({
        contentSecurityPolicy: false,
        strictTransportSecurity: false
    })
);

// Authentication Rate Limiter
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many requests. Please try again later."
    }
});

app.use("/api/auth", authLimiter);

// Import Routes
const sportsRoutes = require("./routes/sports");
const teamsRoutes = require("./routes/teams");
const playersRoutes = require("./routes/players");
const authRoutes = require("./routes/auth");
const adminRoutes = require("./routes/admin");
const matchesRoutes = require("./routes/matches");

// Authentication Middleware
const verifyToken = require("./middleware/authMiddleware");

// Middleware
app.use(helmet());
app.use(rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static Files
app.use(express.static("public"));

// Test API
app.get("/api", (req, res) => {
    res.send("Welcome to SPORTIFY Sports Management System!");
});

// API Routes
app.use("/api/sports", sportsRoutes);
app.use("/api/teams", teamsRoutes);
app.use("/api/players", playersRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/matches", matchesRoutes);

// Protected Profile Route
app.get("/api/profile", verifyToken, (req, res) => {

    res.json({
        message: "You are successfully authenticated!",
        user: req.user
    });

});

// Server Configuration
const PORT = process.env.PORT || 3000;

// Start Server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
