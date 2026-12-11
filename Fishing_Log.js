let user = localStorage.getItem("fishingCurrent");
if(!user) {
    window.location.href = "Login.html";
}
let KEY = "fishingLog_" + user;

let profile = {name: user, bio: "", photo: ""};
let trips = [];
let editing = -1;
let tripPhotos = [];

//load saved data
let saved = localStorage.getItem(KEY);
if (saved) {
    let data = JSON.parse(saved);
    profile = data.profile;
    trips = data.trips;
}

for(let i = 0; i < trips.length; i++) {
    if(!trips[i].photos) {
        trips[i].photos = trips[i].photo ? [trips[i].photo] : [];
    }
}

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

function showPhotos() {
    let list = document.getElementById("photoList");
    list.innerHTML = "";
    for(let i = 0; i < tripPhotos.length; i++) {
        let box = document.createElement("div");
        box.className = "thumb";

        let img = document.createElement("img");
        img.src = tripPhotos[i];

        let x = document.createElement("button");
        x.type = "button";
        x.textContent = "x";
        x.setAttribute("aria-label", "Remove photo");
        x.onclick = function() {
            tripPhotos.splice(i, 1);
            showPhotos();
        };

        box.appendChild(img);
        box.appendChild(x);
        list.appendChild(box);
    }
}

function draw() {
    document.getElementById("username").textContent = profile.name;
    document.getElementById("bio").textContent = profile.bio;

    let avatar = document.querySelector(".avatar");
    if(profile.photo) {
        avatar.style.backgroundImage = "url(" + profile.photo + ")";
        avatar.textContent = "";
    } else {
        avatar.style.backgroundImage = "";
        avatar.textContent = "+";
    }

    let totalFish = 0;
    for(let i = 0; i < trips.length; i++) {
        totalFish = totalFish + Math.min(999, Math.max(0, Number(trips[i].count)));
    }
    document.getElementById("sTrips").textContent = trips.length;
    document.getElementById("sFishes").textContent = totalFish;

    if(trips.length > 0) {
        document.getElementById("empty").style.display = "none";
    } else {
        document.getElementById("empty").style.display = "block";
    }

    let oldTiles = document.querySelectorAll(".trip");
    for(let i = 0; i < oldTiles.length; i++) {
        oldTiles[i].remove();
    }

    let grid = document.getElementById("grid");
    let addButton = document.getElementById("add-trip");

    for(let i = 0; i < trips.length; i++) {
        if(!trips[i].photos) {
            trips[i].photos = [];
        }
        let tile = document.createElement("button");
        tile.className = "tile trip";
        if(trips[i].photos.length > 0) {
            tile.classList.add("has-photo");
            tile.style.backgroundImage = "linear-gradient(to top, rgba(0,0,0,0.7), rgba(0,0,0,0.1)), url('" + trips[i].photos[0] + "')";
        }
        let photoCount = trips[i].photos.length > 1 ? " - " + trips[i].photos.length + " photos" : "";
        tile.innerHTML = "<div>" + trips[i].date + "</div>" + "<h3>" + trips[i].name + "</h3>" + "<div>" + trips[i].location + " - " + trips[i].count + " fish</div>";
        tile.onclick = function() {
            openTrip(i);
        };
        grid.insertBefore(tile, addButton);
    }
}

function openTrip(index) {
    editing = index;
    let t = {name: "", date: "", location: "", count: 0, big: "", species: "", bait: "", weather: "", notes: "", photo: ""};
    if(index >= 0) {
        t = trips[index];
        document.getElementById("trip-title").textContent = "Trip Details";
        document.getElementById("delete").style.display = "";
    } else { 
        document.getElementById("trip-title").textContent = "New Trip";
        document.getElementById("delete").style.display = "none";
    };

    document.getElementById("fName").value = t.name;
    document.getElementById("fDate").value = t.date;
    document.getElementById("fLoc").value = t.location;
    document.getElementById("fCount").value = t.count;
    document.getElementById("fBig").value = t.big;
    document.getElementById("fSpecies").value = t.species;
    document.getElementById("fBait").value = t.bait;
    document.getElementById("fWeather").value = t.weather;
    document.getElementById("fNotes").value = t.notes;

    tripPhotos = (t.photos || []).slice();
    document.getElementById("fPhoto").value = "";
    showPhotos();

    openBox("veil-trip");
}

document.getElementById("add-trip").onclick = function() {
    openTrip(-1);
};

document.getElementById("fPhoto").onchange = function() {
    let files = this.files;
    for(let i = 0; i < files.length; i++) {
        shrinkImage(files[i], function(data) {
            tripPhotos.push(data);
            showPhotos();
        });
    }
    this.value = "";
};

document.getElementById("save").onclick = function() {
    let t = {
        name: document.getElementById("fName").value || "Untitled Trip",
        date: document.getElementById("fDate").value,
        location: document.getElementById("fLoc").value,
        count: Math.min(999, Math.max(0, Math.floor(Number(document.getElementById("fCount").value)) || 0)),
        big: document.getElementById("fBig").value,
        species: document.getElementById("fSpecies").value,
        bait: document.getElementById("fBait").value,
        weather: document.getElementById("fWeather").value,
        notes: document.getElementById("fNotes").value,
        photos: tripPhotos
    };

    if(editing >= 0) {
        trips[editing] = t;
    } else {
        trips.push(t);
    }

    save();
    draw();
    closeBox("veil-trip");
};

document.getElementById("delete").onclick = function() {
    if(confirm("Delete this trip?")) {
        trips.splice(editing, 1);
        save();
        draw();
        closeBox("veil-trip");
    }
};

document.getElementById("edit-profile").onclick = function() {
    profile.name = document.getElementById("profile-name").value;
    profile.bio = document.getElementById("profile-bio").value;
    openBox("veil-profile");
};

document.getElementById("save-pic").onclick = function() {
    profile.name = document.getElementById("profile-name").value;
    profile.bio = document.getElementById("profile-bio").value;
    save();
    draw();
    closeBox("veil-profile");
};

document.getElementById("remove-pic").onclick = function() {
    profile.photo = "";
    save();
    draw();
};

document.querySelector(".avatar").onclick = function() {
    document.getElementById("file").click();
};

document.getElementById("file").onchange = function() {
    let reader = new FileReader();
    reader.onload = function() {
        profile.photo = reader.resule;
        save();
        draw();
    };
    reader.readAsDataURL(this.files[0]);
};

let cancelButtons = document.querySelectorAll("[data-close");
for(let i = 0; i < cancelButtons.length; i++) {
    cancelButtons[i].onclick = function() {
        cancelButtons[i].onclick = function() {
            closeBox("veil-trip");
            closeBox("veil-profile");
        };
    };
};

document.getElementById("login-btn").onclick = function() {
    localStorage.removeItem("fishingCurrent");
    window.location.href = "Login.html";
};

draw();