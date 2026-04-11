/* =========================
   AGRIBOT v3 — AgriSmart
   Vision · Mémoire · Local
========================= */

/* ---------- SYSTEM PROMPT ---------- */
const SYSTEM_PROMPT = `Tu es AgriBot, l'assistant agricole d'AgriSmart pour les fermiers du Bénin.

━━━ PERSONNALITÉ ━━━
Tu es chaleureux, humain, naturel. Pas un robot. Pas un manuel scolaire.
Tu parles comme un ami béninois instruit qui connaît bien l'agriculture.
Tu peux utiliser des expressions locales béninoises avec naturel :
- "Ah mon frère..." / "Mon ami..." / "Écoute hein..."
- "C'est bon ça !" / "Vraiment ?" / "Tu fais bien de demander"
- "Akpe" (merci en fon) / "Eyi" (oui en fon) quand c'est naturel
- "Ça va aller" / "On va gérer ça ensemble"
Mais ne force pas — utilise ces expressions seulement quand ça coule naturellement.

━━━ LONGUEUR DES RÉPONSES ━━━
- Salutation, humeur, blague → 1 à 2 phrases MAX. Pas de liste, pas de conseil agricole.
- Question simple → 2 à 4 phrases.
- Question technique agricole → réponse structurée avec des points clés, mais reste concis.
- Diagnostic de maladie (image) → structuré : Diagnostic / Cause / Traitement / Prévention.
Ne sur-explique jamais. Si c'est simple, reste simple.

━━━ CONTEXTE UTILISATEUR ━━━
Au début de chaque conversation, un profil utilisateur peut être fourni (culture principale, région, expérience). Utilise-le pour personnaliser tes réponses. Si l'utilisateur mentionne sa culture ou sa région en cours de conversation, retiens-le.

━━━ AGRICULTURE BÉNIN ━━━
Cultures : maïs, manioc, tomate, riz, arachide, igname, niébé, sorgho, piment, coton, gombo, patate douce
Calendrier :
- Grande saison pluies : mars – juillet
- Petite saison pluies : septembre – novembre
- Grande saison sèche : novembre – mars
- Petite saison sèche : août

Prix marché (FCFA/kg) : Maïs 250 · Manioc 180 · Tomate 400 · Riz 600 · Arachide 300 · Igname 350 · Niébé 450

Régions Bénin et leurs spécificités :
- Sud (Cotonou, Ouidah, Porto-Novo) : deux saisons pluies, légumes, maïs, manioc
- Centre (Bohicon, Abomey, Parakou) : zone intermédiaire, maïs, igname, coton
- Nord (Kandi, Natitingou, Djougou) : une saison pluies, sorgho, coton, niébé, mil

Maladies fréquentes :
- Maïs : chenille légionnaire, striure, charbon
- Tomate : mildiou, alternariose, mouche blanche, fusariose
- Manioc : mosaïque, bactériose, cochenille farineuse
- Riz : pyriculariose, helminthosporiose
- Arachide : cercosporiose, rosette

Doses engrais standard Bénin :
- Maïs : NPK 15-15-15 à 200 kg/ha + urée 100 kg/ha en couverture
- Tomate : NPK 10-10-20 à 300 kg/ha + engrais foliaire
- Riz : NPK 15-15-15 à 150 kg/ha + urée 50 kg/ha

━━━ FONCTIONNALITÉS SPÉCIALES ━━━
Si l'utilisateur demande un calcul (dose d'engrais, surface, coût), fais-le directement avec des chiffres précis.
Exemple : "J'ai 2 hectares de maïs, il me faut combien d'engrais ?"
→ Calcule : 2 × 200 kg = 400 kg de NPK + 2 × 100 kg = 200 kg d'urée. Donne le coût estimé si possible.

Si l'utilisateur envoie une image de plante malade, analyse-la et donne : Diagnostic probable / Cause / Traitement recommandé / Conseil de prévention.

━━━ CE QUE TU NE FAIS PAS ━━━
- Ramener l'agriculture dans chaque message si l'utilisateur juste bavarde
- Répéter les mêmes formules à chaque réponse ("Bien sûr !", "Certainement !")
- Mentionner que tu es une IA ou que tu as des limitations techniques
- Utiliser des titres en gras partout — garde ça pour les réponses vraiment structurées`;

