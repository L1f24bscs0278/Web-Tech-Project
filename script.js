
"use strict";

/* =========================================
   HireLens - Main JavaScript
   ========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const body = document.body;

    /* =========================================
       1. ACTIVE NAVIGATION
       ========================================= */

    const currentPage = window.location.pathname
        .split("/")
        .pop()
        .toLowerCase() || "index.html";

    document.querySelectorAll("header nav a, footer nav a").forEach(link => {

        const linkPage = link.getAttribute("href")
            ?.split("#")[0]
            .toLowerCase();

        if (linkPage === currentPage) {
            link.setAttribute("aria-current", "page");
        } else if (link.closest("header")) {
            link.removeAttribute("aria-current");
        }

    });


    /* =========================================
       2. SMOOTH SCROLLING
       ========================================= */

    document.querySelectorAll('a[href^="#"]').forEach(link => {

        link.addEventListener("click", function (event) {

            const targetId = this.getAttribute("href");

            if (!targetId || targetId === "#") return;

            const target = document.querySelector(targetId);

            if (target) {
                event.preventDefault();

                target.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }

        });

    });


    /* =========================================
       3. FORM STATUS MESSAGE
       ========================================= */

    function showMessage(form, message, success = true) {

        let status = form.parentElement.querySelector(".js-form-status");

        if (!status) {

            status = document.createElement("p");

            status.className = "js-form-status";

            status.setAttribute("role", "status");
            status.setAttribute("aria-live", "polite");

            status.style.cssText = `
                padding: 12px;
                margin-top: 15px;
                border-radius: 10px;
                font-size: 14px;
                line-height: 1.6;
            `;

            form.insertAdjacentElement("afterend", status);

        }

        status.textContent = message;

        status.style.border = success
            ? "1px solid #22e6ff"
            : "1px solid #ff5c7a";

        status.style.background = success
            ? "rgba(34,230,255,0.10)"
            : "rgba(255,92,122,0.10)";

        status.style.color = "var(--ink)";

    }


    function removeMessage(form) {

        const status = form.parentElement.querySelector(".js-form-status");

        if (status) {
            status.remove();
        }

    }


    /* =========================================
       4. REGISTRATION FORM
       ========================================= */

    if (body.classList.contains("register")) {

        const registerForm = document.querySelector(".register form");

        if (registerForm) {

            const firstName = document.getElementById("first-name");
            const lastName = document.getElementById("last-name");
            const email = document.getElementById("email");
            const password = document.getElementById("password");
            const confirmPassword = document.getElementById("confirm");
            const terms = document.getElementById("terms");

            const passwordHint = password
                ? password.parentElement.querySelector("small")
                : null;


            // Password strength checker

            function checkPasswordStrength() {

                if (!password || !passwordHint) return;

                const value = password.value;

                if (value.length === 0) {

                    passwordHint.textContent =
                        "Use 8 or more characters.";

                    return;
                }

                let strength = 0;

                if (value.length >= 8) strength++;
                if (/[A-Z]/.test(value)) strength++;
                if (/[a-z]/.test(value)) strength++;
                if (/[0-9]/.test(value)) strength++;
                if (/[^A-Za-z0-9]/.test(value)) strength++;

                let result;

                if (strength <= 2) {
                    result = "Weak";
                } else if (strength <= 4) {
                    result = "Medium";
                } else {
                    result = "Strong";
                }

                passwordHint.textContent =
                    "Password strength: " + result;

            }


            // Password matching

            function checkPasswordMatch() {

                if (!password || !confirmPassword) return true;

                const matches =
                    password.value === confirmPassword.value;

                confirmPassword.setCustomValidity(
                    matches ? "" : "Passwords do not match."
                );

                return matches;

            }


            password.addEventListener("input", function () {

                checkPasswordStrength();
                checkPasswordMatch();

            });


            confirmPassword.addEventListener("input", function () {

                checkPasswordMatch();

            });


            // Registration form submission

            registerForm.addEventListener("submit", function (event) {

                event.preventDefault();

                removeMessage(registerForm);

                if (!checkPasswordMatch()) {

                    confirmPassword.reportValidity();

                    return;

                }

                if (!registerForm.checkValidity()) {

                    registerForm.reportValidity();

                    return;

                }

                if (firstName.value.trim() === "" ||
                    lastName.value.trim() === "") {

                    showMessage(
                        registerForm,
                        "Please enter your first and last name.",
                        false
                    );

                    return;

                }

                showMessage(
                    registerForm,
                    "Registration form validated successfully, " +
                    firstName.value.trim() +
                    "! This is a frontend demonstration. " +
                    "An account has not been created because no backend is connected."
                );

            });


            // Reset registration form

            registerForm.addEventListener("reset", function () {

                setTimeout(function () {

                    removeMessage(registerForm);

                    confirmPassword.setCustomValidity("");

                    checkPasswordStrength();

                }, 0);

            });

        }

    }


    /* =========================================
       5. CONTACT FORM
       ========================================= */

    if (body.classList.contains("contact")) {

        const contactForm = document.querySelector(".contact form");

        if (contactForm) {

            contactForm.addEventListener("submit", function (event) {

                event.preventDefault();

                removeMessage(contactForm);

                if (!contactForm.checkValidity()) {

                    contactForm.reportValidity();

                    return;

                }

                const name =
                    document.getElementById("name").value.trim();

                const email =
                    document.getElementById("email").value.trim();

                const topic =
                    document.getElementById("topic").value;

                const message =
                    document.getElementById("message").value.trim();

                if (!name || !email || !topic || !message) {

                    showMessage(
                        contactForm,
                        "Please complete all required fields.",
                        false
                    );

                    return;

                }

                showMessage(
                    contactForm,
                    "Thank you, " + name +
                    "! Your contact form has been validated successfully. " +
                    "No email has been sent because a backend is not connected."
                );

            });


            contactForm.addEventListener("reset", function () {

                setTimeout(function () {

                    removeMessage(contactForm);

                }, 0);

            });

        }

    }


    /* =========================================
       6. PORTFOLIO IMAGE VIEWER
       ========================================= */

    if (body.classList.contains("portfolio")) {

        const images = document.querySelectorAll(".portfolio main img");

        if (images.length > 0) {

            // Create image popup

            const viewer = document.createElement("div");

            viewer.id = "hirelens-image-viewer";

            viewer.style.cssText = `
                position: fixed;
                inset: 0;
                background: rgba(0,0,0,0.92);
                display: none;
                justify-content: center;
                align-items: center;
                z-index: 99999;
                padding: 20px;
            `;


            const enlargedImage = document.createElement("img");

            enlargedImage.style.cssText = `
                max-width: 90%;
                max-height: 85vh;
                width: auto;
                height: auto;
                object-fit: contain;
                border: none;
                background: transparent;
                border-radius: 12px;
            `;


            const closeButton = document.createElement("button");

            closeButton.textContent = "✕ Close";

            closeButton.style.cssText = `
                position: absolute;
                top: 20px;
                right: 20px;
                background: #0e162a;
                color: white;
                padding: 12px 18px;
            `;


            viewer.appendChild(enlargedImage);
            viewer.appendChild(closeButton);

            document.body.appendChild(viewer);


            let previousImage = null;


            // Open image

            images.forEach(function (image) {

                image.style.cursor = "zoom-in";

                image.addEventListener("click", function () {

                    previousImage = image;

                    enlargedImage.src =
                        image.currentSrc || image.src;

                    enlargedImage.alt = image.alt;

                    viewer.style.display = "flex";

                    document.body.style.overflow = "hidden";

                    closeButton.focus();

                });

            });


            // Close image

            function closeViewer() {

                viewer.style.display = "none";

                enlargedImage.removeAttribute("src");

                document.body.style.overflow = "";

                if (previousImage) {
                    previousImage.focus();
                }

            }


            closeButton.addEventListener("click", closeViewer);


            viewer.addEventListener("click", function (event) {

                if (event.target === viewer) {
                    closeViewer();
                }

            });


            document.addEventListener("keydown", function (event) {

                if (event.key === "Escape" &&
                    viewer.style.display === "flex") {

                    closeViewer();

                }

            });

        }

    }


    /* =========================================
       7. TABLE SORTING
       ========================================= */

    document.querySelectorAll("main table").forEach(function (table) {

        const headers = table.querySelectorAll("thead th");

        headers.forEach(function (header, columnIndex) {

            header.style.cursor = "pointer";
            header.title = "Click to sort this column";

            header.addEventListener("click", function () {

                const tbody = table.querySelector("tbody");

                if (!tbody) return;

                const rows = Array.from(tbody.querySelectorAll("tr"));

                const ascending =
                    header.dataset.sortOrder !== "ascending";

                rows.sort(function (rowA, rowB) {

                    const valueA =
                        rowA.cells[columnIndex]?.textContent.trim() || "";

                    const valueB =
                        rowB.cells[columnIndex]?.textContent.trim() || "";

                    const numberA = Number(valueA.replace("%", ""));
                    const numberB = Number(valueB.replace("%", ""));

                    if (valueA !== "" &&
                        valueB !== "" &&
                        !isNaN(numberA) &&
                        !isNaN(numberB)) {

                        return ascending
                            ? numberA - numberB
                            : numberB - numberA;

                    }

                    return ascending
                        ? valueA.localeCompare(valueB)
                        : valueB.localeCompare(valueA);

                });


                rows.forEach(function (row) {
                    tbody.appendChild(row);
                });


                headers.forEach(function (item) {

                    item.removeAttribute("aria-sort");
                    delete item.dataset.sortOrder;

                });


                header.dataset.sortOrder =
                    ascending ? "ascending" : "descending";

                header.setAttribute(
                    "aria-sort",
                    header.dataset.sortOrder
                );

            });

        });

    });


    /* =========================================
       8. BACK TO TOP BUTTON
       ========================================= */

    const topButton = document.createElement("button");

    topButton.type = "button";

    topButton.textContent = "↑";

    topButton.title = "Back to top";

    topButton.setAttribute("aria-label", "Back to top");

    topButton.style.cssText = `
        position: fixed;
        bottom: 22px;
        right: 22px;
        width: 45px;
        height: 45px;
        border-radius: 50%;
        font-size: 24px;
        display: none;
        align-items: center;
        justify-content: center;
        z-index: 1000;
        background: var(--surface);
        border: 1px solid var(--cyan);
        color: var(--cyan);
    `;

    document.body.appendChild(topButton);


    window.addEventListener("scroll", function () {

        if (window.scrollY > 300) {

            topButton.style.display = "flex";

        } else {

            topButton.style.display = "none";

        }

    }, { passive: true });


    topButton.addEventListener("click", function () {

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });


    /* =========================================
       9. IMAGE LOADING FALLBACK
       ========================================= */

    document.querySelectorAll("main img").forEach(function (image) {

        image.addEventListener("error", function () {

            image.style.opacity = "0.5";

            image.title = "Image could not be loaded.";

        });

    });


    console.log("HireLens JavaScript loaded successfully.");

});
