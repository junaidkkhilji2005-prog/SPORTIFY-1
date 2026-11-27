
const container = document.getElementById("matchesContainer");

const sportFilter = document.getElementById("sportFilter");

const statusFilter = document.getElementById("statusFilter");

let allMatches = [];

// Fetch API Data
async function fetchData(url) {

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to load data.");
    }

    return response.json();
}

// Load Sports
async function loadSports() {

    const sports = await fetchData("/api/sports");

    sports.forEach(sport => {

        const option = new Option(
            sport.sport_name,
            sport.id
        );

        sportFilter.add(option);

    });
}

// Load Matches
async function loadMatches() {

    try {

        allMatches = await fetchData("/api/matches");

        displayMatches(allMatches);

    } catch (error) {

        container.textContent = error.message;
    }
}

// Create HTML Elements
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

// Display Matches
function displayMatches(matches) {

    container.replaceChildren();

    if (matches.length === 0) {

        container.textContent = "No matches found.";
        return;
    }

    matches.forEach(match => {

        const card = createElement(
            "div",
            "match-item"
        );

        // Match Header
        const top = createElement(
            "div",
            "match-top"
        );

        top.append(

            createElement(
                "h3",
                "",
                match.sport_name
            ),

            createElement(
                "span",
                `match-status status-${match.status.toLowerCase()}`,
                match.status
            )
        );

        // Teams
        const teams = createElement(
            "div",
            "match-teams"
        );

        teams.append(

            createElement(
                "div",
                "match-team",
                match.team1_name
            ),

            createElement(
                "div",
                "match-vs",
                "VS"
            ),

            createElement(
                "div",
                "match-team",
                match.team2_name
            )
        );

        // Match Information
        const details = createElement(
            "div",
            "match-details"
        );

        details.append(

            createElement(
                "p",
                "",
                `📅 Date: ${formatDate(match.match_date)}`
            ),

            createElement(
                "p",
                "",
                `🕒 Time: ${match.match_time}`
            ),

            createElement(
                "p",
                "",
                `📍 Venue: ${match.venue}`
            ),

            createElement(
                "p",
                "",
                `🏆 Result: ${match.result || "Not available yet"}`
            )
        );

        card.append(top, teams, details);

        container.appendChild(card);

    });
}

// Filter Matches
function filterMatches() {

    const selectedSport = sportFilter.value;

    const selectedStatus = statusFilter.value;

    const filteredMatches = allMatches.filter(match => {

        const sportMatch =
            !selectedSport ||
            String(match.sport_id) === selectedSport;

        const statusMatch =
            !selectedStatus ||
            match.status === selectedStatus;

        return sportMatch && statusMatch;

    });

    displayMatches(filteredMatches);
}

// Filter Events
sportFilter.addEventListener(
    "change",
    filterMatches
);

statusFilter.addEventListener(
    "change",
    filterMatches
);

// Initialize Page
async function initializePage() {

    try {

        await loadSports();

        await loadMatches();

    } catch (error) {

        container.textContent = error.message;
    }
}

initializePage();
