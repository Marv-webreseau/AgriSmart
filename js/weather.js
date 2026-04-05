/* =========================
   WEATHER SIMULATION
========================= */

const weatherScenarios = [
  { temp: 32, condition: "Ensoleillé", icon: "☀️", rain: false },
  { temp: 27, condition: "Nuageux", icon: "⛅", rain: false },
  { temp: 24, condition: "Pluie légère", icon: "🌧️", rain: true },
  { temp: 29, condition: "Partiellement nuageux", icon: "🌤️", rain: false },
];

function loadWeather() {
  const weatherBox = document.getElementById("weatherBox");
  const adviceEl = document.getElementById("advice");
  if (!weatherBox) return;

  // Pick a scenario (rotate daily based on date)
  const day = new Date().getDate();
  const scenario = weatherScenarios[day % weatherScenarios.length];

  let advice = "";
  let adviceColor = "";

  if (scenario.rain) {
    advice = "🌧️ Pluie prévue — évite d'arroser aujourd'hui, profites-en pour entretenir les outils.";
    adviceColor = "#2563eb";
  } else if (scenario.temp > 30) {
    advice = "🔥 Forte chaleur — arrose tôt le matin (avant 8h) ou le soir pour éviter l'évaporation.";
    adviceColor = "#dc2626";
  } else {
    advice = "🌱 Conditions normales — bon moment pour planter, semer ou traiter les cultures.";
    adviceColor = "#16a34a";
  }

  weatherBox.innerHTML = `
    <div class="weather-card">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
        <div>
          <div class="weather-label">Température actuelle</div>
          <div class="weather-temp">${scenario.temp}°C</div>
          <div style="margin-top:6px; opacity:0.85; font-size:0.95rem;">${scenario.icon} ${scenario.condition}</div>
        </div>
        <div style="text-align:right;">
          <div class="weather-label">Localisation</div>
          <div style="font-weight:700; font-family:'Syne',sans-serif;">📍 Bénin</div>
          <div style="opacity:0.7; font-size:0.85rem; margin-top:4px;">${new Date().toLocaleDateString('fr-FR', {weekday:'long', day:'numeric', month:'long'})}</div>
        </div>
      </div>
    </div>
    <div class="weather-advice" style="border-left-color:${adviceColor};">
      <strong>Conseil du jour :</strong> ${advice}
    </div>
  `;

  if (adviceEl) adviceEl.style.display = "none"; // handled inside weatherBox
}

window.addEventListener("DOMContentLoaded", loadWeather);
