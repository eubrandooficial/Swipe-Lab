import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getDatabase,
  ref,
  get,
  set,
  update,
  remove,
  onValue,
  off
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";

// ==================== CONFIGURAÇÃO FIREBASE ====================
const firebaseConfig = {
  apiKey: "AIzaSyBSEsThVQHmJGx-RHEK7kZbmoPYNVdWMfc",
  authDomain: "swipe-lab-gg.firebaseapp.com",
  databaseURL: "https://swipe-lab-gg-default-rtdb.firebaseio.com",
  projectId: "swipe-lab-gg",
  storageBucket: "swipe-lab-gg.firebasestorage.app",
  messagingSenderId: "712110168140",
  appId: "1:712110168140:web:4a3294cbd7594aa309bce9"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
const googleProvider = new GoogleAuthProvider();

// ==================== CONSTANTES GLOBAIS ====================
export const GROQ_API_KEY = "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";
export const PIX_KEY = "00020126580014BR.GOV.BCB.PIX0136a4bcaf20-96b3-4bd8-a79a-cc411a30c35d52040000530398654049.995802BR5925Arthur Gabriel dos Santos6009SAO PAULO62140510w7qRHn7xmX63042358";

export const PLANS = {
  free: { key: "free", name: "Gratuito", limit: 2, price: 0 },
  flow: { key: "flow", name: "FLOW", limit: 10, price: 9.90 },
  prime: { key: "prime", name: "PRIME", limit: 20, price: 18.99 }
};

const BUILTIN_COUPONS = {
  SWIPE10: 10,
  FLOW15: 15,
  PRIME20: 20
};

// ==================== HELPERS ====================
export const $ = (id) => document.getElementById(id);

export function toast(msg, isError = false) {
  const t = $("toast");
  if (!t) return;
  t.textContent = msg;
  t.className = "toast show" + (isError ? " error" : "");
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove("show"), 3200);
}

export function escapeHtml(str) {
  const d = document.createElement("div");
  d.textContent = str == null ? "" : String(str);
  return d.innerHTML;
}

export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function hexToRgb(hex) {
  const clean = (hex || "#000000").replace("#", "").trim();
  const full = clean.length === 3
    ? clean.split("").map((c) => c + c).join("")
    : clean.padEnd(6, "0");
  const r = parseInt(full.substring(0, 2), 16) || 0;
  const g = parseInt(full.substring(2, 4), 16) || 0;
  const b = parseInt(full.substring(4, 6), 16) || 0;
  return `${r},${g},${b}`;
}

