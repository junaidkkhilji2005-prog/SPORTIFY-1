
const token = sessionStorage.getItem("sportifyToken");

const message = document.getElementById("dashboardMessage");
const logoutBtn = document.getElementById("logoutBtn");

// Check Admin Login
async function checkAdmin() {

    if (!token) {
        window.location.href = "login.html";
        return false;
    }

    try {
        const response = await fetch("/api/profile", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Invalid session");
        }

        const data = await response.json();

        if (!data.user || data.user.role !== "admin") {
            window.location.href = "index.html";
            return false;
        }

        return true;

    } catch (error) {

        console.error("Authentication Error:", error);

        window.location.href = "login.html";
        return false;
    }
}

// Load Dashboard Statistics
async function loadDashboard() {

    message.textContent = "Loading dashboard statistics...";
    message.style.color = "#00d084";

    try {

        const response = await fetch("/api/admin/stats", {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json().catch(() => null);

        console.log("Dashboard API Status:", response.status);
        console.log("Dashboard API Response:", data);

        if (!response.ok) {
            throw new Error(
                data?.message ||
                data?.error ||
                `Server Error: ${response.status}`
            );
        }

        if (!data || !data.stats) {
            throw new Error("Invalid statistics response.");
        }

        // Total Users
        document.getElementById("totalUsers").textContent =
            data.stats.totalUsers ?? 0;

        // Total Sports
        document.getElementById("totalSports").textContent =
            data.stats.totalSports ?? 0;

        // Total Teams
        document.getElementById("totalTeams").textContent =
            data.stats.totalTeams ?? 0;

        // Total Players
        document.getElementById("totalPlayers").textContent =
            data.stats.totalPlayers ?? 0;

        // Total Matches
        document.getElementById("totalMatches").textContent =
            data.stats.totalMatches ?? 0;

        message.textContent = "";

    } catch (error) {

        console.error("Dashboard Error:", error);

        message.textContent = error.message;
        message.style.color = "#ff6b6b";
    }
}

// Logout
logoutBtn.addEventListener("click", () => {

    sessionStorage.removeItem("sportifyToken");
    sessionStorage.removeItem("sportifyUser");

    window.location.href = "login.html";

});

// Initialize Dashboard
async function initializeDashboard() {

    const isAdmin = await checkAdmin();

    if (isAdmin) {
        await loadDashboard();
    }
}

initializeDashboard();