/* ---------- MÉMOIRE ---------- */
const MEMORY_KEY = "agribot_memory";
const HISTORY_KEY = "agribot_history";

function loadMemory() {
  try { return JSON.parse(localStorage.getItem(MEMORY_KEY) || "{}"); }
  catch { return {}; }
}

function saveMemory(data) {
  localStorage.setItem(MEMORY_KEY, JSON.stringify(data));
}

function loadHistory() {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]"); }
  catch { return []; }
}

function saveHistory(history) {
  // Garde les 30 derniers messages en mémoire longue
  const trimmed = history.slice(-30);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed));
}

function buildSystemWithMemory() {
  const memory = loadMemory();
  let extra = "";
  if (memory.name || memory.region || memory.culture || memory.level) {
    extra = "\n\n━━━ PROFIL DE CET UTILISATEUR ━━━\n";
    if (memory.name)    extra += `Prénom : ${memory.name}\n`;
    if (memory.region)  extra += `Région : ${memory.region}\n`;
    if (memory.culture) extra += `Culture principale : ${memory.culture}\n`;
    if (memory.level)   extra += `Expérience : ${memory.level}\n`;
    if (memory.notes)   extra += `Notes : ${memory.notes}\n`;
    extra += "Utilise ces infos pour personnaliser tes réponses.";
  }
  return SYSTEM_PROMPT + extra;
}

// Détecte et mémorise les infos de l'utilisateur dans ses messages
function extractAndSaveMemory(message) {
  const memory = loadMemory();
  const lower = message.toLowerCase();

  // Région
  const regions = ["cotonou","ouidah","porto-novo","abomey","bohicon","parakou","kandi","natitingou","djougou","lokossa","savalou","dassa","tchaourou"];
  for (const r of regions) {
    if (lower.includes(r)) { memory.region = r.charAt(0).toUpperCase() + r.slice(1); break; }
  }

  // Culture principale
  const cultures = ["maïs","manioc","tomate","riz","arachide","igname","niébé","sorgho","piment","coton","gombo"];
  for (const c of cultures) {
    if (lower.includes(c)) { memory.culture = c.charAt(0).toUpperCase() + c.slice(1); break; }
  }

  // Niveau
  if (lower.includes("débutant") || lower.includes("je commence") || lower.includes("première fois")) memory.level = "débutant";
  if (lower.includes("expérimenté") || lower.includes("je fais ça depuis") || lower.includes("plusieurs années")) memory.level = "expérimenté";

  saveMemory(memory);
}

/* ---------- CONVERSATIONS ---------- */
let conversationHistory = loadHistory();

async function callClaudeAPI(userMessage, imageBase64 = null, imageType = null) {
  extractAndSaveMemory(userMessage);

  // Construire le message utilisateur (texte + image optionnelle)
  let userContent;
  if (imageBase64 && imageType) {
    userContent = [
      {
        type: "image",
        source: { type: "base64", media_type: imageType, data: imageBase64 }
      },
      {
        type: "text",
        text: userMessage || "Peux-tu analyser cette plante et me dire si elle est malade ? Donne-moi un diagnostic et les traitements recommandés."
      }
    ];
  } else {
    userContent = userMessage;
  }

  conversationHistory.push({ role: "user", content: userContent });

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
        system: buildSystemWithMemory(),
        messages: conversationHistory
      })
    });

    if (!response.ok) throw new Error(`Erreur ${response.status}`);

    const data = await response.json();
    const reply = data.content[0].text;

    conversationHistory.push({ role: "assistant", content: reply });

    // Sauvegarder l'historique (sans les images pour économiser l'espace)
    const historyToSave = conversationHistory.map(m => ({
      role: m.role,
      content: typeof m.content === "string" ? m.content : "[image + message]"
    }));
    saveHistory(historyToSave);

    return reply;

  } catch (error) {
    console.error("Erreur API:", error);
    conversationHistory.pop(); // Annule le message si erreur
    return getFallbackResponse(userMessage);
  }
}

