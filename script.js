/* ==========================================================================
   Konakanchi Ganesh — Portfolio Interactive Logic
   Single-source profile config + RAG Keyword Simulator + Linear Regression Lab
   ========================================================================== */

const PORTFOLIO_CONFIG = {
  fullName: "Konakanchi Ganesh",
  email: "konakanchiganesh666@gmail.com",
  phone: "+91 9666383480",
  githubUrl: "https://github.com/Ganesh-k66",
  linkedinUrl: "https://www.linkedin.com/in/konakanchi-ganesh-k2003",
};

const DEFAULT_RAG_DOC = `Doc Q&A with RAG splits a text document into individual paragraphs. Each paragraph is ranked against the user's question by counting shared keywords after removing common stop words, and only the highest-scoring paragraph is passed to the Groq LLM.

Prompt rules enforce strict grounding: the model must answer only from the retrieved paragraph. If the retrieved paragraph does not contain enough information to answer the question, the model is instructed to reply "I don't know".

An experimental agent was also built where the model chooses between a document search tool and a calculator tool in a loop. Hand-testing showed the agent produced wrong arithmetic in multi-step calculations, so the simpler deterministic RAG pipeline is kept for real answers.

Smart Energy Analytics analyzes hourly kWp energy readings using Python and Pandas. It applies a two-rate tariff schedule, flags high readings via a threshold rule, and trains a scikit-learn linear regression model to predict expected values and flag large residual errors on a Streamlit dashboard.

Konakanchi Ganesh is a BCA graduate from Seshadripuram First Grade College, Bengaluru City University, with a 7.96/10 CGPA, certified through an AI course at Learn More Technologies, and experienced with Python, SQL (MySQL), and GitHub.`;

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "do", "does", "for", "from",
  "how", "in", "into", "is", "it", "its", "of", "on", "or", "that", "the", "their",
  "them", "there", "these", "this", "to", "was", "what", "when", "where", "which",
  "who", "why", "with", "only", "used", "using"
]);

const ENERGY_DATASETS = {
  weekday: [
    1.8, 1.6, 1.5, 1.5, 1.7, 2.2, 3.1, 4.0, 4.6, 4.9, 5.1, 5.3,
    5.4, 5.2, 5.0, 5.3, 5.8, 6.2, 6.6, 6.3, 5.7, 4.8, 3.6, 2.5
  ],
  peak: [
    1.9, 1.7, 1.6, 1.6, 1.8, 2.4, 3.4, 4.2, 4.7, 5.0, 5.2, 5.3,
    5.5, 5.4, 5.6, 6.1, 7.1, 8.4, 9.1, 8.7, 7.6, 5.8, 4.0, 2.6
  ],
  drift: [
    2.1, 2.0, 1.9, 3.9, 2.1, 2.5, 3.3, 4.1, 4.5, 4.8, 7.4, 5.1,
    5.2, 5.0, 2.3, 5.4, 5.9, 6.4, 7.8, 6.6, 5.5, 4.6, 3.4, 2.4
  ]
};

const state = {
  ragMode: "grounded",
  energyPreset: "weekday",
  toastTimer: null,
};

document.addEventListener("DOMContentLoaded", () => {
  applyConfigLinks();
  initThemeToggle();
  initMobileNav();
  initScrollTracking();
  initAmbientCanvas();
  initCardSpotlights();
  initRevealAnimations();
  initProjectArchSwitcher();
  initLabTabs();
  initRagSimulator();
  initEnergySimulator();
  initSkillFilters();
  initCopyButtons();
  initContactForm();
  initResumeModal();
});

function applyConfigLinks() {
  const linkedinEls = ["heroLinkedinLink", "contactLinkedinLink", "contactLinkedinBtn"];
  linkedinEls.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.href = PORTFOLIO_CONFIG.linkedinUrl;
  });
  const yearEl = document.getElementById("footerYear");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
}

/* ---------- Toast Helper ---------- */
function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 2800);
}

