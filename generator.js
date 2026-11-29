import {
  $,
  GROQ_API_KEY,
  toast,
  escapeHtml,
  hexToRgb,
  uid,
  canGenerateCarousel,
  incrementUsage,
  saveUserProject,
  showView,
  getAppState
} from "./app.js";

// Opcional: insira sua Access Key da API oficial do Unsplash para buscas ao vivo ilimitadas.
// Se ficar vazio, o sistema usa automaticamente o banco curado de fotos reais do Unsplash por tema.
const UNSPLASH_ACCESS_KEY = "";

// ==================== FONTES (30 OPÇÕES) ====================
const FONTS = [
  { value: "'Space Grotesk', sans-serif", name: "Space Grotesk" },
  { value: "'Inter', sans-serif", name: "Inter" },
  { value: "'Poppins', sans-serif", name: "Poppins" },
  { value: "'Montserrat', sans-serif", name: "Montserrat" },
  { value: "'Plus Jakarta Sans', sans-serif", name: "Plus Jakarta Sans" },
  { value: "'Bricolage Grotesque', sans-serif", name: "Bricolage Grotesque" },
  { value: "'Syne', sans-serif", name: "Syne" },
  { value: "'Outfit', sans-serif", name: "Outfit" },
  { value: "'Sora', sans-serif", name: "Sora" },
  { value: "'Manrope', sans-serif", name: "Manrope" },
  { value: "'DM Sans', sans-serif", name: "DM Sans" },
  { value: "'Work Sans', sans-serif", name: "Work Sans" },
  { value: "'Raleway', sans-serif", name: "Raleway" },
  { value: "'Rubik', sans-serif", name: "Rubik" },
  { value: "'Nunito', sans-serif", name: "Nunito" },
  { value: "'Josefin Sans', sans-serif", name: "Josefin Sans" },
  { value: "'Righteous', sans-serif", name: "Righteous" },
  { value: "'Bebas Neue', sans-serif", name: "Bebas Neue" },
  { value: "'Anton', sans-serif", name: "Anton" },
  { value: "'Oswald', sans-serif", name: "Oswald" },
  { value: "'Archivo Black', sans-serif", name: "Archivo Black" },
  { value: "'Bangers', cursive", name: "Bangers" },
  { value: "'Playfair Display', serif", name: "Playfair Display" },
  { value: "'Lora', serif", name: "Lora" },
  { value: "'Merriweather', serif", name: "Merriweather" },
  { value: "'Fraunces', serif", name: "Fraunces" },
  { value: "'DM Serif Display', serif", name: "DM Serif Display" },
  { value: "'Cormorant Garamond', serif", name: "Cormorant Garamond" },
  { value: "'Cinzel', serif", name: "Cinzel" },
  { value: "'Instrument Serif', serif", name: "Instrument Serif" }
];

// ==================== MODELOS DE COR (PRESETS) ====================
const PRESETS = {
  classico: {
    label: "Clássico",
    swatch: "linear-gradient(135deg,#555,#111)",
    corTitulo: "#ffffff",
    corTexto: "#f0f0f0",
    corIcone: "#ffffff",
    overlayTopColor: "#000000",
    overlayBottomColor: "#000000",
    overlayTopOpacity: 0.3,
    overlayBottomOpacity: 0.7,
    gradientOverlay: true
  },
  caramelo: {
    label: "Caramelo",
    swatch: "linear-gradient(135deg,#C98A4B,#4A2E1C)",
    corTitulo: "#ffffff",
    corTexto: "#FFF6E9",
    corIcone: "#D9A441",
    overlayTopColor: "#4A2E1C",
    overlayBottomColor: "#2E1D12",
    overlayTopOpacity: 0.35,
    overlayBottomOpacity: 0.85,
    gradientOverlay: true
  },
  escuro: {
    label: "Escuro",
    swatch: "linear-gradient(135deg,#222,#000)",
    corTitulo: "#ffffff",
    corTexto: "#e8e8e8",
    corIcone: "#ffffff",
    overlayTopColor: "#000000",
    overlayBottomColor: "#000000",
    overlayTopOpacity: 0.55,
    overlayBottomOpacity: 0.92,
    gradientOverlay: true
  },
  suave: {
    label: "Suave",
    swatch: "linear-gradient(135deg,rgba(0,0,0,0.2),rgba(0,0,0,0.5)),#C98A4B",
    corTitulo: "#ffffff",
    corTexto: "#ffffff",
    corIcone: "#ffffff",
    overlayTopColor: "#000000",
    overlayBottomColor: "#000000",
    overlayTopOpacity: 0.15,
    overlayBottomOpacity: 0.5,
    gradientOverlay: true
  },
  claro: {
    label: "Claro",
    swatch: "linear-gradient(135deg,#FAF7F2,#E8DBC8)",
    corTitulo: "#2E1D12",
    corTexto: "#4A2E1C",
    corIcone: "#A96B2E",
    overlayTopColor: "#FAF7F2",
    overlayBottomColor: "#F4ECDF",
    overlayTopOpacity: 0.55,
    overlayBottomOpacity: 0.92,
    gradientOverlay: true
  },
  menta: {
    label: "Menta",
    swatch: "linear-gradient(135deg,#1a3d3a,#0d1f1e)",
    corTitulo: "#ffffff",
    corTexto: "#e0f7f4",
    corIcone: "#7dd3c0",
    overlayTopColor: "#1a3d3a",
    overlayBottomColor: "#0d1f1e",
    overlayTopOpacity: 0.5,
    overlayBottomOpacity: 0.88,
    gradientOverlay: true
  },
  fogo: {
    label: "Fogo",
    swatch: "linear-gradient(135deg,#3d0f0f,#1a0505)",
    corTitulo: "#ffffff",
    corTexto: "#ffe8d6",
    corIcone: "#ffab6b",
    overlayTopColor: "#3d0f0f",
    overlayBottomColor: "#1a0505",
    overlayTopOpacity: 0.4,
    overlayBottomOpacity: 0.85,
    gradientOverlay: true
  },
  neve: {
    label: "Neve",
    swatch: "linear-gradient(135deg,#ffffff,#e8f0f8)",
    corTitulo: "#1a2332",
    corTexto: "#2c3e50",
    corIcone: "#4a6fa5",
    overlayTopColor: "#ffffff",
    overlayBottomColor: "#e8f0f8",
    overlayTopOpacity: 0.6,
    overlayBottomOpacity: 0.92,
    gradientOverlay: true
  }
};

