const express = require("express");
const dotenv = require("dotenv");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("path");

dotenv.config();

const app = express();

// Proxy Configuration
if (process.env.VERCEL) {
    app.set("trust proxy", 1);
}

// Security Middleware
app.use(
    helmet({
        contentSecurityPolicy: false,
        strictTransportSecurity: false
    })
);

// General Rate Limiter
app.use(
    rateLimit({
        windowMs: 15 * 60 * 1000,
        limit: 100,
        standardHeaders: true,
        legacyHeaders: false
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
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static Files
app.use(express.static(path.join(__dirname, "public")));

// Home Page
app.get("/", (req, res) => {
    res.sendFile(
        path.join(__dirname, "public", "index.html")
    );
});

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

// Local Server Configuration
const PORT = process.env.PORT || 3000;

// Start Server Locally
if (require.main === module && !process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(
            `Server running at http://localhost:${PORT}`
        );
    });
}

// Export Express App for Vercel
module.exports = app;