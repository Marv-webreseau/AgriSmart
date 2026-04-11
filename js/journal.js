/* =========================
   JOURNAL DE BORD AGRICOLE
   AgriSmart — journal.js
========================= */

function getJournalEntries() {
  try {
    return JSON.parse(localStorage.getItem("agrismart_journal") || "[]");
  } catch { return []; }
}

function saveJournalEntries(entries) {
  localStorage.setItem("agrismart_journal", JSON.stringify(entries));
}

function addJournalEntry() {
  const culture = document.getElementById("journalCulture")?.value;
  const action = document.getElementById("journalAction")?.value?.trim();
  const note = document.getElementById("journalNote")?.value?.trim();
  const date = document.getElementById("journalDate")?.value;

  if (!culture || !action || !date) {
    showToast("⚠️ Remplis au moins la culture, l'action et la date.");
    return;
  }

  const entries = getJournalEntries();
  entries.unshift({
    id: Date.now(),
    culture,
    action,
    note,
    date,
    timestamp: new Date().toISOString()
  });

  saveJournalEntries(entries);
  renderJournal();
  showToast("✅ Entrée ajoutée au journal !");

  // Reset formulaire
  document.getElementById("journalAction").value = "";
  document.getElementById("journalNote").value = "";
}

function deleteJournalEntry(id) {
  const entries = getJournalEntries().filter(e => e.id !== id);
  saveJournalEntries(entries);
  renderJournal();
  showToast("🗑️ Entrée supprimée.");
}

function renderJournal() {
  const container = document.getElementById("journalList");
  if (!container) return;

  const entries = getJournalEntries();

  if (entries.length === 0) {
    container.innerHTML = `<div class="empty-state"><span>📒</span><p>Aucune entrée dans le journal. Commence à enregistrer tes activités !</p></div>`;
    return;
  }

  const cultureEmojis = {
    "Maïs": "🌽", "Manioc": "🌿", "Tomate": "🍅",
    "Riz": "🌾", "Arachide": "🥜", "Igname": "🍠",
    "Autre": "🌱"
  };

  container.innerHTML = entries.map(entry => {
    const d = new Date(entry.date);
    const formatted = d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
    const emoji = cultureEmojis[entry.culture] || "🌱";

    return `
      <div class="journal-card" style="
        background:var(--surface);
        border:1px solid var(--border);
        border-radius:var(--radius);
        padding:14px 16px;
        display:flex;
        align-items:flex-start;
        gap:12px;
        transition:var(--transition);
        box-shadow:var(--shadow);
        margin-bottom:10px;
      ">
        <div style="font-size:1.8rem;flex-shrink:0;line-height:1;">${emoji}</div>
        <div style="flex:1;min-width:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong style="font-family:'Syne',sans-serif;font-size:0.95rem;color:var(--green-dark);">${entry.culture} — ${entry.action}</strong>
            <span style="font-size:0.78rem;color:var(--text-muted);white-space:nowrap;">📅 ${formatted}</span>
          </div>
          ${entry.note ? `<p style="font-size:0.83rem;color:var(--text-muted);margin-top:4px;margin-bottom:0;">${entry.note}</p>` : ""}
        </div>
        <button onclick="deleteJournalEntry(${entry.id})" style="
          background:none;border:none;cursor:pointer;color:var(--text-muted);
          font-size:1rem;padding:4px;flex-shrink:0;opacity:0.6;
          transition:var(--transition);
        " title="Supprimer" onmouseover="this.style.opacity='1';this.style.color='#dc2626';" onmouseout="this.style.opacity='0.6';this.style.color='var(--text-muted)';">🗑️</button>
      </div>
    `;
  }).join("");
}

/* =========================
   CALCULATEUR DE RENDEMENT
========================= */
const rendementData = {
  "Maïs":      { min: 1.5, max: 3.0, prix: 250 },
  "Manioc":    { min: 8.0, max: 15.0, prix: 180 },
  "Tomate":    { min: 10.0, max: 25.0, prix: 400 },
  "Riz":       { min: 2.0, max: 4.5, prix: 600 },
  "Arachide":  { min: 0.8, max: 1.5, prix: 300 },
  "Igname":    { min: 5.0, max: 12.0, prix: 350 },
};

function calculerRendement() {
  const culture = document.getElementById("calcCulture")?.value;
  const surface = parseFloat(document.getElementById("calcSurface")?.value);
  const niveau = document.getElementById("calcNiveau")?.value;

  if (!culture || !surface || surface <= 0) {
    showToast("⚠️ Remplis tous les champs du calculateur.");
    return;
  }

  const data = rendementData[culture];
  if (!data) return;

  const ratio = niveau === "debutant" ? 0.5 : niveau === "intermediaire" ? 0.75 : 1.0;
  const rendMin = (data.min * ratio * surface).toFixed(1);
  const rendMax = (data.max * ratio * surface).toFixed(1);
  const gainMin = Math.round(data.min * ratio * surface * data.prix);
  const gainMax = Math.round(data.max * ratio * surface * data.prix);

  const result = document.getElementById("calcResult");
  if (!result) return;

  result.style.display = "block";
  result.innerHTML = `
    <div style="
      background:linear-gradient(135deg,var(--green-mid),var(--green-dark));
      color:white;border-radius:var(--radius);padding:20px;
    ">
      <div style="font-family:'Syne',sans-serif;font-size:0.85rem;opacity:0.85;margin-bottom:4px;">Estimation de rendement</div>
      <div style="font-family:'Syne',sans-serif;font-size:2rem;font-weight:800;line-height:1;">
        ${rendMin} – ${rendMax} <span style="font-size:1rem;font-weight:400;">tonnes</span>
      </div>
      <div style="margin-top:10px;opacity:0.9;font-size:0.9rem;">Pour ${surface} ha de ${culture} (niveau ${niveau})</div>
    </div>
    <div style="
      background:var(--surface);border:1px solid var(--border);border-left:4px solid var(--accent);
      border-radius:var(--radius-sm);padding:14px 18px;margin-top:12px;
    ">
      <strong style="color:var(--accent-dark);">💰 Revenu estimé :</strong>
      <span style="color:var(--text);"> ${gainMin.toLocaleString("fr-FR")} – ${gainMax.toLocaleString("fr-FR")} FCFA</span>
      <br><small style="color:var(--text-muted);">Basé sur le prix actuel du marché : ${data.prix} FCFA/kg</small>
    </div>
  `;
}