// ==================== BANCO UNSPLASH POR CATEGORIA (FALLBACK SEM CHAVE) ====================
const UNSPLASH_BANK = {
  workspace: [
    "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=1080&q=80",
    "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1080&q=80",
    "https://images.unsplash.com/photo-1492724441997-5dc865305da7?auto=format&fit=crop&w=1080&q=80",
    "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1080&q=80"
  ],
  technology: [
    "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1080&q=80",
    "https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?auto=format&fit=crop&w=1080&q=80",
    "https://images.unsplash.com/photo-1513530534585-c7b1394c6d51?auto=format&fit=crop&w=1080&q=80",
    "https://images.unsplash.com/photo-1416339306562-f3d12fefd36f?auto=format&fit=crop&w=1080&q=80"
  ],
  business: [
    "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1080&q=80",
    "https://images.unsplash.com/photo-1525130413817-d45c1d127c42?auto=format&fit=crop&w=1080&q=80",
    "https://images.unsplash.com/photo-1521335629791-ce4aec67dd15?auto=format&fit=crop&w=1080&q=80",
    "https://images.unsplash.com/photo-1544633909-3de7702b9602?auto=format&fit=crop&w=1080&q=80"
  ],
  abstract: [
    "https://images.unsplash.com/photo-1573096108468-702f6014ef28?auto=format&fit=crop&w=1080&q=80",
    "https://images.unsplash.com/photo-1465146633011-14f8e0781093?auto=format&fit=crop&w=1080&q=80",
    "https://images.unsplash.com/photo-1546486610-e9fe4f1e6751?auto=format&fit=crop&w=1080&q=80",
    "https://images.unsplash.com/photo-1510588960070-8e3ebf81324c?auto=format&fit=crop&w=1080&q=80"
  ]
};

// ==================== CONFIGURAÇÃO PADRÃO ====================
const DEFAULT_CONFIG = {
  preset: "classico",
  bgMode: "unsplash", // 'unsplash' | 'custom' | 'gradient'
  bgAutoUnsplash: true,
  unsplashQuery: "",
  bgGradTop: "#C98A4B",
  bgGradBottom: "#2E1D12",
  bgGradAngle: 135,
  watermarkText: "",
  watermarkPos: "top-left",
  watermarkOpacity: 0.7,
  fontTitle: "'Space Grotesk', sans-serif",
  fontBody: "'Inter', sans-serif",
  titleSize: 21,
  bodySize: 14,
  letterSpacing: 0,
  titleTransform: "none",
  posStyle: "center",
  layoutType: "vertical",
  corTitulo: "#ffffff",
  corTexto: "#f0f0f0",
  corIcone: "#ffffff",
  overlayTopColor: "#000000",
  overlayBottomColor: "#000000",
  overlayTopOpacity: 0.3,
  overlayBottomOpacity: 0.7,
  gradientOverlay: true,
  iconAtivo: true,
  iconSize: 40,
  iconShadow: false,
  iconBg: false,
  textShadow: false,
  text3d: false,
  textUnderline: false,
  textGlow: false,
  textGlowColor: "#D9A441",
  textBoxBg: false,
  textBoxColor: "#000000",
  textBoxOpacity: 0.55,
  textFade: false
};

let config = { ...DEFAULT_CONFIG };
let slidesData = [];
let currentProjectId = null;
let currentProjectCreatedAt = null;
let customBgUrl = "";
let unsplashOffset = 0;
let autoSaveTimer = null;

// ==================== HELPERS DE UI ====================
function mostrarStatus(msg, tipo = "") {
  const el = $("status");
  if (!el) return;
  el.textContent = msg;
  el.className = "status " + tipo;
}

function scheduleAutoSave() {
  if (!currentProjectId || !slidesData.length) return;
  clearTimeout(autoSaveTimer);
  autoSaveTimer = setTimeout(async () => {
    try {
      await persistCurrentProject();
    } catch {
      // Silencioso em auto-save
    }
  }, 900);
}

function setBgModeUI(mode) {
  config.bgMode = mode;
  document.querySelectorAll("[data-bg-mode]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-bg-mode") === mode);
  });
  $("bgUnsplashPanel").style.display = mode === "unsplash" ? "flex" : "none";
  $("bgCustomPanel").style.display = mode === "custom" ? "flex" : "none";
  $("bgGradientPanel").style.display = mode === "gradient" ? "flex" : "none";
  if (slidesData.length) {
    renderPreview();
    scheduleAutoSave();
  }
}

function setWatermarkPosUI(pos) {
  config.watermarkPos = pos;
  document.querySelectorAll("[data-wm-pos]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-wm-pos") === pos);
  });
  if (slidesData.length) {
    renderPreview();
    scheduleAutoSave();
  }
}

function updateEffectSubpanels() {
  $("glowColorRow").style.display = config.textGlow ? "block" : "none";
  $("textBoxOptions").style.display = config.textBoxBg ? "block" : "none";
}

