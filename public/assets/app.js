// Progressive enhancement only. Every link, section and message on this site
// works with JavaScript switched off.
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Smooth in-page navigation, with focus moved to the target heading.
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const id = link.getAttribute("href");
      if (!id || id === "#") return;

      const target = document.querySelector(id);
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({
        behavior: reduceMotion.matches ? "auto" : "smooth",
        block: "start",
      });

      const heading = target.querySelector("h1, h2") || target;
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
      history.replaceState(null, "", id);
    });
  });

  // The header rule thickens once the page moves.
  const header = document.querySelector(".site-header");
  if (header) {
    const updateHeader = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
  }

  // Local-only game progress & high-score tracker (stored in localStorage).
  const STORAGE_KEY = "aikido_progress_v1";

  const defaultProgress = () => ({
    fieldDesk: { bestScore: 0, bestCorrect: 0, casesCleared: 0, completed: false },
    interceptor: { bestScore: 0, waveCleared: 0, bestWave: 0, completed: false },
    verifyChain: { bestScore: 0, bestStage: 0, bestChecks: 0, completed: false },
  });

  function readProgress() {
    const base = defaultProgress();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return base;
      return {
        fieldDesk: { ...base.fieldDesk, ...(parsed.fieldDesk || {}) },
        interceptor: { ...base.interceptor, ...(parsed.interceptor || {}) },
        verifyChain: { ...base.verifyChain, ...(parsed.verifyChain || {}) },
      };
    } catch {
      return base;
    }
  }

  function writeProgress(data) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage may be unavailable in private browsing; ignore gracefully.
    }
  }

  function getSummary(data = readProgress()) {
    const fd = data.fieldDesk;
    const ic = data.interceptor;
    const vc = data.verifyChain;

    const fdRatio = fd.completed ? 1 : Math.min(1, Math.max(0, fd.casesCleared) / 5);
    const icRatio = ic.completed ? 1 : Math.min(1, Math.max(0, ic.waveCleared) / 4);
    const vcRatio = vc.completed ? 1 : Math.min(1, Math.max(0, vc.bestChecks) / 20);

    const percent = Math.round(((fdRatio + icRatio + vcRatio) / 3) * 100);
    const totalScore =
      Math.max(0, fd.bestScore || 0) +
      Math.max(0, ic.bestScore || 0) +
      Math.max(0, vc.bestScore || 0);
    const completedCount =
      (fd.completed ? 1 : 0) + (ic.completed ? 1 : 0) + (vc.completed ? 1 : 0);

    return { percent, totalScore, completedCount, data };
  }

  window.aikidoProgress = {
    get: readProgress,
    summary: () => getSummary(),
    recordFieldDesk({ score = 0, correct = 0, casesCleared = 0, completed = false }) {
      const data = readProgress();
      data.fieldDesk.bestScore = Math.max(data.fieldDesk.bestScore, Math.max(0, score));
      data.fieldDesk.bestCorrect = Math.max(data.fieldDesk.bestCorrect, Math.max(0, correct));
      data.fieldDesk.casesCleared = Math.max(data.fieldDesk.casesCleared, Math.max(0, casesCleared));
      if (completed) data.fieldDesk.completed = true;
      writeProgress(data);
      return getSummary(data);
    },
    recordInterceptor({ score = 0, waveCleared = 0, bestWave = 0, completed = false }) {
      const data = readProgress();
      data.interceptor.bestScore = Math.max(data.interceptor.bestScore, Math.max(0, score));
      data.interceptor.waveCleared = Math.max(data.interceptor.waveCleared, Math.max(0, waveCleared));
      data.interceptor.bestWave = Math.max(data.interceptor.bestWave, Math.max(0, bestWave));
      if (completed || data.interceptor.waveCleared >= 4) data.interceptor.completed = true;
      writeProgress(data);
      return getSummary(data);
    },
    recordVerifyChain({ score = 0, stage = 0, checks = 0, completed = false }) {
      const data = readProgress();
      data.verifyChain.bestScore = Math.max(data.verifyChain.bestScore, Math.max(0, score));
      data.verifyChain.bestStage = Math.max(data.verifyChain.bestStage, Math.max(0, stage));
      data.verifyChain.bestChecks = Math.max(data.verifyChain.bestChecks, Math.max(0, checks));
      if (completed || data.verifyChain.bestStage >= 6) data.verifyChain.completed = true;
      writeProgress(data);
      return getSummary(data);
    },
    reset() {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
      return getSummary(defaultProgress());
    },
  };

  // Render the /game hub progress panel if present.
  const hubPanel = document.getElementById("game-progress-panel");
  if (hubPanel) {
    const pctEl = document.getElementById("gp-percent");
    const totalEl = document.getElementById("gp-total-score");
    const countEl = document.getElementById("gp-completed-count");
    const fillEl = document.getElementById("gp-bar-fill");
    const resetBtn = document.getElementById("gp-reset-btn");
    const g1El = document.getElementById("g1-progress");
    const g2El = document.getElementById("g2-progress");
    const g3El = document.getElementById("g3-progress");

    const formatGameTag = (done, started, text) => {
      if (done) return `Completed · ${text}`;
      if (started) return `In progress · ${text}`;
      return "Not played yet";
    };

    const renderHub = () => {
      const { percent, totalScore, completedCount, data } = getSummary();
      hubPanel.hidden = false;
      if (pctEl) pctEl.textContent = `${percent}%`;
      if (totalEl) totalEl.textContent = totalScore.toLocaleString("en-US");
      if (countEl) countEl.textContent = `${completedCount} / 3 completed`;
      if (fillEl) fillEl.style.width = `${percent}%`;

      if (g1El) {
        const fd = data.fieldDesk;
        g1El.textContent = formatGameTag(
          fd.completed,
          fd.casesCleared > 0 || fd.bestScore > 0,
          `Best ${fd.bestScore} pts (${fd.bestCorrect}/5)`
        );
        g1El.classList.toggle("is-done", fd.completed);
      }
      if (g2El) {
        const ic = data.interceptor;
        g2El.textContent = formatGameTag(
          ic.completed,
          ic.bestWave > 0 || ic.bestScore > 0,
          `Best ${ic.bestScore} pts (Wave ${ic.bestWave})`
        );
        g2El.classList.toggle("is-done", ic.completed);
      }
      if (g3El) {
        const vc = data.verifyChain;
        g3El.textContent = formatGameTag(
          vc.completed,
          vc.bestChecks > 0 || vc.bestScore > 0,
          `Best ${vc.bestScore} pts (Stage ${vc.bestStage}/6)`
        );
        g3El.classList.toggle("is-done", vc.completed);
      }
    };

    renderHub();
    window.addEventListener("pageshow", renderHub);

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (window.confirm("Reset all saved game scores and completion progress?")) {
          window.aikidoProgress.reset();
          renderHub();
        }
      });
    }
  }

  // Progressive enhancement: copy-link buttons on /share.
  document.querySelectorAll(".share-copy[data-copy]").forEach((btn) => {
    btn.hidden = false;
    let timer = null;
    const defaultLabel = btn.textContent;

    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy");
      if (!value) return;

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(value);
        } else {
          const input = document.createElement("input");
          input.value = value;
          document.body.appendChild(input);
          input.select();
          document.execCommand("copy");
          document.body.removeChild(input);
        }
        btn.textContent = "Copied";
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          btn.textContent = defaultLabel;
        }, 2000);
      } catch {
        btn.textContent = "Select link above";
      }
    });
  });
})();
