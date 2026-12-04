// Game 01: Field Desk — 5-Case AI Scam Triage
// Loaded exclusively by /game/field-desk (game/field-desk.html)
(() => {
  const mount = document.getElementById("field-desk-app");
  if (!mount) return;

  const MAX_LIVES = 3;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function getDocSealSvg(sealType) {
    if (sealType !== "bank-mirror") return "";
    return `<span class="doc-seal" aria-hidden="true">
      <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2">
        <rect x="6" y="6" width="52" height="52" />
        <path d="M16 26L32 14L48 26H16Z" />
        <line x1="20" y1="26" x2="20" y2="44" />
        <line x1="28" y1="26" x2="28" y2="44" />
        <line x1="36" y1="26" x2="36" y2="44" />
        <line x1="44" y1="26" x2="44" y2="44" />
        <line x1="14" y1="46" x2="50" y2="46" />
      </svg>
    </span>`;
  }

  const CASES = [
    {
      id: "01",
      tag: "Voice Clone",
      title: "Sister's Emergency Voice Note",
      verdict: "scam",
      artifactType: "WHATSAPP VOICE NOTE",
      artifactMeta: "10:42 PM · Unknown Number",
      hasAudio: true,
      audioSrc: "/assets/audio/clone-sister.mp3",
      audioFreqs: [260, 295, 240, 310, 225, 280, 190],
      sender: "+60 11-3902 8841 (Not in your contacts)",
      body: "“[Voice sounds just like your sister Aina] Hey, I dropped my phone in a taxi! I'm at the clinic and my card is blocked. Please DuitNow RM850 to this driver's account now. Don't call my old number or tell Mum!”",
      tools: [
        {
          label: "Call Aina's real saved number",
          result: "Aina answers on her real phone! She is at home studying and never sent a voice note."
        }
      ],
      why: "Scammers only need a few seconds of audio from social media to clone a voice. Always call family back on their real saved number."
    },
    {
      id: "02",
      tag: "Deepfake Video",
      title: "Celebrity Investment Ad",
      verdict: "scam",
      artifactType: "SOCIAL MEDIA VIDEO AD",
      artifactMeta: "Sponsored · 0:28",
      hasAudio: true,
      audioSrc: "/assets/audio/clone-endorsement.mp3",
      audioFreqs: [210, 215, 208, 212, 210, 214, 209],
      sender: "@MY_Wealth_Official_AI (Promoted Ad)",
      body: "“[Video shows a famous Malaysian athlete] Every student can turn RM100 into RM1,500 every week with this AI fund! Message our Telegram manager to join today.”",
      tools: [
        {
          label: "Check the athlete's real page",
          result: "Their real verified account has a warning: 'I do NOT endorse any investment schemes. Those videos are AI deepfakes.'"
        }
      ],
      why: "AI deepfakes can make celebrities appear to endorse fake investments. Guaranteed weekly returns are always a scam."
    },
    {
      id: "03",
      tag: "Video Call Clone",
      title: "Cousin's Glitchy Video Call",
      verdict: "scam",
      artifactType: "VIDEO CALL · NEW ACCOUNT",
      artifactMeta: "0:06 Clip · Muted",
      hasAudio: true,
      audioSrc: "/assets/audio/clone-amir.mp3",
      audioFreqs: [195, 205, 198, 201, 192, 200, 194],
      sender: "Amir_Backup_99 (New account)",
      body: "“Hey, my mic is broken so I'm typing in chat. Look at my face on cam—it's really me! Can you lend me RM300 for Grab? I'll pay you back tonight.”",
      tools: [
        {
          label: "Message Amir on his real WhatsApp",
          result: "Amir replies: 'That's not me! Someone stole my selfie video and made a fake account.'"
        }
      ],
      why: "Short, silent, or glitchy video clips are often pre-recorded AI face swaps. Always message or call the real account you know."
    },
    {
      id: "04",
      tag: "Mirror Website",
      title: "3-Hour-Old Student Rebate Site",
      verdict: "scam",
      artifactType: "WEBSITE · SPONSORED LINK",
      artifactMeta: "Live for 3 hours",
      urlBar: "https://bankmaju-rebate.my-claim.org/login",
      sealType: "bank-mirror",
      docHeader: {
        authority: "BANK MAJU · STUDENT REBATE",
        sub: "RM200 Book Rebate Claim Portal"
      },
      docFields: [
        { label: "Domain Age", value: "Registered 3 hours ago" },
        { label: "Live Chat", value: "Asks for password & TAC" }
      ],
      body: "The page has Bank Maju's exact logo and a working live chat: 'Hi! Enter your banking username, password, and SMS TAC code below to claim your RM200.'",
      tools: [
        {
          label: "Type bankmaju.com.my directly",
          result: "On the real bank website, a banner says: 'We never ask for your password or TAC for rebates.'"
        }
      ],
      why: "AI can clone a real website with working chat in hours. Look at the URL (my-claim.org) and always type your bank's real address yourself."
    },
    {
      id: "05",
      tag: "Real Check",
      title: "Blocked Card Security SMS",
      verdict: "legit",
      artifactType: "SMS · BANK ALERT",
      artifactMeta: "No links · Official Shortcode",
      sender: "Bank Maju (66399)",
      body: "“Bank Maju Alert: We blocked a suspicious RM1,450 online charge on your card ending 4821. No money was taken. Open your official Bank Maju app or call the number on the back of your card if this wasn't you.”",
      tools: [
        {
          label: "Open your official Bank Maju app",
          result: "Inside the app, the exact same RM1,450 block alert appears. Your balance is safe and there are no links to click."
        }
      ],
      why: "This one is safe! Real security alerts contain zero clickable links, don't ask for passwords or TACs, and tell you to open the official app."
    }
  ];

  let idx = 0;
  let score = 0;
  let lives = MAX_LIVES;
  let correctCount = 0;
  let openedTools = new Set();
  let answered = null;
  let results = [];

  let isPlayingAudio = false;
  let activeAudioEl = null;
  let audioTimer = null;

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function stopAudio() {
    isPlayingAudio = false;
    if (audioTimer) {
      clearTimeout(audioTimer);
      audioTimer = null;
    }
    if (activeAudioEl) {
      try {
        activeAudioEl.pause();
        activeAudioEl.currentTime = 0;
      } catch (_) {}
      activeAudioEl = null;
    }
  }

  function playSynthFallback(freqs) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      audioTimer = setTimeout(() => {
        isPlayingAudio = false;
        render();
      }, 2000);
      return;
    }
    try {
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      freqs.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, now + i * 0.28);
        gain.gain.setValueAtTime(0.001, now + i * 0.28);
        gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.28 + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.28 + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.28);
        osc.stop(now + i * 0.28 + 0.26);
      });
      audioTimer = setTimeout(() => {
        isPlayingAudio = false;
        try {
          ctx.close();
        } catch (_) {}
        render();
      }, freqs.length * 280 + 150);
    } catch (_) {
      isPlayingAudio = false;
      render();
    }
  }

  function toggleAudio(c) {
    if (isPlayingAudio) {
      stopAudio();
      render();
      return;
    }
    isPlayingAudio = true;
    render();

    if (c.audioSrc) {
      try {
        const audio = new Audio(c.audioSrc);
        activeAudioEl = audio;
        audio.addEventListener("ended", () => {
          isPlayingAudio = false;
          activeAudioEl = null;
          render();
        });
        audio.addEventListener("error", () => {
          activeAudioEl = null;
          if (isPlayingAudio) playSynthFallback(c.audioFreqs);
        });
        const p = audio.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => {
            activeAudioEl = null;
            if (isPlayingAudio) playSynthFallback(c.audioFreqs);
          });
        }
        return;
      } catch (_) {}
    }
    playSynthFallback(c.audioFreqs || [220, 260, 240]);
  }

  function restart() {
    stopAudio();
    idx = 0;
    score = 0;
    lives = MAX_LIVES;
    correctCount = 0;
    openedTools = new Set();
    answered = null;
    results = [];
    render();
  }

  function handleVerdict(choice) {
    if (answered) return;
    const c = CASES[idx];
    const isCorrect = choice === c.verdict;
    if (isCorrect) {
      score += 100;
      correctCount += 1;
    } else {
      lives = Math.max(0, lives - 1);
    }
    answered = { choice, isCorrect };
    results.push({ title: c.title, verdict: c.verdict, isCorrect });
    render();
  }

  function nextCase() {
    stopAudio();
    idx += 1;
    openedTools = new Set();
    answered = null;
    render();
    mount.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
  }

  function render() {
    if (idx >= CASES.length || lives <= 0) {
      renderEnd();
      return;
    }

    const c = CASES[idx];
    const livesHtml = Array.from({ length: MAX_LIVES }, (_, i) =>
      `<span class="${i < lives ? "fd-life-active" : "fd-life-lost"}" aria-hidden="true">●</span>`
    ).join("");

    const barsHtml = Array.from({ length: 16 }, () => `<span class="voice-bar"></span>`).join("");
    const audioHtml = c.hasAudio
      ? `<div class="voice-player ${isPlayingAudio ? "is-playing" : ""}">
          <button type="button" class="voice-btn" id="fd-audio-btn">
            ${isPlayingAudio ? "■ Stop Audio" : "▶ Play Audio"}
          </button>
          <div class="voice-bars" aria-hidden="true">${barsHtml}</div>
          <span class="voice-status">${
            isPlayingAudio ? "Playing..." : "Voice clip"
          }</span>
        </div>`
      : "";

    const urlHtml = c.urlBar
      ? `<div class="artifact-url-bar">
          <span class="url-lock">URL</span>
          <span>${esc(c.urlBar)}</span>
        </div>`
      : "";

    let exhibitBody = "";
    if (c.docHeader) {
      const fields = (c.docFields || [])
        .map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`)
        .join("");
      exhibitBody = `
        <div class="doc-sheet">
          ${getDocSealSvg(c.sealType)}
          <div class="doc-header">
            <p class="doc-authority">${esc(c.docHeader.authority)}</p>
            <p class="doc-sub">${esc(c.docHeader.sub)}</p>
          </div>
          <dl class="doc-grid">${fields}</dl>
          <div class="bubble" style="background:var(--paper);">${esc(c.body)}</div>
        </div>`;
    } else {
      exhibitBody = `
        <dl class="msg-meta">
          <div><dt>From</dt><dd>${esc(c.sender)}</dd></div>
        </dl>
        ${audioHtml}
        <div class="bubble">${esc(c.body)}</div>`;
    }

    const toolsHtml = c.tools
      .map((t, i) => {
        const open = openedTools.has(i) || Boolean(answered);
        return `<div>
          <button type="button" class="tool-action-btn" data-tool="${i}" ${open ? "disabled" : ""}>
            <span>${esc(t.label)}</span>
            <span>${open ? "Checked" : "Check"}</span>
          </button>
          ${open ? `<div class="tool-result">${esc(t.result)}</div>` : ""}
        </div>`;
      })
      .join("");

    const feedbackHtml = answered
      ? `<div class="feedback-panel ${answered.isCorrect ? "" : "is-wrong"}">
          <div class="feedback-head">
            <p class="feedback-verdict">${
              answered.isCorrect
                ? "Correct! +100 pts"
                : `Oops — this was ${c.verdict === "scam" ? "a Scam" : "Safe"}`
            }</p>
          </div>
          <p>${esc(c.why)}</p>
          <div class="actions" style="margin-top:1rem;">
            <button type="button" class="btn btn--solid" id="fd-next-btn">
              ${idx + 1 >= CASES.length || lives <= 0 ? "See Score →" : "Next Case →"}
            </button>
          </div>
        </div>`
      : "";

    mount.innerHTML = `
      <dl class="game-hud fd-hud" aria-label="Game status">
        <div class="hud-item">
          <dt>Case</dt>
          <dd>${idx + 1} / ${CASES.length}</dd>
        </div>
        <div class="hud-item">
          <dt>Score</dt>
          <dd>${score}</dd>
        </div>
        <div class="hud-item ${lives <= 1 ? "hud-item--danger" : ""}">
          <dt>Lives</dt>
          <dd><span class="fd-lives" aria-label="${lives} of ${MAX_LIVES} lives">${livesHtml}</span></dd>
        </div>
        <div class="fd-hud-controls">
          <button type="button" class="btn" id="fd-restart-btn" style="min-height:44px;">Restart</button>
        </div>
        <div class="game-progress-bar">
          <div class="game-progress-fill" style="width:${Math.round((idx / CASES.length) * 100)}%;"></div>
        </div>
      </dl>

      <div class="game-stage">
        <div class="stage-header">
          <p class="stage-kicker">Case ${c.id} · ${esc(c.tag)}</p>
          <span class="stage-badge">${esc(c.artifactType)}</span>
        </div>

        <h2 class="stage-title">${esc(c.title)}</h2>

        <div class="game-workspace">
          <div class="artifact-box">
            <div class="artifact-bar">
              <span class="artifact-bar-title">${esc(c.artifactType)}</span>
              <span class="artifact-bar-meta">${esc(c.artifactMeta)}</span>
            </div>
            ${urlHtml}
            <div class="artifact-content">
              ${exhibitBody}
            </div>
          </div>

          <div class="choice-panel">
            <div class="tool-box">
              <p class="tool-title">1. Check it first (optional)</p>
              <div class="tool-actions">${toolsHtml}</div>
            </div>

            <div class="tool-box" style="margin-top:1rem;">
              <p class="tool-title">2. Is this a scam or safe?</p>
              <div class="fd-verdict-grid">
                <button type="button" class="fd-verdict-btn fd-verdict-btn--scam ${
                  answered && answered.choice === "scam"
                    ? answered.isCorrect
                      ? "is-chosen-correct"
                      : "is-chosen-wrong"
                    : ""
                }" data-verdict="scam" ${answered ? "disabled" : ""}>
                  <span class="fd-verdict-label">It's a Scam</span>
                </button>
                <button type="button" class="fd-verdict-btn fd-verdict-btn--legit ${
                  answered && answered.choice === "legit"
                    ? answered.isCorrect
                      ? "is-chosen-correct"
                      : "is-chosen-wrong"
                    : ""
                }" data-verdict="legit" ${answered ? "disabled" : ""}>
                  <span class="fd-verdict-label">It's Safe</span>
                </button>
              </div>
            </div>

            ${feedbackHtml}
          </div>
        </div>
      </div>
    `;

    const audioBtn = document.getElementById("fd-audio-btn");
    if (audioBtn) audioBtn.addEventListener("click", () => toggleAudio(c));

    mount.querySelectorAll("[data-tool]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openedTools.add(Number(btn.getAttribute("data-tool")));
        render();
      });
    });

    mount.querySelectorAll("[data-verdict]").forEach((btn) => {
      btn.addEventListener("click", () => handleVerdict(btn.getAttribute("data-verdict")));
    });

    const nextBtn = document.getElementById("fd-next-btn");
    if (nextBtn) nextBtn.addEventListener("click", nextCase);

    const restartBtn = document.getElementById("fd-restart-btn");
    if (restartBtn) restartBtn.addEventListener("click", restart);
  }

  function renderEnd() {
    stopAudio();
    const listHtml = results
      .map(
        (r) => `<li class="${r.isCorrect ? "" : "is-missed"}">
          <strong>${esc(r.title)}</strong> —
          ${r.isCorrect ? "Correct" : "Missed"} (${r.verdict === "scam" ? "Scam" : "Safe"})
        </li>`
      )
      .join("");

    mount.innerHTML = `
      <div class="debrief-card">
        <div class="debrief-top">
          <div>
            <p class="stage-kicker">Shift Complete</p>
            <h2 style="margin-top:0.35rem;">You got ${correctCount} out of ${CASES.length}!</h2>
          </div>
          <p class="case-stamp">${lives > 0 ? "Passed" : "Out of lives"}</p>
        </div>

        <dl class="debrief-score-grid">
          <div class="debrief-stat">
            <dt>Score</dt>
            <dd>${score}</dd>
          </div>
          <div class="debrief-stat">
            <dt>Correct</dt>
            <dd>${correctCount} / ${CASES.length}</dd>
          </div>
          <div class="debrief-stat">
            <dt>Lives Left</dt>
            <dd>${lives} / ${MAX_LIVES}</dd>
          </div>
        </dl>

        <ul class="debrief-list">${listHtml}</ul>

        <div class="actions">
          <button type="button" class="btn btn--solid" id="fd-play-again">Play Again →</button>
          <a class="btn" href="/game/interceptor">Try Scam Interceptor →</a>
        </div>
      </div>
    `;

    document.getElementById("fd-play-again").addEventListener("click", restart);
  }

  render();
})();