function updateFontPreviews() {
  $("fontTitlePreview").style.fontFamily = config.fontTitle;
  $("fontBodyPreview").style.fontFamily = config.fontBody;
}

// ==================== RESOLUÇÃO DE FUNDO UNSPLASH ====================
function pickFromBank(keyword, index = 0) {
  const kw = (keyword || "").toLowerCase();
  let category = "abstract";
  if (/code|tech|ai|app|software|dev|data|cyber|digital/.test(kw)) category = "technology";
  else if (/work|desk|office|study|produtiv|laptop|write/.test(kw)) category = "workspace";
  else if (/money|financ|market|sales|business|brand|growth|team/.test(kw)) category = "business";

  const list = UNSPLASH_BANK[category];
  return list[(index + unsplashOffset) % list.length];
}

async function fetchUnsplashPhoto(query, index = 0) {
  const cleanQuery = (query || "minimal abstract").trim();
  if (UNSPLASH_ACCESS_KEY) {
    try {
      const page = 1 + Math.floor(unsplashOffset / 5);
      const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(cleanQuery)}&per_page=10&page=${page}&orientation=squarish&client_id=${UNSPLASH_ACCESS_KEY}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (data.results && data.results.length) {
          const item = data.results[(index + unsplashOffset) % data.results.length];
          return item.urls?.regular || item.urls?.small;
        }
      }
    } catch {
      // Fallback para o banco curado
    }
  }
  return pickFromBank(cleanQuery, index);
}

// ==================== BUILDERS DE UI ====================
function buildFontSelects() {
  const optionsHtml = FONTS.map(
    (f) => `<option value="${f.value}" style="font-family:${f.value}">${f.name}</option>`
  ).join("");
  $("fontTitle").innerHTML = optionsHtml;
  $("fontBody").innerHTML = optionsHtml;

  $("fontTitle").addEventListener("change", () => {
    config.fontTitle = $("fontTitle").value;
    updateFontPreviews();
    if (slidesData.length) {
      renderPreview();
      scheduleAutoSave();
    }
  });

  $("fontBody").addEventListener("change", () => {
    config.fontBody = $("fontBody").value;
    updateFontPreviews();
    if (slidesData.length) {
      renderPreview();
      scheduleAutoSave();
    }
  });
}

function buildPresets() {
  const container = $("presetsRow");
  container.innerHTML = Object.entries(PRESETS)
    .map(
      ([key, p]) => `
      <button class="preset-btn${key === "classico" ? " active" : ""}" data-preset="${key}" type="button">
        <div class="preset-swatch" style="background:${p.swatch}"></div>
        <span>${p.label}</span>
      </button>`
    )
    .join("");

  container.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => applyPreset(btn.getAttribute("data-preset")));
  });
}

function applyPreset(key) {
  const preset = PRESETS[key];
  if (!preset) return;
  [
    "corTitulo",
    "corTexto",
    "corIcone",
    "overlayTopColor",
    "overlayBottomColor",
    "overlayTopOpacity",
    "overlayBottomOpacity",
    "gradientOverlay"
  ].forEach((k) => {
    if (preset[k] !== undefined) config[k] = preset[k];
  });
  config.preset = key;
  syncConfigToUI();
  if (slidesData.length) {
    renderPreview();
    scheduleAutoSave();
  }
  toast(`Modelo "${preset.label}" aplicado.`);
}

// ==================== BIND DE CONTROLES ====================
function bindSlider(id, key, suffix = "px", isFloat = false, multiplier = 1) {
  const el = $(id);
  const valEl = $(id + "Val");
  if (!el) return;
  const update = () => {
    const raw = isFloat ? parseFloat(el.value) : parseInt(el.value, 10);
    config[key] = raw;
    if (valEl) {
      const display = multiplier !== 1 ? Math.round(raw * multiplier) : raw;
      valEl.textContent = display + suffix;
    }
    if (slidesData.length) {
      renderPreview();
      scheduleAutoSave();
    }
  };
  el.addEventListener("input", update);
}

function bindColor(id, key) {
  const el = $(id);
  const hexEl = $(id + "Hex");
  if (!el) return;
  el.addEventListener("input", () => {
    config[key] = el.value;
    if (hexEl) hexEl.value = el.value.toUpperCase();
    if (slidesData.length) {
      renderPreview();
      scheduleAutoSave();
    }
  });
  if (hexEl) {
    hexEl.addEventListener("input", () => {
      let v = hexEl.value.trim();
      if (!v.startsWith("#")) v = "#" + v;
      if (/^#[0-9a-f]{6}$/i.test(v)) {
        el.value = v.toLowerCase();
        config[key] = el.value;
        if (slidesData.length) {
          renderPreview();
          scheduleAutoSave();
        }
      }
    });
  }
}

function bindToggle(id, key, onChange) {
  const el = $(id);
  if (!el) return;
  el.addEventListener("change", () => {
    config[key] = el.checked;
    if (onChange) onChange(el.checked);
    if (slidesData.length) {
      renderPreview();
      scheduleAutoSave();
    }
  });
}

function bindSelect(id, key) {
  const el = $(id);
  if (!el) return;
  el.addEventListener("change", () => {
    config[key] = el.value;
    if (slidesData.length) {
      renderPreview();
      scheduleAutoSave();
    }
  });
}

