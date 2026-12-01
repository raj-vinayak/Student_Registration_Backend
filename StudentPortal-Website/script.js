
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

// Mobile navigation
menuToggle.addEventListener("click", function () {
    navLinks.classList.toggle("show");

    menuToggle.textContent = navLinks.classList.contains("show")
        ? "✕"
        : "☰";
});

// Close mobile menu when a link is clicked
document.querySelectorAll("#navLinks a").forEach(function (link) {
    link.addEventListener("click", function () {
        navLinks.classList.remove("show");
        menuToggle.textContent = "☰";
    });
});

// Automatically update copyright year
document.getElementById("currentYear").textContent =
    new Date().getFullYear();
