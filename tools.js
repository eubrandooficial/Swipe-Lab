import {
  $,
  GROQ_API_KEY,
  toast,
  escapeHtml,
  hasPlanAccess,
  openCheckoutModal,
  openUpgradeModal,
  getAppState
} from "./app.js";

// ==================== CONTROLE DE BLOQUEIO POR PLANO ====================
function refreshToolsLocks() {
  const canTitles = hasPlanAccess("flow");
  const canTags = hasPlanAccess("prime");

  const titlesLock = $("toolsTitlesLock");
  const tagsLock = $("toolsTagsLock");

  if (titlesLock) titlesLock.style.display = canTitles ? "none" : "flex";
  if (tagsLock) tagsLock.style.display = canTags ? "none" : "flex";
}

window.addEventListener("swipelab:refresh-tools", refreshToolsLocks);
window.addEventListener("swipelab:user-updated", refreshToolsLocks);

// ==================== HELPER DE CÓPIA & GROQ ====================
async function copyText(text, successMsg = "Copiado para a área de transferência!") {
  try {
    await navigator.clipboard.writeText(text);
    toast(successMsg);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    toast(successMsg);
  }
}

async function callGroqJson(systemPrompt, userPrompt, maxTokens = 900) {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + GROQ_API_KEY,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.75,
      max_tokens: maxTokens
    })
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Erro HTTP ${res.status}`);
  }

  const data = await res.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error("Resposta vazia da IA.");
  return JSON.parse(content);
}

// ==================== 1. GERADOR DE TÍTULOS (FLOW & PRIME) ====================
async function handleGenerateTitles() {
  const { userData } = getAppState();
  if (userData?.banned) return;

  if (!hasPlanAccess("flow")) {
    openUpgradeModal(
      "Desbloqueie o Gerador de Títulos",
      "Crie 5 ganchos de alta retenção por tema com os planos FLOW ou PRIME."
    );
    return;
  }

  const topic = $("toolTitleTopic").value.trim();
  const statusEl = $("toolTitlesStatus");
  const outputEl = $("toolTitlesOutput");

  if (!topic) {
    statusEl.textContent = "Digite um tema para gerar os títulos.";
    statusEl.className = "tool-status error";
    return;
  }

  const btn = $("btnGenerateTitles");
  btn.disabled = true;
  statusEl.textContent = "Gerando 5 títulos magnéticos...";
  statusEl.className = "tool-status";
  outputEl.innerHTML = "";

  try {
    const systemPrompt =
      `Você é um especialista em copywriting e ganchos virais para capas de carrossel no Instagram.\n` +
      `Responda ESTRITAMENTE com um JSON válido no formato:\n` +
      `{"titles":["Título 1","Título 2","Título 3","Título 4","Título 5"]}\n` +
      `Crie exatamente 5 opções variadas (curiosidade, lista prática, erro comum, contraste e método direto), em português do Brasil, curtas e impactantes (máx 75 caracteres cada), sem emojis.`;

    const parsed = await callGroqJson(systemPrompt, `Tema do carrossel: ${topic}`);
    const titles = Array.isArray(parsed.titles) ? parsed.titles.slice(0, 5) : [];

    if (!titles.length) throw new Error("Não foi possível gerar os títulos.");

    outputEl.innerHTML = titles
      .map(
        (title, idx) => `
        <div class="tool-result-item">
          <span>${escapeHtml(title)}</span>
          <button class="btn-copy-small" data-copy-title-idx="${idx}" type="button">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
            Copiar
          </button>
        </div>`
      )
      .join("");

    outputEl.querySelectorAll("[data-copy-title-idx]").forEach((copyBtn) => {
      copyBtn.addEventListener("click", () => {
        const i = Number(copyBtn.getAttribute("data-copy-title-idx"));
        copyText(titles[i], "Título copiado!");
      });
    });

    statusEl.textContent = "5 opções prontas para usar na capa.";
  } catch (err) {
    console.error("Erro no gerador de títulos:", err);
    statusEl.textContent = "Erro: " + err.message;
    statusEl.className = "tool-status error";
  } finally {
    btn.disabled = false;
  }
}

$("btnGenerateTitles").addEventListener("click", handleGenerateTitles);
$("toolTitleTopic").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    handleGenerateTitles();
  }
});

$("btnUpgradeFromTitles").addEventListener("click", () => {
  openCheckoutModal("flow");
});

// ==================== 2. GERADOR DE TAGS (# E TAGS SEPARADAS - PRIME) ====================
let lastHashtagsText = "";
let lastPlainTagsText = "";

async function handleGenerateTags() {
  const { userData } = getAppState();
  if (userData?.banned) return;

  if (!hasPlanAccess("prime")) {
    openUpgradeModal(
      "Desbloqueie o Gerador de Tags PRIME",
      "Gere listas completas de hashtags (#) e tags de alcance prontas para copiar no plano PRIME."
    );
    return;
  }

  const topic = $("toolTagsTopic").value.trim();
  const statusEl = $("toolTagsStatus");
  const wrapEl = $("toolTagsResultsWrap");

  if (!topic) {
    statusEl.textContent = "Digite um tema ou título para gerar as tags.";
    statusEl.className = "tool-status error";
    return;
  }

  const btn = $("btnGenerateTags");
  btn.disabled = true;
  statusEl.textContent = "Gerando hashtags e tags estratégicas...";
  statusEl.className = "tool-status";
  wrapEl.style.display = "none";

  try {
    const systemPrompt =
      `Você é um especialista em SEO social e alcance orgânico para Instagram, TikTok e LinkedIn.\n` +
      `Responda ESTRITAMENTE com um JSON válido no formato:\n` +
      `{"hashtags":["#exemplo1","#exemplo2"],"tags":["exemplo 1","exemplo 2"]}\n` +
      `Gere 15 hashtags relevantes (com # e sem espaços) em "hashtags", e 15 tags/palavras-chave de busca (SEM # e separadas naturalmente) em "tags", em português do Brasil, relacionadas ao tema.`;

    const parsed = await callGroqJson(systemPrompt, `Tema ou título: ${topic}`, 1000);

    const rawHashtags = Array.isArray(parsed.hashtags) ? parsed.hashtags : [];
    const rawTags = Array.isArray(parsed.tags) ? parsed.tags : [];

    const cleanHashtags = rawHashtags
      .map((t) => String(t).trim().replace(/\s+/g, ""))
      .filter(Boolean)
      .map((t) => (t.startsWith("#") ? t : "#" + t));

    const cleanTags = rawTags
      .map((t) => String(t).trim().replace(/^#+/, ""))
      .filter(Boolean);

    if (!cleanHashtags.length && !cleanTags.length) {
      throw new Error("Não foi possível gerar as tags.");
    }

    lastHashtagsText = cleanHashtags.join(" ");
    lastPlainTagsText = cleanTags.join(", ");

    $("toolHashtagsOutput").textContent = lastHashtagsText;
    $("toolPlainTagsOutput").textContent = lastPlainTagsText;

    wrapEl.style.display = "flex";
    statusEl.textContent = "Hashtags e tags geradas com sucesso.";
  } catch (err) {
    console.error("Erro no gerador de tags:", err);
    statusEl.textContent = "Erro: " + err.message;
    statusEl.className = "tool-status error";
  } finally {
    btn.disabled = false;
  }
}

$("btnGenerateTags").addEventListener("click", handleGenerateTags);
$("toolTagsTopic").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    handleGenerateTags();
  }
});

$("btnCopyHashtags").addEventListener("click", () => {
  if (lastHashtagsText) copyText(lastHashtagsText, "Hashtags copiadas!");
});

$("btnCopyPlainTags").addEventListener("click", () => {
  if (lastPlainTagsText) copyText(lastPlainTagsText, "Tags copiadas!");
});

$("btnUpgradeFromTags").addEventListener("click", () => {
  openCheckoutModal("prime");
});

// Inicializar estado dos bloqueios
refreshToolsLocks();