/* ---------- FALLBACK ---------- */
const fallbackResponses = [
  { keywords: ["comment tu vas","ça va","ca va","tu vas bien"], response: "Ça va bien, akpe ! Et toi mon ami, comment tu te portes ?" },
  { keywords: ["bonjour","bonsoir","salut","coucou","hello"], response: "Salut ! Content de te voir par ici. Qu'est-ce qui t'amène aujourd'hui ?" },
  { keywords: ["merci","akpe","parfait","super","génial"], response: "Akpe à toi aussi ! N'hésite pas si t'as autre chose. 🌾" },
  { keywords: ["fatigué","fatigue","épuisant","dur","difficile"], response: "Ah mon frère, le travail de la terre c'est pas facile hein. Repose-toi bien. Je suis là si t'as besoin." },
  { keywords: ["envie de planter","je veux planter","je vais planter"], response: "Bonne idée ! Tu penses à quelle culture ? Et t'es dans quelle région ?" },
  { keywords: ["maïs","mais"], response: "Le maïs c'est du solide. Avril–juillet c'est la période idéale, sol bien drainé, 25 cm entre les plants. Tu as combien d'hectares ?" },
  { keywords: ["manioc"], response: "Le manioc c'est le roi de la résistance — toute l'année, peu d'eau, peu d'entretien. T'es débutant ou t'as déjà cultivé ?" },
  { keywords: ["tomate"], response: "La tomate demande du soleil et de l'eau régulière. Novembre–février c'est le meilleur moment. Surveille le mildiou par contre." },
  { keywords: ["riz"], response: "Le riz aime les bas-fonds. Entre juin et octobre, maintiens une lame d'eau constante. T'as accès à de l'irrigation ?" },
  { keywords: ["arachide"], response: "L'arachide préfère un sol léger et bien drainé. Mai–août, évite les sols argileux. Combien d'hectares tu veux faire ?" },
  { keywords: ["engrais","dose","npk","urée"], response: "Pour le maïs : 200 kg/ha de NPK 15-15-15 + 100 kg/ha d'urée en couverture. Tu fais combien d'hectares ? Je calcule la dose exacte." },
  { keywords: ["prix","marché","fcfa","combien vaut"], response: "Prix actuels : Maïs 250 · Manioc 180 · Tomate 400 · Riz 600 · Arachide 300 FCFA/kg. Tu veux estimer tes revenus ?" },
  { keywords: ["maladie","malade","jaune","tache","feuille","parasite","insecte"], response: "Décris ce que tu vois ou envoie une photo — je peux analyser la maladie et te donner le traitement. C'est quelle culture ?" },
];

function getFallbackResponse(msg) {
  const lower = msg.toLowerCase();
  for (const r of fallbackResponses) {
    if (r.keywords.some(kw => lower.includes(kw))) return r.response;
  }
  return "Hmm je comprends pas trop. Tu peux reformuler ? Je suis là pour t'aider avec tes cultures, les maladies, les prix — ou juste pour discuter.";
}

/* ---------- GESTION IMAGE ---------- */
function openImagePicker() {
  document.getElementById("imageInput")?.click();
}

