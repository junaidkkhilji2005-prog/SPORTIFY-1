
const token = sessionStorage.getItem("sportifyToken");

const matchForm = document.getElementById("matchForm");
const matchId = document.getElementById("matchId");

const sportId = document.getElementById("sportId");
const team1Id = document.getElementById("team1Id");
const team2Id = document.getElementById("team2Id");

const matchDate = document.getElementById("matchDate");
const matchTime = document.getElementById("matchTime");
const venue = document.getElementById("venue");
const statusInput = document.getElementById("status");
const resultInput = document.getElementById("result");

const message = document.getElementById("matchMessage");
const container = document.getElementById("matchesContainer");

const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const formTitle = document.getElementById("formTitle");

let allTeams = [];

// Display Message
function showMessage(text, isError = false) {

    message.textContent = text;

    message.style.color = isError
        ? "#ff6b6b"
        : "#00d084";
}

// API Request
async function apiRequest(url, options = {}) {

    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            ...options.headers
        }
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(
            data?.message ||
            data?.error ||
            `Server Error: ${response.status}`
        );
    }

    return data;
}

// Check Admin Login
async function checkAdmin() {

    if (!token) {
        window.location.href = "login.html";
        return false;
    }

    try {

        const data = await apiRequest("/api/profile");

        if (data.user?.role !== "admin") {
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

    const sports = await apiRequest("/api/sports");

    sportId.replaceChildren(
        new Option("Select Sport", "")
    );

    sports.forEach(sport => {

        sportId.add(
            new Option(sport.sport_name, sport.id)
        );

    });
}

// Load Teams
async function loadTeams() {

    allTeams = await apiRequest("/api/teams");
}

// Filter Teams According to Sport
function filterTeams() {

    const selectedSport = sportId.value;

    team1Id.replaceChildren(
        new Option("Select First Team", "")
    );

    team2Id.replaceChildren(
        new Option("Select Second Team", "")
    );

    const filteredTeams = allTeams.filter(team =>
        String(team.sport_id) === selectedSport
    );

    filteredTeams.forEach(team => {

        team1Id.add(
            new Option(team.team_name, team.id)
        );

        team2Id.add(
            new Option(team.team_name, team.id)
        );

    });
}

sportId.addEventListener("change", filterTeams);

// Create HTML Element Safely
function createElement(tag, className, text) {

    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}

// Format Date
function formatDate(date) {

    if (!date) return "";

    return String(date).split("T")[0];
}

// Load All Matches
async function loadMatches() {

    try {

        const matches = await apiRequest("/api/matches");

        container.replaceChildren();

        if (matches.length === 0) {

            container.textContent = "No matches scheduled yet.";
            return;
        }

        matches.forEach(match => {

            const card = createElement("div", "match-item");

            // Match Header
            const top = createElement("div", "match-top");

            const sport = createElement(
                "h3",
                "",
                match.sport_name
            );

            const matchStatus = createElement(
                "span",
                `match-status status-${match.status.toLowerCase()}`,
                match.status
            );

            top.append(sport, matchStatus);

            // Teams
            const teams = createElement("div", "match-teams");

            teams.append(
                createElement(
                    "div",
                    "match-team",
                    match.team1_name
                ),
                createElement("div", "match-vs", "VS"),
                createElement(
                    "div",
                    "match-team",
                    match.team2_name
                )
            );

            // Match Details
            const details = createElement(
                "div",
                "match-details"
            );

            details.append(
                createElement(
                    "p", "",
                    `📅 Date: ${formatDate(match.match_date)}`
                ),
                createElement(
                    "p", "",
                    `🕒 Time: ${match.match_time}`
                ),
                createElement(
                    "p", "",
                    `📍 Venue: ${match.venue}`
                ),
                createElement(
                    "p", "",
                    `🏆 Result: ${match.result || "Not available"}`
                )
            );

            // Action Buttons
            const actions = createElement(
                "div",
                "match-actions"
            );

            const editBtn = createElement(
                "button",
                "edit-btn",
                "Edit"
            );

            editBtn.addEventListener("click", () => {
                editMatch(match);
            });

            const deleteBtn = createElement(
                "button",
                "delete-btn",
                "Delete"
            );

            deleteBtn.addEventListener("click", () => {
                deleteMatch(match.id);
            });

            actions.append(editBtn, deleteBtn);

            card.append(top, teams, details, actions);

            container.appendChild(card);

        });

    } catch (error) {

        container.textContent = error.message;
    }
}

// Add or Update Match
matchForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (team1Id.value === team2Id.value) {

        showMessage(
            "Please select two different teams.",
            true
        );

        return;
    }

    const matchData = {

        sport_id: Number(sportId.value),

        team1_id: Number(team1Id.value),

        team2_id: Number(team2Id.value),

        match_date: matchDate.value,

        match_time: matchTime.value,

        venue: venue.value.trim(),

        status: statusInput.value,

        result: resultInput.value.trim()

    };

    const id = matchId.value;

    submitBtn.disabled = true;

    try {

        const data = await apiRequest(
            id ? `/api/matches/${id}` : "/api/matches",
            {
                method: id ? "PUT" : "POST",
                body: JSON.stringify(matchData)
            }
        );

        resetForm();

        showMessage(data.message);

        await loadMatches();

    } catch (error) {

        showMessage(error.message, true);

    } finally {

        submitBtn.disabled = false;
    }
});

// Edit Match
function editMatch(match) {

    matchId.value = match.id;

    sportId.value = match.sport_id;

    filterTeams();

    team1Id.value = match.team1_id;
    team2Id.value = match.team2_id;

    matchDate.value = formatDate(match.match_date);

    matchTime.value = String(match.match_time).slice(0, 5);

    venue.value = match.venue;

    statusInput.value = match.status;

    resultInput.value = match.result || "";

    formTitle.textContent = "Edit Match";

    submitBtn.textContent = "Update Match";

    cancelEditBtn.hidden = false;

    showMessage("");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Delete Match
async function deleteMatch(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this match?"
    );

    if (!confirmed) return;

    try {

        const data = await apiRequest(
            `/api/matches/${id}`,
            {
                method: "DELETE"
            }
        );

        if (matchId.value === String(id)) {
            resetForm();
        }

        showMessage(data.message);

        await loadMatches();

    } catch (error) {

        showMessage(error.message, true);
    }
}

// Reset Form
function resetForm() {

    matchForm.reset();

    matchId.value = "";

    filterTeams();

    formTitle.textContent = "Schedule New Match";

    submitBtn.textContent = "Schedule Match";

    cancelEditBtn.hidden = true;
}

// Cancel Editing
cancelEditBtn.addEventListener("click", () => {

    resetForm();

    showMessage("");
});

// Initialize Page
async function initializePage() {

    const isAdmin = await checkAdmin();

    if (!isAdmin) return;

    try {

        await loadSports();

        await loadTeams();

        filterTeams();

        await loadMatches();

    } catch (error) {

        showMessage(error.message, true);
    }
}

initializePage();
