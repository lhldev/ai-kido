// Game 01: Field Desk — 5-Case AI Scam Triage
// Loaded exclusively by /game/field-desk (game/field-desk.html)
//
// Verdicts are triage calls, not guesses: "flag" (possible scam) or
// "clear" (legitimate beyond reasonable doubt). Three cases are subtle
// AI scams and two are genuine messages, so pattern-matching one answer
// fails the shift. Evidence checks raise the reward for correct calls;
// wrong verdicts deduct marks and cost a life.
(() => {
  const mount = document.getElementById("field-desk-app");
  if (!mount) return;

  const MAX_LIVES = 3;
  const POINTS_BASE = 600; // a correct verdict
  const POINTS_EVIDENCE = 150; // bonus for evidence-backed calls, cap for blind ones
  const POINTS_WRONG = 300; // deducted for a wrong verdict
  const PASS_MARK = 4; // correct calls needed to keep the desk
  const BLIND_NOTE =
    "You called it without opening a single check. The desk caps blind calls at " +
    (POINTS_BASE - POINTS_EVIDENCE) +
    " marks — evidence-backed calls earn " +
    (POINTS_BASE + POINTS_EVIDENCE) +
    ".";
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
      tag: "Voice Note",
      title: "Sister's Emergency Voice Note",
      verdict: "flag",
      artifactType: "WHATSAPP VOICE NOTE",
      artifactMeta: "10:42 PM · New Number",
      hasAudio: true,
      audioSrc: "/assets/audio/clone-sister.mp3",
      audioFreqs: [260, 295, 240, 310, 225, 280, 190],
      sender: "Aina 💜 · +60 11-3902 8841",
      extraMeta: [
        { label: "Saved as", value: "Not in your contacts" },
        { label: "Voice", value: "Sounds exactly like Aina" }
      ],
      body: "“[Her voice, perfect to the last syllable] Hey, I dropped my phone in a taxi! I'm at the clinic and my card is blocked. Please DuitNow RM850 to this driver's account now — don't call my old number, and don't tell Mum yet.”",
      tools: [
        {
          label: "Inspect the WhatsApp profile",
          result:
            "The profile photo is Aina's latest Instagram post — anyone can save a public photo. The number was activated four days ago."
        },
        {
          label: "Call Aina's real saved number",
          result:
            "She picks up instantly. She is at home studying, phone in hand. She never sent any voice note."
        }
      ],
      why: "Cloning a voice takes seconds of audio from social media, so a perfect voice proves nothing. The only real test is the callback on the number you already have.",
      missNote:
        "A flawless voice, a familiar photo and a sweet display name are exactly what a clone produces. The new number, the money, and “don't tell Mum” were the tells."
    },
    {
      id: "02",
      tag: "Bank SMS",
      title: "Midnight Card-Block Alert",
      verdict: "clear",
      artifactType: "SMS · SECURITY ALERT",
      artifactMeta: "02:17 AM · Shortcode 66399",
      sender: "BANKMAJU (66399)",
      body: "“BANKMAJU: We blocked a suspicious RM1,450 online charge on your card ending 4821. No money left your account. If this was not you, open your BANKMAJU app or call the number printed on your card. Do not reply to this SMS.”",
      tools: [
        {
          label: "Scan the message for links or requests",
          result:
            "Nothing to tap, no login page, no password, no TAC. It points you to the app you already have and the number printed on the card."
        },
        {
          label: "Open the official BANKMAJU app",
          result:
            "The same RM1,450 block alert is inside the app, and shortcode 66399 matches the number on the bank's published contact page."
        }
      ],
      why: "Alarming language is not the same as pressure to act. Genuine alerts tell you what happened and hand you an official channel — they never carry links or ask for codes.",
      missNote:
        "It sounded scary, but read what it asked for: nothing. No link, no code, no deadline — and it checked out inside the official app."
    },
    {
      id: "03",
      tag: "Gov Email",
      title: "Government Bursary Approval",
      verdict: "clear",
      artifactType: "EMAIL · .GOV.MY SENDER",
      artifactMeta: "Mon 09:04 · Automated Notice",
      sender: "Jabatan Bantuan Pelajar <noreply@jbp.gov.my>",
      extraMeta: [
        { label: "Subject", value: "Back-to-School Bursary — Approved (RM300)" },
        { label: "Replies", value: "Not monitored" }
      ],
      body: "“Dear Student, your Back-to-School bursary (RM300) has been APPROVED. Collect your approval letter at your school's Pejabat Bursari counter between 1 and 20 March, 9am–1pm. Bring your student ID. This is an automated notice; replies are not monitored. If you did not apply, kindly disregard. — Unit Bursari, JBP”",
      tools: [
        {
          label: "Check the sender's domain",
          result:
            "MYNIC registers .gov.my only for verified Malaysian government bodies. jbp.gov.my matches the department's published contact page."
        },
        {
          label: "Check what the email asks for",
          result:
            "Nothing. No link, no login, no fee, no code, no countdown. It points you to your own school office — a counter you can walk up to."
        }
      ],
      why: "Real notices come from domains a scammer cannot register, ask for nothing sensitive, and give you weeks — not minutes — to act.",
      missNote:
        "“Government + money” set off the alarm, but nothing here demanded action. The .gov.my domain and the walk-in collection channel are what genuine looks like."
    },
    {
      id: "04",
      tag: "Video Call",
      title: "Cousin's Late-Night Video Call",
      verdict: "flag",
      artifactType: "VIDEO CALL · NEW ACCOUNT",
      artifactMeta: "11:58 PM · 0:06 Clip",
      hasAudio: true,
      audioSrc: "/assets/audio/clone-amir.mp3",
      audioFreqs: [195, 205, 198, 201, 192, 200, 194],
      sender: "Amir_Backup_99 · New account",
      extraMeta: [
        { label: "Video", value: "Smooth and natural — no glitches" },
        { label: "Audio", value: "“Mic broken — typing in chat”" }
      ],
      body: "“[His face on cam, clear and steady] Bro, my mic is spoiled, that's why I'm typing. It's really me — look at the cam. Can DuitNow RM300 for Grab? I'll pay you back tonight, promise.”",
      tools: [
        {
          label: "Watch the clip to the end",
          result:
            "At 0:06 the video restarts with an identical blink and head-tilt. A live call never loops."
        },
        {
          label: "Message Amir's usual WhatsApp",
          result:
            "“That's not me. Someone scraped my selfie video and made a fake account — report it.”"
        }
      ],
      why: "Face swaps look perfect now, so smooth video proves nothing. A silent “broken mic”, a looped clip and a small urgent loan are the script.",
      missNote:
        "“Don't call, just watch my face” steers you to the one thing AI can fake perfectly. Only the account you already know is real."
    },
    {
      id: "05",
      tag: "Rebate Portal",
      title: "3-Hour-Old Rebate Portal",
      verdict: "flag",
      artifactType: "WEBSITE · SPONSORED LINK",
      artifactMeta: "Pixel-perfect clone · Live chat",
      urlBar: "https://www.bankmaju.com.my.rebate-claim.org/login",
      sealType: "bank-mirror",
      docHeader: {
        authority: "BANK MAJU · STUDENT REBATE",
        sub: "RM200 Book Rebate Claim Portal"
      },
      docFields: [
        { label: "Domain age", value: "Registered 3 hours ago" },
        { label: "Page match", value: "Identical to the real site" }
      ],
      body: "Live chat — “Hi! I'm Nadia from rebate support. To release your RM200, enter your username, password and the TAC we SMS you. The offer closes in 45 minutes!”",
      tools: [
        {
          label: "Read the full URL, right to left",
          result:
            "The domain is the part just before the first slash: rebate-claim.org. “bankmaju.com.my” is only a subdomain costume — banks never host claim portals on .org."
        },
        {
          label: "Type bankmaju.com.my yourself",
          result:
            "The real site has no rebate portal and a standing banner: “We never ask for your password or TAC.”"
        }
      ],
      why: "AI can clone a bank's site — logo, layout, even the live chat — in hours. The costume always cracks at the URL: the real domain is the last two labels before the slash.",
      missNote:
        "The perfect logo and the polite live chat were the costume. The 45-minute clock and the TAC demand were the con."
    }
  ];

  const TOTAL_CHECKS = CASES.reduce((n, c) => n + c.tools.length, 0);

  let idx = 0;
  let score = 0;
  let lives = MAX_LIVES;
  let correctCount = 0;
  let checksRun = 0;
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
    checksRun = 0;
    openedTools = new Set();
    answered = null;
    results = [];
    render();
  }

  function handleVerdict(choice) {
    if (answered) return;
    const c = CASES[idx];
    const isCorrect = choice === c.verdict;
    const checked = openedTools.size > 0;
    let points;
    if (isCorrect) {
      points = checked
        ? POINTS_BASE + POINTS_EVIDENCE
        : POINTS_BASE - POINTS_EVIDENCE;
      correctCount += 1;
    } else {
      points = -POINTS_WRONG;
      lives = Math.max(0, lives - 1);
    }
    score = Math.max(0, score + points);
    checksRun += openedTools.size;
    answered = { choice, isCorrect, checked, points };
    results.push({
      title: c.title,
      verdict: c.verdict,
      choice,
      isCorrect,
      points,
      why: c.why
    });
    if (window.aikidoProgress) {
      window.aikidoProgress.recordFieldDesk({
        score,
        correct: correctCount,
        casesCleared: results.length,
        completed: lives > 0 && idx + 1 >= CASES.length,
      });
    }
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
        <div class="doc-certificate">
          ${getDocSealSvg(c.sealType)}
          <div class="doc-header">
            <p class="doc-authority">${esc(c.docHeader.authority)}</p>
            <p class="doc-sub">${esc(c.docHeader.sub)}</p>
          </div>
          <dl class="doc-grid">${fields}</dl>
          <div class="bubble">${esc(c.body)}</div>
        </div>`;
    } else {
      const metaRows = [];
      if (c.sender) metaRows.push({ label: "From", value: c.sender });
      (c.extraMeta || []).forEach((r) => metaRows.push(r));
      const metaHtml = `<dl class="msg-meta">${metaRows
        .map((r) => `<div><dt>${esc(r.label)}</dt><dd>${esc(r.value)}</dd></div>`)
        .join("")}</dl>`;
      exhibitBody = `
        ${metaHtml}
        ${audioHtml}
        <div class="bubble">${esc(c.body)}</div>`;
    }

    const openedCount = answered ? c.tools.length : openedTools.size;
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

    let feedbackHtml = "";
    if (answered) {
      const head = answered.isCorrect
        ? answered.checked
          ? `Verified call · +${answered.points} marks`
          : `Right call, no evidence opened · +${answered.points} marks`
        : `Wrong call · −${POINTS_WRONG} marks · one life lost`;
      const detail = !answered.isCorrect
        ? `<p>You ${
            answered.choice === "flag" ? "flagged a genuine notice" : "cleared a scam"
          }. ${esc(c.missNote)}</p>`
        : answered.checked
          ? ""
          : `<p>${BLIND_NOTE}</p>`;
      feedbackHtml = `<div class="feedback-box ${answered.isCorrect ? "" : "feedback-box--wrong"}">
          <div class="feedback-head">
            <p class="feedback-verdict">${head}</p>
          </div>
          ${detail}
          <p>${esc(c.why)}</p>
          <div class="actions" style="margin-top:1rem;">
            <button type="button" class="btn btn--solid" id="fd-next-btn">
              ${idx + 1 >= CASES.length || lives <= 0 ? "See Debrief →" : "Next Case →"}
            </button>
          </div>
        </div>`;
    }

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

          <div class="tool-panel">
            <div class="tool-box">
              <p class="tool-box-title">
                <span>1. Inspect the evidence</span>
                <span>${openedCount}/${c.tools.length} checked</span>
              </p>
              <div>${toolsHtml}</div>
            </div>

            <div class="tool-box" style="margin-top:1rem;">
              <p class="tool-box-title">
                <span>2. Field verdict</span>
                <span>Wrong call: −${POINTS_WRONG} marks + a life</span>
              </p>
              <div class="fd-verdict-grid">
                <button type="button" class="fd-verdict-btn fd-verdict-btn--flag ${
                  answered && answered.choice === "flag"
                    ? answered.isCorrect
                      ? "is-chosen-correct"
                      : "is-chosen-wrong"
                    : ""
                }" data-verdict="flag" ${answered ? "disabled" : ""}>
                  <span class="fd-verdict-main">Possible Scam / Flag</span>
                  <span class="fd-verdict-sub">Something doesn't add up</span>
                </button>
                <button type="button" class="fd-verdict-btn fd-verdict-btn--clear ${
                  answered && answered.choice === "clear"
                    ? answered.isCorrect
                      ? "is-chosen-correct"
                      : "is-chosen-wrong"
                    : ""
                }" data-verdict="clear" ${answered ? "disabled" : ""}>
                  <span class="fd-verdict-main">Legitimate (Beyond Reasonable Doubt)</span>
                  <span class="fd-verdict-sub">Only if the evidence holds</span>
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

    const completed = lives > 0 && idx >= CASES.length;
    const prog = window.aikidoProgress
      ? window.aikidoProgress.recordFieldDesk({
          score,
          correct: correctCount,
          casesCleared: results.length,
          completed,
        })
      : null;
    const bestScore = prog ? prog.data.fieldDesk.bestScore : score;

    let stamp;
    let headline;
    if (lives <= 0) {
      stamp = "Out of lives";
      headline = `Three wrong calls — the desk reassigned you after ${results.length} case${results.length === 1 ? "" : "s"}.`;
    } else if (correctCount === CASES.length) {
      stamp = "Commended";
      headline = "A clean shift — 5 out of 5.";
    } else if (correctCount >= PASS_MARK) {
      stamp = "Passed";
      headline = `You got ${correctCount} out of ${CASES.length}.`;
    } else {
      stamp = "Reassigned";
      headline = `${correctCount} out of ${CASES.length} — below the ${PASS_MARK}-of-${CASES.length} accuracy bar.`;
    }

    const listHtml = results
      .map((r) => {
        const rightCall =
          r.verdict === "flag" ? "Flag (possible scam)" : "Clear (legitimate)";
        const yourCall = r.choice === "flag" ? "Flag" : "Clear";
        const pts = `${r.points >= 0 ? "+" : "−"}${Math.abs(r.points)} marks`;
        return `<li class="${r.isCorrect ? "" : "is-missed"}">
          <strong>${esc(r.title)}</strong>
          <p>Right call: ${rightCall} · You: ${yourCall} · ${pts}</p>
          ${r.isCorrect ? "" : `<p>${esc(r.why)}</p>`}
        </li>`;
      })
      .join("");

    mount.innerHTML = `
      <div class="debrief-card">
        <div class="debrief-top">
          <div>
            <p class="stage-kicker">Shift Complete</p>
            <h2 style="margin-top:0.35rem;">${headline}</h2>
          </div>
          <p class="case-stamp">${stamp}</p>
        </div>

        <dl class="debrief-score-grid">
          <div class="debrief-stat">
            <dt>Score</dt>
            <dd>${score}</dd>
          </div>
          <div class="debrief-stat">
            <dt>Best Score</dt>
            <dd>${bestScore}</dd>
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

        <p class="flagged-counter">Evidence checks run: ${checksRun} of ${TOTAL_CHECKS} · blind calls earn ${
      POINTS_BASE - POINTS_EVIDENCE
    } marks, evidence-backed calls ${POINTS_BASE + POINTS_EVIDENCE} · wrong calls −${POINTS_WRONG} and a life.</p>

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
