const API = "api/catches.php";

let profile = {name: user, photo: ""};
let trips = [];
let draft = null;
let editingTrip = -1;
let editingCatch = -1;
let currentPhoto = "";

for(let i = 0; i < trips.length; i ++) {
    if(!trips[i].catches) {
        trips[i].catches = [];
    }
}

let SPECIES = [
    {id: "1", name: "Largemouth Bass"},
    {id: "2", name: "Smallmouth Bass"},
    {id: "3", name: "Bluegill"},
    {id: "4", name: "Black Crappie"},
    {id: "5", name: "Yellow Perch"},
    {id: "6", name: "Walleye"},
    {id: "7", name: "Northern Pike"},
    {id: "8", name: "Muskellunge"},
    {id: "9", name: "Channel Catfish"},
    {id: "10", name: "Flathead Catfish"},
    {id: "11", name: "White Bass"},
    {id: "12", name: "Rainbow Trout"},
    {id: "13", name: "Brown Trout"},
    {id: "14", name: "Common Carp"}
];

function openBox(id) {
    document.getElementById(id).classList.add("on");
}

function closeBox(id) {
    document.getElementById(id).classList.remove("on");
}

async function errorText(res) {
    try {
        let data = await res.json();
        if(data.error) {
            return data.error;
        }
    } catch(e) {}
    return "Request failed(" + res.status + ").";
}

async function send(formData) {
    let res = await fetch(API, {method: "POST", body: formData});
    if(res.status === 401) {
        window.location.href = "Login.html";
        throw new Error("Please log in again.");
    }
    if(!res.ok) {
        throw new Error(await errorText(res));
    }
    return res.json();
}

function deleteCatch(id) {
    let fd = new FormData();
    fd.append("action", "delete");
    fd.append("catch_id", id);
    return send(fd);
}