function syncConfigToUI() {
  setBgModeUI(config.bgMode || "unsplash");
  $("bgAutoUnsplash").checked = config.bgAutoUnsplash !== false;
  $("unsplashQuery").value = config.unsplashQuery || "";
  $("bgGradTop").value = config.bgGradTop;
  $("bgGradTopHex").value = config.bgGradTop.toUpperCase();
  $("bgGradBottom").value = config.bgGradBottom;
  $("bgGradBottomHex").value = config.bgGradBottom.toUpperCase();
  $("bgGradAngle").value = config.bgGradAngle;
  $("bgGradAngleVal").textContent = config.bgGradAngle + "°";

  $("watermarkText").value = config.watermarkText || "";
  document.querySelectorAll("[data-wm-pos]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-wm-pos") === config.watermarkPos);
  });
  $("watermarkOpacity").value = config.watermarkOpacity;
  $("watermarkOpacityVal").textContent = Math.round(config.watermarkOpacity * 100) + "%";

  $("fontTitle").value = config.fontTitle;
  $("fontBody").value = config.fontBody;
  $("titleSize").value = config.titleSize;
  $("titleSizeVal").textContent = config.titleSize + "px";
  $("bodySize").value = config.bodySize;
  $("bodySizeVal").textContent = config.bodySize + "px";
  $("letterSpacing").value = config.letterSpacing;
  $("letterSpacingVal").textContent = config.letterSpacing + "em";
  $("titleTransform").value = config.titleTransform;
  $("posStyle").value = config.posStyle;
  $("layoutType").value = config.layoutType;

  $("corTitulo").value = config.corTitulo;
  $("corTituloHex").value = config.corTitulo.toUpperCase();
  $("corTexto").value = config.corTexto;
  $("corTextoHex").value = config.corTexto.toUpperCase();
  $("corIcone").value = config.corIcone;
  $("corIconeHex").value = config.corIcone.toUpperCase();

  $("overlayTopColor").value = config.overlayTopColor;
  $("overlayBottomColor").value = config.overlayBottomColor;
  $("overlayTopOpacity").value = config.overlayTopOpacity;
  $("overlayTopOpacityVal").textContent = Math.round(config.overlayTopOpacity * 100) + "%";
  $("overlayBottomOpacity").value = config.overlayBottomOpacity;
  $("overlayBottomOpacityVal").textContent = Math.round(config.overlayBottomOpacity * 100) + "%";
  $("gradientOverlay").checked = config.gradientOverlay;

  $("iconToggle").checked = config.iconAtivo;
  $("iconSize").value = config.iconSize;
  $("iconSizeVal").textContent = config.iconSize + "px";
  $("iconShadow").checked = config.iconShadow;
  $("iconBg").checked = config.iconBg;

  $("textShadow").checked = config.textShadow;
  $("text3d").checked = config.text3d;
  $("textUnderline").checked = config.textUnderline;
  $("textGlow").checked = config.textGlow;
  $("textGlowColor").value = config.textGlowColor;
  $("textGlowColorHex").value = config.textGlowColor.toUpperCase();
  $("textBoxBg").checked = config.textBoxBg;
  $("textBoxColor").value = config.textBoxColor;
  $("textBoxColorHex").value = config.textBoxColor.toUpperCase();
  $("textBoxOpacity").value = config.textBoxOpacity;
  $("textBoxOpacityVal").textContent = Math.round(config.textBoxOpacity * 100) + "%";
  $("textFade").checked = config.textFade;

  updateEffectSubpanels();
  document.querySelectorAll(".preset-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.preset === config.preset);
  });
  updateFontPreviews();
}

// ==================== RENDERIZAÇÃO DE SLIDE ====================
function getBackgroundGradientCss(cfg) {
  return `linear-gradient(${cfg.bgGradAngle ?? 135}deg, ${cfg.bgGradTop || "#C98A4B"} 0%, ${cfg.bgGradBottom || "#2E1D12"} 100%)`;
}