export function formatBRL(value) {
  return Number(value || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

export function getCurrentMonthKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export function emitEvent(name, detail = {}) {
  window.dispatchEvent(new CustomEvent(name, { detail }));
}

// ==================== ESTADO DA APLICAÇÃO ====================
let currentUser = null;
let currentUserData = null;
let userProjects = [];
let currentView = "dashboard";

let userListenerRef = null;
let projectsListenerRef = null;

// Estado do Checkout
let checkoutState = {
  planKey: "flow",
  originalPrice: 9.90,
  discountPercent: 0,
  couponCode: "",
  finalPrice: 9.90,
  proofBase64: ""
};

export function getAppState() {
  return {
    user: currentUser,
    userData: currentUserData,
    projects: userProjects,
    currentView
  };
}

export function getUserPlanInfo() {
  const planKey = currentUserData?.plan && PLANS[currentUserData.plan]
    ? currentUserData.plan
    : "free";
  const plan = PLANS[planKey];
  const monthKey = getCurrentMonthKey();
  const used = currentUserData?.usageMonth === monthKey
    ? Number(currentUserData?.generationsUsed || 0)
    : 0;
  return {
    planKey,
    plan,
    used,
    limit: plan.limit,
    remaining: Math.max(0, plan.limit - used),
    hasPendingPayment: Boolean(currentUserData?.pendingPaymentId)
  };
}

export function hasPlanAccess(requiredPlan) {
  const { planKey } = getUserPlanInfo();
  if (requiredPlan === "flow") return planKey === "flow" || planKey === "prime";
  if (requiredPlan === "prime") return planKey === "prime";
  return true;
}

// ==================== NAVEGAÇÃO DE TELAS ====================
function showLanding() {
  $("landing").style.display = "flex";
  $("auth-screen").classList.remove("active");
  $("app-screen").classList.remove("active");
}

function showAuth() {
  $("landing").style.display = "none";
  $("auth-screen").classList.add("active");
  $("app-screen").classList.remove("active");
  $("authMsg").textContent = "";
}

function showApp() {
  $("landing").style.display = "none";
  $("auth-screen").classList.remove("active");
  $("app-screen").classList.add("active");
  showView("dashboard");
}

export function showView(view) {
  currentView = view;
  const views = {
    dashboard: "viewDashboard",
    creator: "viewCreator",
    gallery: "viewGallery",
    tools: "viewTools",
    plans: "viewPlans"
  };
  const navs = {
    dashboard: "navDashboard",
    creator: "navNew",
    gallery: "navGallery",
    tools: "navTools",
    plans: "navPlans"
  };

  Object.entries(views).forEach(([k, id]) => {
    const el = $(id);
    if (el) el.style.display = k === view ? "block" : "none";
  });
  Object.entries(navs).forEach(([k, id]) => {
    const el = $(id);
    if (el) el.classList.toggle("active", k === view);
  });

  if (view === "dashboard") renderDashboard();
  if (view === "plans") renderPlansView();
  if (view === "gallery") emitEvent("swipelab:render-gallery", { projects: userProjects });
  if (view === "tools") emitEvent("swipelab:refresh-tools", getUserPlanInfo());
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ==================== AUTH GOOGLE & PERFIL RTDB ====================
async function ensureUserProfile(user) {
  const userRef = ref(db, `users/${user.uid}`);
  const snap = await get(userRef);
  const monthKey = getCurrentMonthKey();

  if (!snap.exists()) {
    const initialProfile = {
      uid: user.uid,
      email: user.email || "",
      displayName: user.displayName || "Criador",
      photoURL: user.photoURL || "",
      plan: "free",
      usageMonth: monthKey,
      generationsUsed: 0,
      banned: false,
      pendingPaymentId: null,
      createdAt: Date.now(),
      lastLoginAt: Date.now()
    };
    await set(userRef, initialProfile);
    return initialProfile;
  }

  const data = snap.val();
  const updates = {
    lastLoginAt: Date.now(),
    email: user.email || data.email || "",
    displayName: user.displayName || data.displayName || "Criador",
    photoURL: user.photoURL || data.photoURL || ""
  };

  if (data.usageMonth !== monthKey) {
    updates.usageMonth = monthKey;
    updates.generationsUsed = 0;
  }

  await update(userRef, updates);
  return { ...data, ...updates };
}

function attachRealtimeListeners(user) {
  detachRealtimeListeners();

  userListenerRef = ref(db, `users/${user.uid}`);
  onValue(userListenerRef, (snapshot) => {
    if (!snapshot.exists()) return;
    currentUserData = snapshot.val();

    if (currentUserData.banned) {
      $("modalBanned").style.display = "flex";
    } else {
      $("modalBanned").style.display = "none";
    }

    updateHeaderAndBadges();
    renderPlansView();
    emitEvent("swipelab:user-updated", getUserPlanInfo());
    emitEvent("swipelab:refresh-tools", getUserPlanInfo());
  });

  projectsListenerRef = ref(db, `projects/${user.uid}`);
  onValue(projectsListenerRef, (snapshot) => {
    const raw = snapshot.val() || {};
    userProjects = Object.values(raw).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    if (currentView === "dashboard") renderDashboard();
    if (currentView === "gallery") emitEvent("swipelab:render-gallery", { projects: userProjects });
  });
}

function detachRealtimeListeners() {
  if (userListenerRef) {
    off(userListenerRef);
    userListenerRef = null;
  }
  if (projectsListenerRef) {
    off(projectsListenerRef);
    projectsListenerRef = null;
  }
}

$("btnGoogleAuth").addEventListener("click", async () => {
  const btn = $("btnGoogleAuth");
  const msg = $("authMsg");
  btn.disabled = true;
  msg.textContent = "Conectando com o Google...";
  msg.className = "auth-msg";

  try {
    await signInWithPopup(auth, googleProvider);
    toast("Login realizado com sucesso.");
  } catch (err) {
    console.error("Erro no login Google:", err);
    msg.className = "auth-msg error";
    if (err.code === "auth/popup-closed-by-user") {
      msg.textContent = "Login cancelado. Tente novamente.";
    } else if (err.code === "auth/popup-blocked") {
      msg.textContent = "Pop-up bloqueado pelo navegador. Permita pop-ups para continuar.";
    } else {
      msg.textContent = "Não foi possível entrar com o Google. Verifique sua conexão.";
    }
  } finally {
    btn.disabled = false;
  }
});

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    detachRealtimeListeners();
    currentUser = null;
    currentUserData = null;
    userProjects = [];
    $("modalBanned").style.display = "none";
    showLanding();
    return;
  }

  currentUser = user;
  try {
    currentUserData = await ensureUserProfile(user);
    updateHeaderAndBadges();
    attachRealtimeListeners(user);
    showApp();
  } catch (err) {
    console.error("Erro ao carregar perfil:", err);
    toast("Erro ao conectar ao banco de dados.", true);
  }
});