/* ---------- Clean Dark / Light Mode Toggle ---------- */
function initThemeToggle() {
  const root = document.documentElement;
  const toggleBtn = document.getElementById("themeToggle");
  const sunIcon = document.getElementById("themeIconSun");
  const moonIcon = document.getElementById("themeIconMoon");

  const applyTheme = (rawTheme) => {
    const theme = rawTheme === "light" || rawTheme === "paper" || rawTheme === "azure" ? "light" : "dark";
    root.setAttribute("data-theme", theme);
    localStorage.setItem("ganesh_portfolio_theme", theme);
    if (sunIcon && moonIcon) {
      sunIcon.classList.toggle("hidden", theme !== "dark");
      moonIcon.classList.toggle("hidden", theme === "dark");
    }
    if (toggleBtn) {
      toggleBtn.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
    }
  };

  applyTheme(localStorage.getItem("ganesh_portfolio_theme") || "dark");

  toggleBtn?.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
  });
}

/* ---------- Mobile Navigation ---------- */
function initMobileNav() {
  const menuBtn = document.getElementById("menuToggle");
  const drawer = document.getElementById("mobileNav");
  if (!menuBtn || !drawer) return;

  const setOpen = (isOpen) => {
    drawer.hidden = !isOpen;
    menuBtn.setAttribute("aria-expanded", String(isOpen));
  };

  menuBtn.addEventListener("click", () => setOpen(drawer.hidden));
  drawer.querySelectorAll("a, button").forEach((item) => {
    item.addEventListener("click", () => setOpen(false));
  });
}

/* ---------- Scroll Progress & Active Nav ---------- */
function initScrollTracking() {
  const progressBar = document.getElementById("scrollProgress");
  const navLinks = Array.from(document.querySelectorAll(".desktop-nav .nav-link"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const heroGrid = document.querySelector(".hero-grid-bg");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const onScroll = () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (window.scrollY / docHeight) * 100) : 0;
    if (progressBar) progressBar.style.width = `${pct.toFixed(1)}%`;

    if (!reducedMotion && heroGrid && window.scrollY < 700) {
      heroGrid.style.transform = `translate3d(0, ${(window.scrollY * 0.14).toFixed(1)}px, 0)`;
    }

    let currentId = "";
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= 160) {
        currentId = `#${sec.id}`;
      }
    }
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === currentId);
    });
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

/* ---------- Hero Neural Constellation Canvas ---------- */
function initAmbientCanvas() {
  const canvas = document.getElementById("ambientCanvas");
  const hero = document.getElementById("top");
  if (!canvas || !hero) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let isVisible = true;
  let rafId = 0;
  const pointer = { x: -9999, y: -9999, active: false };
  const nodes = [];

  const getPalette = () => {
    const styles = getComputedStyle(document.documentElement);
    return {
      accent: styles.getPropertyValue("--accent-bright").trim() || "#34d399",
      sky: styles.getPropertyValue("--accent-sky").trim() || "#38bdf8",
    };
  };

  const resize = () => {
    const rect = hero.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targetCount = width < 640 ? 16 : 28;
    while (nodes.length < targetCount) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        r: 1.5 + Math.random() * 1.4,
        alt: Math.random() > 0.5,
      });
    }
    if (nodes.length > targetCount) nodes.length = targetCount;
  };

  const step = () => {
    if (!isVisible || document.hidden) {
      rafId = 0;
      return;
    }

    ctx.clearRect(0, 0, width, height);
    const { accent, sky } = getPalette();

    for (let i = 0; i < nodes.length; i += 1) {
      const n = nodes[i];
      n.x += n.vx;
      n.y += n.vy;

      if (n.x < 0 || n.x > width) n.vx *= -1;
      if (n.y < 0 || n.y > height) n.vy *= -1;
      n.x = Math.max(0, Math.min(width, n.x));
      n.y = Math.max(0, Math.min(height, n.y));

      if (pointer.active) {
        const dx = pointer.x - n.x;
        const dy = pointer.y - n.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 10 && dist < 140) {
          n.x -= (dx / dist) * 0.35;
          n.y -= (dy / dist) * 0.35;
        }
      }

      for (let j = i + 1; j < nodes.length; j += 1) {
        const m = nodes[j];
        const dist = Math.hypot(n.x - m.x, n.y - m.y);
        if (dist < 135) {
          ctx.globalAlpha = (1 - dist / 135) * 0.22;
          ctx.strokeStyle = n.alt ? sky : accent;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(m.x, m.y);
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 0.55;
      ctx.fillStyle = n.alt ? sky : accent;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    rafId = requestAnimationFrame(step);
  };

  const startLoop = () => {
    if (!rafId && isVisible && !document.hidden) {
      rafId = requestAnimationFrame(step);
    }
  };

  hero.addEventListener("pointermove", (e) => {
    const rect = hero.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
    pointer.active = true;
  });

  hero.addEventListener("pointerleave", () => {
    pointer.active = false;
  });

  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver((entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
      if (isVisible) startLoop();
    });
    obs.observe(hero);
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) startLoop();
  });

  window.addEventListener("resize", resize);
  resize();
  startLoop();
}

