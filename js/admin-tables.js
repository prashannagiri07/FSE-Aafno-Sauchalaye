// =====================================================
//  admin-tables.js - shows data on admin.html
//  (map, number boxes, toilets/reports/users tables)
//  load order: data.js -> admin-tables.js -> admin-actions.js
// =====================================================

var adminMap = null;
var adminMarkers = [];      // markers on admin map
var pickMarker = null;      // red circle when admin clicks the map

// ---------- map ----------
function startAdminMap() {
  adminMap = L.map("adminMap").setView([27.7006, 83.4483], 14);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors"
  }).addTo(adminMap);

  // when admin clicks the map, put the position in the form
  adminMap.on("click", function (e) {
    document.getElementById("tLat").value = e.latlng.lat.toFixed(5);
    document.getElementById("tLng").value = e.latlng.lng.toFixed(5);

    if (pickMarker != null) {
      adminMap.removeLayer(pickMarker);
    }
    pickMarker = L.circleMarker(e.latlng, { radius: 8, color: "red" }).addTo(adminMap);
  });
}

// refresh everything on the page
function showAdminData() {
  showStats();
  showAdminMarkers();
  showToiletTable();
  showReportTable();
  showUserTable();
}

// ---------- number boxes ----------
function showStats() {
  document.getElementById("statToilets").textContent = toilets.length;
  document.getElementById("statUsers").textContent = users.length;

  var open = 0;
  for (var i = 0; i < reports.length; i++) {
    if (reports[i].status == "Open") open++;
  }
  document.getElementById("statOpen").textContent = open;

  var total = 0;
  var count = 0;
  for (var j = 0; j < toilets.length; j++) {
    var avg = getAverage(toilets[j]);
    if (avg > 0) {
      total += avg;
      count++;
    }
  }
  document.getElementById("statRating").textContent = count > 0 ? (total / count).toFixed(1) : "0";
}

// ---------- map markers ----------
function showAdminMarkers() {
  for (var i = 0; i < adminMarkers.length; i++) {
    adminMap.removeLayer(adminMarkers[i]);
  }
  adminMarkers = [];

  for (var j = 0; j < toilets.length; j++) {
    var m = L.marker([toilets[j].lat, toilets[j].lng]).addTo(adminMap);
    m.bindPopup(safe(toilets[j].name));
    adminMarkers.push(m);
  }
}

// ---------- toilets table ----------
function showToiletTable() {
  var html = "";
  for (var i = 0; i < toilets.length; i++) {
    var t = toilets[i];
    var price = t.type == "Free" ? "Free" : "Rs. " + t.price;
    html += "<tr>" +
      "<td>" + safe(t.name) + "</td>" +
      "<td>" + safe(t.area) + "</td>" +
      "<td>" + price + "</td>" +
      "<td>" + safe(t.hours) + "</td>" +
      "<td>" + getAverage(t).toFixed(1) + " (" + t.ratings.length + ")</td>" +
      "<td>" +
        '<button class="btn-small" onclick="editToilet(' + t.id + ')">Edit</button> ' +
        '<button class="btn-small btn-red" onclick="deleteToilet(' + t.id + ')">Delete</button>' +
      "</td>" +
    "</tr>";
  }
  if (toilets.length == 0) {
    html = '<tr><td colspan="6">No toilets added.</td></tr>';
  }
  document.getElementById("toiletTable").innerHTML = html;
}

// ---------- reports table ----------
function showReportTable() {
  var html = "";
  for (var i = 0; i < reports.length; i++) {
    var r = reports[i];
    var statusClass = r.status == "Open" ? "status-open" : "status-done";
    var button = "";
    if (r.status == "Open") {
      button = '<button class="btn-small" onclick="resolveReport(' + r.id + ')">Mark Resolved</button> ';
    }
    html += "<tr>" +
      "<td>" + r.date + "</td>" +
      "<td>" + safe(r.toiletName) + "</td>" +
      "<td>" + safe(r.user) + "</td>" +
      "<td>" + safe(r.message) + "</td>" +
      '<td class="' + statusClass + '">' + r.status + "</td>" +
      "<td>" + button + '<button class="btn-small btn-red" onclick="deleteReport(' + r.id + ')">Delete</button></td>' +
    "</tr>";
  }
  if (reports.length == 0) {
    html = '<tr><td colspan="6">No reports yet.</td></tr>';
  }
  document.getElementById("reportTable").innerHTML = html;
}

// ---------- users table ----------
function showUserTable() {
  var html = "";
  for (var i = 0; i < users.length; i++) {
    html += "<tr>" +
      "<td>" + safe(users[i].name) + "</td>" +
      "<td>" + safe(users[i].username) + "</td>" +
      '<td><button class="btn-small btn-red" onclick="deleteUser(' + i + ')">Remove</button></td>' +
    "</tr>";
  }
  if (users.length == 0) {
    html = '<tr><td colspan="3">No users registered yet.</td></tr>';
  }
  document.getElementById("userTable").innerHTML = html;
}
