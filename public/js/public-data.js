
const page = document.body.dataset.page;

const container = document.getElementById("dataContainer");

const searchInput = document.getElementById("searchInput");

let allData = [];

// Sports Images
const sportImages = {
    football: "football.jpg",
    cricket: "cricket.jpg",
    basketball: "basketball.jpg",
    volleyball: "volleyball.jpg",
    badminton: "badminton.jpg",
    tennis: "tennis.jpg",
    hockey: "hockey.jpg"
};

// Create HTML Element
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

// Get Sport Image
function getSportImage(name) {

    const sportName = String(name || "")
        .toLowerCase()
        .trim();

    return "images/" +
        (sportImages[sportName] || "default-sport.jpg");
}

// Create Image
function createImage(src, className, alt, fallback) {

    const image = document.createElement("img");

    image.src = src;

    image.className = className;

    image.alt = alt;

    image.loading = "lazy";

    image.onerror = function () {

        this.onerror = null;

        if (fallback) {
            this.src = fallback;
        } else {
            this.hidden = true;
        }

    };

    return image;
}

// Load Database Data
async function loadData() {

    try {

        const response = await fetch(`/api/${page}`);

        if (!response.ok) {
            throw new Error(`Unable to load ${page}.`);
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("Invalid API response.");
        }

        allData = data;

        displayData(allData);

    } catch (error) {

        container.textContent = error.message;

        console.error(error);
    }
}

// Display Data
function displayData(items) {

    container.replaceChildren();

    if (items.length === 0) {

        container.textContent = "No results found.";
        return;
    }

    items.forEach(item => {

        const card = createElement(
            "div",
            "public-data-card"
        );

        // Sports Card
        if (page === "sports") {

            card.append(

                createImage(
                    getSportImage(item.sport_name),
                    "public-sport-image",
                    item.sport_name,
                    "images/default-sport.jpg"
                ),

                createElement(
                    "h3",
                    "",
                    item.sport_name
                ),

                createElement(
                    "p",
                    "",
                    item.description || "Explore this sport."
                )
            );

            const link = createElement(
                "a",
                "public-card-link",
                "View Teams"
            );

            link.href =
                `teams.html?sport=${encodeURIComponent(item.id)}`;

            card.appendChild(link);
        }

        // Teams Card
        if (page === "teams") {

            card.append(

                createImage(
                    "images/team-logo.jpg",
                    "public-team-logo",
                    item.team_name + " team emblem"
                ),

                createElement(
                    "h3",
                    "",
                    item.team_name
                ),

                createElement(
                    "p",
                    "",
                    `Sport: ${item.sport_name || "Not specified"}`
                ),

                createElement(
                    "p",
                    "",
                    `Coach: ${item.coach_name || "Not assigned"}`
                )
            );

            const link = createElement(
                "a",
                "public-card-link",
                "View Players"
            );

            link.href =
                `players.html?team=${encodeURIComponent(item.id)}`;

            card.appendChild(link);
        }

        // Players Card
        if (page === "players") {

            card.append(

                createImage(
                    "images/player-avatar.png",
                    "public-player-avatar",
                    "Default player avatar"
                ),

                createElement(
                    "h3",
                    "",
                    item.player_name || item.name || "Player"
                ),

                createElement(
                    "p",
                    "",
                    `Team: ${item.team_name || "Not assigned"}`
                ),

                createElement(
                    "p",
                    "",
                    `Position: ${item.position || "Not specified"}`
                )
            );
        }

        container.appendChild(card);

    });
}

// Search and URL Filters
function filterData() {

    const search = searchInput.value.toLowerCase().trim();

    const params = new URLSearchParams(
        window.location.search
    );

    const sportId = params.get("sport");

    const teamId = params.get("team");

    const filteredData = allData.filter(item => {

        if (
            page === "teams" &&
            sportId &&
            String(item.sport_id) !== sportId
        ) {
            return false;
        }

        if (
            page === "players" &&
            teamId &&
            String(item.team_id) !== teamId
        ) {
            return false;
        }

        const searchableText = [
            item.sport_name,
            item.team_name,
            item.player_name,
            item.name,
            item.coach_name,
            item.position,
            item.description
        ].filter(Boolean).join(" ").toLowerCase();

        return searchableText.includes(search);

    });

    displayData(filteredData);
}

// Search Event
searchInput.addEventListener("input", filterData);

// Initialize Page
async function initializePage() {

    await loadData();

    if (allData.length > 0) {
        filterData();
    }
}

initializePage();
