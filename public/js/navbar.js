
 // Initialize Smart Navbar
async function initializeNavbar() {

    const navbar = document.querySelector(".navbar");

    if (!navbar) {
        return;
    }

    const loginButton = navbar.querySelector(
        'a[href="login.html"]'
    );

    if (!loginButton) {
        return;
    }

    const oldLogoutButton =
        navbar.querySelector("#logoutBtn");

    if (oldLogoutButton) {
        oldLogoutButton.hidden = true;
    }

    const token = sessionStorage.getItem("sportifyToken");

    if (!token) {
        loginButton.hidden = false;
        return;
    }

    try {

        const response = await fetch("/api/profile", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (response.status === 401 || response.status === 403) {

            sessionStorage.removeItem("sportifyToken");
            sessionStorage.removeItem("sportifyUser");

            loginButton.hidden = false;
            return;
        }

        if (!response.ok) {
            throw new Error("Unable to verify session.");
        }

        const data = await response.json();

        const user = data.user;

        if (!user) {
            return;
        }

        // Hide Login Button
        loginButton.hidden = true;

        // Create Navigation Actions
        const actions = document.createElement("div");

        actions.className = "navbar-user-actions";

        // Admin Dashboard Link
        if (user.role === "admin") {

            const dashboardLink =
                document.createElement("a");

            dashboardLink.href = "admin.html";

            dashboardLink.className = "nav-profile-btn";

            dashboardLink.textContent = "Dashboard";

            actions.appendChild(dashboardLink);

        } else {

            // Admin Profile Link for Normal Users
            const adminProfileLink =
                document.createElement("a");

            adminProfileLink.href = "admin-profile.html";

            adminProfileLink.className = "nav-profile-btn";

            adminProfileLink.textContent = "👨‍💻 Admin Profile";

            actions.appendChild(adminProfileLink);
        }

        // My Profile Link
        const profileLink = document.createElement("a");

        profileLink.href = "profile.html";

        profileLink.className = "nav-profile-btn";

        profileLink.textContent = "👤 My Profile";

        actions.appendChild(profileLink);

        // Logout Button
        const logoutButton = document.createElement("button");

        logoutButton.className = "nav-logout-btn";

        logoutButton.textContent = "Logout";

        logoutButton.addEventListener("click", () => {

            sessionStorage.removeItem("sportifyToken");

            sessionStorage.removeItem("sportifyUser");

            window.location.href = "login.html";

        });

        actions.appendChild(logoutButton);

        navbar.appendChild(actions);

    } catch (error) {

        console.error("Navbar Error:", error);

        loginButton.hidden = false;
    }
}

initializeNavbar();
