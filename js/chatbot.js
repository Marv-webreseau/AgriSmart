/* =========================
   CHATBOT AGRICOLE
========================= */

const botResponses = [
  {
    keywords: ["maïs", "mais"],
    response: "🌽 Le maïs se plante en saison des pluies (avril-juillet). Il pousse bien dans un sol bien drainé. Durée : 3 à 4 mois."
  },
  {
    keywords: ["manioc"],
    response: "🌿 Le manioc pousse toute l'année et résiste bien à la sécheresse. Peu d'entretien, idéal pour débuter. Durée : 8 à 12 mois."
  },
  {
    keywords: ["tomate"],
    response: "🍅 La tomate a besoin de soleil et d'eau régulière. Préférer la saison sèche contrôlée. Durée : 2 à 3 mois."
  },
  {
    keywords: ["riz"],
    response: "🌾 Le riz a besoin de beaucoup d'eau, idéal en bas-fonds ou zones humides. Durée : 3 à 5 mois."
  },
  {
    keywords: ["arachide"],
    response: "🥜 L'arachide préfère un sol léger et bien drainé. Planter en début de saison des pluies. Durée : 3 à 4 mois."
  },
  {
    keywords: ["météo", "pluie", "soleil", "chaleur", "temps"],
    response: "🌤️ Consulte la section Météo pour les conseils du jour selon la température et les précipitations."
  },
  {
    keywords: ["prix", "marché", "vendre", "achat"],
    response: "📈 Consulte la section Marché pour voir les prix actuels en FCFA/kg pour toutes les cultures."
  },
  {
    keywords: ["bonjour", "salut", "bonsoir", "hello"],
    response: "👋 Bonjour ! Je suis ton assistant agricole AgriSmart. Pose-moi une question sur tes cultures, le marché ou la météo !"
  },
  {
    keywords: ["merci"],
    response: "😊 Avec plaisir ! N'hésite pas si tu as d'autres questions sur tes cultures."
  },
];

function getBotResponse(message) {
  const lower = message.toLowerCase();
  for (const rule of botResponses) {
    if (rule.keywords.some(kw => lower.includes(kw))) {
      return rule.response;
    }
  }
  return "🤖 Je n'ai pas encore de réponse à cette question. Essaie de me parler d'une culture (maïs, manioc, tomate, riz, arachide), du marché ou de la météo !";
}

function addMessage(text, type) {
  const messages = document.getElementById("chatMessages");
  if (!messages) return;

  const msg = document.createElement("div");
  msg.className = `msg ${type}`;

  const avatar = document.createElement("div");
  avatar.className = "msg-avatar";
  avatar.textContent = type === "bot" ? "🤖" : "👤";

  const bubble = document.createElement("div");
  bubble.className = "msg-bubble";
  bubble.textContent = text;

  msg.appendChild(avatar);
  msg.appendChild(bubble);
  messages.appendChild(msg);
  messages.scrollTop = messages.scrollHeight;
}

function sendMessage() {
  const input = document.getElementById("chatInput");
  if (!input) return;

  const message = input.value.trim();
  if (!message) return;

  // Show user message
  addMessage(message, "user");
  input.value = "";

  // Simulate bot typing delay
  setTimeout(() => {
    const response = getBotResponse(message);
    addMessage(response, "bot");
  }, 600);
}

function handleChatKey(event) {
  if (event.key === "Enter") {
    sendMessage();
  }
}

window.addEventListener("DOMContentLoaded", () => {
  // Welcome message
  setTimeout(() => {
    addMessage("Bonjour 👋 Je suis ton assistant AgriSmart ! Pose-moi une question sur tes cultures, le marché ou la météo.", "bot");
  }, 500);
});
