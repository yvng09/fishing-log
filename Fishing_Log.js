let user = localStorage.getItem("fishingCurrent");
if(!user) {
    window.location.href = "Login.html";
}
let KEY = "fishingLog_" + user;

let profile = {name: user, photo: ""};
let trips = [];
let draft = null;
let editingTrip = -1;
let editingCatch = -1;
let currentPhoto = "";

//load saved data
let saved = localStorage.getItem(KEY);
if (saved) {
    let data = JSON.parse(saved);
    profile = data.profile;
    trips = data.trips;
}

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

function save() {
    localStorage.setItem(KEY, JSON.stringify({profile: profile, trips: trips}));
}

function openBox(id) {
    document.getElementById(id).classList.add("on");
}

function closeBox(id) {
    document.getElementById(id).classList.remove("on");
}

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

        let label = document.createElement("span");
        let parts = [c.species_name];
        if(c.length_in) {
            parts.push(c.length_in + " in");
        }
        if(c.weight_lb) {
            parts.push(c.weight_lb + " lb");
        }
        label.textContent = parts.join(" - ");
        
        let edit = document.createElement("button");
        edit.type = "button";
        edit.className = "btn";
        edit.textContent = "Edit";
        edit.onclick = function() {
            openCatch(i);
        };
        
        let remove = document.createElement("button");
        remove.type = "button";
        remove.className = "btn";
        remove.textContent = "Remove";
        remove.onclick = function() {
            draft.catches.splice(i, 1);
            renderCatchList();
        };

        row.appendChild(label);
        row.appendChild(edit);
        row.appendChild(remove);
        list.appendChild(row);
    }

    let lines = summaryText(draft);
    document.getElementById("tripSummary").textContent = lines.length ? lines.join("  |  ") : "No catches yet.";
}

function openTrip(index) {
    editingTrip = index;
    if(index >= 0) {
        draft = JSON.parse(JSON.stringify(trips[index]));
        document.getElementById("trip-title").textContent = "Trip Details";
        document.getElementById("delete").style.display = "";
    } else {
        draft = {caught_on: "", location: "", catches: []};
        document.getElementById("trip-title").textContent = "New Trip";
        document.getElementById("delete").style.display = "none";
    }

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
    document.getElementById("fPublic").checked = !!c.is_public;
    document.getElementById("fPhoto").value = "";
    currentPhoto = c.photo || "";
    openBox("veil-catch");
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

    if(!document.getElementById("fLength").value && !document.getElementById("fWeight").value) {
        alert("Enter a length or a weight.");
        return;
    }

    let select = document.getElementById("fSpecies");
    let c = {
        species_id: select.value,
        species_name: select.options[select.selectedIndex].textContent,
        length_in: document.getElementById("fLength").value,
        weight_lb: document.getElementById("fWeight").value,
        bait: document.getElementById("fBait").value.trim(),
        is_public: document.getElementById("fPublic").checked,
        photo: currentPhoto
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

document.getElementById("trip-form").onsubmit = function(e) {
    e.preventDefault();
    draft.caught_on = document.getElementById("tDate").value;
    draft.location = document.getElementById("tLoc").value.trim();

    if(editingTrip >= 0) {
        trips[editingTrip] = draft;
    } else {
        trips.push(draft);
    }

    save();
    draw();
    closeBox("veil-trip");
};

document.getElementById("delete").onclick = function() {
    if (confirm("Delete this trip and all its catches?")) {
        trips.splice(editingTrip, 1);
        save();
        draw();
        closeBox("veil-trip");
    }
};

document.getElementById("edit-profile").onclick = function() {
    document.getElementById("profile-name").value = profile.name;
    openBox("veil-profile");
};

document.getElementById("save-profile").onclick = function() {
    profile.name = document.getElementById("profile-name").value.trim() || user;
    save();
    draw();
    closeBox("veil-profile");
}

document.getElementById("login-btn").onclick = function() {
    localStorage.removeItem("fishingCurrent"); //change once database is implemented
    window.location.href = "Login.html";
};

let cancelButtons = document.querySelectorAll("[data-close]");
for(let i = 0; i < cancelButtons.length; i++) {
    cancelButtons[i].onclick = function() {
        closeBox("veil-catch");
        closeBox("veil-trip");
        closeBox("veil-profile");
        closeBox("veil-collection");
    };
}

document.getElementById("collection-btn").onclick = function() {
    openBox("veil-collection");
};

let speciesSelect = document.getElementById("fSpecies");
for(let i = 0; i < SPECIES.length; i++) {
    let option = document.createElement("option");
    option.value = SPECIES[i].id;
    option.textContent = SPECIES[i].name;
    speciesSelect.appendChild(option);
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
        } else {
            info.textContent = "Not caught yet";
        }

        card.appendChild(name);
        card.appendChild(info);
        grid.appendChild(card);
    }

    document.getElementById("collectionCount").textContent = "(" + caughtCount + " / " + SPECIES.length + ")";
}

draw();