"use strict";

// Save reminders and tell the user if browser storage failed.
function savePlans() {
    let note = document.getElementById("storage-note");
    if (saveData()) {
        note.textContent = "Saved in this browser. Clearing browser data removes your plan.";
    } else {
        note.textContent = "Browser storage is unavailable. Use Show plan as text to copy your reminders.";
    }
}

// Check the form, block duplicates, and add a new reminder.
function addPlan(event) {
    event.preventDefault();
    let org = document.getElementById("plan-org").value;
    let date = document.getElementById("plan-date").value;
    let action = document.getElementById("plan-action").value;
    let note = document.getElementById("plan-note").value;
    let feedback = document.getElementById("plan-feedback");

    if (getOrganization(org) === null || date === "" || date < getCurrentDate()) {
        feedback.textContent = "Choose an organization and a date of today or later.";
        return;
    }
    for (let i = 0; i < plans.length; i++) {
        if (plans[i].org === org && plans[i].date === date &&
            plans[i].action === action && !plans[i].done) {
            feedback.textContent = "You already have this next step planned for that date.";
            return;
        }
    }

    let newPlan = {org: org, date: date, action: action, note: note, done: false};
    plans.push(newPlan);
    savePlans();
    displayPlans();
    document.getElementById("plan-form").reset();
    feedback.textContent = "Reminder added. Contact the organization to confirm a volunteer role.";
}

// Rebuild the reminder list and its buttons.
function displayPlans() {
    let html = "";
    for (let i = 0; i < plans.length; i++) {
        let plan = plans[i];
        let org = getOrganization(plan.org);
        let status = "To do";
        let buttonLabel = "Mark complete";
        let cardClass = "plan-item";
        if (plan.done) {
            status = "Completed";
            buttonLabel = "Mark incomplete";
            cardClass += " completed";
        }
        html += `<div class="${cardClass}">
            <p class="small-text">${escapeText(plan.date)} / ${status}</p>
            <h4>${org.name}</h4>
            <p>${escapeText(plan.action)}</p>
            <p>${escapeText(plan.note)}</p>
            <p><a href="${org.url}" target="_blank" rel="noopener">Official organization page</a></p>
            <div class="card-actions">
                <button type="button" class="complete-button secondary" value="${i}">${buttonLabel}</button>
                <button type="button" class="remove-button text-button" value="${i}">Remove</button>
            </div>
        </div>`;
    }
    document.getElementById("plan-list").innerHTML = html;
    let pending = updateNavCount();
    document.getElementById("plan-count").textContent = "(" + pending + " to do)";
    document.getElementById("show-plan-text").disabled = plans.length === 0;
    if (plans.length === 0) {
        document.getElementById("empty-plan").style.display = "block";
    } else {
        document.getElementById("empty-plan").style.display = "none";
    }
    let completeButtons = document.querySelectorAll(".complete-button");
    let removeButtons = document.querySelectorAll(".remove-button");
    for (let i = 0; i < completeButtons.length; i++) {
        completeButtons[i].addEventListener("click", toggleCompleted);
        removeButtons[i].addEventListener("click", removePlan);
    }
    updatePlanText();
}

function toggleCompleted(event) {
    let index = parseInt(event.currentTarget.value);
    plans[index].done = !plans[index].done;
    savePlans();
    displayPlans();
}

function removePlan(event) {
    let index = parseInt(event.currentTarget.value);
    plans.splice(index, 1);
    savePlans();
    displayPlans();
}

// Plain-text version of the plan for copying.
function updatePlanText() {
    let text = "OUACHITA CONNECT - MY VOLUNTEER PLAN\n";
    text += "Personal reminders. Register directly with each organization.\n\n";
    for (let i = 0; i < plans.length; i++) {
        let plan = plans[i];
        let status = "TO DO";
        if (plan.done) {
            status = "DONE";
        }
        text += status + " - " + plan.date + " - " + getOrganization(plan.org).name + "\n";
        text += plan.action + "\n" + plan.note + "\n";
        text += getOrganization(plan.org).url + "\n\n";
    }
    document.getElementById("plan-text").value = text;
}

function showPlanText() {
    updatePlanText();
    document.getElementById("plan-text-area").style.display = "block";
    document.getElementById("plan-text").focus();
    document.getElementById("plan-text").select();
}

// Fill the organization list; the Opportunities page can preselect one with ?org=id.
let options = '<option value="">Choose an organization</option>';
for (let i = 0; i < organizations.length; i++) {
    options += '<option value="' + organizations[i].id + '">' + organizations[i].name + '</option>';
}
document.getElementById("plan-org").innerHTML = options;
document.getElementById("plan-date").min = getCurrentDate();

let chosenOrg = new URLSearchParams(window.location.search).get("org");
if (chosenOrg !== null && getOrganization(chosenOrg) !== null) {
    document.getElementById("plan-org").value = chosenOrg;
    document.getElementById("plan-date").focus();
}

document.getElementById("plan-form").addEventListener("submit", addPlan);
document.getElementById("show-plan-text").addEventListener("click", showPlanText);

if (!savedDataLoaded) {
    document.getElementById("storage-note").textContent =
        "Saved data could not be loaded. You can still use the planner during this visit.";
}
displayPlans();
