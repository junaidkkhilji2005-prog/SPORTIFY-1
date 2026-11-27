
const profileToken = sessionStorage.getItem("sportifyToken");

const profileMessage = document.getElementById("profileMessage");

const profileLogoutBtn = document.getElementById("profileLogoutBtn");

// Load User Profile
async function loadProfile() {

    if (!profileToken) {

        window.location.href = "login.html";
        return;
    }

    try {

        const response = await fetch("/api/profile", {

            method: "GET",

            headers: {
                Authorization: `Bearer ${profileToken}`
            }

        });

        if (response.status === 401 || response.status === 403) {

            sessionStorage.removeItem("sportifyToken");
            sessionStorage.removeItem("sportifyUser");

            window.location.href = "login.html";
            return;
        }

        if (!response.ok) {
            throw new Error("Unable to load profile.");
        }

        const data = await response.json();

        const user = data.user;

        if (!user) {
            throw new Error("User information not found.");
        }

        const userName =
            user.name || user.full_name || user.username || "Member";

        const role =
            user.role === "admin" ? "Administrator" : "Registered User";

        // Display User Information
        document.getElementById("profileName").textContent =
            userName;

        document.getElementById("fullName").textContent =
            userName;

        document.getElementById("profileEmail").textContent =
            user.email || "Not available";

        document.getElementById("profileRole").textContent =
            role;

        document.getElementById("accountType").textContent =
            role;

        // Show Admin Dashboard Button
        if (user.role === "admin") {

            document.getElementById("adminDashboardBtn").hidden =
                false;
        }

        profileMessage.textContent = "";

    } catch (error) {

        console.error("Profile Error:", error);

        profileMessage.textContent = error.message;
        profileMessage.style.color = "#ff6b6b";
    }
}

// Profile Logout
profileLogoutBtn.addEventListener("click", () => {

    sessionStorage.removeItem("sportifyToken");

    sessionStorage.removeItem("sportifyUser");

    window.location.href = "login.html";

});

// Initialize Profile
loadProfile();
