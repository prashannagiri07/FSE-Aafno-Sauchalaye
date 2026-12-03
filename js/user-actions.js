// =====================================================
//  user-actions.js - buttons on each toilet card
//  (favorites, show on map, directions, rate/report popup)
//  needs data.js to be loaded first
// =====================================================

var feedbackToiletId = null;   // toilet that is open in the popup

// ---------- favorites ----------
function getMyUser() {
  for (var i = 0; i < users.length; i++) {
    if (users[i].username == currentUser.username) {
      return users[i];
    }
  }
  return null;
}

function isFavorite(id) {
  var me = getMyUser();
  if (me == null) {
    return false;
  }
  return me.favs.indexOf(id) != -1;
}

function toggleFavorite(id) {
  var me = getMyUser();
  if (me == null) {
    return;
  }
  var position = me.favs.indexOf(id);
  if (position == -1) {
    me.favs.push(id);
  } else {
    me.favs.splice(position, 1);
  }
  saveData();
  showToilets();
}

// ---------- map + directions buttons ----------
function focusToilet(id) {
  var marker = markerById[id];
  if (marker) {
    userMap.setView(marker.getLatLng(), 17);
    marker.openPopup();
    window.scrollTo(0, 0);
  }
}

function getDirections(id) {
  for (var i = 0; i < toilets.length; i++) {
    if (toilets[i].id == id) {
      var url = "https://www.google.com/maps/dir/?api=1&destination=" + toilets[i].lat + "," + toilets[i].lng;
      window.open(url, "_blank");
    }
  }
}

// ---------- feedback popup ----------
function openModal(id) {
  feedbackToiletId = id;
  for (var i = 0; i < toilets.length; i++) {
    if (toilets[i].id == id) {
      document.getElementById("modalTitle").textContent = "How was " + toilets[i].name + "?";
    }
  }
  document.getElementById("ratingInput").value = "0";
  document.getElementById("reportInput").value = "";
  document.getElementById("modal").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modal").classList.add("hidden");
}

function submitFeedback() {
  var rating = parseInt(document.getElementById("ratingInput").value);
  var message = document.getElementById("reportInput").value.trim();

  if (rating == 0 && message == "") {
    alert("Please give a rating or write a report.");
    return;
  }

  for (var i = 0; i < toilets.length; i++) {
    if (toilets[i].id == feedbackToiletId) {
      if (rating > 0) {
        toilets[i].ratings.push(rating);
      }
      if (message != "") {
        reports.push({
          id: Date.now(),
          toiletId: toilets[i].id,
          toiletName: toilets[i].name,
          user: currentUser.username,
          message: message,
          date: new Date().toLocaleDateString(),
          status: "Open"
        });
      }
    }
  }

  saveData();
  closeModal();
  showToilets();
  alert("Thank you for your feedback!");
}
