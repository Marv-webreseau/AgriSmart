/* =========================
   TYPEWRITER (INDEX PAGE)
========================= */

const heroText = "Bienvenue sur AgriSmart 🌾";
const heroSubtitle = "La plateforme intelligente pour les agriculteurs du Bénin";

function typeWriter(targetId, text, speed, callback) {
  const el = document.getElementById(targetId);
  if (!el) return;
  let i = 0;
  el.innerHTML = '';

  // Add cursor
  const cursor = document.createElement('span');
  cursor.className = 'cursor';
  el.appendChild(cursor);

  const interval = setInterval(() => {
    el.insertBefore(document.createTextNode(text.charAt(i)), cursor);
    i++;
    if (i >= text.length) {
      clearInterval(interval);
      cursor.remove();
      if (callback) callback();
    }
  }, speed);
}

/* =========================
   DASHBOARD NAVIGATION
========================= */

function openSection(sectionId) {
  // Cache all sections
  document.querySelectorAll(".section").forEach(s => {
    s.style.display = "none";
  });

  // Show selected
  const el = document.getElementById(sectionId);
  if (el) {
    el.style.display = "block";
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function closeSection() {
  document.querySelectorAll(".section").forEach(s => {
    s.style.display = "none";
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* =========================
   DARK MODE
========================= */

function toggleMode() {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  localStorage.setItem("mode", isDark ? "dark" : "light");

  const btn = document.getElementById("modeBtn");
  if (btn) btn.textContent = isDark ? "☀️ Mode Jour" : "🌙 Mode Nuit";
}

/* =========================
   TOAST NOTIFICATION
========================= */

function showToast(message) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3000);
}

/* =========================
   LOCAL STORAGE (USER DATA)
========================= */

function saveUser() {
  const culture = document.getElementById("culture")?.value;
  const region = document.getElementById("region")?.value;
  localStorage.setItem("culture", culture);
  localStorage.setItem("region", region);
  showToast("✅ Données sauvegardées !");
}
// Bloquer clic droit
document.addEventListener('contextmenu', e => e.preventDefault());

// Bloquer F12, Ctrl+U, Ctrl+Shift+I
document.addEventListener('keydown', e => {
  if (e.key === 'F12' || 
      (e.ctrlKey && e.key === 'u') ||
      (e.ctrlKey && e.shiftKey && e.key === 'I')) {
    e.preventDefault();
  }
});

/* =========================
   LOAD ON START
========================= */

window.addEventListener("DOMContentLoaded", () => {
  // Restore dark mode
  if (localStorage.getItem("mode") === "dark") {
    document.body.classList.add("dark");
    const btn = document.getElementById("modeBtn");
    if (btn) btn.textContent = "☀️ Mode Jour";
  }

  // Typewriter on index
  if (document.getElementById("title")) {
    typeWriter("title", heroText, 75, () => {
      typeWriter("subtitle", heroSubtitle, 40);
    });
  }
});
