
import { db, auth } from "./firebase.js";

import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
  collection,
  getDocs
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const ADMIN_UID = "g7pxT6qalAOzmuGxEI4PJXfOR012";

const loginSection = document.getElementById("loginSection");
const dashboardSection = document.getElementById("dashboardSection");

const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");

const adminMessage = document.getElementById("adminMessage");
const participantList = document.getElementById("participantList");

const searchInput = document.getElementById("searchInput");
const logoutButton = document.getElementById("logoutButton");

let participants = [];

// Check current login
onAuthStateChanged(auth, async (user) => {
  if (user && user.uid === ADMIN_UID) {
    loginSection.hidden = true;
    dashboardSection.hidden = false;
    await loadParticipants();
  } else {
    loginSection.hidden = false;
    dashboardSection.hidden = true;
  }
});

// Admin Login
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  loginMessage.textContent = "Logging in...";

  const email = document.getElementById("adminEmail").value.trim();
  const password = document.getElementById("adminPassword").value;

  try {
    const result = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    if (result.user.uid !== ADMIN_UID) {
      await signOut(auth);
      throw new Error("This account is not authorized as Admin.");
    }

    loginMessage.textContent = "Login successful!";

  } catch (error) {
    console.error(error);
    loginMessage.textContent = error.message;
  }
});

// Load participants
async function loadParticipants() {
  adminMessage.textContent = "Loading participants...";

  try {
    const snapshot = await getDocs(
      collection(db, "participants")
    );

    participants = snapshot.docs.map((document) => ({
      ...document.data(),
      registrationId: document.id
    }));

    displayParticipants(participants);

    adminMessage.textContent =
      "Total Participants: " + participants.length;

  } catch (error) {
    console.error(error);
    adminMessage.textContent =
      "Could not load participants: " + error.message;
  }
}

// Display participants
function displayParticipants(list) {
  participantList.replaceChildren();

  list.forEach((student) => {
    const row = document.createElement("tr");

    const values = [
      student.registrationId,
      student.fullName,
      student.school,
      student.className,
      student.phone
    ];

    values.forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value || "";
      row.appendChild(cell);
    });

    participantList.appendChild(row);
  });
}

// Search participants
searchInput.addEventListener("input", () => {
  const search = searchInput.value.toLowerCase().trim();

  const filtered = participants.filter((student) =>
    (student.fullName || "").toLowerCase().includes(search) ||
    (student.registrationId || "").toLowerCase().includes(search) ||
    (student.school || "").toLowerCase().includes(search)
  );

  displayParticipants(filtered);

  adminMessage.textContent =
    "Showing " + filtered.length + " participants";
});

// Logout
logoutButton.addEventListener("click", async () => {
  await signOut(auth);
  loginForm.reset();
  loginMessage.textContent = "";
});
