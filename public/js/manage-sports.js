
const token = sessionStorage.getItem("sportifyToken");

const sportForm = document.getElementById("sportForm");
const sportName = document.getElementById("sportName");
const sportDescription = document.getElementById("sportDescription");

const sportsList = document.getElementById("sportsList");
const sportMessage = document.getElementById("sportMessage");

const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const logoutBtn = document.getElementById("logoutBtn");

let editingId = null;

// Check Admin Access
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
            throw new Error("Invalid login session");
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

// Load All Sports
async function loadSports() {
    try {
        const response = await fetch("/api/sports");

        if (!response.ok) {
            throw new Error("Failed to load sports");
        }

        const sports = await response.json();

        sportsList.innerHTML = "";

        if (sports.length === 0) {
            sportsList.textContent = "No sports available.";
            return;
        }

        sports.forEach(sport => {
            const item = document.createElement("div");
            item.className = "sport-item";

            const heading = document.createElement("h3");
            heading.textContent = sport.sport_name;

            const description = document.createElement("p");
            description.textContent =
                sport.description || "No description available";

            const editBtn = document.createElement("button");
            editBtn.className = "edit-btn";
            editBtn.textContent = "Edit";

            editBtn.addEventListener("click", () => {
                editSport(sport);
            });

            const deleteBtn = document.createElement("button");
            deleteBtn.className = "delete-btn";
            deleteBtn.textContent = "Delete";

            deleteBtn.addEventListener("click", () => {
                deleteSport(sport.id);
            });

            item.append(heading, description, editBtn, deleteBtn);
            sportsList.appendChild(item);
        });

    } catch (error) {
        sportsList.textContent = error.message;
    }
}

// Add or Update Sport
sportForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const sportData = {
        sport_name: sportName.value.trim(),
        description: sportDescription.value.trim()
    };

    if (!sportData.sport_name) {
        sportMessage.textContent = "Sport name is required.";
        return;
    }

    const url = editingId
        ? `/api/sports/${editingId}`
        : "/api/sports";

    const method = editingId ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method,
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(sportData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Operation failed");
        }

        sportMessage.textContent = result.message;

        sportForm.reset();
        editingId = null;

        submitBtn.textContent = "Add Sport";
        cancelEditBtn.hidden = true;

        loadSports();

    } catch (error) {
        sportMessage.textContent = error.message;
    }
});

// Edit Sport
function editSport(sport) {
    editingId = sport.id;

    sportName.value = sport.sport_name;
    sportDescription.value = sport.description || "";

    submitBtn.textContent = "Update Sport";
    cancelEditBtn.hidden = false;

    sportMessage.textContent = "Editing: " + sport.sport_name;
}

// Cancel Edit
cancelEditBtn.addEventListener("click", () => {
    editingId = null;

    sportForm.reset();

    submitBtn.textContent = "Add Sport";
    cancelEditBtn.hidden = true;

    sportMessage.textContent = "";
});

// Delete Sport
async function deleteSport(id) {
    if (!confirm("Are you sure you want to delete this sport?")) {
        return;
    }

    try {
        const response = await fetch(`/api/sports/${id}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Delete failed");
        }

        sportMessage.textContent = result.message;

        loadSports();

    } catch (error) {
        sportMessage.textContent = error.message;
    }
}

// Logout
logoutBtn.addEventListener("click", () => {
    sessionStorage.removeItem("sportifyToken");
    sessionStorage.removeItem("sportifyUser");

    window.location.href = "login.html";
});

// Initialize
checkAdmin().then(isAdmin => {
    if (isAdmin) {
        loadSports();
    }
});
