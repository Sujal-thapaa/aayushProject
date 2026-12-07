"use strict";

// Shared code loaded first on every page: organization data used by the directory and plan form.
let organizations = [
    {
        "id": "foodbank",
        "title": "Help put food on the table",
        "name": "Food Bank of Northeast Louisiana",
        "cause": "Food & essentials",
        "area": "Northeast Louisiana",
        "format": [
            "hands",
            "group",
            "drive"
        ],
        "tag": "Individuals & groups",
        "description": "Support neighbors facing hunger by sorting donations, packing food boxes, or helping with distributions.",
        "detail": "The Food Bank connects volunteers with food sorting, packing, and distribution activities. Individuals and groups can explore available activities through its official volunteer portal.",
        "prepare": [
            "Register in advance. The organization does not accommodate walk-in volunteers.",
            "Wear closed-toed shoes and comfortable clothing.",
            "Check the official portal for current shifts, eligibility, and the correct activity location."
        ],
        "url": "https://foodbanknela.org/get-involved/volunteer/",
        "photo": "food-packing.jpg",
        "alt": "Volunteers packing donated food"
    },
    {
        "id": "habitat",
        "title": "Help build a place to call home",
        "name": "Habitat for Humanity of North Louisiana",
        "cause": "Housing",
        "area": "North Louisiana",
        "format": [
            "hands",
            "group"
        ],
        "tag": "Hands-on service",
        "description": "Explore build opportunities that help local families work toward a safe, affordable home.",
        "detail": "Habitat brings volunteers together to help construct affordable homes with families. Its website lists Monroe among upcoming build locations. Ask about the current build schedule before planning a visit.",
        "prepare": [
            "Construction experience is not required for many volunteer tasks.",
            "Ask about age limits, safety equipment, supervision, and available roles.",
            "Confirm the project location and schedule through the official volunteer signup."
        ],
        "url": "https://hfhnl.org/",
        "photo": "home-build.jpg",
        "alt": "Volunteers working on a house frame in Raleigh, North Carolina"
    },
    {
        "id": "paws",
        "title": "Be a friend to local animals",
        "name": "PAWS of Northeast Louisiana",
        "cause": "Animals",
        "area": "Monroe & NELA",
        "format": [
            "hands",
            "group"
        ],
        "tag": "Events & animal support",
        "description": "Lend a hand at community events or learn about fostering and other animal welfare efforts.",
        "detail": "PAWS offers ways to support animal welfare through events, fostering, and related volunteer efforts. Its volunteer page explains how to join the volunteer email list.",
        "prepare": [
            "Use the official volunteer page to contact PAWS about current needs.",
            "Ask which roles fit your experience and availability.",
            "Fostering has a separate process. Review it directly with the organization."
        ],
        "url": "https://www.pawsnela.org/volunteer.php",
        "photo": "animal-care.jpg",
        "alt": "A volunteer holding a dog"
    },
    {
        "id": "unitedway",
        "title": "Bring your team together for good",
        "name": "United Way of Northeast Louisiana",
        "cause": "Community",
        "area": "Northeast Louisiana",
        "format": [
            "hands",
            "group"
        ],
        "tag": "Great for groups",
        "description": "Connect your workplace, class, or group with service projects supporting local community needs.",
        "detail": "Volunteer UNITED helps teams explore community service activities in education, financial stability, and health. Groups can request a custom volunteer experience through the official page.",
        "prepare": [
            "Review current activities on the official page.",
            "For a custom project, prepare your group size and general availability.",
            "Confirm accessibility, supervision, and project requirements with the coordinator."
        ],
        "url": "https://www.unitedwaynela.org/volunteer",
        "photo": "food-drive.jpg",
        "alt": "Canned goods at a community food drive"
    },
    {
        "id": "renewal",
        "title": "Support everyday essentials",
        "name": "The Renewal Center",
        "cause": "Food & essentials",
        "area": "Monroe",
        "format": [
            "hands",
            "group",
            "drive"
        ],
        "tag": "Service & supply drives",
        "description": "Explore volunteering or organize essential supplies to support neighbors experiencing homelessness.",
        "detail": "The Renewal Center invites volunteer and community support for its work with people experiencing homelessness. Its official wish list includes hygiene products, cleaning supplies, and other daily essentials.",
        "prepare": [
            "Contact the center to confirm current volunteer needs.",
            "Check its latest wish list before collecting supplies.",
            "Arrange a drop-off or group visit directly with the center."
        ],
        "url": "https://renewalcenternela.org/ways-to-help/",
        "photo": "volunteers.jpg",
        "alt": "Volunteers preparing meals"
    },
    {
        "id": "charities",
        "title": "Put your everyday skills to work",
        "name": "Catholic Charities of North Louisiana",
        "cause": "Community",
        "area": "Monroe office",
        "format": [
            "hands"
        ],
        "tag": "Office & community support",
        "description": "Learn how administrative help and local support efforts can assist neighbors in northeast Louisiana.",
        "detail": "Catholic Charities lists volunteer opportunities for its northeast Louisiana work, including administrative assistance at the Monroe office. Contact the organization to discuss current roles.",
        "prepare": [
            "Ask about available office or community support roles.",
            "Confirm any screening, training, and scheduling requirements.",
            "Discuss the skills and time you can offer with the local coordinator."
        ],
        "url": "https://www.ccnla.org/get-involved-nela/",
        "photo": "donations.jpg",
        "alt": "Volunteers sorting donated clothing"
    }
];

