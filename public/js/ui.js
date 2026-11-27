
// SPORTIFY User Interface

// Mobile Navigation
function initializeMobileMenu() {

    const navbar = document.querySelector(".navbar");

    const navLinks = document.querySelector(".navbar .nav-links");

    if (!navbar || !navLinks) {
        return;
    }

    const menuButton = document.createElement("button");

    menuButton.className = "mobile-menu-btn";

    menuButton.type = "button";

    menuButton.textContent = "☰";

    menuButton.setAttribute("aria-label", "Toggle navigation");

    menuButton.setAttribute("aria-expanded", "false");

    navbar.insertBefore(menuButton, navLinks);

    menuButton.addEventListener("click", () => {

        const isOpen = navLinks.classList.toggle("mobile-open");

        menuButton.textContent = isOpen ? "✕" : "☰";

        menuButton.setAttribute("aria-expanded", String(isOpen));

    });

    // Close Menu After Clicking a Link
    navLinks.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", () => {

            navLinks.classList.remove("mobile-open");

            menuButton.textContent = "☰";

            menuButton.setAttribute("aria-expanded", "false");

        });

    });
}

// Back To Top Button
function initializeBackToTop() {

    const button = document.createElement("button");

    button.className = "back-to-top";

    button.type = "button";

    button.textContent = "↑";

    button.setAttribute("aria-label", "Back to top");

    button.hidden = true;

    document.body.appendChild(button);

    function updateButton() {

        button.hidden = window.scrollY <= 300;

    }

    window.addEventListener("scroll", updateButton);

    updateButton();

    button.addEventListener("click", () => {

        const reduceMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        window.scrollTo({

            top: 0,

            behavior: reduceMotion ? "auto" : "smooth"

        });

    });
}

// Initialize UI
initializeMobileMenu();

initializeBackToTop();
