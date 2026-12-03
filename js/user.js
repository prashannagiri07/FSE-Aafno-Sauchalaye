// =====================================================
//  user.js - main code for user.html
//  (map, find my location, search + filters, toilet list)
//  load order: data.js -> user-actions.js -> user.js
// =====================================================

var userMap = null;
var userMarkers = [];       // markers on the map
var markerById = {};        // find a marker using toilet id
var myLocation = null;      // user's location {lat, lng}
var myMarker = null;

// ---------- map ----------
function startUserMap() {
  userMap = L.map("userMap").setView([27.7006, 83.4483], 14);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors"
  }).addTo(userMap);
}

// ---------- find my location ----------
function findMyLocation() {
  if (!navigator.geolocation) {
    alert("Your browser does not support location.");
    return;
  }

  navigator.geolocation.getCurrentPosition(function (position) {
    myLocation = { lat: position.coords.latitude, lng: position.coords.longitude };

    if (myMarker != null) {
      userMap.removeLayer(myMarker);
    }
    myMarker = L.circleMarker([myLocation.lat, myLocation.lng], {
      radius: 9, color: "#2563eb", fillColor: "#3b82f6", fillOpacity: 0.9
    }).addTo(userMap);
    myMarker.bindPopup("You are here").openPopup();

    document.getElementById("sortBy").value = "distance";
    showToilets();
    userMap.setView([myLocation.lat, myLocation.lng], 15);
  }, function () {
    alert("Could not get your location. Please allow location access.");
    document.getElementById("sortBy").value = "name";
    showToilets();
  });
}

// ---------- step 1: filter toilets ----------
function getFilteredToilets() {
  var search = document.getElementById("searchBox").value.toLowerCase();
  var type = document.getElementById("typeFilter").value;
  var onlyAccess = document.getElementById("accessFilter").checked;
  var onlyFav = document.getElementById("favFilter").checked;

  var result = [];
  for (var i = 0; i < toilets.length; i++) {
    // make a copy so the distance is not saved inside the real data
    var t = Object.assign({}, toilets[i]);

    var text = (t.name + " " + t.area).toLowerCase();
    if (text.indexOf(search) == -1) continue;
    if (type != "all" && t.type != type) continue;
    if (onlyAccess && !t.access) continue;
    if (onlyFav && !isFavorite(t.id)) continue;

    // add distance if we know the user's location
    if (myLocation != null) {
      t.distance = getDistance(myLocation.lat, myLocation.lng, t.lat, t.lng);
    } else {
      t.distance = null;
    }
    result.push(t);
  }
  return result;
}

// when the sort box changes
// if "Nearest" is chosen, we first need the user's location
function sortChanged() {
  var sortBy = document.getElementById("sortBy").value;

  if (sortBy == "distance" && myLocation == null) {
    findMyLocation();
  } else {
    showToilets();
  }
}

// ---------- step 2: sort toilets ----------
function sortToilets(result) {
  var sortBy = document.getElementById("sortBy").value;

  if (sortBy == "distance" && myLocation != null) {
    result.sort(function (a, b) { return a.distance - b.distance; });
  } else if (sortBy == "rating") {
    result.sort(function (a, b) { return getAverage(b) - getAverage(a); });
  } else {
    result.sort(function (a, b) { return a.name.localeCompare(b.name); });
  }
}

// ---------- step 3: make one toilet card ----------
function makeCard(item) {
  var badge = item.type == "Free"
    ? '<span class="badge badge-free">Free</span>'
    : '<span class="badge badge-paid">Rs. ' + item.price + '</span>';
  var accessBadge = item.access ? '<span class="badge badge-access">♿ Accessible</span>' : "";
  var distanceText = item.distance != null ? " | 📏 " + item.distance.toFixed(2) + " km away" : "";
  var favText = isFavorite(item.id) ? "💚 Saved" : "🤍 Save";

  return '<div class="toilet-card">' +
    '<h3>' + safe(item.name) + badge + accessBadge + '</h3>' +
    '<p>📍 ' + safe(item.area) + distanceText + '</p>' +
    '<p>🕒 ' + safe(item.hours) + '</p>' +
    '<p>' + getStars(getAverage(item)) + '</p>' +
    '<div class="buttons">' +
      '<button class="btn-small" onclick="focusToilet(' + item.id + ')">Show on map</button>' +
      '<button class="btn-small btn-grey" onclick="getDirections(' + item.id + ')">Directions</button>' +
      '<button class="btn-small btn-grey" onclick="toggleFavorite(' + item.id + ')">' + favText + '</button>' +
      '<button class="btn-small btn-grey" onclick="openModal(' + item.id + ')">✅ I used this toilet</button>' +
    '</div>' +
  '</div>';
}

// ---------- step 4: show list + map markers ----------
function showToilets() {
  var result = getFilteredToilets();
  sortToilets(result);

  // remove old markers
  for (var m = 0; m < userMarkers.length; m++) {
    userMap.removeLayer(userMarkers[m]);
  }
  userMarkers = [];
  markerById = {};

  var html = "";
  for (var j = 0; j < result.length; j++) {
    var item = result[j];
    html += makeCard(item);

    var marker = L.marker([item.lat, item.lng]).addTo(userMap);
    marker.bindPopup("<b>" + safe(item.name) + "</b><br>" + safe(item.area) + "<br>" + item.type + " | " + safe(item.hours));
    userMarkers.push(marker);
    markerById[item.id] = marker;
  }

  if (result.length == 0) {
    html = "<p>No toilets found.</p>";
  }

  document.getElementById("toiletList").innerHTML = html;
  document.getElementById("resultCount").textContent = result.length + " toilet(s) found";
}

// =====================================================
//  START (runs when the page opens)
// =====================================================
if (checkLogin("user")) {
  showWelcome();
  startUserMap();
  showToilets();
}
