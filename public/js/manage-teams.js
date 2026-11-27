
const token = sessionStorage.getItem("sportifyToken");

const teamForm = document.getElementById("teamForm");
const teamName = document.getElementById("teamName");
const sportId = document.getElementById("sportId");
const coachName = document.getElementById("coachName");

const teamsList = document.getElementById("teamsList");
const teamMessage = document.getElementById("teamMessage");

const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const logoutBtn = document.getElementById("logoutBtn");

let editingId = null;

// Check Admin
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

        if (data.user.role !== "admin") {
            window.location.href = "index.html";
            return false;
        }

        return true;

    } catch (error) {
        window.location.href = "login.html";
        return false;
    }
}

// Load Sports in Dropdown
async function loadSports() {
    const response = await fetch("/api/sports");

    if (!response.ok) {
        throw new Error("Unable to load sports.");
    }

    const sports = await response.json();

    sportId.innerHTML = '<option value="">Select Sport</option>';

    sports.forEach(sport => {
        const option = document.createElement("option");
        option.value = sport.id;
        option.textContent = sport.sport_name;

        sportId.appendChild(option);
    });
}

// Load All Teams
async function loadTeams() {
    try {
        const response = await fetch("/api/teams");

        if (!response.ok) {
            throw new Error("Unable to load teams.");
        }

        const teams = await response.json();

        teamsList.innerHTML = "";

        if (teams.length === 0) {
            teamsList.textContent = "No teams available.";
            return;
        }

        teams.forEach(team => {
            const item = document.createElement("div");
            item.className = "team-item";

            const heading = document.createElement("h3");
            heading.textContent = team.team_name;

            const sport = document.createElement("p");
            sport.textContent = "Sport: " + (team.sport_name || "N/A");

            const coach = document.createElement("p");
            coach.textContent = "Coach: " + (team.coach_name || "Not assigned");

            const editBtn = document.createElement("button");
            editBtn.className = "edit-btn";
            editBtn.textContent = "Edit";
            editBtn.addEventListener("click", () => editTeam(team));

            const deleteBtn = document.createElement("button");
            deleteBtn.className = "delete-btn";
            deleteBtn.textContent = "Delete";
            deleteBtn.addEventListener("click", () => deleteTeam(team.id));

            item.append(heading, sport, coach, editBtn, deleteBtn);
            teamsList.appendChild(item);
        });

    } catch (error) {
        teamsList.textContent = error.message;
    }
}

// Add or Update Team
teamForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const teamData = {
        team_name: teamName.value.trim(),
        sport_id: sportId.value,
        coach_name: coachName.value.trim()
    };

    const url = editingId
        ? `/api/teams/${editingId}`
        : "/api/teams";

    const method = editingId ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method,
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(teamData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Operation failed.");
        }

        teamMessage.textContent = result.message;

        teamForm.reset();
        editingId = null;

        submitBtn.textContent = "Add Team";
        cancelEditBtn.hidden = true;

        await loadTeams();

    } catch (error) {
        teamMessage.textContent = error.message;
    }
});

// Edit Team
function editTeam(team) {
    editingId = team.id;

    teamName.value = team.team_name;
    sportId.value = team.sport_id || "";
    coachName.value = team.coach_name || "";

    submitBtn.textContent = "Update Team";
    cancelEditBtn.hidden = false;

    teamMessage.textContent = "Editing: " + team.team_name;
}

// Cancel Edit
cancelEditBtn.addEventListener("click", () => {
    editingId = null;

    teamForm.reset();

    submitBtn.textContent = "Add Team";
    cancelEditBtn.hidden = true;

    teamMessage.textContent = "";
});

// Delete Team
async function deleteTeam(id) {
    if (!confirm("Are you sure you want to delete this team?")) {
        return;
    }

    try {
        const response = await fetch(`/api/teams/${id}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Delete failed.");
        }

        teamMessage.textContent = result.message;

        await loadTeams();

    } catch (error) {
        teamMessage.textContent = error.message;
    }
}

// Logout
logoutBtn.addEventListener("click", () => {
    sessionStorage.removeItem("sportifyToken");
    sessionStorage.removeItem("sportifyUser");

    window.location.href = "login.html";
});

// Initialize
checkAdmin().then(async isAdmin => {
    if (isAdmin) {
        try {
            await loadSports();
            await loadTeams();
        } catch (error) {
            teamMessage.textContent = error.message;
        }
    }
});
