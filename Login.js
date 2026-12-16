let mode = "login";

function setMode(newMode) {
    mode = newMode;
    document.getElementById("login-error").textContent = "";
    if (mode === "login") {
        document.getElementById("login-title").textContent = "Log In";
        document.getElementById("login-submit").textContent = "Log In";
        document.getElementById("login-toggle").textContent = "Create an account";
    } else {
        document.getElementById("login-title").textContent = "Create Account";
        document.getElementById("login-submit").textContent = "Sign Up";
        document.getElementById("login-toggle").textContent = "I already have an account";
    }
    document.getElementById("email-row").hidden = (mode === "login");
}

document.getElementById("login-toggle").onclick = function() {
    setMode(mode === "login" ? "signup" : "login");
};

document.getElementById("login-form").onsubmit = function(e) {
    e.preventDefault();

    let name = document.getElementById("login-user").value.trim().toLowerCase();
    let pass = document.getElementById("login-pass").value;
    let error = document.getElementById("login-error");

    if (!name || !pass) {
        error.textContent = "Please enter a username and password."
        return;
    }

    let users = JSON.parse(localStorage.getItem("fishingUsers") || "{}");
    
    if(mode === "login") {
        if(users[name] !== pass) {
            error.textContent = "Wrong username or password.";
            return;
        }
    } else {
        if(users[name]) {
            error.textContent = "That username is taken.";
            return;
        }
        if(pass.length < 4) {
            error.textContent = "Password must be at least 4 characters";
            return;
        }
        users[name] = pass;
        localStorage.setItem("fishingUsers", JSON.stringify(users));
    }

    localStorage.setItem("fishingCurrent", name);
    window.location.href = "Profile.html";
};