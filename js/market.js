/* =========================
   MARKET DATA (SIMULATION)
========================= */

const marketData = [
  { product: "Maïs",     emoji: "🌽", price: 250, unit: "FCFA/kg", trend: "+5%" },
  { product: "Manioc",   emoji: "🌿", price: 180, unit: "FCFA/kg", trend: "-2%" },
  { product: "Tomate",   emoji: "🍅", price: 400, unit: "FCFA/kg", trend: "+12%" },
  { product: "Riz",      emoji: "🌾", price: 600, unit: "FCFA/kg", trend: "0%"  },
  { product: "Arachide", emoji: "🥜", price: 300, unit: "FCFA/kg", trend: "+3%" },
];

/* =========================
   AFFICHER LES PRIX
========================= */

function renderMarket(data) {
  const container = document.getElementById("marketBox");
  if (!container) return;

  if (data.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <span>🔍</span>
        <p>Aucun produit trouvé.</p>
      </div>`;
    return;
  }

  container.innerHTML = data.map(item => {
    const trendColor = item.trend.startsWith('+') ? '#16a34a' : item.trend.startsWith('-') ? '#dc2626' : '#888';
    return `
      <div class="market-card">
        <div class="market-emoji">${item.emoji}</div>
        <div class="market-info">
          <h3>${item.product}</h3>
          <div class="market-price">${item.price} <small style="font-size:0.75rem;font-weight:400;color:var(--text-muted)">${item.unit}</small></div>
        </div>
        <div style="font-size:0.82rem;font-weight:600;color:${trendColor};">${item.trend}</div>
      </div>
    `;
  }).join('');
}

function loadMarket() {
  const container = document.getElementById("marketBox");
  if (!container) return;

  container.className = 'market-grid';
  renderMarket(marketData);
}

/* =========================
   RECHERCHE PRODUIT
   — ne se déclenche que sur Enter
     ou via le bouton Rechercher
========================= */

function searchProduct() {
  const input = document.getElementById("searchInput");
  if (!input) return;

  const query = input.value.trim().toLowerCase();

  if (query === "") {
    // Champ vide → afficher tout
    renderMarket(marketData);
    return;
  }

  const results = marketData.filter(item =>
    item.product.toLowerCase().includes(query)
  );

  renderMarket(results);
}

function handleSearchKey(event) {
  // Déclenche uniquement sur Enter
  if (event.key === "Enter") {
    searchProduct();
  }
  // Si l'utilisateur efface tout → réaffiche tout
  if (event.target.value.trim() === "") {
    renderMarket(marketData);
  }
}

window.addEventListener("DOMContentLoaded", loadMarket);