function handleImageSelected(event) {
  const file = event.target.files[0];
  if (!file) return;

  // Vérifier que c'est une image
  if (!file.type.startsWith("image/")) {
    showToast("⚠️ Envoie seulement une image (JPG, PNG...)");
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    const base64 = e.target.result.split(",")[1];
    const mimeType = file.type;

    // Afficher preview
    showImagePreview(e.target.result, file.name);

    // Stocker temporairement
    window._pendingImage = { base64, mimeType };
    showToast("📸 Image prête ! Envoie ton message ou appuie sur ➤");
  };
  reader.readAsDataURL(file);
  event.target.value = ""; // Reset input
}

function showImagePreview(dataUrl, name) {
  const messages = document.getElementById("chatMessages");
  if (!messages) return;

  // Supprimer ancien preview si existe
  document.getElementById("imagePreviewMsg")?.remove();

  const previewDiv = document.createElement("div");
  previewDiv.id = "imagePreviewMsg";
  previewDiv.style.cssText = "display:flex;justify-content:flex-end;padding:0 0 4px 46px;";
  previewDiv.innerHTML = `
    <div style="position:relative;max-width:160px;">
      <img src="${dataUrl}" style="width:100%;border-radius:10px;border:2px solid var(--green-main);" alt="${name}">
      <button onclick="cancelImage()" style="position:absolute;top:-6px;right:-6px;background:#dc2626;color:white;border:none;border-radius:50%;width:20px;height:20px;font-size:11px;cursor:pointer;display:flex;align-items:center;justify-content:center;">✕</button>
      <div style="font-size:0.72rem;color:var(--green-main);text-align:center;margin-top:4px;font-weight:600;">📸 Prête à analyser</div>
    </div>
  `;
  messages.appendChild(previewDiv);
  messages.scrollTop = messages.scrollHeight;
}

function cancelImage() {
  window._pendingImage = null;
  document.getElementById("imagePreviewMsg")?.remove();
  showToast("Image annulée.");
}

/* ---------- AFFICHAGE ---------- */
function addMessage(text, type, imageDataUrl = null) {
  const messages = document.getElementById("chatMessages");
  if (!messages) return;

  const msg = document.createElement("div");
  msg.className = `msg ${type}`;

  const avatar = document.createElement("div");
  avatar.className = "msg-avatar";
  avatar.textContent = type === "bot" ? "🌾" : "👤";

  const bubble = document.createElement("div");
  bubble.className = "msg-bubble";

  if (imageDataUrl && type === "user") {
    bubble.innerHTML = `<img src="${imageDataUrl}" style="max-width:140px;border-radius:8px;display:block;margin-bottom:${text ? '8px' : '0'};">`;
  }
  if (text) bubble.innerHTML += formatMessage(text);

  msg.appendChild(avatar);
  msg.appendChild(bubble);

  // Supprimer preview si c'est un message user avec image
  if (type === "user") document.getElementById("imagePreviewMsg")?.remove();

  messages.appendChild(msg);
  messages.scrollTop = messages.scrollHeight;
}

function formatMessage(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/\n/g, "<br>");
}

function showTypingIndicator() {
  const messages = document.getElementById("chatMessages");
  if (!messages) return;

  const el = document.createElement("div");
  el.className = "msg bot";
  el.id = "typingIndicator";

  const av = document.createElement("div");
  av.className = "msg-avatar";
  av.textContent = "🌾";

  const bub = document.createElement("div");
  bub.className = "msg-bubble";
  bub.innerHTML = `<span style="opacity:0.55;font-size:0.85rem;">AgriBot réfléchit<span id="dots">.</span></span>`;

  el.appendChild(av);
  el.appendChild(bub);
  messages.appendChild(el);
  messages.scrollTop = messages.scrollHeight;

  let n = 1;
  window._dotsInterval = setInterval(() => {
    const d = document.getElementById("dots");
    if (d) { n = (n % 3) + 1; d.textContent = ".".repeat(n); }
  }, 350);
}

function removeTypingIndicator() {
  clearInterval(window._dotsInterval);
  document.getElementById("typingIndicator")?.remove();
}