export function buildSlideElement(slide, cfg, index, total, extraClass = "", overrideBg = "") {
  const slideEl = document.createElement("div");
  slideEl.className = "slide-preview" + (extraClass ? " " + extraClass : "");

  const gradFallback = getBackgroundGradientCss(cfg);
  const effectiveMode = cfg.bgMode || "unsplash";

  if (effectiveMode === "gradient") {
    slideEl.style.backgroundImage = gradFallback;
  } else if (effectiveMode === "custom") {
    const customSrc = overrideBg || customBgUrl;
    slideEl.style.backgroundImage = customSrc ? `url("${customSrc}"), ${gradFallback}` : gradFallback;
  } else {
    const slidePhoto = slide.bgUrl || overrideBg;
    slideEl.style.backgroundImage = slidePhoto ? `url("${slidePhoto}"), ${gradFallback}` : gradFallback;
  }

  const overlay = document.createElement("div");
  overlay.className = "slide-overlay";
  if (cfg.gradientOverlay) {
    overlay.style.background = `linear-gradient(180deg, rgba(${hexToRgb(cfg.overlayTopColor)},${cfg.overlayTopOpacity}) 0%, rgba(${hexToRgb(cfg.overlayBottomColor)},${cfg.overlayBottomOpacity}) 100%)`;
  } else {
    overlay.style.background = `rgba(${hexToRgb(cfg.overlayBottomColor)},${cfg.overlayBottomOpacity})`;
  }

  const content = document.createElement("div");
  content.className = "slide-content";
  if (cfg.layoutType === "vertical") {
    content.style.justifyContent =
      cfg.posStyle === "center" ? "center" : cfg.posStyle === "bottom" ? "flex-end" : "flex-start";
  } else {
    content.classList.add("layout-horizontal");
    if (cfg.layoutType === "icon-right") content.classList.add("icon-right");
  }

  const textBlock = document.createElement("div");
  textBlock.className = "slide-text-block";
  if (cfg.textBoxBg) {
    textBlock.classList.add("effect-box-bg");
    textBlock.style.backgroundColor = `rgba(${hexToRgb(cfg.textBoxColor || "#000000")}, ${cfg.textBoxOpacity ?? 0.55})`;
  }
  if (cfg.textFade) {
    textBlock.classList.add("effect-fade");
  }

  // ÍCONE
  if (cfg.iconAtivo && slide.iconeSvg) {
    const iconWrap = document.createElement("div");
    iconWrap.className = "slide-icon-wrap";
    iconWrap.style.width = cfg.iconSize + "px";
    iconWrap.style.height = cfg.iconSize + "px";
    iconWrap.style.color = cfg.corIcone;
    if (cfg.iconShadow) iconWrap.style.filter = "drop-shadow(0 4px 8px rgba(0,0,0,0.5))";
    if (cfg.iconBg) {
      iconWrap.style.background = "rgba(0,0,0,0.35)";
      iconWrap.style.borderRadius = "50%";
      iconWrap.style.padding = Math.round(cfg.iconSize * 0.22) + "px";
      iconWrap.style.boxSizing = "border-box";
    }
    iconWrap.innerHTML = slide.iconeSvg;
    const svgEl = iconWrap.querySelector("svg");
    if (svgEl) {
      svgEl.setAttribute("width", "100%");
      svgEl.setAttribute("height", "100%");
      svgEl.style.color = cfg.corIcone;
      svgEl.style.fill = "currentColor";
    }
    if (cfg.layoutType === "vertical") textBlock.appendChild(iconWrap);
    else content.appendChild(iconWrap);
  }

  // TÍTULO
  const tituloEl = document.createElement("div");
  tituloEl.className = "slide-title";
  tituloEl.textContent = slide.titulo || "";
  tituloEl.style.fontFamily = cfg.fontTitle;
  tituloEl.style.color = cfg.corTitulo;
  tituloEl.style.fontSize = cfg.titleSize + "px";
  tituloEl.style.letterSpacing = cfg.letterSpacing + "em";
  tituloEl.style.textTransform = cfg.titleTransform;
  if (cfg.textUnderline) tituloEl.classList.add("effect-underline");

  const titleShadows = [];
  if (cfg.text3d) {
    titleShadows.push(
      "1px 1px 0 rgba(0,0,0,0.45)",
      "2px 2px 0 rgba(0,0,0,0.35)",
      "3px 3px 0 rgba(0,0,0,0.25)",
      "4px 4px 10px rgba(0,0,0,0.45)"
    );
  } else if (cfg.textShadow) {
    titleShadows.push("0 2px 8px rgba(0,0,0,0.55)");
  }
  if (cfg.textGlow) {
    const gc = cfg.textGlowColor || "#D9A441";
    titleShadows.push(`0 0 10px ${gc}`, `0 0 22px ${gc}`);
  }
  if (titleShadows.length) tituloEl.style.textShadow = titleShadows.join(", ");
  textBlock.appendChild(tituloEl);

  // CORPO
  const corpoEl = document.createElement("div");
  corpoEl.className = "slide-body";
  corpoEl.textContent = slide.conteudo || "";
  corpoEl.style.fontFamily = cfg.fontBody;
  corpoEl.style.color = cfg.corTexto;
  corpoEl.style.fontSize = cfg.bodySize + "px";
  if (cfg.textShadow) corpoEl.style.textShadow = "0 1px 4px rgba(0,0,0,0.45)";
  textBlock.appendChild(corpoEl);

  content.appendChild(textBlock);

  // MARCA D'ÁGUA (@)
  const wmText = (cfg.watermarkText || "").trim();
  if (wmText) {
    const wmEl = document.createElement("div");
    wmEl.className = `slide-watermark wm-${cfg.watermarkPos || "top-left"}`;
    wmEl.textContent = wmText;
    wmEl.style.opacity = String(cfg.watermarkOpacity ?? 0.7);
    slideEl.appendChild(wmEl);
  }

  // NUMERAÇÃO
  const num = document.createElement("div");
  num.className = "slide-number";
  num.textContent = `${index + 1} / ${total}`;

  slideEl.appendChild(overlay);
  slideEl.appendChild(content);
  slideEl.appendChild(num);

  return slideEl;
}

function renderPreviewEmpty() {
  $("previewBox").innerHTML = `
    <div class="preview-empty">
      <div class="preview-empty-icon">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
      </div>
      <div class="preview-empty-title">Nenhum slide ainda</div>
      <div class="preview-empty-sub">Preencha o tema e clique em gerar para ver o carrossel com fotos e efeitos.</div>
    </div>`;
}

function renderPreview() {
  const box = $("previewBox");
  box.innerHTML = "";
  if (!slidesData.length) {
    renderPreviewEmpty();
    return;
  }
  slidesData.forEach((slide, i) => {
    const el = buildSlideElement(slide, config, i, slidesData.length);
    el.id = "slide-preview-" + i;
    box.appendChild(el);
  });
}

