// Run initial population (states) after DOM is ready
document.addEventListener("DOMContentLoaded", () => {
    populateStates();
});

// event listeners
document.querySelector("#zip").addEventListener("change", displayCity);
document.querySelector("#state").addEventListener("change", displayCounties);
document.querySelector("#username").addEventListener("change", checkUsername);
document.querySelector("#password").addEventListener("focus", suggestPassword);
document.querySelector("#signupForm").addEventListener("submit", function (event) {
    validateForm(event);
});

async function displayCity() {
    const zipCode = document.querySelector("#zip").value.trim();
    const citySpan = document.querySelector("#city");
    const latSpan  = document.querySelector("#lat");
    const longSpan = document.querySelector("#long");

    citySpan.innerHTML = "";
    latSpan.innerHTML  = "";
    longSpan.innerHTML = "";

    if (!zipCode) return;

    try {
        const url = `https://csumb.space/api/cityInfoAPI.php?zip=${encodeURIComponent(zipCode)}`;
        const response = await fetch(url);
        const data = await response.json();

        if (!data || !data.city) {
            citySpan.innerHTML = "Zip code not found";
            citySpan.style.color = "red";
            return;
        }

        citySpan.style.color = ""; 
        citySpan.innerHTML = data.city ?? "";
        latSpan.innerHTML  = data.latitude ?? "";
        longSpan.innerHTML = data.longitude ?? "";
    } catch (e) {
        citySpan.innerHTML = "Zip code not found";
        citySpan.style.color = "red";
    }
}

async function populateStates() {
    const stateSelect = document.querySelector("#state");
    stateSelect.innerHTML = `<option value="">Select One</option>`;

    try {
        const url = "https://csumb.space/api/allStatesAPI.php";
        const response = await fetch(url);
        const data = await response.json(); // e.g., [{ "state":"California", "usps":"CA" }, ... ]

        data.forEach(s => {
            const code = String(s.usps || s.abbreviation || s.abbr || s.code || "").trim();
            const name = String(s.state || s.name || code).trim();
            if (/^[A-Z]{2}$/.test(code)) {
                const opt = document.createElement("option");
                opt.value = code.toLowerCase();  // county API expects lowercase (e.g., "ca")
                opt.textContent = name;
                stateSelect.appendChild(opt);
            }
        });
    } catch (_) {
    }
}



async function displayCounties() {
    const state = document.querySelector("#state").value;
    const countyList = document.querySelector("#county");
    countyList.innerHTML = "<option>Select one</option>";

    if (!state) return;

    try {
        const url = `https://csumb.space/api/countyListAPI.php?state=${encodeURIComponent(state)}`;
        const response = await fetch(url);
        const data = await response.json();

        for (let i = 0; i < data.length; i++) {
            const name = data[i].county || data[i].name || "";
            if (!name) continue;
            countyList.innerHTML += `<option>${name}</option>`;
        }
    } catch (e) {
    }
}

async function checkUsername() {
    const username = document.querySelector("#username").value.trim();
    const usernameError = document.querySelector("#usernameError");

    if (username.length < 3) {
        usernameError.innerHTML = "Username must be at least 3 characters.";
        usernameError.style.color = "red";
        return;
    }

    try {
        const url = `https://csumb.space/api/usernamesAPI.php?username=${encodeURIComponent(username)}`;
        const response = await fetch(url);
        const data = await response.json();

        if (data && data.available) {
            usernameError.innerHTML = "Username available!";
            usernameError.style.color = "green";
        } else {
            usernameError.innerHTML = "Username taken";
            usernameError.style.color = "red";
        }
    } catch (e) {
        usernameError.innerHTML = "Error checking username.";
        usernameError.style.color = "red";
    }
}

function suggestPassword() {
    const out = document.querySelector("#suggestedPwd");
    out.textContent = `Suggestion: ${generatePassword(10)}`;
}

function generatePassword(len = 10) {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*";
    let pwd = "";
    for (let i = 0; i < len; i++) {
        pwd += chars[Math.floor(Math.random() * chars.length)];
    }
    return pwd;
}

function validateForm(e) {
    let isValid = true;

    const username = document.querySelector("#username").value.trim();
    const usernameErr = document.querySelector("#usernameError");
    if (username.length < 3) {
        usernameErr.innerHTML = "Username must be at least 3 characters.";
        usernameErr.style.color = "red";
        isValid = false;
    } else if (!usernameErr.textContent) {
        usernameErr.innerHTML = "";
    }

    const pwd = document.querySelector("#password").value;
    const pwd2 = document.querySelector("#password2").value;
    const pwdErr = document.querySelector("#passwordError");

    if (pwd.length < 6) {
        pwdErr.innerHTML = "Password must be at least 6 characters.";
        pwdErr.style.color = "red";
        isValid = false;
    } else if (pwd !== pwd2) {
        pwdErr.innerHTML = "Passwords do not match.";
        pwdErr.style.color = "red";
        isValid = false;
    } else {
        pwdErr.innerHTML = "";
    }

    if (!isValid) {
        e.preventDefault();
    }
}

