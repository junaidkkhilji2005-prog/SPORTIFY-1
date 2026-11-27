
const token = sessionStorage.getItem("sportifyToken");

const playerForm = document.getElementById("playerForm");

const fullName = document.getElementById("fullName");
const age = document.getElementById("age");
const sportId = document.getElementById("sportId");
const teamId = document.getElementById("teamId");
const position = document.getElementById("position");

const playersList = document.getElementById("playersList");
const playerMessage = document.getElementById("playerMessage");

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

// Load Sports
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

// Load Teams
async function loadTeams(selectedSport = "") {
    const response = await fetch("/api/teams");

    if (!response.ok) {
        throw new Error("Unable to load teams.");
    }

    const teams = await response.json();

    teamId.innerHTML =
        '<option value="">Select Team (Optional)</option>';

    teams
        .filter(team => !selectedSport ||
            String(team.sport_id) === String(selectedSport))
        .forEach(team => {
            const option = document.createElement("option");

            option.value = team.id;
            option.textContent = team.team_name;

            teamId.appendChild(option);
        });
}

// Filter Teams by Selected Sport
sportId.addEventListener("change", () => {
    loadTeams(sportId.value).catch(error => {
        playerMessage.textContent = error.message;
    });
});

// Load Players
async function loadPlayers() {
    try {
        const response = await fetch("/api/players");

        if (!response.ok) {
            throw new Error("Unable to load players.");
        }

        const players = await response.json();

        playersList.innerHTML = "";

        if (players.length === 0) {
            playersList.textContent = "No players available.";
            return;
        }

        players.forEach(player => {
            const item = document.createElement("div");
            item.className = "player-item";

            const heading = document.createElement("h3");
            heading.textContent = player.full_name;

            const playerAge = document.createElement("p");
            playerAge.textContent = "Age: " + player.age;

            const sport = document.createElement("p");
            sport.textContent =
                "Sport: " + (player.sport_name || "N/A");

            const team = document.createElement("p");
            team.textContent =
                "Team: " + (player.team_name || "Not assigned");

            const playerPosition = document.createElement("p");
            playerPosition.textContent =
                "Position: " + (player.position || "Not assigned");

            const editBtn = document.createElement("button");
            editBtn.className = "edit-btn";
            editBtn.textContent = "Edit";
            editBtn.addEventListener("click", () => editPlayer(player));

            const deleteBtn = document.createElement("button");
            deleteBtn.className = "delete-btn";
            deleteBtn.textContent = "Delete";
            deleteBtn.addEventListener("click", () => deletePlayer(player.id));

            item.append(
                heading,
                playerAge,
                sport,
                team,
                playerPosition,
                editBtn,
                deleteBtn
            );

            playersList.appendChild(item);
        });

    } catch (error) {
        playersList.textContent = error.message;
    }
}

// Add or Update Player
playerForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const playerData = {
        full_name: fullName.value.trim(),
        age: Number(age.value),
        sport_id: Number(sportId.value),
        team_id: teamId.value ? Number(teamId.value) : null,
        position: position.value.trim()
    };

    if (
        !playerData.full_name ||
        !Number.isInteger(playerData.age) ||
        playerData.age < 1 ||
        playerData.age > 100 ||
        !playerData.sport_id
    ) {
        playerMessage.textContent = "Please enter valid player details.";
        return;
    }

    const url = editingId
        ? `/api/players/${editingId}`
        : "/api/players";

    const method = editingId ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method,
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(playerData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Operation failed.");
        }

        playerMessage.textContent = result.message;

        playerForm.reset();
        editingId = null;

        submitBtn.textContent = "Add Player";
        cancelEditBtn.hidden = true;

        await loadTeams();
        await loadPlayers();

    } catch (error) {
        playerMessage.textContent = error.message;
    }
});

// Edit Player
async function editPlayer(player) {
    editingId = player.id;

    fullName.value = player.full_name;
    age.value = player.age;
    sportId.value = player.sport_id;

    await loadTeams(player.sport_id);

    teamId.value = player.team_id || "";
    position.value = player.position || "";

    submitBtn.textContent = "Update Player";
    cancelEditBtn.hidden = false;

    playerMessage.textContent = "Editing: " + player.full_name;
}

// Cancel Edit
cancelEditBtn.addEventListener("click", () => {
    editingId = null;

    playerForm.reset();

    submitBtn.textContent = "Add Player";
    cancelEditBtn.hidden = true;

    loadTeams().catch(error => {
        playerMessage.textContent = error.message;
    });

    playerMessage.textContent = "";
});

// Delete Player
async function deletePlayer(id) {
    if (!confirm("Are you sure you want to delete this player?")) {
        return;
    }

    try {
        const response = await fetch(`/api/players/${id}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Delete failed.");
        }

        playerMessage.textContent = result.message;

        await loadPlayers();

    } catch (error) {
        playerMessage.textContent = error.message;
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
            await loadPlayers();
        } catch (error) {
            playerMessage.textContent = error.message;
        }
    }
});