async function postCatch(c, trip) {
    let fd = new FormData();
    fd.append("species_id", c.species_id);
    fd.append("length_in", c.length_in);
    fd.append("weight_lb", c.weight_lb);
    fd.append("bait", c.bait);
<<<<<<< Updated upstream
    fd.append("location", c.location);
    fd.append("caught_on", c.caught_on);
<<<<<<< Updated upstream
    if(c.photo && c.photo.startsWith("data")) {
=======
<<<<<<< Updated upstream
    if(c.photo && c.photo.startsWith("data:")) {
=======
    if(c.photo && c.photo.startsWith("data")) {
=======
    fd.append("location", trip.location);
    fd.append("caught_on", trip.caught_on);
    if(c.photo && c.photo.startsWith("data:")) {
>>>>>>> Stashed changes
>>>>>>> Stashed changes
>>>>>>> Stashed changes
        let blob = await (await fetch(c.photo)).blob();
        fd.append("photo", blob, "catch.jpg");
    }
    return send(fd);
}

function num(value) {
    return value === null || value === undefined || value === "" ? "" : String(Number(value));
}

function groupIntoTrips(rows) {
    let byKey = {};
    let list = [];
    for(let i = 0; i < rows.length; i++) {
        let r = rows[i];
        let key = r.caught_on + "|" + (r.location || "");
        if(!byKey[key]) {
            byKey[key] = {caught_on: r.caught_on, location: r.location || "", catches: []};
            list.push(byKey[key]);
        }
        byKey[key].catches.push({
            catch_id: r.catch_id,
            species_id: String(r.species_id),
            species_name: r.species_name,
            length_in: num(r.length_in),
            weight_lb: num(r.weight_lb),
            bait: r.bait || "",
            photo: r.photo_path || "",
            saved: true
        });
    }
    return list;
}

async function loadCatches() {
    try {
        let res = await fetch(API);
        if(res.status === 401) {
            window.location.href = "Login.html";
            return;
        }
        if(!res.ok) {
            throw new Error(await errorText(res));
        }
        trips = groupIntoTrips(await res.json());
    } catch(err) {
        alert("Couldn't load your catches. " + err.message);
    }
    draw();
}

// photos
function shrinkImage(file, done) {
    let reader = new FileReader();

    reader.onload = function() {
        let img = new Image();
    
        img.onload = function() {
            let scale = Math.min(1, 800 / Math.max(img.width, img.height));
            let canvas = document.createElement("canvas");
            canvas.width = img.width * scale;
            canvas.height = img.height * scale;
            canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
            done(canvas.toDataURL("image/jpeg", 0.75));
        };

        img.onerror = function() {
            alert("Couldn't read the file as an image.");
        };

        img.src = reader.result;
    };
    reader.readAsDataURL(file);
}

// "" for missing, negative, or non-numeric values 
function cleanNumber(value, max) {
    let n = Number(value);
    if(!value || isNaN(n) || n <= 0) {
        return "";
    }
    return Math.min(n, max);
}

function stats(trip) {
    let longest = null;
    let heaviest = null;
    for(let i = 0; i < trip.catches.length; i ++) {
        let c = trip.catches[i];
        let len = Number(c.length_in) || 0;
        let wt = Number(c.weight_lb) || 0;
        if(len > 0 && (!longest || len > Number(longest.length_in))) {
            longest = c;
        }
        if(wt > 0 && (!heaviest || wt > Number(heaviest.weight_lb))) {
            heaviest = c;
        }
    }
    return {longest: longest, heaviest: heaviest};
}

function summaryText(trip) {
    let s = stats(trip);
    let parts = [];
    if(s.longest) {
        parts.push("Longest: " + s.longest.length_in + " in " + s.longest.species_name);
    }
    if(s.heaviest) {
        parts.push("Heaviest: " + s.heaviest.weight_lb + " lb " + s.heaviest.species_name);
    }
    return parts;
}

function drawCollection() {
    let found = {};
    for(let i = 0; i < trips.length; i++) {
        for(let k = 0; k < trips[i].catches.length; k++) {
            let c = trips[i].catches[k];
            let id = String(c.species_id);
            if(!found[id]) {
                found[id] = {count: 0, longest: 0, heaviest: 0};
            }
            found[id].count++;
            found[id].longest = Math.max(found[id].longest, Number(c.length_in) || 0);
            found[id].heaviest = Math.max(found[id].heaviest, Number(c.weight_lb) || 0);
        }
    }

    let grid = document.getElementById("collection");
    grid.innerHTML = "";
    let caughtCount = 0;
    for(let i = 0; i < SPECIES.length; i++) {
        let f = found[SPECIES[i].id];
        let card = document.createElement("div");
        card.className = "species-card";

        let name = document.createElement("h4");
        name.textContent = SPECIES[i].name;

        let info = document.createElement("div");
        if(f) {
            card.classList.add("caught");
            caughtCount++;
            let text = f.count + " caught";
            if(f.longest) {
                text = text + " - " + f.longest + " in";
            }
            if(f.heaviest) {
                text = text + " - " + f.heaviest + " lb";
            }
            info.textContent = text;
        } else {
            info.textContent = "Not caught yet";
        }

        card.appendChild(name);
        card.appendChild(info);
        grid.appendChild(card);
    }

    document.getElementById("collectionCount").textContent = "(" + caughtCount + " / " + SPECIES.length + ")";
}

function draw() {
    document.getElementById("username").textContent = profile.name;

    let totalCatches = 0;
    let longestEver = 0;
    let heaviestEver = 0;
    for(let i = 0; i < trips.length; i++) {
        totalCatches = totalCatches + trips[i].catches.length;
        let s = stats(trips[i]);
        if(s.longest) {
            longestEver= Math.max(longestEver, Number(s.longest.length_in) || 0);
        }
        if(s.heaviest) {
            heaviestEver = Math.max(heaviestEver, Number(s.heaviest.weight_lb) || 0);
        }
    }
    document.getElementById("sTrips").textContent = trips.length;
    document.getElementById("sCatches").textContent = totalCatches;
    document.getElementById("sLongest").textContent = longestEver;
    document.getElementById("sHeaviest").textContent = heaviestEver;
    document.getElementById("empty").style.display = trips.length > 0 ? "none" : "block";

    let oldTiles = document.querySelectorAll(".trip");
    for(let i = 0; i < oldTiles.length; i++) {
        oldTiles[i].remove();
    }

    let grid = document.getElementById("grid");
    let addButton = document.getElementById("add-trip");

    for(let i = 0; i < trips.length; i++) {
        let t = trips[i];
        let s = stats(t);
        let tile = document.createElement("button");
        tile.className = "tile trip";

        let cover = "";
        if(s.longest && s.longest.photo) {
            cover = s.longest.photo;
        } else if(s.heaviest && s.heaviest.photo) {
            cover = s.heaviest.photo;
        } else {
            for(let k = 0; k < t.catches.length; k++) {
                if(t.catches[k].photo) {
                    cover = t.catches[k].photo;
                    break;
                }
            }
        }

        if(cover) {
            tile.classList.add("has-photo");
            tile.style.backgroundImage = "linear-gradient(to top, rgba(0,0,0,0.7), rgba(0,0,0,0.1)), url('" + cover + "')";
        }

        let dateLine = document.createElement("div");
        dateLine.textContent = t.caught_on;

        let title = document.createElement("h3");
        title.textContent = t.location || "Fishing trip";

        let count = document.createElement("div");
        count.textContent = t.catches.length + " fish";

        tile.appendChild(dateLine);
        tile.appendChild(title);
        tile.appendChild(count);

        let lines = summaryText(t)
        for(let k = 0; k < lines.length; k++) {
            let line = document.createElement("div");
            line.textContent = lines[k];
            tile.appendChild(line);
        }

        tile.onclick = function() {
            openTrip(i);
        };
        grid.insertBefore(tile, addButton);
    }

    drawCollection();
}

function renderCatchList() {
    let list = document.getElementById("catchList");
    list.innerHTML = "";

    for(let i = 0; i < draft.catches.length; i++) {
        let c = draft.catches[i];
        let row = document.createElement("div");
        row.className = "catch-row";

        if(c.photo) {
            let pic = document.createElement("img");
            pic.src = c.photo;
            pic.alt = "";
            pic.style.cssText = "width:40px;height:40px;object-fit:cover;border-radius:8px;";
            row.appendChild(pic);
        }

        let label = document.createElement("span");
        let parts = [c.species_name];
        if(c.length_in) {
            parts.push(c.length_in + " in");
        }
        if(c.weight_lb) {
            parts.push(c.weight_lb + " lb");
        }
        label.textContent = parts.join(" - ");
        
        if(!c.saved) {
            let edit = document.createElement("button");
            edit.type = "button";
            edit.className = "btn";
            edit.textContent = "Edit";
            edit.onclick = function() {
                openCatch(i);
            };
            row.appendChild(edit);
        }
        
        let remove = document.createElement("button");
        remove.type = "button";
        remove.className = "btn";
        remove.textContent = "Remove";
        remove.onclick = function() {
            if(c.saved) {
                draft.removedIds.push(c.catch_id);
            }
            draft.catches.splice(i, 1);
            renderCatchList();
        };
        row.appendChild(remove);
        list.appendChild(row);
    }

    let lines = summaryText(draft);
    document.getElementById("tripSummary").textContent = lines.length ? lines.join("  |  ") : "No catches yet.";
}

function openTrip(index) {
    editingTrip = index;
    if(index >= 0) {
        draft = JSON.parse(JSON.stringify(trips[index])); // a copy
        draft.removedIds = [];
        document.getElementById("trip-title").textContent = "Trip Details";
        document.getElementById("delete").style.display = "";
    } else {
        draft = {caught_on: "", location: "", catches: []};
        document.getElementById("trip-title").textContent = "New Trip";
        document.getElementById("delete").style.display = "none";
    }

    document.getElementById("tDate").disabled = index >= 0;
    document.getElementById("tLoc").disabled = index >= 0;

    document.getElementById("tDate").value = draft.caught_on;
    document.getElementById("tLoc").value = draft.location;
    renderCatchList();
    openBox("veil-trip");
}

function openCatch(index) {
    editingCatch = index;
    let c = {species_id: "", length_in: "", weight_lb: "", bait: "", is_public: false, photo: ""};

    if(index >= 0) {
        c = draft.catches[index];
        document.getElementById("catch-title").textContent = "Edit Catch";
    } else {
        document.getElementById("catch-title").textContent = "Add Catch";
    }

    document.getElementById("fSpecies").value = c.species_id;
    document.getElementById("fLength").value = c.length_in;
    document.getElementById("fWeight").value = c.weight_lb;
    document.getElementById("fBait").value = c.bait;
    document.getElementById("fPhoto").value = "";
    currentPhoto = c.photo || "";
    openBox("veil-catch");
}

let speciesSelect = document.getElementById("fSpecies");
for(let i = 0; i < SPECIES.length; i++) {
    let option = document.createElement("option");
    option.value = SPECIES[i].id;
    option.textContent = SPECIES[i].name;
    speciesSelect.appendChild(option);
}

document.getElementById("add-trip").onclick = function() {
    openTrip(-1);
};

document.getElementById("add-catch").onclick = function() {
    openCatch(-1);
};

document.getElementById("cancel-catch").onclick = function() {
    closeBox("veil-catch");
};

document.getElementById("catch-form").onsubmit = function(e) {
    e.preventDefault();

    let length = cleanNumber(document.getElementById("fLength").value, 200);
    let weight = cleanNumber(document.getElementById("fWeight").value, 999);
    if(length === "" && weight === "") {
        alert("Enter a length or a weight.");
        return;
    }

    let select = document.getElementById("fSpecies");
    let c = {
        species_id: select.value,
        species_name: select.options[select.selectedIndex].textContent,
        length_in: length,
        weight_lb: weight,
        bait: document.getElementById("fBait").value.trim(),
        photo: currentPhoto,
        saved: false
    };

    function finish() {
        if(editingCatch >= 0) {
            draft.catches[editingCatch] = c;
        } else {
            draft.catches.push(c);
        }
        renderCatchList();
        closeBox("veil-catch");
    }

    let file = document.getElementById("fPhoto").files[0];
    if(file) {
        shrinkImage(file, function (data) {
            c.photo = data;
            finish();
        });
    } else {
        finish();
    }
};

document.getElementById("trip-form").onsubmit = async function(e) {
    e.preventDefault();

    if(draft.catches.length === 0 && editingTrip < 0) {
        alert("Add at least one catch before saving the trip.");
        return;
    }

    let button = e.submitter;
    if(button) {
        button.disabled = true;
    }

    draft.caught_on = document.getElementById("tDate").value;
    draft.location = document.getElementById("tLoc").value.trim();

    try {
        for(let i = 0; i < draft.removedIds.length; i++) {
            await deleteCatch(draft.removedIds[i]);
        }
        for(let i = 0; i < draft.catches.length; i++) {
            if(!draft.catches[i].saved) {
                await postCatch(draft.catches[i], draft);
            }
        }
    } catch(err) {
        alert(err.message);
    }

    await loadCatches();
    closeBox("veil-trip");
    if(button) {
        button.disabled = false;
    }
};

document.getElementById("delete").onclick = async function() {
    if (confirm("Delete this trip and all its catches?")) {
        return;
    }
    try {
        let catches = trips[editingTrip].catches;
        for(let i = 0; i < catches.length; i++) {
            await deleteCatch(catches[i].catch_id);
        }
    } catch(err) {
        alert(err.message);
    }
    await loadCatches();
    closeBox("veil-trip");
};

document.getElementById("collection-btn").onclick = function() {
    openBox("veil-collection");
};

document.getElementById("login-btn").onclick = async function() {
    try {
        await fetch("api/logout.php", {method: "POST"});
    } catch(e) {}
    window.location.href = "Login.html";
};

let cancelButtons = document.querySelectorAll("[data-close]");
for(let i = 0; i < cancelButtons.length; i++) {
    cancelButtons[i].onclick = function() {
        closeBox("veil-catch");
        closeBox("veil-trip");
        closeBox("veil-collection");
    };
}

async function init() {
    try {
        let res = await fetch("api/me.php");
        if(res.status === 401) {
            window.location.href = "Login.html";
            return;
        }
        if(res.ok) {
            let me = await res.json();
            profile.name = me.username || (me.user && me.user.username) || "Angler";
        }
    } catch(e) {}
    await loadCatches();
}

init();