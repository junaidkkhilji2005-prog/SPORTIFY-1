
console.log("SPORTIFY Website Loaded!");

// Get Sport Image
function getSportImage(name) {

    const images = {
        football: "football.jpg",
        cricket: "cricket.jpg",
        basketball: "basketball.jpg",
        volleyball: "volleyball.jpg",
        badminton: "badminton.jpg",
        tennis: "tennis.jpg"
    };

    const sportName = String(name || "").trim().toLowerCase();

    return "images/" + (images[sportName] || "default-sport.jpg");
}

// Load Sports
async function loadSports() {

    const container = document.getElementById("sportsContainer");

    if (!container) return;

    try {

        const response = await fetch("/api/sports");

        if (!response.ok) {
            throw new Error("Failed to load sports");
        }

        const sports = await response.json();

        container.innerHTML = "";

        sports.forEach(sport => {

            const card = document.createElement("div");

            card.className = "sport-card";

            // Sport Image
            const image = document.createElement("img");

            image.className = "sport-image";

            image.src = getSportImage(sport.sport_name);

            image.alt = sport.sport_name;

            image.loading = "lazy";

            image.onerror = function () {
                this.onerror = null;
                this.src = "images/default-sport.jpg";
            };

            // Sport Name
            const heading = document.createElement("h3");

            heading.textContent = sport.sport_name;

            // Description
            const description = document.createElement("p");

            description.textContent =
                sport.description || "Explore this sport.";

            card.append(image, heading, description);

            container.appendChild(card);

        });

    } catch (error) {

        container.textContent =
            "Unable to load sports. Please try again.";

        console.error(error);
    }
}

// Load Teams
async function loadTeams() {

    const container = document.getElementById("teamsContainer");

    if (!container) return;

    try {

        const response = await fetch("/api/teams");

        if (!response.ok) {
            throw new Error("Failed to load teams");
        }

        const teams = await response.json();

        container.innerHTML = "";

        teams.forEach(team => {

            const card = document.createElement("div");

            card.className = "team-card";

            // Team Logo
            const logo = document.createElement("img");

            logo.src = "images/team-logo.jpg";

            logo.className = "team-logo";

            logo.alt = team.team_name + " logo";

            logo.loading = "lazy";

            // Team Name
            const heading = document.createElement("h3");

            heading.textContent = team.team_name;

            // Sport Name
            const sport = document.createElement("p");

            sport.textContent =
                "Sport: " + (team.sport_name || "Not assigned");

            // Coach Name
            const coach = document.createElement("p");

            coach.textContent =
                "Coach: " + (team.coach_name || "Not assigned");

            card.append(logo, heading, sport, coach);

            container.appendChild(card);

        });

    } catch (error) {

        container.textContent =
            "Unable to load teams. Please try again.";

        console.error(error);
    }
}

// Run Functions
document.addEventListener("DOMContentLoaded", () => {

    loadSports();

    loadTeams();

});
