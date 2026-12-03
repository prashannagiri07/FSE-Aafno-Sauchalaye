// =====================================================
//  admin-actions.js - things the admin can DO
//  (add/edit/delete toilets, handle reports, remove users)
//  needs data.js and admin-tables.js to be loaded first
// =====================================================

var editingId = null;   // id of the toilet being edited (null = adding new)

// ---------- add / update a toilet ----------
function saveToilet() {
  var name = document.getElementById("tName").value.trim();
  var area = document.getElementById("tArea").value.trim();
  var lat = parseFloat(document.getElementById("tLat").value);
  var lng = parseFloat(document.getElementById("tLng").value);
  var type = document.getElementById("tType").value;
  var price = parseInt(document.getElementById("tPrice").value) || 0;
  var hours = document.getElementById("tHours").value.trim();
  var access = document.getElementById("tAccess").value == "yes";
  var error = document.getElementById("toiletError");

  if (name == "" || area == "" || hours == "") {
    error.textContent = "Please fill name, area and hours.";
    return;
  }
  if (isNaN(lat) || isNaN(lng)) {
    error.textContent = "Please enter a valid latitude and longitude (or click on the map).";
    return;
  }
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    error.textContent = "Latitude or longitude is out of range.";
    return;
  }
  if (price < 0 || type == "Free") {
    price = 0;
  }

  if (editingId == null) {
    // add new
    toilets.push({
      id: Date.now(),
      name: name, area: area, lat: lat, lng: lng,
      type: type, price: price, hours: hours, access: access,
      ratings: []
    });
  } else {
    // update old one
    for (var i = 0; i < toilets.length; i++) {
      if (toilets[i].id == editingId) {
        toilets[i].name = name;
        toilets[i].area = area;
        toilets[i].lat = lat;
        toilets[i].lng = lng;
        toilets[i].type = type;
        toilets[i].price = price;
        toilets[i].hours = hours;
        toilets[i].access = access;
      }
    }
  }

  saveData();
  clearForm();
  showAdminData();
}

// ---------- edit: put toilet details into the form ----------
function editToilet(id) {
  for (var i = 0; i < toilets.length; i++) {
    if (toilets[i].id == id) {
      var t = toilets[i];
      document.getElementById("tName").value = t.name;
      document.getElementById("tArea").value = t.area;
      document.getElementById("tLat").value = t.lat;
      document.getElementById("tLng").value = t.lng;
      document.getElementById("tType").value = t.type;
      document.getElementById("tPrice").value = t.price;
      document.getElementById("tHours").value = t.hours;
      document.getElementById("tAccess").value = t.access ? "yes" : "no";

      editingId = id;
      document.getElementById("formTitle").textContent = "Edit Toilet";
      document.getElementById("saveBtn").textContent = "Update Toilet";
      adminMap.setView([t.lat, t.lng], 16);
      window.scrollTo(0, 0);
    }
  }
}

// ---------- delete a toilet ----------
function deleteToilet(id) {
  if (!confirm("Delete this toilet?")) return;

  // if this toilet is open in the form, empty the form
  if (editingId == id) {
    clearForm();
  }

  var newList = [];
  for (var i = 0; i < toilets.length; i++) {
    if (toilets[i].id != id) {
      newList.push(toilets[i]);
    }
  }
  toilets = newList;
  saveData();
  showAdminData();
}

// ---------- empty the form ----------
function clearForm() {
  document.getElementById("tName").value = "";
  document.getElementById("tArea").value = "";
  document.getElementById("tLat").value = "";
  document.getElementById("tLng").value = "";
  document.getElementById("tType").value = "Free";
  document.getElementById("tPrice").value = 0;
  document.getElementById("tHours").value = "";
  document.getElementById("tAccess").value = "no";
  document.getElementById("toiletError").textContent = "";
  editingId = null;
  document.getElementById("formTitle").textContent = "Add New Toilet";
  document.getElementById("saveBtn").textContent = "Add Toilet";

  if (pickMarker != null) {
    adminMap.removeLayer(pickMarker);
    pickMarker = null;
  }
}

// ---------- reports ----------
function resolveReport(id) {
  for (var i = 0; i < reports.length; i++) {
    if (reports[i].id == id) {
      reports[i].status = "Resolved";
    }
  }
  saveData();
  showAdminData();
}

function deleteReport(id) {
  var newList = [];
  for (var i = 0; i < reports.length; i++) {
    if (reports[i].id != id) {
      newList.push(reports[i]);
    }
  }
  reports = newList;
  saveData();
  showAdminData();
}

// ---------- users ----------
function deleteUser(index) {
  if (!confirm("Remove this user?")) return;
  users.splice(index, 1);
  saveData();
  showAdminData();
}

// =====================================================
//  START (runs when the page opens)
// =====================================================
if (checkLogin("admin")) {
  showWelcome();
  startAdminMap();
  showAdminData();
}