// ==================== UI DE PLANOS E USO ====================
function updateHeaderAndBadges() {
  if (!currentUser) return;
  const info = getUserPlanInfo();

  $("userEmailDisplay").textContent = currentUser.displayName || currentUser.email || "";
  const avatarEl = $("userAvatar");
  if (currentUser.photoURL) {
    avatarEl.src = currentUser.photoURL;
    avatarEl.style.display = "block";
  } else {
    avatarEl.style.display = "none";
  }

  $("headerPlanName").textContent = info.plan.name;
  $("headerPlanUsage").textContent = `${info.used}/${info.limit}`;
  $("creatorUsageBadge").textContent = `${info.used}/${info.limit} usadas`;

  const dashSummary = $("dashUsageSummary");
  if (dashSummary) {
    dashSummary.textContent = `Plano ${info.plan.name} · ${info.used} de ${info.limit} gerações usadas neste mês`;
  }

  const showPending = info.hasPendingPayment;
  $("dashPendingBanner").style.display = showPending ? "flex" : "none";
  $("plansPendingBanner").style.display = showPending ? "flex" : "none";
}

function renderPlansView() {
  const info = getUserPlanInfo();
  document.querySelectorAll("[data-plan-card]").forEach((card) => {
    const key = card.getAttribute("data-plan-card");
    card.classList.toggle("current-plan", key === info.planKey);
  });

  document.querySelectorAll("[data-select-plan]").forEach((btn) => {
    const key = btn.getAttribute("data-select-plan");
    if (key === info.planKey) {
      btn.textContent = "Plano atual";
      btn.disabled = true;
    } else {
      btn.textContent = `Assinar ${PLANS[key].name}`;
      btn.disabled = false;
    }
  });

  const freeBtn = $("btnPlanFreeStatus");
  if (freeBtn) {
    freeBtn.textContent = info.planKey === "free" ? "Plano atual" : "Plano básico";
  }
}

// ==================== CONTROLE DE USO E PROJETOS (RTDB) ====================
export function canGenerateCarousel() {
  if (!currentUser) {
    showAuth();
    return false;
  }
  if (currentUserData?.banned) {
    $("modalBanned").style.display = "flex";
    return false;
  }
  const info = getUserPlanInfo();
  if (info.used >= info.limit) {
    const title = info.planKey === "free"
      ? "Seu limite gratuito acabou"
      : `Limite do plano ${info.plan.name} atingido`;
    const desc = info.planKey === "free"
      ? "Você utilizou as 2 gerações gratuitas deste mês. Faça upgrade para continuar criando."
      : `Você atingiu as ${info.limit} gerações mensais do seu plano ${info.plan.name}.`;
    openUpgradeModal(title, desc);
    return false;
  }
  return true;
}

export async function incrementUsage() {
  if (!currentUser) return;
  const monthKey = getCurrentMonthKey();
  const currentUsed = currentUserData?.usageMonth === monthKey
    ? Number(currentUserData?.generationsUsed || 0)
    : 0;
  const nextUsed = currentUsed + 1;

  await update(ref(db, `users/${currentUser.uid}`), {
    usageMonth: monthKey,
    generationsUsed: nextUsed
  });
}