/* ---------- Card Cursor Spotlight Glow ---------- */
function initCardSpotlights() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.addEventListener("pointermove", (e) => {
    const card = e.target.closest(".spotlight-card");
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${(e.clientX - rect.left).toFixed(1)}px`);
    card.style.setProperty("--my", `${(e.clientY - rect.top).toFixed(1)}px`);
  });
}

/* ---------- End-to-End Scroll Reveal, Stagger & Counters ---------- */
function animateCounter(el, target, decimals = 0, duration = 900) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    el.textContent = target.toFixed(decimals);
    return;
  }
  const start = performance.now();
  const tick = (now) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = (target * eased).toFixed(decimals);
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function triggerElementExtras(el) {
  el.querySelectorAll("[data-count-target]").forEach((counterEl) => {
    if (counterEl.dataset.counted) return;
    counterEl.dataset.counted = "1";
    const target = parseFloat(counterEl.dataset.countTarget);
    const decimals = parseInt(counterEl.dataset.countDecimals || "0", 10);
    if (!Number.isNaN(target)) animateCounter(counterEl, target, decimals);
  });

  el.querySelectorAll(".cgpa-fill").forEach((fillEl) => {
    const width = fillEl.dataset.width;
    if (width) fillEl.style.width = width;
  });
}

function initRevealAnimations() {
  const targets = Array.from(document.querySelectorAll(".reveal"));
  if (!targets.length) return;

  // Stagger sibling cards automatically inside grid/hero containers
  document.querySelectorAll(".hero-copy .reveal").forEach((el, idx) => {
    el.style.setProperty("--reveal-delay", `${idx * 75}ms`);
  });
  document.querySelectorAll(".projects-grid .reveal, .skills-grid .reveal, .credentials-grid .reveal, .contact-cards .reveal").forEach((el, idx) => {
    el.style.setProperty("--reveal-delay", `${(idx % 4) * 85}ms`);
  });

  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => {
      el.classList.add("is-visible");
      triggerElementExtras(el);
    });
    return;
  }

  targets.forEach((el) => el.classList.add("js-reveal"));
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          triggerElementExtras(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );

  targets.forEach((el) => observer.observe(el));

  // Immediately reveal Hero elements visible above the fold on load
  requestAnimationFrame(() => {
    document.querySelectorAll("#top .reveal").forEach((el) => {
      el.classList.add("is-visible");
      triggerElementExtras(el);
      observer.unobserve(el);
    });
  });
}

/* ---------- Project 1 Architecture Toggle ---------- */
function initProjectArchSwitcher() {
  const buttons = document.querySelectorAll(".arch-toggle-btn");
  const pipelinePanel = document.getElementById("archPanelPipeline");
  const agentPanel = document.getElementById("archPanelAgent");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.arch;
      buttons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      if (pipelinePanel && agentPanel) {
        const showPipeline = mode === "pipeline";
        pipelinePanel.hidden = !showPipeline;
        agentPanel.hidden = showPipeline;
        const activePanel = showPipeline ? pipelinePanel : agentPanel;
        activePanel.classList.remove("panel-swap");
        void activePanel.offsetWidth;
        activePanel.classList.add("panel-swap");
      }
    });
  });
}

/* ---------- Lab Tab Switching & Project Jump Buttons ---------- */
function initLabTabs() {
  const tabs = document.querySelectorAll(".lab-tab");
  const ragPanel = document.getElementById("labPanelRag");
  const energyPanel = document.getElementById("labPanelEnergy");

  const activateLab = (lab) => {
    tabs.forEach((t) => {
      const isSelected = t.dataset.lab === lab;
      t.classList.toggle("active", isSelected);
      t.setAttribute("aria-selected", String(isSelected));
    });
    if (ragPanel && energyPanel) {
      ragPanel.hidden = lab !== "rag";
      energyPanel.hidden = lab !== "energy";
      if (lab === "energy") state.refreshEnergy?.();
      else animateRagStepper();
    }
  };

  tabs.forEach((t) => t.addEventListener("click", () => activateLab(t.dataset.lab)));

  document.querySelectorAll(".jump-lab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activateLab(btn.dataset.targetLab);
      document.getElementById("playground")?.scrollIntoView({ behavior: "smooth" });
    });
  });
}

/* ==========================================================================
   Lab 1: Doc Q&A (RAG) Keyword Scorer & Refusal Simulator
   ========================================================================== */
function tokenize(text) {
  return (text.toLowerCase().match(/[a-z0-9]+/g) || []).filter(
    (w) => w.length > 1 && !STOP_WORDS.has(w)
  );
}

function escapeHtml(str) {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function highlightMatches(paragraph, matchedSet) {
  if (!matchedSet.size) return escapeHtml(paragraph);
  return escapeHtml(paragraph).replace(/\b([a-zA-Z0-9]+)\b/g, (word) =>
    matchedSet.has(word.toLowerCase()) ? `<mark class="chunk-highlight">${word}</mark>` : word
  );
}

function initRagSimulator() {
  const questionInput = document.getElementById("ragQuestionInput");
  const runBtn = document.getElementById("ragRunBtn");
  const docTextarea = document.getElementById("ragDocTextarea");
  const docToggleBtn = document.getElementById("ragDocToggleBtn");
  const docWrap = document.getElementById("ragDocEditorWrap");
  const resetDocBtn = document.getElementById("ragResetDocBtn");
  const presetBtns = document.querySelectorAll(".rag-preset-btn");
  const modeBtns = document.querySelectorAll(".rag-mode-btn");

  if (!questionInput || !docTextarea) return;
  docTextarea.value = DEFAULT_RAG_DOC;

  const evaluateRag = () => {
    const query = questionInput.value.trim();
    const paragraphs = docTextarea.value
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    const qTokens = Array.from(new Set(tokenize(query)));

    const ranked = paragraphs
      .map((text, index) => {
        const pTokens = new Set(tokenize(text));
        const shared = qTokens.filter((tok) => pTokens.has(tok));
        return {
          index,
          text,
          shared,
          score: shared.length,
        };
      })
      .sort((a, b) => b.score - a.score || a.index - b.index);

    renderRagOutput(query, qTokens, ranked);
  };

  runBtn?.addEventListener("click", evaluateRag);
  questionInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      evaluateRag();
    }
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      presetBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      questionInput.value = btn.dataset.question || "";
      evaluateRag();
    });
  });

  modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      modeBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.ragMode = btn.dataset.mode || "grounded";
      evaluateRag();
    });
  });

  docToggleBtn?.addEventListener("click", () => {
    if (!docWrap) return;
    docWrap.hidden = !docWrap.hidden;
    docToggleBtn.textContent = docWrap.hidden ? "Edit Source Text" : "Hide Source Text";
  });

  resetDocBtn?.addEventListener("click", () => {
    docTextarea.value = DEFAULT_RAG_DOC;
    evaluateRag();
    showToast("Source paragraphs reset to default");
  });

  docTextarea.addEventListener("input", evaluateRag);
  evaluateRag();
}

function renderRagOutput(query, qTokens, ranked) {
  const chunksEl = document.getElementById("ragChunksList");
  const statusEl = document.getElementById("ragOutputStatus");
  const answerEl = document.getElementById("ragOutputText");
  const tokensEl = document.getElementById("ragMatchedKeywords");
  if (!chunksEl || !statusEl || !answerEl || !tokensEl) return;

  const top = ranked[0];
  const minOverlap = qTokens.length >= 3 ? 2 : 1;
  const hasGround = Boolean(query && top && top.score >= minOverlap);
  const topMatchedSet = new Set(top ? top.shared : []);

  chunksEl.innerHTML = ranked
    .map((chunk, rankIdx) => {
      const isTop = rankIdx === 0 && hasGround;
      return `
        <div class="chunk-card chunk-enter ${isTop ? "is-top" : ""}" style="--chunk-i:${rankIdx}">
          <div class="chunk-top">
            <span class="chunk-rank">Paragraph #${chunk.index + 1} ${isTop ? "· SELECTED TOP CHUNK" : ""}</span>
            <span class="chunk-score">${chunk.score} shared word${chunk.score === 1 ? "" : "s"}</span>
          </div>
          <p class="chunk-text">${highlightMatches(chunk.text, isTop ? topMatchedSet : new Set(chunk.shared))}</p>
        </div>
      `;
    })
    .join("");

  animateRagStepper();
  answerEl.classList.remove("answer-pop");
  void answerEl.offsetWidth;
  answerEl.classList.add("answer-pop");

  tokensEl.innerHTML = top && top.shared.length
    ? top.shared.map((t) => `<span class="token-chip">${escapeHtml(t)}</span>`).join("")
    : `<span class="col-meta">No sufficient shared keywords found</span>`;

  if (state.ragMode === "agent") {
    statusEl.className = "status-badge status-warn";
    statusEl.textContent = "Experimental Agent Caution";
    answerEl.innerHTML = `
      <p><strong>Agent Trace (Experimental):</strong> Model inspects tools <code>[doc_search, calculator]</code>.</p>
      <p>${
        hasGround
          ? `Retrieved Paragraph #${top.index + 1} via <code>doc_search</code>: "${escapeHtml(top.text)}"`
          : `No confident paragraph match found for "${escapeHtml(query)}".`
      }</p>
      <p><strong>Why Disabled for Production:</strong> During evaluation on arithmetic queries, the tool-calling agent gave wrong math results, so real answers route through the simpler grounded RAG pipeline.</p>
    `;
    return;
  }

  if (!query) {
    statusEl.className = "status-badge status-warn";
    statusEl.textContent = "Enter a Question";
    answerEl.innerHTML = `<p>Type a question or click a test case above to run paragraph ranking.</p>`;
    return;
  }

  if (!hasGround) {
    statusEl.className = "status-badge status-refusal";
    statusEl.textContent = "Refusal Guardrail Triggered";
    answerEl.innerHTML = `
      <p><strong>Model Output:</strong> <code>"I don't know"</code></p>
      <p>No paragraph met the shared-keyword threshold (${top ? top.score : 0} overlap). Per prompt rules, the model refuses instead of guessing outside the source text.</p>
    `;
    return;
  }

  statusEl.className = "status-badge status-pass";
  statusEl.textContent = "Grounded Answer";
  answerEl.innerHTML = `
    <p><strong>Grounded Answer (from Paragraph #${top.index + 1}):</strong></p>
    <p>${escapeHtml(top.text)}</p>
  `;
}

let ragStepperTimers = [];

function animateRagStepper() {
  const pills = Array.from(document.querySelectorAll("#ragStepper .step-pill"));
  if (!pills.length) return;
  ragStepperTimers.forEach((id) => clearTimeout(id));
  ragStepperTimers = [];

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    pills.forEach((p) => {
      p.classList.remove("is-active");
      p.classList.add("is-done");
    });
    return;
  }

  pills.forEach((p) => p.classList.remove("is-active", "is-done"));
  pills.forEach((pill, idx) => {
    const t = setTimeout(() => {
      pills.forEach((p, i) => {
        p.classList.toggle("is-active", i === idx);
        p.classList.toggle("is-done", i < idx);
      });
      if (idx === pills.length - 1) {
        const doneTimer = setTimeout(() => {
          pills.forEach((p) => {
            p.classList.remove("is-active");
            p.classList.add("is-done");
          });
        }, 160);
        ragStepperTimers.push(doneTimer);
      }
    }, idx * 110);
    ragStepperTimers.push(t);
  });
}

/* ==========================================================================
   Lab 2: Smart Energy Analytics — Two-Rate Tariff & Linear Regression Demo
   ========================================================================== */
function computeLinearRegression(values) {
  const n = values.length;
  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;

  for (let i = 0; i < n; i += 1) {
    sumX += i;
    sumY += values[i];
    sumXY += i * values[i];
    sumXX += i * i;
  }

  const denom = n * sumXX - sumX * sumX;
  const slope = denom === 0 ? 0 : (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;

  return values.map((actual, hour) => {
    const predicted = Math.max(0.2, slope * hour + intercept);
    const error = Math.abs(actual - predicted);
    return { hour, actual, predicted, error };
  });
}

function initEnergySimulator() {
  const offPeakInput = document.getElementById("offPeakTariffInput");
  const peakInput = document.getElementById("peakTariffInput");
  const thresholdInput = document.getElementById("thresholdInput");
  const errorLimitInput = document.getElementById("errorLimitInput");
  const presetBtns = document.querySelectorAll(".energy-preset-btn");

  if (!offPeakInput || !peakInput || !thresholdInput || !errorLimitInput) return;

  const updateEnergy = (animate = false) => {
    const offPeakRate = parseFloat(offPeakInput.value);
    const peakRate = parseFloat(peakInput.value);
    const threshold = parseFloat(thresholdInput.value);
    const errorLimit = parseFloat(errorLimitInput.value);

    document.getElementById("offPeakTariffVal").textContent = `${offPeakRate.toFixed(2)} / kWh`;
    document.getElementById("peakTariffVal").textContent = `${peakRate.toFixed(2)} / kWh`;
    document.getElementById("thresholdVal").textContent = `${threshold.toFixed(2)} kWp`;
    document.getElementById("errorLimitVal").textContent = `${errorLimit.toFixed(2)} kWp`;

    const rawSeries = ENERGY_DATASETS[state.energyPreset] || ENERGY_DATASETS.weekday;
    const fitted = computeLinearRegression(rawSeries);

    const rows = fitted.map((pt) => {
      const isPeakHour = pt.hour >= 17 && pt.hour <= 22;
      const rate = isPeakHour ? peakRate : offPeakRate;
      const cost = pt.actual * rate;
      const highReading = pt.actual >= threshold;
      const largeError = pt.error >= errorLimit;
      return { ...pt, isPeakHour, rate, cost, highReading, largeError };
    });

    renderEnergyMetrics(rows, animate);
    renderEnergyChart(rows, animate);
    renderEnergyTable(rows);
  };

  state.refreshEnergy = () => updateEnergy(true);

  [offPeakInput, peakInput, thresholdInput, errorLimitInput].forEach((el) => {
    el.addEventListener("input", () => updateEnergy(false));
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      presetBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.energyPreset = btn.dataset.preset || "weekday";
      updateEnergy(true);
    });
  });

  updateEnergy(false);
}

function renderEnergyMetrics(rows, animate = false) {
  const totalKwp = rows.reduce((sum, r) => sum + r.actual, 0);
  const totalCost = rows.reduce((sum, r) => sum + r.cost, 0);
  const threshCount = rows.filter((r) => r.highReading).length;
  const errCount = rows.filter((r) => r.largeError).length;

  setKpiMetric("kpiTotalKwp", totalKwp, 1, " kWp", animate);
  setKpiMetric("kpiTotalCost", totalCost, 1, " units", animate);
  setKpiMetric("kpiThresholdFlags", threshCount, 0, " hrs", animate);
  setKpiMetric("kpiErrorFlags", errCount, 0, " hrs", animate);
}

function setKpiMetric(id, target, decimals, suffix, animate) {
  const el = document.getElementById(id);
  if (!el) return;
  const prev = parseFloat(el.dataset.prevVal || String(target));
  el.dataset.prevVal = String(target);

  if (!animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    el.textContent = `${target.toFixed(decimals)}${suffix}`;
    return;
  }

  const start = performance.now();
  const duration = 360;
  const step = (now) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    const val = prev + (target - prev) * eased;
    el.textContent = `${val.toFixed(decimals)}${suffix}`;
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function renderEnergyChart(rows, animateChart = true) {
  const svg = document.getElementById("energyChartSvg");
  const tooltip = document.getElementById("energyChartTooltip");
  if (!svg) return;

  const W = 760;
  const H = 280;
  const pad = { top: 20, right: 20, bottom: 34, left: 42 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const maxY = Math.max(10, Math.ceil(Math.max(...rows.map((r) => Math.max(r.actual, r.predicted))) + 1));
  const yScale = (v) => pad.top + plotH - (v / maxY) * plotH;
  const barSlot = plotW / rows.length;
  const barW = Math.max(10, barSlot - 7);

  let gridHtml = "";
  for (let tick = 0; tick <= maxY; tick += 2) {
    const y = yScale(tick);
    gridHtml += `
      <line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="currentColor" stroke-opacity="0.1" />
      <text x="${pad.left - 8}" y="${y + 4}" text-anchor="end" fill="currentColor" fill-opacity="0.55" font-size="11" font-family="JetBrains Mono, monospace">${tick}</text>
    `;
  }

  let barsHtml = "";
  const linePts = [];

  rows.forEach((r, idx) => {
    const x = pad.left + idx * barSlot + (barSlot - barW) / 2;
    const cx = pad.left + idx * barSlot + barSlot / 2;
    const y = yScale(r.actual);
    const barH = pad.top + plotH - y;
    const py = yScale(r.predicted);
    linePts.push(`${cx.toFixed(1)},${py.toFixed(1)}`);

    let fill = "var(--accent)";
    if (r.largeError) fill = "var(--accent-rose)";
    else if (r.highReading) fill = "var(--accent-amber)";

    const label = idx % 3 === 0 ? `${String(r.hour).padStart(2, "0")}:00` : "";
    const barClass = animateChart ? "chart-bar energy-bar" : "chart-bar";
    barsHtml += `
      <rect class="${barClass}" style="--bar-i:${idx};cursor:pointer" data-hour="${r.hour}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(2, barH).toFixed(1)}" rx="3" fill="${fill}" fill-opacity="0.88" />
      ${label ? `<text x="${cx.toFixed(1)}" y="${H - 12}" text-anchor="middle" fill="currentColor" fill-opacity="0.58" font-size="10.5" font-family="JetBrains Mono, monospace">${label}</text>` : ""}
    `;
  });

  const lineClass = animateChart ? ' class="energy-reg-line"' : "";
  const linePath = `<polyline${lineClass} fill="none" stroke="var(--accent-sky)" stroke-width="2.4" stroke-dasharray="6 4" points="${linePts.join(" ")}" />`;
  const dotsHtml = rows
    .filter((r) => r.largeError || r.highReading)
    .map((r) => {
      const cx = pad.left + r.hour * barSlot + barSlot / 2;
      const cy = yScale(r.actual) - 6;
      const color = r.largeError ? "var(--accent-rose)" : "var(--accent-amber)";
      return `<circle class="energy-anomaly-dot" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3.5" fill="${color}" />`;
    })
    .join("");

  svg.innerHTML = `${gridHtml}${barsHtml}${linePath}${dotsHtml}`;

  if (!tooltip) return;
  svg.querySelectorAll(".chart-bar").forEach((bar) => {
    bar.addEventListener("mouseenter", (e) => {
      const hour = Number(bar.getAttribute("data-hour"));
      const row = rows[hour];
      if (!row) return;
      tooltip.innerHTML = `
        <strong>${String(row.hour).padStart(2, "0")}:00 (${row.isPeakHour ? "Peak" : "Off-Peak"})</strong><br/>
        Actual: ${row.actual.toFixed(2)} kWp<br/>
        Pred: ${row.predicted.toFixed(2)} kWp<br/>
        |Error|: ${row.error.toFixed(2)} kWp
      `;
      tooltip.hidden = false;
      const stageRect = svg.parentElement.getBoundingClientRect();
      const left = Math.min(stageRect.width - 175, Math.max(8, e.clientX - stageRect.left + 10));
      const top = Math.max(8, e.clientY - stageRect.top - 64);
      tooltip.style.left = `${left}px`;
      tooltip.style.top = `${top}px`;
    });

    bar.addEventListener("mouseleave", () => {
      tooltip.hidden = true;
    });
  });
}

