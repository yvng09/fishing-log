let mode = "login";

function setMode(newMode) {
    mode = newMode;
    document.getElementById("login-error").textContent = "";
    document.getElementById("email-row").classList.toggle("hidden", mode !== "signup");
    if (mode === "login") {
        document.getElementById("login-title").textContent = "Log In";
        document.getElementById("login-submit").textContent = "Log In";
        document.getElementById("login-toggle").textContent = "Create an account";
    } else {
        document.getElementById("login-title").textContent = "Create Account";
        document.getElementById("login-submit").textContent = "Sign Up";
        document.getElementById("login-toggle").textContent = "I already have an account";
    }
    
}

document.getElementById("login-toggle").onclick = function() {
    setMode(mode === "login" ? "signup" : "login");
};

document.getElementById("login-form").onsubmit = async function(e) {
    e.preventDefault();

    let username = document.getElementById("login-user").value.trim().toLowerCase();
    let pass = document.getElementById("login-pass").value;
    let error = document.getElementById("login-error");
    if(!username || !pass) {
        error.textContent = "{Please enter a username and password.";
        return;
    }

    let url = mode === "login" ? "api/login.php" : "api/register.php";
    let body = {username: username, password: pass};
    if(mode === "signup") {
        body.email = document.getElementById("login-email").value.trim();
    }
    try {
        let res = await fetch(url, {
            method: "POST",
            headers: {"Content-Type" : "application/json"},
            body: JSON.stringify(body)
        });
        let data = await res.json();
        if(!res.ok) {
            error.textContent = data.error || "Something went wrong.";
            return;
        }
        window.location.href = "Profile.html";;
    } catch(err) {
        error.textContent = "Can't reach the server. Is XAMPP running?";
    }
};