
const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");
const message = document.getElementById("authMessage");

// Registration
if (registerForm) {

    registerForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const full_name = document.getElementById("full_name").value;
        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;

        try {

            const response = await fetch("/api/auth/register", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    full_name,
                    email,
                    password
                })

            });

            const data = await response.json();

            message.textContent = data.message;

            if (response.ok) {

                registerForm.reset();

                setTimeout(() => {
                    window.location.href = "login.html";
                }, 1200);

            }

        } catch (error) {

            message.textContent = "Server connection failed.";

            console.error(error);
        }

    });

}

// Login
if (loginForm) {

    loginForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;

        try {

            const response = await fetch("/api/auth/login", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    email,
                    password
                })

            });

            const data = await response.json();

            message.textContent = data.message;

            if (response.ok) {

                sessionStorage.setItem(
                    "sportifyToken",
                    data.token
                );

                sessionStorage.setItem(
                    "sportifyUser",
                    JSON.stringify(data.user)
                );

                setTimeout(() => {
                    window.location.href = "index.html";
                }, 1000);

            }

        } catch (error) {

            message.textContent = "Server connection failed.";

            console.error(error);
        }

    });

}
