"use strict";

let selectedOrganization = "";

function compareOrganizations(first, second) {
    if (first.name < second.name) {
        return -1;
    }
    if (first.name > second.name) {
        return 1;
    }
    return 0;
}

// Rebuild the cards, keeping only organizations that pass every filter.
function displayOrganizations() {
    let search = document.getElementById("search").value.toLowerCase();
    let cause = document.getElementById("cause").value;
    let format = document.getElementById("format").value;
    let savedOnly = document.getElementById("saved-only").checked;
    let matches = [];

    for (let i = 0; i < organizations.length; i++) {
        let org = organizations[i];
        let searchableText = (org.name + " " + org.title + " " + org.description +
            " " + org.cause + " " + org.area).toLowerCase();
        let matchesSearch = searchableText.indexOf(search) !== -1;
        let matchesCause = cause === "all" || org.cause === cause;
        let matchesFormat = format === "all" || org.format.indexOf(format) !== -1;
        let matchesSaved = !savedOnly || favorites.indexOf(org.id) !== -1;
        if (matchesSearch && matchesCause && matchesFormat && matchesSaved) {
            matches.push(org);
        }
    }

    if (document.getElementById("sort").value === "az") {
        matches.sort(compareOrganizations);
    }

    let html = "";
    for (let i = 0; i < matches.length; i++) {
        let org = matches[i];
        let saveLabel = "Save";
        if (favorites.indexOf(org.id) !== -1) {
            saveLabel = "Saved";
        }
        html += `<div class="opportunity-card">
            <img src="images/${org.photo}" alt="${org.alt}" width="900" height="510">
            <div class="card-body">
                <p class="card-cause">${org.cause} / ${org.area}</p>
                <h3>${org.title}</h3>
                <p class="org-name">${org.name}</p>
                <p>${org.description}</p>
                <div class="card-actions">
                    <button type="button" class="detail-button" value="${org.id}">View details</button>
                    <button type="button" class="save-button secondary" value="${org.id}">${saveLabel}</button>
                </div>
            </div>
        </div>`;
    }
    document.getElementById("opportunity-grid").innerHTML = html;
    document.getElementById("result-count").textContent = matches.length + " organization(s) found";
    if (matches.length === 0) {
        document.getElementById("empty-results").style.display = "block";
    } else {
        document.getElementById("empty-results").style.display = "none";
    }

    let detailButtons = document.querySelectorAll(".detail-button");
    let saveButtons = document.querySelectorAll(".save-button");
    for (let i = 0; i < detailButtons.length; i++) {
        detailButtons[i].addEventListener("click", showOrganizationDetails);
        saveButtons[i].addEventListener("click", toggleFavorite);
    }
}

// Save or unsave an organization.
function toggleFavorite(event) {
    let id = event.currentTarget.value;
    let index = favorites.indexOf(id);
    if (index === -1) {
        favorites.push(id);
    } else {
        favorites.splice(index, 1);
    }
    saveData();
    displayOrganizations();
}

function resetFilters() {
    document.getElementById("filter-form").reset();
    document.getElementById("saved-only").checked = false;
    displayOrganizations();
}

let lastDetailButton = null;

// Open the details pop-up for the clicked organization.
function showOrganizationDetails(event) {
    lastDetailButton = event.currentTarget;
    selectedOrganization = event.currentTarget.value;
    let org = getOrganization(selectedOrganization);

    let html = `<div class="detail-banner">
            <img src="images/${org.photo}" alt="${org.alt}" width="900" height="510">
        </div>
        <div class="detail-body">
            <p class="card-cause">${org.cause} / ${org.area}</p>
            <h2 id="detail-title">${org.title}</h2>
            <p class="detail-org">${org.name} · <span class="detail-tag">${org.tag}</span></p>
            <div class="detail-columns">
                <div>
                    <h3>About this opportunity</h3>
                    <p>${org.detail}</p>
                </div>
                <div class="detail-checklist">
                    <h3>Before you get involved</h3>
                    <ul>`;
    for (let i = 0; i < org.prepare.length; i++) {
        html += "<li>" + org.prepare[i] + "</li>";
    }
    html += `</ul>
                </div>
            </div>
        </div>`;

    document.getElementById("detail-content").innerHTML = html;
    document.getElementById("detail-link").href = org.url;
    document.getElementById("organization-details").style.display = "flex";
    document.body.classList.add("dialog-open");
    document.getElementById("close-x").focus();
}

function closeDetails() {
    document.getElementById("organization-details").style.display = "none";
    document.body.classList.remove("dialog-open");
    if (lastDetailButton !== null) {
        lastDetailButton.focus();
    }
}

// Close the pop-up with the X, Escape, or a click outside it.
function closeOnBackdrop(event) {
    if (event.target === event.currentTarget) {
        closeDetails();
    }
}

function closeOnEscape(event) {
    let overlay = document.getElementById("organization-details");
    if (event.key === "Escape" && overlay.style.display === "flex") {
        closeDetails();
    }
}

function planForOrganization() {
    window.location.href = "plan.html?org=" + encodeURIComponent(selectedOrganization);
}

function preventSearchSubmit(event) {
    event.preventDefault();
}

// Connect the controls and show all organizations.
document.getElementById("search").addEventListener("input", displayOrganizations);
document.getElementById("cause").addEventListener("change", displayOrganizations);
document.getElementById("format").addEventListener("change", displayOrganizations);
document.getElementById("sort").addEventListener("change", displayOrganizations);
document.getElementById("saved-only").addEventListener("change", displayOrganizations);
document.getElementById("filter-form").addEventListener("submit", preventSearchSubmit);
document.getElementById("reset").addEventListener("click", resetFilters);
document.getElementById("empty-reset").addEventListener("click", resetFilters);
document.getElementById("close-x").addEventListener("click", closeDetails);
document.getElementById("organization-details").addEventListener("click", closeOnBackdrop);
document.addEventListener("keydown", closeOnEscape);
document.getElementById("detail-plan").addEventListener("click", planForOrganization);

displayOrganizations();
