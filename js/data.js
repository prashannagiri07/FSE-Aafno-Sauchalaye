// =====================================================
//  data.js - shared by ALL pages
//  (data, saving, login check and small helper functions)
// =====================================================

// some starting toilets so the website is not empty
var defaultToilets = [
  { id: 1, name: "Traffic Chowk Public Toilet", area: "Traffic Chowk", lat: 27.7006, lng: 83.4483, type: "Free", price: 0, hours: "6 AM - 8 PM", access: true, ratings: [4, 5, 4] },
  { id: 2, name: "Butwal Bus Park Toilet", area: "Buspark", lat: 27.6988, lng: 83.4617, type: "Paid", price: 10, hours: "5 AM - 10 PM", access: false, ratings: [3, 3, 4] },
  { id: 3, name: "Golpark Public Toilet", area: "Golpark", lat: 27.6995, lng: 83.4520, type: "Free", price: 0, hours: "7 AM - 7 PM", access: true, ratings: [5, 4] },
  { id: 4, name: "Milanchowk Toilet", area: "Milanchowk", lat: 27.6885, lng: 83.4605, type: "Paid", price: 5, hours: "6 AM - 9 PM", access: false, ratings: [3, 2, 4] },
  { id: 5, name: "Hospital Chowk Toilet", area: "Hospital Chowk", lat: 27.7045, lng: 83.4440, type: "Free", price: 0, hours: "Open 24 hours", access: true, ratings: [4, 4, 5] },
  { id: 6, name: "Kalikanagar Chowk Toilet", area: "Kalikanagar", lat: 27.6918, lng: 83.4450, type: "Paid", price: 10, hours: "6 AM - 8 PM", access: false, ratings: [3, 4] },
  { id: 7, name: "Sukhanagar Park Toilet", area: "Sukhanagar", lat: 27.7060, lng: 83.4560, type: "Free", price: 0, hours: "6 AM - 6 PM", access: true, ratings: [5, 5, 4] }
];

// load saved data from the browser (or use the default)
var toilets = JSON.parse(localStorage.getItem("toilets")) || defaultToilets;
var users = JSON.parse(localStorage.getItem("users")) || [];
var reports = JSON.parse(localStorage.getItem("reports")) || [];
var currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;

// admin login details
var ADMIN_USERNAME = "admin";
var ADMIN_PASSWORD = "ADMIN";

// save everything to localStorage
function saveData() {
  localStorage.setItem("toilets", JSON.stringify(toilets));
  localStorage.setItem("users", JSON.stringify(users));
  localStorage.setItem("reports", JSON.stringify(reports));
}

// stops html from being typed into text boxes
function safe(text) {
  var div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// =====================================================
//  LOGIN CHECK
// =====================================================

// used by user.html and admin.html
// sends the person back to login page if not allowed
function checkLogin(role) {
  if (currentUser == null) {
    window.location.href = "index.html";
    return false;
  }

  if (currentUser.role != role) {
    if (currentUser.role == "admin") {
      window.location.href = "admin.html";
    } else {
      window.location.href = "user.html";
    }
    return false;
  }

  // if the admin removed this user, send them to the login page
  if (role == "user") {
    var found = false;
    for (var i = 0; i < users.length; i++) {
      if (users[i].username == currentUser.username) {
        found = true;
      }
    }
    if (!found) {
      localStorage.removeItem("currentUser");
      window.location.href = "index.html";
      return false;
    }
  }

  return true;
}

// writes "Hello, name" in the header
function showWelcome() {
  document.getElementById("welcomeText").textContent = "Hello, " + currentUser.name + " (" + currentUser.role + ")";
}

function logout() {
  localStorage.removeItem("currentUser");
  window.location.href = "index.html";
}

// =====================================================
//  DISTANCE + RATING HELPERS
// =====================================================

// distance between two points in km
function getDistance(lat1, lng1, lat2, lng2) {
  var R = 6371;
  var dLat = (lat2 - lat1) * Math.PI / 180;
  var dLng = (lng2 - lng1) * Math.PI / 180;
  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
          Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
          Math.sin(dLng / 2) * Math.sin(dLng / 2);
  var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// average rating of one toilet
function getAverage(t) {
  if (!t.ratings || t.ratings.length == 0) {
    return 0;
  }
  var total = 0;
  for (var i = 0; i < t.ratings.length; i++) {
    total = total + t.ratings[i];
  }
  return total / t.ratings.length;
}

// turns the average into stars text
function getStars(avg) {
  if (avg == 0) {
    return "No ratings yet";
  }
  var full = Math.round(avg);
  return "⭐".repeat(full) + " " + avg.toFixed(1) + "/5";
}
