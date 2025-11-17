// app.js – frontend logic for Pyrovolt

const API_BASE = "";

// state
let allTournaments = [];
let allPlayers = [];
let activeGameFilter = "all";

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("year").textContent = new Date().getFullYear();

  setupGameTabs();
  setupForms();
  loadInitialData();

  document.getElementById("ctaJoin").addEventListener("click", () => {
    document.getElementById("tournaments").scrollIntoView({ behavior: "smooth" });
  });

  document.getElementById("ctaExplore").addEventListener("click", () => {
    document.getElementById("players").scrollIntoView({ behavior: "smooth" });
  });
});

function setupGameTabs() {
  const tabs = document.querySelectorAll(".game-tab");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      activeGameFilter = tab.dataset.game;
      renderTournaments();
      renderPlayers();
    });
  });
}

function setupForms() {
  const formTournament = document.getElementById("formTournament");
  const formPlayer = document.getElementById("formPlayer");

  formTournament.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(formTournament).entries());

    try {
      const res = await fetch(`${API_BASE}/api/tournaments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error("Failed to create tournament");
      const created = await res.json();
      allTournaments.push(created);
      renderTournaments();
      formTournament.reset();
      alert("Tournament added to Pyrovolt (in-memory).");
    } catch (err) {
      console.error(err);
      alert("Error creating tournament.");
    }
  });

  formPlayer.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(formPlayer).entries());

    try {
      const res = await fetch(`${API_BASE}/api/players`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error("Failed to create player");
      const created = await res.json();
      allPlayers.push(created);
      renderPlayers();
      formPlayer.reset();
      alert("Player added to Pyrovolt (in-memory).");
    } catch (err) {
      console.error(err);
      alert("Error creating player.");
    }
  });
}

async function loadInitialData() {
  try {
    const [tRes, pRes] = await Promise.all([
      fetch(`${API_BASE}/api/tournaments`),
      fetch(`${API_BASE}/api/players`)
    ]);

    allTournaments = await tRes.json();
    allPlayers = await pRes.json();

    renderTournaments();
    renderPlayers();
    updateStats();
  } catch (err) {
    console.error("Error loading data", err);
  }
}

function updateStats() {
  document.getElementById("statTournaments").textContent =
    allTournaments.length;
  document.getElementById("statPlayers").textContent = allPlayers.length;
}

function renderTournaments() {
  const container = document.getElementById("tournamentList");
  container.innerHTML = "";

  const filtered =
    activeGameFilter === "all"
      ? allTournaments
      : allTournaments.filter((t) => t.game === activeGameFilter);

  if (!filtered.length) {
    container.innerHTML =
      '<p class="card-meta">No tournaments for this filter yet. Create one in the Control Panel.</p>';
    return;
  }

  filtered
    .sort((a, b) => (a.date || "").localeCompare(b.date || ""))
    .forEach((t) => {
      const card = document.createElement("div");
      card.className = "card";

      const gameBadgeClass = t.game === "bgmi" ? "bgmi" : "freefire";
      const gameLabel = t.game === "bgmi" ? "BGMI" : "Free Fire";

      card.innerHTML = `
        <div class="card-header">
          <span class="card-title">${t.title}</span>
          <span class="badge ${gameBadgeClass}">${gameLabel}</span>
        </div>
        <div class="card-meta">
          Prize Pool: ₹${t.prizePool || 0} • Entry: ₹${t.entryFee || 0} • Slots: ${
        t.slots || "TBA"
      }
        </div>
        <div class="card-meta">
          Date: ${t.date || "TBA"} • Status: ${t.status || "Upcoming"}
        </div>
        <div class="card-footer">
          <span class="chip">Custom Room</span>
          <button class="btn-outline" style="font-size: 0.78rem; padding: 4px 10px;">
            View Details
          </button>
        </div>
      `;

      container.appendChild(card);
    });
}

function renderPlayers() {
  const container = document.getElementById("playerList");
  container.innerHTML = "";

  const filtered =
    activeGameFilter === "all"
      ? allPlayers
      : allPlayers.filter((p) => p.game === activeGameFilter);

  if (!filtered.length) {
    container.innerHTML =
      '<p class="card-meta">No players for this filter yet. Add some in the Control Panel.</p>';
    return;
  }

  filtered.forEach((p) => {
    const card = document.createElement("div");
    card.className = "card";

    const initials = p.nickname
      .split(" ")
      .map((w) => w[0])
      .join("")
      .substring(0, 3)
      .toUpperCase();

    const gameBadgeClass = p.game === "bgmi" ? "bgmi" : "freefire";
    const gameLabel = p.game === "bgmi" ? "BGMI" : "Free Fire";

    card.innerHTML = `
      <div class="player-header">
        <div class="player-avatar">${initials}</div>
        <div>
          <div class="player-name">${p.nickname}</div>
          <div class="player-role">${p.role || "Player"}</div>
        </div>
        <span class="badge ${gameBadgeClass}">${gameLabel}</span>
      </div>
      <div class="card-meta">
        Rank: ${p.rank || "Unranked"} • Country: ${p.country || "Unknown"}
      </div>
      <div class="card-footer">
        <span class="chip">Core Roster</span>
        <button class="btn-primary" style="font-size: 0.78rem; padding: 4px 10px;">
          View Profile
        </button>
      </div>
    `;

    container.appendChild(card);
  });
}