// ==================== GALERIA ====================
function renderGallery(projectsList) {
  const container = $("galleryContainer");
  if (!container) return;
  const list = projectsList || getAppState().projects || [];

  if (!list.length) {
    container.innerHTML = `
      <div class="gallery-empty">
        <div class="feat-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
        </div>
        <h2 style="font-family:'Space Grotesk';font-weight:700;color:var(--brown-deep)">Galeria vazia</h2>
        <p style="font-size:14px;color:var(--text-muted);max-width:340px;font-weight:500;line-height:1.5">Crie seu primeiro carrossel para ver todos os slides organizados aqui.</p>
      </div>`;
    return;
  }

  container.innerHTML = list
    .map((p) => {
      const cfg = { ...DEFAULT_CONFIG, ...(p.config || {}) };
      const slides = Array.isArray(p.slides) ? p.slides : [];
      const fallbackOverride = p.fundoThumb && !p.fundoThumb.startsWith("linear-gradient") ? p.fundoThumb : "";

      const slidesHtml = slides
        .map((slide, idx) => {
          const el = buildSlideElement(slide, cfg, idx, slides.length, "gallery-slide", fallbackOverride);
          return `
            <div class="gallery-slide-wrap" data-project="${escapeHtml(p.id)}">
              ${el.outerHTML}
              <div class="gallery-slide-meta">${escapeHtml(p.tema || "Sem título")} · ${idx + 1}/${slides.length}</div>
            </div>`;
        })
        .join("");

      return `
        <div class="gallery-project-group">
          <div class="gallery-project-title">
            ${escapeHtml(p.tema || "Sem título")}
            <span class="gallery-project-count">${slides.length} slides</span>
          </div>
          <div class="gallery-grid">${slidesHtml}</div>
        </div>`;
    })
    .join("");

  container.querySelectorAll(".gallery-slide-wrap").forEach((wrap) => {
    wrap.addEventListener("click", () => {
      const pid = wrap.getAttribute("data-project");
      const proj = list.find((item) => item.id === pid);
      if (proj) {
        showView("creator");
        openProject(proj);
      }
    });
  });
}

// ==================== ICONIFY & GROQ ====================
async function buscarIconeSvg(keyword) {
  if (!keyword || !keyword.trim()) return null;
  const kw = keyword.trim().toLowerCase().replace(/\s+/g, "-");
  try {
    const searchRes = await fetch(`https://api.iconify.design/search?query=${encodeURIComponent(kw)}&limit=1`);
    if (!searchRes.ok) return null;
    const data = await searchRes.json();
    if (!data.icons || !data.icons.length) return null;
    const iconId = data.icons[0];
    const svgRes = await fetch(`https://api.iconify.design/${iconId.replace(":", "/")}.svg`);
    if (!svgRes.ok) return null;
    return await svgRes.text();
  } catch {
    return null;
  }
}

async function gerarConteudoGroq(tema, qtd, limite, coverPrompt) {
  let coverInstr = "";
  if (coverPrompt && coverPrompt.trim()) {
    coverInstr = `\n\nCAPA ESPECIAL: o PRIMEIRO slide (índice 0) é uma CAPA com instruções: "${coverPrompt}". Título curto e impactante, conteúdo breve de introdução. O icone_keyword deve ser relacionado à capa. Os demais ${qtd - 1} slides seguem o tema principal normalmente.`;
  }

  const promptSistema =
    `Você é um especialista em criar conteúdo para carrosséis de Instagram.\n` +
    `Responda ESTRITAMENTE com um objeto JSON válido, sem markdown, sem comentários.\n` +
    `Estrutura obrigatória:\n` +
    `{"slides":[{"titulo":"Título curto (máx 60 caracteres)","conteudo":"Texto do corpo (máx ${limite} caracteres)","icone_keyword":"palavra-chave em inglês para ícone SVG (ex: 'rocket', 'target', 'lightbulb')","imagem_keyword":"palavra-chave em inglês para foto de fundo (ex: 'workspace', 'technology', 'business', 'minimal')"}]}\n` +
    `Gere exatamente ${qtd} slides sobre o tema "${tema}". Cada slide aborda um aspecto diferente.${coverInstr}`;

  const resposta = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + GROQ_API_KEY,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: promptSistema },
        { role: "user", content: "Gere o carrossel sobre: " + tema }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
      max_tokens: 2200
    })
  });

  if (!resposta.ok) {
    const err = await resposta.json().catch(() => ({}));
    throw new Error(err.error?.message || `Erro HTTP ${resposta.status}`);
  }

  const dados = await resposta.json();
  const conteudo = dados.choices?.[0]?.message?.content;
  if (!conteudo) throw new Error("Resposta vazia da API Groq.");

  let parsed;
  try {
    parsed = JSON.parse(conteudo);
  } catch {
    throw new Error("A IA não retornou JSON válido.");
  }

  if (!parsed.slides || !Array.isArray(parsed.slides)) {
    throw new Error('Estrutura JSON inesperada: falta "slides".');
  }
  return parsed.slides;
}

// ==================== SALVAMENTO & CARREGAMENTO DE PROJETO ====================
function computeProjectThumb() {
  if (config.bgMode === "gradient") return getBackgroundGradientCss(config);
  if (config.bgMode === "custom" && customBgUrl) return customBgUrl;
  const firstSlideBg = slidesData[0]?.bgUrl;
  return firstSlideBg || getBackgroundGradientCss(config);
}

async function persistCurrentProject() {
  const tema = $("tema").value.trim() || "Carrossel sem título";
  const coverPrompt = $("coverPrompt").value.trim();
  const limiteChars = Math.max(50, Math.min(500, parseInt($("limiteChars").value, 10) || 120));

  const project = {
    id: currentProjectId || uid(),
    tema,
    coverPrompt,
    limiteChars,
    config: { ...config },
    customBgUrl: config.bgMode === "custom" ? customBgUrl : "",
    fundoThumb: computeProjectThumb(),
    slides: slidesData.map((s) => ({
      titulo: s.titulo || "",
      conteudo: s.conteudo || "",
      iconeSvg: s.iconeSvg || null,
      icone_keyword: s.icone_keyword || "",
      imagem_keyword: s.imagem_keyword || "",
      bgUrl: s.bgUrl || ""
    })),
    createdAt: currentProjectCreatedAt || Date.now()
  };

  const saved = await saveUserProject(project);
  currentProjectId = saved.id;
  currentProjectCreatedAt = saved.createdAt;
  return saved;
}