function renderEnergyTable(rows) {
  const tbody = document.getElementById("energyTableBody");
  if (!tbody) return;

  const prioritized = [...rows]
    .sort((a, b) => {
      const scoreA = (a.largeError ? 2 : 0) + (a.highReading ? 1 : 0);
      const scoreB = (b.largeError ? 2 : 0) + (b.highReading ? 1 : 0);
      return scoreB - scoreA || b.actual - a.actual;
    })
    .slice(0, 10);

  tbody.innerHTML = prioritized
    .map((r) => {
      let badgeClass = "badge-ok";
      let statusLabel = "Normal";
      if (r.largeError && r.highReading) {
        badgeClass = "badge-both";
        statusLabel = "Thresh + Err";
      } else if (r.largeError) {
        badgeClass = "badge-err";
        statusLabel = "Large Error";
      } else if (r.highReading) {
        badgeClass = "badge-thresh";
        statusLabel = "High kWp";
      }

      return `
        <tr>
          <td>${String(r.hour).padStart(2, "0")}:00</td>
          <td>${r.actual.toFixed(2)}</td>
          <td>${r.predicted.toFixed(2)}</td>
          <td>${r.error.toFixed(2)}</td>
          <td>${r.isPeakHour ? "Peak" : "Off-Peak"}</td>
          <td><span class="badge-status ${badgeClass}">${statusLabel}</span></td>
        </tr>
      `;
    })
    .join("");
}