export async function saveUserProject(project) {
  if (!currentUser) throw new Error("Usuário não autenticado.");
  const projectId = project.id || uid();
  const payload = {
    ...project,
    id: projectId,
    uid: currentUser.uid,
    updatedAt: Date.now(),
    createdAt: project.createdAt || Date.now()
  };
  await set(ref(db, `projects/${currentUser.uid}/${projectId}`), payload);
  return payload;
}

export async function deleteUserProject(projectId) {
  if (!currentUser) return;
  await remove(ref(db, `projects/${currentUser.uid}/${projectId}`));
}

// ==================== DASHBOARD ====================
export function renderDashboard() {
  const container = $("projectsContainer");
  if (!container) return;

  if (!userProjects.length) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="feat-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
        </div>
        <h2>Nenhum projeto ainda</h2>
        <p>Clique em "Novo carrossel" para gerar seu primeiro carrossel com IA e fotos automáticas.</p>
      </div>`;
    return;
  }

  container.innerHTML = `<div class="projects-grid">${userProjects.map((p) => {
    const date = new Date(p.createdAt || Date.now()).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
    const slidesCount = Array.isArray(p.slides) ? p.slides.length : 0;
    const thumb = p.fundoThumb || "";
    const thumbStyle = thumb.startsWith("linear-gradient")
      ? `background-image:${thumb}`
      : thumb
        ? `background-image:url('${escapeHtml(thumb)}')`
        : `background-image:linear-gradient(135deg,#C98A4B,#4A2E1C)`;

    return `
      <div class="project-card" data-id="${escapeHtml(p.id)}">
        <div class="project-thumb" style="${thumbStyle}">
          <div class="project-thumb-overlay"></div>
          <div class="project-thumb-text">${escapeHtml(p.tema || "Carrossel")}</div>
          <div class="project-thumb-count">${slidesCount} slides</div>
        </div>
        <div class="project-body">
          <div class="project-name">${escapeHtml(p.tema || "Sem título")}</div>
          <div class="project-date">${date}</div>
          <div class="project-actions">
            <button class="btn-mini btn-mini-open" data-open="${escapeHtml(p.id)}" type="button">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
              Abrir
            </button>
            <button class="btn-mini btn-mini-del" data-del="${escapeHtml(p.id)}" title="Excluir" type="button">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
            </button>
          </div>
        </div>
      </div>`;
  }).join("")}</div>`;

  container.querySelectorAll("[data-open]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = btn.getAttribute("data-open");
      const project = userProjects.find((p) => p.id === id);
      if (project) {
        showView("creator");
        emitEvent("swipelab:open-project", { project });
      }
    });
  });

  container.querySelectorAll("[data-del]").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      e.stopPropagation();
      const id = btn.getAttribute("data-del");
      if (!confirm("Excluir este projeto da sua nuvem?")) return;
      try {
        await deleteUserProject(id);
        toast("Projeto excluído.");
      } catch (err) {
        toast("Erro ao excluir projeto.", true);
      }
    });
  });
}

// ==================== MODAIS: UPGRADE & CHECKOUT PIX ====================
export function openUpgradeModal(title, desc) {
  if (title) $("upgradeModalTitle").textContent = title;
  if (desc) $("upgradeModalDesc").textContent = desc;
  $("modalUpgrade").style.display = "flex";
}

function closeUpgradeModal() {
  $("modalUpgrade").style.display = "none";
}

export function openCheckoutModal(planKey) {
  const plan = PLANS[planKey];
  if (!plan || planKey === "free") return;

  closeUpgradeModal();
  checkoutState = {
    planKey,
    originalPrice: plan.price,
    discountPercent: 0,
    couponCode: "",
    finalPrice: plan.price,
    proofBase64: ""
  };

  $("checkoutFormState").style.display = "block";
  $("checkoutSuccessState").style.display = "none";
  $("checkoutPlanName").textContent = `Plano ${plan.name}`;
  $("checkoutOriginalPrice").style.display = "none";
  $("checkoutFinalPrice").textContent = formatBRL(plan.price);
  $("couponInput").value = "";
  $("couponFeedback").textContent = "";
  $("couponFeedback").className = "coupon-feedback";
  $("pixCodeDisplay").value = PIX_KEY;
  $("proofFile").value = "";
  $("proofFileName").textContent = "Selecionar imagem do comprovante";
  $("proofPreviewWrap").style.display = "none";
  $("proofPreviewImg").src = "";
  $("checkoutMsg").textContent = "";
  $("checkoutMsg").className = "status";
  $("btnSubmitPayment").disabled = false;

  $("modalCheckout").style.display = "flex";
}

function closeCheckoutModal() {
  $("modalCheckout").style.display = "none";
}

$("btnApplyCoupon").addEventListener("click", async () => {
  const rawCode = $("couponInput").value.trim().toUpperCase();
  const feedback = $("couponFeedback");
  if (!rawCode) {
    feedback.textContent = "Digite um cupom antes de aplicar.";
    feedback.className = "coupon-feedback invalid";
    return;
  }

  let discountPercent = 0;
  try {
    const snap = await get(ref(db, `coupons/${rawCode}`));
    if (snap.exists() && snap.val().active !== false) {
      discountPercent = Number(snap.val().discountPercent || 0);
    } else if (BUILTIN_COUPONS[rawCode]) {
      discountPercent = BUILTIN_COUPONS[rawCode];
    }
  } catch {
    if (BUILTIN_COUPONS[rawCode]) {
      discountPercent = BUILTIN_COUPONS[rawCode];
    }
  }

  if (discountPercent > 0 && discountPercent <= 90) {
    checkoutState.discountPercent = discountPercent;
    checkoutState.couponCode = rawCode;
    checkoutState.finalPrice = Number(
      (checkoutState.originalPrice * (1 - discountPercent / 100)).toFixed(2)
    );
    $("checkoutOriginalPrice").textContent = formatBRL(checkoutState.originalPrice);
    $("checkoutOriginalPrice").style.display = "inline";
    $("checkoutFinalPrice").textContent = formatBRL(checkoutState.finalPrice);
    feedback.textContent = `Cupom ${rawCode} aplicado (${discountPercent}% de desconto).`;
    feedback.className = "coupon-feedback valid";
  } else {
    checkoutState.discountPercent = 0;
    checkoutState.couponCode = "";
    checkoutState.finalPrice = checkoutState.originalPrice;
    $("checkoutOriginalPrice").style.display = "none";
    $("checkoutFinalPrice").textContent = formatBRL(checkoutState.originalPrice);
    feedback.textContent = "Cupom inválido ou expirado.";
    feedback.className = "coupon-feedback invalid";
  }
});

$("btnCopyPix").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(PIX_KEY);
    toast("Chave PIX copiada!");
  } catch {
    $("pixCodeDisplay").select();
    document.execCommand("copy");
    toast("Chave PIX copiada!");
  }
});

function compressProofImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Falha ao ler arquivo."));
    reader.onload = (ev) => {
      const img = new Image();
      img.onerror = () => reject(new Error("Arquivo de imagem inválido."));
      img.onload = () => {
        const maxW = 900;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
}

$("proofFile").addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const compressed = await compressProofImage(file);
    checkoutState.proofBase64 = compressed;
    $("proofFileName").textContent = file.name;
    $("proofPreviewImg").src = compressed;
    $("proofPreviewWrap").style.display = "block";
    $("checkoutMsg").textContent = "";
  } catch (err) {
    toast(err.message, true);
  }
});

$("btnSubmitPayment").addEventListener("click", async () => {
  const msg = $("checkoutMsg");
  if (!currentUser) {
    toast("Faça login para enviar o comprovante.", true);
    return;
  }
  if (!checkoutState.proofBase64) {
    msg.textContent = "Envie a foto do comprovante PIX antes de finalizar.";
    msg.className = "status error";
    return;
  }

  const btn = $("btnSubmitPayment");
  btn.disabled = true;
  msg.textContent = "Enviando comprovante...";
  msg.className = "status";

  try {
    const paymentId = uid();
    const paymentPayload = {
      id: paymentId,
      uid: currentUser.uid,
      userEmail: currentUser.email || "",
      userName: currentUser.displayName || "Criador",
      plan: checkoutState.planKey,
      originalPrice: checkoutState.originalPrice,
      couponCode: checkoutState.couponCode || null,
      discountPercent: checkoutState.discountPercent,
      finalPrice: checkoutState.finalPrice,
      pixKeyUsed: PIX_KEY,
      proofBase64: checkoutState.proofBase64,
      status: "pending",
      createdAt: Date.now()
    };

    await set(ref(db, `payments/${paymentId}`), paymentPayload);
    await update(ref(db, `users/${currentUser.uid}`), {
      pendingPaymentId: paymentId
    });

    $("checkoutFormState").style.display = "none";
    $("checkoutSuccessState").style.display = "block";
    toast("Comprovante enviado para análise em até 24h.");
  } catch (err) {
    console.error("Erro ao enviar pagamento:", err);
    msg.textContent = "Erro ao enviar comprovante. Tente novamente.";
    msg.className = "status error";
    btn.disabled = false;
  }
});

// ==================== SUPORTE ====================
$("btnSupportFloat").addEventListener("click", () => {
  $("supportMsgStatus").textContent = "";
  $("supportMsgStatus").className = "status";
  $("supportMessage").value = "";
  $("modalSupport").style.display = "flex";
});

$("btnCloseSupportModal").addEventListener("click", () => {
  $("modalSupport").style.display = "none";
});

$("btnSendSupport").addEventListener("click", async () => {
  const subject = $("supportSubject").value;
  const message = $("supportMessage").value.trim();
  const statusEl = $("supportMsgStatus");

  if (!message) {
    statusEl.textContent = "Escreva sua mensagem antes de enviar.";
    statusEl.className = "status error";
    return;
  }

  const btn = $("btnSendSupport");
  btn.disabled = true;
  statusEl.textContent = "Enviando...";
  statusEl.className = "status";

  try {
    const ticketId = uid();
    await set(ref(db, `supportTickets/${ticketId}`), {
      id: ticketId,
      uid: currentUser?.uid || "visitante",
      userEmail: currentUser?.email || "Visitante",
      subject,
      message,
      status: "open",
      createdAt: Date.now()
    });
    statusEl.textContent = "Mensagem enviada! Nossa equipe responderá em breve.";
    statusEl.className = "status success";
    $("supportMessage").value = "";
    toast("Mensagem de suporte enviada.");
    setTimeout(() => {
      $("modalSupport").style.display = "none";
    }, 1200);
  } catch (err) {
    console.error("Erro no suporte:", err);
    statusEl.textContent = "Não foi possível enviar agora. Tente novamente.";
    statusEl.className = "status error";
  } finally {
    btn.disabled = false;
  }
});

// ==================== EVENTOS DE NAVEGAÇÃO E MODAIS ====================
$("btnComecar").addEventListener("click", () => {
  if (currentUser) showApp();
  else showAuth();
});

$("btnVoltarLanding").addEventListener("click", showLanding);

$("btnLogout").addEventListener("click", async () => {
  await signOut(auth);
  toast("Sessão encerrada.");
});

$("btnBannedLogout").addEventListener("click", async () => {
  await signOut(auth);
});

$("brandHome").addEventListener("click", () => showView("dashboard"));
$("navDashboard").addEventListener("click", () => showView("dashboard"));
$("navNew").addEventListener("click", () => {
  showView("creator");
  emitEvent("swipelab:reset-creator");
});
$("navGallery").addEventListener("click", () => showView("gallery"));
$("navTools").addEventListener("click", () => showView("tools"));
$("navPlans").addEventListener("click", () => showView("plans"));
$("headerPlanPill").addEventListener("click", () => showView("plans"));

$("btnNewProject").addEventListener("click", () => {
  showView("creator");
  emitEvent("swipelab:reset-creator");
});

document.querySelectorAll("[data-select-plan]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const planKey = btn.getAttribute("data-select-plan");
    openCheckoutModal(planKey);
  });
});

$("btnCloseUpgradeModal").addEventListener("click", closeUpgradeModal);
$("btnQuickFlow").addEventListener("click", () => openCheckoutModal("flow"));
$("btnQuickPrime").addEventListener("click", () => openCheckoutModal("prime"));
$("btnSeeAllPlans").addEventListener("click", () => {
  closeUpgradeModal();
  showView("plans");
});

$("btnCloseCheckoutModal").addEventListener("click", closeCheckoutModal);
$("btnCheckoutDone").addEventListener("click", () => {
  closeCheckoutModal();
  showView("dashboard");
});

// Fechar modais ao clicar no backdrop
["modalUpgrade", "modalCheckout", "modalSupport"].forEach((id) => {
  const modal = $(id);
  if (!modal) return;
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.style.display = "none";
  });
});