function resetCreator() {
  $("tema").value = "";
  $("coverPrompt").value = "";
  $("qtdSlides").value = 3;
  $("limiteChars").value = 120;
  $("bgUrl").value = "";
  $("bgFile").value = "";
  $("bgBase64").value = "";
  $("bgUploadLabel").textContent = "Enviar do dispositivo";
  mostrarStatus("");
  slidesData = [];
  currentProjectId = null;
  currentProjectCreatedAt = null;
  customBgUrl = "";
  config = { ...DEFAULT_CONFIG };
  syncConfigToUI();
  renderPreviewEmpty();
  $("btnExportarTodos").disabled = true;
  $("btnExportarZip").disabled = true;
}

function openProject(project) {
  resetCreator();
  currentProjectId = project.id;
  currentProjectCreatedAt = project.createdAt || Date.now();
  $("tema").value = project.tema || "";
  $("coverPrompt").value = project.coverPrompt || "";
  $("qtdSlides").value = Array.isArray(project.slides) ? project.slides.length : 3;
  $("limiteChars").value = project.limiteChars || 120;

  config = { ...DEFAULT_CONFIG, ...(project.config || {}) };
  customBgUrl = project.customBgUrl || "";
  if (customBgUrl.startsWith("data:")) {
    $("bgBase64").value = customBgUrl;
    $("bgUploadLabel").textContent = "Imagem carregada";
  } else if (customBgUrl) {
    $("bgUrl").value = customBgUrl;
  }

  syncConfigToUI();
  slidesData = (project.slides || []).map((s) => ({ ...s }));
  renderPreview();
  $("btnExportarTodos").disabled = !slidesData.length;
  $("btnExportarZip").disabled = !slidesData.length;
  mostrarStatus("Projeto carregado da nuvem.", "success");
}

// ==================== GERAR CARROSSEL ====================
$("btnGerar").addEventListener("click", async () => {
  const tema = $("tema").value.trim();
  const coverPrompt = $("coverPrompt").value.trim();
  const qtd = Math.max(1, Math.min(10, parseInt($("qtdSlides").value, 10) || 3));
  const limite = Math.max(50, Math.min(500, parseInt($("limiteChars").value, 10) || 120));

  if (!tema) {
    mostrarStatus("Digite um tema para o carrossel.", "error");
    return;
  }

  if (!canGenerateCarousel()) return;

  $("btnGerar").disabled = true;
  $("btnExportarTodos").disabled = true;
  $("btnExportarZip").disabled = true;
  mostrarStatus("Gerando textos com IA...");
  $("previewBox").innerHTML = `<div class="preview-empty"><div class="preview-empty-title">Gerando slides com IA...</div></div>`;

  try {
    const slides = await gerarConteudoGroq(tema, qtd, limite, coverPrompt);
    if (!slides.length) throw new Error("A IA não retornou slides.");

    if (config.iconAtivo) {
      mostrarStatus("Buscando ícones SVG...");
      for (const s of slides) {
        s.iconeSvg = await buscarIconeSvg(s.icone_keyword);
      }
    } else {
      slides.forEach((s) => {
        s.iconeSvg = null;
      });
    }

    if (config.bgMode === "unsplash" && config.bgAutoUnsplash) {
      mostrarStatus("Buscando fotos no Unsplash...");
      const extraQuery = ($("unsplashQuery").value || "").trim();
      for (let i = 0; i < slides.length; i++) {
        const s = slides[i];
        const query = extraQuery || s.imagem_keyword || tema;
        s.bgUrl = await fetchUnsplashPhoto(query, i);
      }
    }

    slidesData = slides;
    currentProjectId = null;
    currentProjectCreatedAt = null;
    renderPreview();

    mostrarStatus("Salvando na nuvem...");
    await incrementUsage();
    await persistCurrentProject();

    mostrarStatus(`${slidesData.length} slides gerados e salvos!`, "success");
    $("btnExportarTodos").disabled = false;
    $("btnExportarZip").disabled = false;
    toast("Carrossel gerado e salvo na nuvem.");
  } catch (err) {
    console.error("Erro na geração:", err);
    mostrarStatus("Erro: " + err.message, "error");
    $("previewBox").innerHTML = `<div class="preview-empty"><div class="preview-empty-title">Falha na geração</div><div class="preview-empty-sub">${escapeHtml(err.message)}</div></div>`;
  } finally {
    $("btnGerar").disabled = false;
  }
});

// ==================== EVENTOS DE FUNDO & MARCA D'ÁGUA ====================
document.querySelectorAll("[data-bg-mode]").forEach((btn) => {
  btn.addEventListener("click", () => setBgModeUI(btn.getAttribute("data-bg-mode")));
});

$("btnRefreshUnsplash").addEventListener("click", async () => {
  unsplashOffset += 1;
  if (!slidesData.length) {
    toast("Gere um carrossel primeiro para trocar as fotos.");
    return;
  }
  const extraQuery = ($("unsplashQuery").value || "").trim();
  mostrarStatus("Atualizando fotos do Unsplash...");
  for (let i = 0; i < slidesData.length; i++) {
    const s = slidesData[i];
    const query = extraQuery || s.imagem_keyword || $("tema").value.trim();
    s.bgUrl = await fetchUnsplashPhoto(query, i);
  }
  renderPreview();
  scheduleAutoSave();
  mostrarStatus("Fotos atualizadas!", "success");
});

$("unsplashQuery").addEventListener("input", () => {
  config.unsplashQuery = $("unsplashQuery").value;
});