// Saved organizations and reminders, kept in localStorage.
let favorites = [];
let plans = [];
let storageKey = "ouachita-connect-v1";

function getOrganization(id) {
    for (let i = 0; i < organizations.length; i++) {
        if (organizations[i].id === id) {
            return organizations[i];
        }
    }
    return null;
}

function getCurrentDate() {
    let date = new Date();
    let month = date.getMonth() + 1;
    let day = date.getDate();
    if (month < 10) {
        month = "0" + month;
    }
    if (day < 10) {
        day = "0" + day;
    }
    return date.getFullYear() + "-" + month + "-" + day;
}

// Escape characters before adding a user-written note to innerHTML.
function escapeText(text) {
    let result = "";
    for (let i = 0; i < text.length; i++) {
        let character = text.charAt(i);
        if (character === "&") {
            result += "&amp;";
        } else if (character === "<") {
            result += "&lt;";
        } else if (character === ">") {
            result += "&gt;";
        } else if (character === '"') {
            result += "&quot;";
        } else if (character === "'") {
            result += "&#39;";
        } else {
            result += character;
        }
    }
    return result;
}

// Read saved data. Returns false if browser storage could not be read.
function loadSavedData() {
    try {
        let savedText = localStorage.getItem(storageKey);
        if (savedText !== null) {
            let savedData = JSON.parse(savedText);
            if (savedData !== null && Array.isArray(savedData.favorites)) {
                for (let i = 0; i < savedData.favorites.length; i++) {
                    let id = savedData.favorites[i];
                    if (getOrganization(id) !== null && favorites.indexOf(id) === -1) {
                        favorites.push(id);
                    }
                }
            }
            if (savedData !== null && Array.isArray(savedData.plans)) {
                for (let i = 0; i < savedData.plans.length; i++) {
                    let plan = savedData.plans[i];
                    if (plan !== null && getOrganization(plan.org) !== null &&
                        typeof plan.date === "string" && typeof plan.action === "string" &&
                        typeof plan.note === "string") {
                        plans.push(plan);
                    }
                }
            }
        }
        return true;
    } catch (error) {
        return false;
    }
}

function saveData() {
    let savedData = {favorites: favorites, plans: plans};
    try {
        localStorage.setItem(storageKey, JSON.stringify(savedData));
        return true;
    } catch (error) {
        return false;
    }
}

function updateNavCount() {
    let pending = 0;
    for (let i = 0; i < plans.length; i++) {
        if (!plans[i].done) {
            pending++;
        }
    }
    document.getElementById("nav-count").textContent = pending;
    return pending;
}

// Runs on every page: load saved data and update the My plan count.
let savedDataLoaded = loadSavedData();
updateNavCount();