/* ---------- Skills Filter ---------- */
function initSkillFilters() {
  const buttons = document.querySelectorAll(".skill-filter-btn");
  const cards = document.querySelectorAll(".skill-card");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      buttons.forEach((b) => b.classList.toggle("active", b === btn));
      let visibleIndex = 0;
      cards.forEach((card) => {
        const hide = filter !== "all" && card.dataset.category !== filter;
        card.hidden = hide;
        card.classList.remove("skill-in");
        if (!hide) {
          card.style.animationDelay = `${visibleIndex * 50}ms`;
          void card.offsetWidth;
          card.classList.add("skill-in");
          visibleIndex += 1;
        }
      });
    });
  });
}

/* ---------- Copy to Clipboard ---------- */
function initCopyButtons() {
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied: ${value}`);
      } catch {
        showToast(`Copy manually: ${value}`);
      }
    });
  });
}

/* ---------- Contact Form (Mailto + Clipboard) ---------- */
function initContactForm() {
  const form = document.getElementById("contactForm");
  const copyBtn = document.getElementById("contactCopyBtn");
  if (!form) return;

  const buildMessage = () => {
    const name = document.getElementById("contactName").value.trim() || "Hiring Team";
    const company = document.getElementById("contactCompany").value.trim();
    const message = document.getElementById("contactMessage").value.trim();
    const header = company ? `${name} (${company})` : name;
    return {
      subject: `Portfolio Inquiry from ${header}`,
      body: `Hi Ganesh,\n\n${message || "We reviewed your portfolio and would like to connect regarding an opportunity."}\n\nBest regards,\n${header}`,
    };
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const { subject, body } = buildMessage();
    const mailto = `mailto:${PORTFOLIO_CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
    showToast("Opening email draft...");
  });

  copyBtn?.addEventListener("click", async () => {
    const { subject, body } = buildMessage();
    const fullText = `To: ${PORTFOLIO_CONFIG.email}\nSubject: ${subject}\n\n${body}`;
    try {
      await navigator.clipboard.writeText(fullText);
      showToast("Message draft copied to clipboard");
    } catch {
      showToast("Unable to access clipboard — use Open Email App");
    }
  });
}

/* ---------- Resume Preview & Print Modal ---------- */
function initResumeModal() {
  const modal = document.getElementById("resumeModal");
  const closeBtn = document.getElementById("closeResumeBtn");
  const printBtn = document.getElementById("printResumeBtn");
  const openers = ["openResumeBtn", "openResumeBtnMobile", "heroResumeBtn"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if (!modal) return;

  const setOpen = (isOpen) => {
    modal.hidden = !isOpen;
    document.body.style.overflow = isOpen ? "hidden" : "";
    if (isOpen) closeBtn?.focus();
  };

  openers.forEach((btn) => btn.addEventListener("click", () => setOpen(true)));
  closeBtn?.addEventListener("click", () => setOpen(false));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) setOpen(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) setOpen(false);
  });
  printBtn?.addEventListener("click", () => window.print());
}