$("bgFile").addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    customBgUrl = ev.target.result;
    $("bgBase64").value = customBgUrl;
    $("bgUrl").value = "";
    $("bgUploadLabel").textContent = file.name;
    if (slidesData.length) {
      renderPreview();
      scheduleAutoSave();
    }
  };
  reader.readAsDataURL(file);
});

$("bgUrl").addEventListener("input", () => {
  const v = $("bgUrl").value.trim();
  if (v) {
    customBgUrl = v;
    $("bgBase64").value = "";
    $("bgUploadLabel").textContent = "Enviar do dispositivo";
    if (slidesData.length) {
      renderPreview();
      scheduleAutoSave();
    }
  }
});

$("btnClearBg").addEventListener("click", () => {
  customBgUrl = "";
  $("bgUrl").value = "";
  $("bgFile").value = "";
  $("bgBase64").value = "";
  $("bgUploadLabel").textContent = "Enviar do dispositivo";
  if (slidesData.length) {
    renderPreview();
    scheduleAutoSave();
  }
});

$("watermarkText").addEventListener("input", () => {
  config.watermarkText = $("watermarkText").value;
  if (slidesData.length) {
    renderPreview();
    scheduleAutoSave();
  }
});

document.querySelectorAll("[data-wm-pos]").forEach((btn) => {
  btn.addEventListener("click", () => setWatermarkPosUI(btn.getAttribute("data-wm-pos")));
});

// ==================== EXPORTAÇÃO PNG & ZIP ====================
async function capturarSlide(i) {
  const el = $("slide-preview-" + i);
  if (!el) return null;
  return await html2canvas(el, {
    scale: 2,
    useCORS: true,
    backgroundColor: null,
    allowTaint: false
  });
}

$("btnExportarTodos").addEventListener("click", async () => {
  if (!slidesData.length) return;
  $("btnExportarTodos").disabled = true;
  mostrarStatus("Exportando imagens PNG...");
  try {
    for (let i = 0; i < slidesData.length; i++) {
      const canvas = await capturarSlide(i);
      if (!canvas) continue;
      const link = document.createElement("a");
      link.download = `swipelab_slide_${i + 1}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      await new Promise((r) => setTimeout(r, 300));
    }
    mostrarStatus("PNGs exportados com sucesso!", "success");
  } catch (err) {
    mostrarStatus("Erro ao exportar: " + err.message, "error");
  } finally {
    $("btnExportarTodos").disabled = false;
  }
});

$("btnExportarZip").addEventListener("click", async () => {
  if (!slidesData.length) return;
  $("btnExportarZip").disabled = true;
  mostrarStatus("Gerando pacote ZIP...");
  try {
    const zip = new JSZip();
    for (let i = 0; i < slidesData.length; i++) {
      const canvas = await capturarSlide(i);
      if (!canvas) continue;
      const dataUrl = canvas.toDataURL("image/png");
      zip.file(`slide_${String(i + 1).padStart(2, "0")}.png`, dataUrl.split(",")[1], {
        base64: true
      });
    }
    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = `swipelab_carrossel_${Date.now()}.zip`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
    mostrarStatus("ZIP exportado com sucesso!", "success");
  } catch (err) {
    mostrarStatus("Erro no ZIP: " + err.message, "error");
  } finally {
    $("btnExportarZip").disabled = false;
  }
});

// ==================== EVENTOS GLOBAIS DO APP ====================
window.addEventListener("swipelab:reset-creator", () => resetCreator());
window.addEventListener("swipelab:open-project", (e) => {
  if (e.detail?.project) openProject(e.detail.project);
});
window.addEventListener("swipelab:render-gallery", (e) => {
  renderGallery(e.detail?.projects || []);
});

// ==================== INICIALIZAÇÃO DO GERADOR ====================
buildFontSelects();
buildPresets();

bindSlider("titleSize", "titleSize", "px");
bindSlider("bodySize", "bodySize", "px");
bindSlider("letterSpacing", "letterSpacing", "em", true);
bindSlider("iconSize", "iconSize", "px");
bindSlider("bgGradAngle", "bgGradAngle", "°");
bindSlider("watermarkOpacity", "watermarkOpacity", "%", true, 100);
bindSlider("overlayTopOpacity", "overlayTopOpacity", "%", true, 100);
bindSlider("overlayBottomOpacity", "overlayBottomOpacity", "%", true, 100);
bindSlider("textBoxOpacity", "textBoxOpacity", "%", true, 100);

bindSelect("titleTransform", "titleTransform");
bindSelect("posStyle", "posStyle");
bindSelect("layoutType", "layoutType");

bindColor("bgGradTop", "bgGradTop");
bindColor("bgGradBottom", "bgGradBottom");
bindColor("corTitulo", "corTitulo");
bindColor("corTexto", "corTexto");
bindColor("corIcone", "corIcone");
bindColor("overlayTopColor", "overlayTopColor");
bindColor("overlayBottomColor", "overlayBottomColor");
bindColor("textGlowColor", "textGlowColor");
bindColor("textBoxColor", "textBoxColor");

bindToggle("bgAutoUnsplash", "bgAutoUnsplash");
bindToggle("gradientOverlay", "gradientOverlay");
bindToggle("iconToggle", "iconAtivo");
bindToggle("iconShadow", "iconShadow");
bindToggle("iconBg", "iconBg");
bindToggle("textShadow", "textShadow");
bindToggle("text3d", "text3d");
bindToggle("textUnderline", "textUnderline");
bindToggle("textGlow", "textGlow", updateEffectSubpanels);
bindToggle("textBoxBg", "textBoxBg", updateEffectSubpanels);
bindToggle("textFade", "textFade");

syncConfigToUI();
renderPreviewEmpty();