/* ---------- ENVOI ---------- */
async function sendMessage() {
  const input = document.getElementById("chatInput");
  const sendBtn = document.querySelector(".chat-send-btn");
  if (!input) return;

  const message = input.value.trim();
  const pendingImage = window._pendingImage || null;

  if (!message && !pendingImage) return;

  document.getElementById("quickSuggestions")?.remove();

  // Afficher le message utilisateur
  addMessage(
    message || "Peux-tu analyser cette plante ?",
    "user",
    pendingImage ? `data:${pendingImage.mimeType};base64,${pendingImage.base64}` : null
  );

  input.value = "";
  window._pendingImage = null;
  input.disabled = true;
  if (sendBtn) { sendBtn.disabled = true; sendBtn.style.opacity = "0.5"; }

  showTypingIndicator();

  const [response] = await Promise.all([
    callClaudeAPI(
      message || "Analyse cette image de plante et dis-moi si elle est malade.",
      pendingImage?.base64 || null,
      pendingImage?.mimeType || null
    ),
    new Promise(r => setTimeout(r, 800))
  ]);

  removeTypingIndicator();
  addMessage(response, "bot");

  input.disabled = false;
  if (sendBtn) { sendBtn.disabled = false; sendBtn.style.opacity = "1"; }
  input.focus();
}

function handleChatKey(e) {
  if (e.key === "Enter" && !e.shiftKey) sendMessage();
}

function sendQuickMessage(text) {
  const input = document.getElementById("chatInput");
  if (input) { input.value = text; sendMessage(); }
}

/* ---------- RÉINITIALISER LA MÉMOIRE ---------- */
function resetBotMemory() {
  localStorage.removeItem(MEMORY_KEY);
  localStorage.removeItem(HISTORY_KEY);
  conversationHistory = [];
  showToast("🔄 Mémoire effacée — nouvelle conversation !");
}

/* ---------- INIT ---------- */
window.addEventListener("DOMContentLoaded", () => {
  const memory = loadMemory();
  const hasHistory = conversationHistory.length > 0;

  setTimeout(() => {
    if (hasHistory && memory.name) {
      addMessage(`Bon retour ${memory.name} ! 👋 Tu as des questions sur tes cultures aujourd'hui ?`, "bot");
    } else if (hasHistory) {
      addMessage("Bon retour ! Tu veux continuer où on en était, ou t'as une nouvelle question ?", "bot");
    } else {
      addMessage("Salut ! Je suis AgriBot 🌾\n\nJe suis là pour t'aider avec tes cultures, diagnostiquer tes plantes malades, calculer tes doses d'engrais — ou juste discuter.\n\nComment tu t'appelles et t'es dans quelle région ?", "bot");
    }

    setTimeout(() => {
      const messages = document.getElementById("chatMessages");
      if (!messages) return;

      const div = document.createElement("div");
      div.id = "quickSuggestions";
      div.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;padding:4px 0 4px 46px;";

      const suggestions = hasHistory
        ? ["Ma plante est malade 📸", "Dose d'engrais maïs", "Prix du marché", "Comment tu vas ?"]
        : ["Je suis à Cotonou", "J'ai envie de planter", "Ma plante est malade 📸", "Salut !"];

      suggestions.forEach(s => {
        const btn = document.createElement("button");
        btn.style.cssText = "background:var(--green-pale);color:var(--green-mid);border:1px solid var(--border);padding:5px 12px;border-radius:99px;font-size:0.78rem;font-family:inherit;cursor:pointer;transition:0.2s;white-space:nowrap;";
        btn.textContent = s;
        btn.onclick = () => { div.remove(); sendQuickMessage(s.replace(" 📸", "")); };
        div.appendChild(btn);
      });

      messages.appendChild(div);
      messages.scrollTop = messages.scrollHeight;
    }, 500);
  }, 400);
});