/* =========================
   ALERTES SAISONNIÈRES
========================= */
const alertesSaisonnieres = {
  0:  { mois: "Janvier",   cultures: ["Tomate", "Piment", "Légumes"], conseil: "Saison sèche — profite pour préparer les sols et réparer les outils." },
  1:  { mois: "Février",   cultures: ["Tomate", "Piment"], conseil: "Début de chaleur — assure un bon approvisionnement en eau pour tes cultures." },
  2:  { mois: "Mars",      cultures: ["Maïs", "Niébé"], conseil: "Premières pluies — c'est le moment de préparer les semences de maïs !" },
  3:  { mois: "Avril",     cultures: ["Maïs", "Arachide"], conseil: "Grande saison des pluies — plante le maïs et l'arachide maintenant." },
  4:  { mois: "Mai",       cultures: ["Maïs", "Arachide", "Riz"], conseil: "Pleine saison — surveille l'humidité et les ravageurs." },
  5:  { mois: "Juin",      cultures: ["Riz", "Maïs", "Manioc"], conseil: "Pluies abondantes — excellent pour le riz en bas-fonds." },
  6:  { mois: "Juillet",   cultures: ["Riz", "Maïs"], conseil: "Fin de grande saison — assure-toi que tes cultures sont bien protégées." },
  7:  { mois: "Août",      cultures: ["Manioc"], conseil: "Petite saison sèche — le manioc résiste bien, peu d'arrosage nécessaire." },
  8:  { mois: "Septembre", cultures: ["Maïs", "Niébé", "Sorgho"], conseil: "Petite saison des pluies — c'est le moment pour une deuxième culture de maïs." },
  9:  { mois: "Octobre",   cultures: ["Maïs", "Tomate"], conseil: "Profite des pluies pour les légumes de saison." },
  10: { mois: "Novembre",  cultures: ["Tomate", "Piment", "Légumes"], conseil: "Saison sèche qui commence — prépare ton irrigation pour les légumes." },
  11: { mois: "Décembre",  cultures: ["Tomate", "Piment"], conseil: "Saison sèche — concentre-toi sur les cultures à irrigation contrôlée." },
};

function renderAlertes() {
  const container = document.getElementById("alertesBox");
  if (!container) return;

  const moisActuel = new Date().getMonth();
  const alerte = alertesSaisonnieres[moisActuel];
  const prochainMois = (moisActuel + 1) % 12;
  const alerteProchaine = alertesSaisonnieres[prochainMois];

  container.innerHTML = `
    <div style="
      background:linear-gradient(135deg,var(--green-main),var(--green-mid));
      color:white;border-radius:var(--radius);padding:20px;margin-bottom:14px;
    ">
      <div style="font-size:0.8rem;opacity:0.8;margin-bottom:6px;">📅 ${alerte.mois} — Ce mois-ci</div>
      <div style="font-family:'Syne',sans-serif;font-size:1.1rem;font-weight:700;margin-bottom:8px;">Cultures recommandées</div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        ${alerte.cultures.map(c => `<span style="background:rgba(255,255,255,0.2);padding:4px 12px;border-radius:99px;font-size:0.83rem;">${c}</span>`).join("")}
      </div>
    </div>
    <div style="
      background:var(--surface);border:1px solid var(--border);border-left:4px solid var(--accent);
      border-radius:var(--radius-sm);padding:14px 18px;margin-bottom:12px;
    ">
      <strong>💡 Conseil du mois :</strong><br>
      <span style="color:var(--text-muted);font-size:0.9rem;">${alerte.conseil}</span>
    </div>
    <div style="
      background:var(--surface2);border:1px solid var(--border);
      border-radius:var(--radius-sm);padding:14px 18px;
    ">
      <strong style="font-size:0.85rem;color:var(--text-muted);">📌 Le mois prochain — ${alerteProchaine.mois}</strong><br>
      <span style="font-size:0.83rem;color:var(--text-muted);">Prépare-toi pour : ${alerteProchaine.cultures.join(", ")}</span>
    </div>
  `;
}

window.addEventListener("DOMContentLoaded", () => {
  renderJournal();
  renderAlertes();

  // Date par défaut pour le journal
  const dateInput = document.getElementById("journalDate");
  if (dateInput) {
    dateInput.value = new Date().toISOString().split("T")[0];
  }
});
