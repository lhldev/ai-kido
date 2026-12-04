// Game 02: Scam Interceptor — ZType-style typing defense arcade
// Loaded exclusively by /game/interceptor (game/interceptor.html)
// Typographic editorial canvas renderer: paper, ink, hairline grid,
// marker target lock, stamp danger, game teal. No dark mode, no glow.
(() => {
  "use strict";

  const mount = document.getElementById("interceptor-app");
  if (!mount) return;

  /* ------------------------------------------------------------------ */
  /* Tokens (read from styles.css custom properties)                     */
  /* ------------------------------------------------------------------ */
  const rootStyle = getComputedStyle(document.documentElement);
  const token = (name, fallback) =>
    (rootStyle.getPropertyValue(name) || "").trim() || fallback;

  const C = {
    paper: token("--paper", "#F7F3EA"),
    surface: token("--surface", "#FFFDF8"),
    ink: token("--ink", "#14110F"),
    inkMuted: token("--ink-muted", "#5A544C"),
    rule: token("--rule", "#D9D1C1"),
    ruleStrong: token("--rule-strong", "#B7AC97"),
    stamp: token("--stamp", "#B23A2E"),
    marker: token("--marker", "#F2E14C"),
    game: token("--game", "#15524F")
  };

  const MONO = '"JetBrains Mono", ui-monospace, monospace';
  const DISPLAY = '"Fraunces", "Iowan Old Style", Georgia, serif';

  const reducedMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = reducedMQ.matches;
  reducedMQ.addEventListener("change", (e) => {
    reduced = e.matches;
  });

  /* ------------------------------------------------------------------ */
  /* Wave vocabulary (AI-kido material)                                 */
  /* ------------------------------------------------------------------ */
  const WAVE_POOL = {
    1: ["URGENT", "TAC", "OTP", "CLICK", "SUSPEND", "PRIZE", "VERIFY", "LINK"],
    2: ["CLONE", "DEEPFAKE", "VOICE", "LIPSYNC", "AVATAR", "SPOOF", "FAKECALL", "SCRIPT"],
    3: ["MIRROR", "WHOIS", "CLONED", "SEAL", "PASSPORT", "PERMIT", "LICENCE", "PHISH"]
  };
  const ALL_DRONE_WORDS = WAVE_POOL[1].concat(WAVE_POOL[2], WAVE_POOL[3]);
  const BOSS_PHRASES = ["BANK-MIRROR", "FAKE-CERTIFICATE", "VOICE-EMERGENCY", "ROMANCE-PERMIT"];

  const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

  const WAVES = [
    { name: "Phishing & Urgency", words: WAVE_POOL[1], drones: 9, bosses: 0, speed: 26, spawnMs: 1500 },
    { name: "Voice Clones & Deepfakes", words: WAVE_POOL[2], drones: 11, bosses: 0, speed: 34, spawnMs: 1300 },
    { name: "Mirror Sites & Forgeries", words: WAVE_POOL[3], drones: 13, bosses: 0, speed: 42, spawnMs: 1150 }
  ];

  /* ------------------------------------------------------------------ */
  /* Security Checkpoints — wave-gate scenario questions drawn from     */
  /* the /learn workshop lessons (AI-kido material). Gating wave N+1    */
  /* requires answering the checkpoint after wave N. Correct: bonus     */
  /* marks + full 997 charge. Wrong: lost marks, a shield, and a        */
  /* penalty drone swarm in the next wave.                               */
  /* ------------------------------------------------------------------ */
  const CHECKPOINTS = [
    {
      scenario:
        "An unknown number sends a voice note that sounds exactly like your sister: \"Mak, my phone broke — new number. Quick, read me the TAC code the bank just sent you.\"",
      answers: [
        "Read her the code — the voice is really hers",
        "Ask her to send a selfie to prove it",
        "Hang up and call her on the number you already have",
        "Ask the \"bank\" a security question first"
      ],
      correct: 2,
      explain:
        "A cloned voice takes seconds of audio to fake, and nobody genuine ever needs your TAC read out. Call back on the number you already trust."
    },
    {
      scenario:
        "A video call shows a \"government officer\" with an ID card: your MyKad was \"misused\" — move your savings to a \"safe account\" within 24 hours or face arrest.",
      answers: [
        "Transfer at once — the 24-hour deadline is legal",
        "Pay a small deposit first while you check",
        "Refuse — real agencies never demand transfers to a \"safe account\"",
        "Let the officer move the funds for you"
      ],
      correct: 2,
      explain:
        "Real agencies and banks never move your money by phone. The \"safe account\" is the scammer's — and a convincing video caller can be a deepfake."
    },
    {
      scenario:
        "An SMS lands in your real bank's message thread: \"Account SUSPENDED in 30 mins. Verify now: maybank2u-secure1.com-verify.info\". Which signal is strongest?",
      answers: [
        "The word SUSPENDED is in capital letters",
        "The domain is a mirror lookalike, not the bank's real domain",
        "It arrived in the same thread as genuine bank SMSes",
        "30 minutes is too short for a bank deadline"
      ],
      correct: 1,
      explain:
        "Spoofed sender IDs slip fake SMSes into the real thread. What they cannot copy is the bank's genuine domain — type it yourself or use the app."
    },
    {
      scenario:
        "An \"easy job\" pays RM300 a day for liking videos — after a RM50 activation fee. Then RM3,000 lands in your account and you must forward it on, keeping RM300. The correct read?",
      answers: [
        "The fee is normal — payouts unlock after payment",
        "Wait until the RM3,000 actually arrives",
        "Forwarding money is normal remote work",
        "It is a mule scam — real jobs charge no fees and move no strangers' money"
      ],
      correct: 3,
      explain:
        "Pay-to-work and moving other people's money make you the mule. Check the receiving account on Semak Mule, and walk away."
    },
    {
      scenario:
        "You just realised the RM1,200 you transferred went to a scammer. What is the correct sequence right now?",
      answers: [
        "Wait a day and hope the bank reverses it",
        "Call 997 (NSRC) now, then your bank's fraud hotline",
        "Post the scammer's account number on social media",
        "Demand a refund from the scammer first"
      ],
      correct: 1,
      explain:
        "Funds move fast — NSRC 997 plus the bank's 24-hour fraud line give the best freeze odds. Never bargain with the scammer."
    },
    {
      scenario:
        "Your \"school principal's\" number asks parents to bank in RM120, quoting your full name, class and yesterday's absence. What do those personal details prove?",
      answers: [
        "Nothing — details can be scraped, and numbers and voices cloned",
        "The details prove it is really the school",
        "Caller ID showing the school's number proves it",
        "Only the school knows your class, so it is safe"
      ],
      correct: 0,
      explain:
        "Personalised details, caller ID and voices can all be faked or scraped. Verify the channel yourself — call the school's published number."
    }
  ];

  const CK_PREFIX = ["PERMIT", "FAKE", "TRAP", "LURE", "MULE"];
  const CK_BONUS = 400;
  const CK_PENALTY = 150;
  const CK_SWARM_DRONES = 3;
  const CK_SWARM_SPEED = 0.7;

  function getWaveConfig(n) {
    if (n <= 3) return WAVES[n - 1];
    const step = n - 3; // endless escalation past wave 3
    return {
      name: "Boss Scam Swarm " + (ROMAN[step - 1] || step),
      words: ALL_DRONE_WORDS,
      drones: Math.min(10 + step, 18),
      bosses: Math.min(1 + Math.ceil(step / 2), 4),
      speed: Math.min(46 + step * 4, 88),
      spawnMs: Math.max(1100 - step * 70, 520)
    };
  }

  // The checkpoint after wave N gates entry into wave N + 1.
  // Wave 4 (the first Boss wave) and every later wave keep drawing from
  // the rotating pool once the six core checkpoints are consumed.
  function getCheckpoint(afterWave) {
    if (afterWave < 1) afterWave = 1;
    return CHECKPOINTS[(afterWave - 1) % CHECKPOINTS.length];
  }

  const pad2 = (n) => (n < 10 ? "0" + n : String(n));

  /* ------------------------------------------------------------------ */
  /* Markup injected into #interceptor-app (classes from interceptor.html) */
  /* ------------------------------------------------------------------ */
  mount.innerHTML = `
<div class="interceptor-cabinet">
  <div class="interceptor-top-bar">
    <div class="interceptor-callsign">
      <span aria-hidden="true">Radar · NSRC 997</span>
      <span class="interceptor-wave-pill" id="igWavePill">Wave 01 · Phishing &amp; Urgency</span>
    </div>
    <div class="interceptor-controls">
      <button class="interceptor-ctrl-btn" id="igMuteBtn" type="button" aria-pressed="false">Mute</button>
      <button class="interceptor-ctrl-btn" id="igPauseBtn" type="button" disabled>Pause</button>
      <button class="interceptor-ctrl-btn" id="igRestartBtn" type="button" disabled>Restart</button>
    </div>
  </div>

  <dl class="interceptor-hud">
    <div class="interceptor-stat"><dt>Wave</dt><dd id="igHudWave">01</dd></div>
    <div class="interceptor-stat interceptor-stat--game"><dt>Score</dt><dd id="igHudScore">0</dd></div>
    <div class="interceptor-stat"><dt>Combo</dt><dd id="igHudCombo">×0</dd></div>
    <div class="interceptor-stat"><dt>WPM</dt><dd id="igHudWpm">0</dd></div>
    <div class="interceptor-stat interceptor-stat--stamp"><dt>Accuracy</dt><dd id="igHudAcc">100%</dd></div>
    <div class="interceptor-stat"><dt>Shields</dt><dd>
      <span class="shield-pips" id="igShieldPips" role="img" aria-label="Shields remaining">
        <span class="shield-pip"></span><span class="shield-pip"></span><span class="shield-pip"></span>
      </span>
    </dd></div>
  </dl>

  <div class="interceptor-stage-wrap">
    <canvas class="interceptor-canvas" id="igCanvas" role="img"
      aria-label="Scam Interceptor radar play area. Type scam keywords to shoot down descending drones."></canvas>

    <div class="interceptor-overlay" id="igBrief" role="dialog" aria-modal="true" aria-labelledby="igBriefTitle">
      <div class="interceptor-modal">
        <div class="interceptor-modal-head">
          <p class="interceptor-modal-kicker">Radar Sector · Defensive Briefing</p>
          <p class="interceptor-wave-pill">Wave 01 · Phishing &amp; Urgency</p>
        </div>
        <h2 id="igBriefTitle">Intercept the swarm</h2>
        <p>Type the word on an incoming drone to shoot it down before it crosses your defence line. Clear a wave and a <strong>Security Checkpoint</strong> locks the radar: answer its scenario question from the workshop lessons to advance. Correct: bonus marks and a full 997 charge. Wrong: lost marks, a shield, and a penalty swarm.</p>
        <div class="interceptor-key-legend">
          <p class="interceptor-key-item"><span class="key-cap">A–Z</span><span>Lock &amp; fire</span></p>
          <p class="interceptor-key-item"><span class="key-cap">Enter</span><span>997 Blast (EMP)</span></p>
          <p class="interceptor-key-item"><span class="key-cap">Esc</span><span>Pause / resume</span></p>
          <p class="interceptor-key-item"><span class="key-cap">4 Waves</span><span>Checkpoint gates each wave</span></p>
        </div>
        <div class="actions">
          <button class="btn btn--solid" id="igStartBtn" type="button">Start Interception</button>
        </div>
      </div>
    </div>

    <div class="interceptor-overlay" id="igPause" role="dialog" aria-modal="true" aria-labelledby="igPauseTitle" hidden>
      <div class="interceptor-modal">
        <div class="interceptor-modal-head">
          <p class="interceptor-modal-kicker">Radar · Standby</p>
          <p class="interceptor-wave-pill" id="igPausePill">Wave 01</p>
        </div>
        <h2 id="igPauseTitle">Paused</h2>
        <p>The swarm is holding position. Resume when you are ready — or restart the sector from Wave 01.</p>
        <div class="actions">
          <button class="btn btn--solid" id="igResumeBtn" type="button">Resume</button>
          <button class="btn" id="igPauseRestartBtn" type="button">Restart</button>
        </div>
      </div>
    </div>

    <div class="interceptor-overlay" id="igCk" role="dialog" aria-modal="true" aria-labelledby="igCkTitle" hidden>
      <div class="interceptor-modal interceptor-modal--checkpoint">
        <div class="interceptor-modal-head">
          <p class="interceptor-modal-kicker">Wave Gate · Security Checkpoint</p>
          <p class="interceptor-wave-pill" id="igCkPill">Wave 01</p>
        </div>
        <h2 id="igCkTitle">Verify before you advance</h2>
        <p class="interceptor-ck-scenario" id="igCkScenario">…</p>
        <div class="interceptor-ck-answers" id="igCkAnswers" role="group"
          aria-label="Checkpoint answers — press A, B, C or D on the keyboard, or tap an option">
          <button class="interceptor-ck-btn" type="button" id="igCkA"><span class="interceptor-ck-key" aria-hidden="true">A</span><span class="ig-ck-text"></span></button>
          <button class="interceptor-ck-btn" type="button" id="igCkB"><span class="interceptor-ck-key" aria-hidden="true">B</span><span class="ig-ck-text"></span></button>
          <button class="interceptor-ck-btn" type="button" id="igCkC"><span class="interceptor-ck-key" aria-hidden="true">C</span><span class="ig-ck-text"></span></button>
          <button class="interceptor-ck-btn" type="button" id="igCkD"><span class="interceptor-ck-key" aria-hidden="true">D</span><span class="ig-ck-text"></span></button>
        </div>
        <div class="interceptor-ck-result" id="igCkResult" hidden>
          <p class="interceptor-ck-verdict" id="igCkVerdict">—</p>
          <p class="interceptor-ck-explain" id="igCkExplain">—</p>
        </div>
        <div class="actions">
          <button class="btn btn--solid" id="igCkNextBtn" type="button" hidden>Launch Next Wave</button>
          <button class="btn" id="igCkCloseBtn" type="button" hidden>Continue</button>
        </div>
      </div>
    </div>

    <div class="interceptor-overlay" id="igOver" role="dialog" aria-modal="true" aria-labelledby="igOverTitle" hidden>
      <div class="interceptor-modal interceptor-modal--gameover">
        <div class="interceptor-modal-head">
          <p class="interceptor-modal-kicker">Radar · Debrief</p>
          <p class="interceptor-wave-pill" id="igOverPill">Wave 01</p>
        </div>
        <h2 id="igOverTitle">Sector breached</h2>
        <p>All three shields are down. Here is your interception record — every drone you typed away was one less lure reaching a real inbox.</p>
        <dl class="interceptor-debrief-grid" id="igDebrief">
          <div class="interceptor-debrief-stat"><dt>Final Score</dt><dd id="igOScore">0</dd></div>
          <div class="interceptor-debrief-stat"><dt>Wave Reached</dt><dd id="igOWave">01</dd></div>
          <div class="interceptor-debrief-stat"><dt>WPM</dt><dd id="igOWpm">0</dd></div>
          <div class="interceptor-debrief-stat"><dt>Accuracy</dt><dd id="igOAcc">0%</dd></div>
          <div class="interceptor-debrief-stat"><dt>Scams Intercepted</dt><dd id="igOInt">0</dd></div>
          <div class="interceptor-debrief-stat"><dt>Checkpoints</dt><dd id="igOCk">0 / 0</dd></div>
        </dl>
        <p>Remember the drill: hang up, call the real number, and report to <strong>997</strong> the moment money moves.</p>
        <div class="actions">
          <button class="btn btn--solid" id="igAgainBtn" type="button">Play Again</button>
        </div>
      </div>
    </div>
  </div>

  <div class="interceptor-deck">
    <div class="interceptor-input-wrap">
      <span class="interceptor-input-prompt" aria-hidden="true">Type ▸</span>
      <input class="interceptor-mobile-input" id="igInput" type="text" inputmode="text" autocomplete="off"
        autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="done"
        aria-label="Type scam keywords here to fire"
        placeholder="Tap here to type on mobile — desktop can use the keyboard directly" />
    </div>
    <div class="interceptor-controls">
      <button class="interceptor-ctrl-btn interceptor-ctrl-btn--emp" id="igEmpBtn" type="button" disabled>997 Blast</button>
    </div>
  </div>

  <div class="interceptor-tactical-strip">
    <p class="interceptor-lock-readout" id="igLock">NO LOCK — awaiting keystroke</p>
    <div class="emp-meter">
      <span aria-hidden="true">997</span>
      <div class="emp-meter-bar" id="igEmpBar" role="progressbar" aria-label="997 Blast charge"
        aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <div class="emp-meter-fill" id="igEmpFill"></div>
      </div>
    </div>
  </div>
</div>`;

  /* ------------------------------------------------------------------ */
  /* DOM refs                                                            */
  /* ------------------------------------------------------------------ */
  const $ = (id) => document.getElementById(id);
  const canvas = $("igCanvas");
  const ctx = canvas.getContext("2d");
  const mobileInput = $("igInput");
  const els = {
    wavePill: $("igWavePill"),
    hudWave: $("igHudWave"),
    hudScore: $("igHudScore"),
    hudCombo: $("igHudCombo"),
    hudWpm: $("igHudWpm"),
    hudAcc: $("igHudAcc"),
    pips: $("igShieldPips"),
    lock: $("igLock"),
    empFill: $("igEmpFill"),
    empBar: $("igEmpBar"),
    empBtn: $("igEmpBtn"),
    muteBtn: $("igMuteBtn"),
    pauseBtn: $("igPauseBtn"),
    restartBtn: $("igRestartBtn"),
    brief: $("igBrief"),
    pause: $("igPause"),
    over: $("igOver"),
    pausePill: $("igPausePill"),
    overPill: $("igOverPill"),
    oScore: $("igOScore"),
    oWave: $("igOWave"),
    oWpm: $("igOWpm"),
    oAcc: $("igOAcc"),
    oInt: $("igOInt"),
    oCk: $("igOCk"),
    ck: $("igCk"),
    ckPill: $("igCkPill"),
    ckTitle: $("igCkTitle"),
    ckScenario: $("igCkScenario"),
    ckAnswers: $("igCkAnswers"),
    ckA: $("igCkA"),
    ckB: $("igCkB"),
    ckC: $("igCkC"),
    ckD: $("igCkD"),
    ckResult: $("igCkResult"),
    ckVerdict: $("igCkVerdict"),
    ckExplain: $("igCkExplain"),
    ckNextBtn: $("igCkNextBtn"),
    ckCloseBtn: $("igCkCloseBtn")
  };

  /* ------------------------------------------------------------------ */
  /* Sound — optional Web Audio synth, muted toggle                     */
  /* ------------------------------------------------------------------ */
  const sound = (() => {
    let audioCtx = null;
    let enabled = true;

    function ensure() {
      if (!enabled) return null;
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        try {
          audioCtx = new AC();
        } catch {
          return null;
        }
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    }

    function blip(f0, f1, dur, type, vol) {
      const ac = ensure();
      if (!ac) return;
      try {
        const t = ac.currentTime;
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(f0, t);
        osc.frequency.exponentialRampToValueAtTime(Math.max(f1, 1), t + dur);
        gain.gain.setValueAtTime(vol, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(t);
        osc.stop(t + dur + 0.02);
      } catch {
        /* audio unavailable — game continues silently */
      }
    }

    function noise(dur, vol, cutoff) {
      const ac = ensure();
      if (!ac) return;
      try {
        const t = ac.currentTime;
        const len = Math.floor(ac.sampleRate * dur);
        const buffer = ac.createBuffer(1, len, ac.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        const src = ac.createBufferSource();
        src.buffer = buffer;
        const filter = ac.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = cutoff;
        const gain = ac.createGain();
        gain.gain.setValueAtTime(vol, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(ac.destination);
        src.start(t);
        src.stop(t + dur);
      } catch {
        /* ignore */
      }
    }

    return {
      setEnabled(v) {
        enabled = v;
        if (!v && audioCtx && audioCtx.state === "running") {
          audioCtx.suspend().catch(() => {});
        }
        if (v) ensure();
      },
      laser() {
        blip(940, 220, 0.09, "square", 0.07);
      },
      hit() {
        blip(420, 180, 0.12, "triangle", 0.12);
      },
      err() {
        blip(150, 90, 0.1, "sawtooth", 0.06);
      },
      explode() {
        noise(0.28, 0.18, 1100);
        blip(220, 50, 0.2, "square", 0.05);
      },
      shield() {
        blip(240, 60, 0.35, "sawtooth", 0.14);
      },
      emp() {
        blip(120, 960, 0.4, "square", 0.1);
        noise(0.45, 0.2, 2400);
      },
      wave() {
        blip(520, 780, 0.16, "triangle", 0.1);
      }
    };
  })();

  /* ------------------------------------------------------------------ */
  /* Game state                                                          */
  /* ------------------------------------------------------------------ */
  const view = { W: 0, H: 0, dpr: 1 };

  let state = "briefing"; // briefing | playing | paused | checkpoint | gameover
  let ships = [];
  let bolts = [];
  let particles = [];
  let popups = [];
  let flashes = [];
  let shock = null;
  let lock = null;

  let waveIndex = 0;
  let cfg = null;
  let queue = [];
  let spawnTimer = 0;

  let score = 0;
  let combo = 0;
  let correctKeys = 0;
  let totalKeys = 0;
  let intercepted = 0;
  let shields = 3;
  let charge = 0;
  let playMs = 0;
  let borderFlash = 0;
  let shake = 0;
  let hudClock = 0;
  let ckSolved = 0;
  let ckFailed = 0;
  let ckLastCorrect = false;
  let ckPendingWave = 0; // wave that the open checkpoint gates entry into
  let ckSwarmActive = false; // penalty swarm live — clear it to advance
  let ckFatal = false; // wrong answer cost the last shield

  /* ------------------------------------------------------------------ */
  /* Canvas sizing                                                       */
  /* ------------------------------------------------------------------ */
  function resize() {
    const cw = canvas.clientWidth || 640;
    const ch = canvas.clientHeight || 400;
    view.dpr = Math.min(window.devicePixelRatio || 1, 2);
    view.W = cw;
    view.H = ch;
    canvas.width = Math.round(cw * view.dpr);
    canvas.height = Math.round(ch * view.dpr);
    ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    for (const s of ships) {
      s.x = Math.min(Math.max(s.x, 50), view.W - 50);
      s.baseX = s.x;
    }
  }

  if ("ResizeObserver" in window) {
    new ResizeObserver(resize).observe(canvas);
  }
  window.addEventListener("resize", resize);
  resize();

  /* ------------------------------------------------------------------ */
  /* Helpers                                                             */
  /* ------------------------------------------------------------------ */
  const curChar = (s) => s.words[s.wordIdx].charAt(s.typed) || "";
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

  function shipHalf(s) {
    return s.boss ? { w: 23, h: 15 } : { w: 12, h: 8 };
  }

  function defenseY() {
    return view.H - 52;
  }

  /* ------------------------------------------------------------------ */
  /* Waves & spawning                                                    */
  /* ------------------------------------------------------------------ */
  function buildQueue(conf) {
    const entries = [];
    const pool = conf.words.slice();
    for (let i = 0; i < conf.drones; i++) {
      entries.push({ word: pool[i % pool.length], boss: false });
    }
    // shuffle drones
    for (let i = entries.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [entries[i], entries[j]] = [entries[j], entries[i]];
    }
    // interleave bosses at roughly even positions
    for (let b = 0; b < conf.bosses; b++) {
      const at = Math.floor(((b + 1) / (conf.bosses + 1)) * entries.length);
      entries.splice(at, 0, { word: BOSS_PHRASES[b % BOSS_PHRASES.length], boss: true });
    }
    return entries;
  }

  // A failed Security Checkpoint launches an immediate penalty swarm —
  // drones injected straight onto the radar, ignoring the spawn queue.
  function spawnPenaltySwarm() {
    ckSwarmActive = true;
    const cfgNext = getWaveConfig(waveIndex + 1);
    const margin = 60;
    const width = Math.max(view.W, 320);
    for (let i = 0; i < CK_SWARM_DRONES; i++) {
      const word = CK_PREFIX[i % CK_PREFIX.length];
      const x = margin + ((width - margin * 2) * (i + 0.5)) / CK_SWARM_DRONES;
      ships.push({
        x,
        baseX: x,
        y: -24 - i * 26,
        words: [word],
        wordIdx: 0,
        typed: 0,
        boss: false,
        speed: cfgNext.speed * CK_SWARM_SPEED * rand(0.85, 1.15),
        phase: rand(0, Math.PI * 2),
        hitFlash: 0,
        dead: false
      });
    }
    addPopup(view.W / 2, view.H / 2, "PENALTY SWARM");
    borderFlash = 0.4;
    if (!reduced) shake = 6;
  }

  function startWave(n) {
    waveIndex = n;
    cfg = getWaveConfig(n);
    queue = buildQueue(cfg);
    spawnTimer = 500;
    ckPendingWave = 0;
    ckSwarmActive = false;
    const label = "Wave " + pad2(n) + " · " + cfg.name;
    els.wavePill.textContent = label;
    els.hudWave.textContent = pad2(n);
    sound.wave();
    updateHUD();
  }

  function spawn() {
    let entry = queue.shift();
    // avoid two live ships needing the same next letter (typing ambiguity)
    if (!entry.boss) {
      let tries = 0;
      while (
        tries < queue.length &&
        ships.some((s) => !s.dead && curChar(s) === entry.word.charAt(0))
      ) {
        queue.push(entry);
        entry = queue.shift();
        tries++;
      }
    }

    const words = entry.boss ? entry.word.split("-") : [entry.word];
    const margin = 60;
    let x = rand(margin, view.W - margin);
    for (let t = 0; t < 8; t++) {
      const clash = ships.some((s) => Math.abs(s.x - x) < 90);
      if (!clash) break;
      x = rand(margin, view.W - margin);
    }

    ships.push({
      x,
      baseX: x,
      y: -24,
      words,
      wordIdx: 0,
      typed: 0,
      boss: entry.boss,
      speed: cfg.speed * (entry.boss ? 0.55 : 1) * rand(0.85, 1.15),
      phase: rand(0, Math.PI * 2),
      hitFlash: 0,
      dead: false
    });
  }

  /* ------------------------------------------------------------------ */
  /* Effects                                                             */
  /* ------------------------------------------------------------------ */
  function spawnBolt(target) {
    bolts.push({
      x0: view.W / 2,
      y0: view.H - 32,
      x1: target.x,
      y1: target.y - 6,
      p: 0
    });
  }

  function addParticles(x, y, count, big) {
    if (reduced) return;
    const colors = [C.ink, C.stamp, C.marker, C.game];
    for (let i = 0; i < count; i++) {
      particles.push({
        x,
        y,
        vx: rand(-150, 150),
        vy: rand(-190, -30),
        size: big ? rand(3, 7) : rand(2.5, 5),
        life: rand(0.45, 0.9),
        max: 0.9,
        color: colors[i % colors.length]
      });
    }
  }

  function addPopup(x, y, text) {
    popups.push({ x, y, text, life: 0.9, max: 0.9, vy: reduced ? 0 : 28 });
  }

  function addFlash(x, y, w, h, color) {
    flashes.push({ x, y, w, h, life: 0.18, max: 0.18, color: color || C.marker });
  }

  /* ------------------------------------------------------------------ */
  /* Ship destruction / damage                                           */
  /* ------------------------------------------------------------------ */
  function saveProgress(waveClearedOverride) {
    if (!window.aikidoProgress || waveIndex <= 0) return;
    const cleared =
      typeof waveClearedOverride === "number"
        ? waveClearedOverride
        : Math.max(0, waveIndex - 1);
    window.aikidoProgress.recordInterceptor({
      score,
      waveCleared: cleared,
      bestWave: waveIndex,
      completed: cleared >= 4,
    });
  }

  function destroyShip(s, opts) {
    opts = opts || {};
    if (s.dead) return;
    s.dead = true;
    const half = shipHalf(s);
    const bonus = (s.boss ? 250 : 60) + combo * 4;
    score += bonus;
    intercepted++;
    saveProgress();
    if (opts.giveCharge) {
      charge = clamp(charge + (s.boss ? 25 : 12), 0, 100);
    }
    addParticles(s.x, s.y, s.boss ? 26 : 14, s.boss);
    addFlash(s.x, s.y, half.w * 2 + 10, half.h * 2 + 10, s.boss ? C.stamp : C.marker);
    addPopup(s.x, s.y - 20, "+" + bonus);
    sound.explode();
    if (lock === s) lock = null;
  }

  function loseShield(s) {
    s.dead = true;
    shields--;
    combo = 0;
    charge = 0; // a breach wipes the 997 charge — no free recovery
    const half = shipHalf(s);
    addParticles(s.x, s.y, 16, false);
    addFlash(s.x, s.y, half.w * 2 + 12, half.h * 2 + 12, C.stamp);
    borderFlash = 0.5;
    if (!reduced) shake = 6;
    sound.shield();
    if (lock === s) lock = null;
    updateHUD();
    if (shields <= 0) {
      gameOver();
    }
  }

  /* ------------------------------------------------------------------ */
  /* Typing                                                              */
  /* ------------------------------------------------------------------ */
  function handleChar(ch) {
    if (state !== "playing") return;
    ch = String(ch).toUpperCase();
    if (!/^[A-Z-]$/.test(ch)) return;
    totalKeys++;

    let target = lock && !lock.dead ? lock : null;
    if (!target) {
      lock = null;
      let best = null;
      for (const s of ships) {
        if (s.dead) continue;
        if (curChar(s) === ch && (!best || s.y > best.y)) best = s;
      }
      target = best;
      if (target) lock = target;
    }

    if (!target || curChar(target) !== ch) {
      combo = 0;
      sound.err();
      return;
    }

    correctKeys++;
    combo++;
    target.typed++;
    target.hitFlash = 0.12;
    target.y = Math.max(34, target.y - 3); // nudge upward
    score += 5;
    spawnBolt(target);
    sound.laser();

    const word = target.words[target.wordIdx];
    if (target.typed >= word.length) {
      if (target.wordIdx < target.words.length - 1) {
        // boss took a word hit — still flying
        target.wordIdx++;
        target.typed = 0;
        target.y = Math.max(44, target.y - 26);
        score += 40 + combo * 4;
        addFlash(target.x, target.y, 64, 40, C.marker);
        addPopup(target.x, target.y - 24, "HIT");
        sound.hit();
      } else {
        destroyShip(target, { giveCharge: true });
      }
    }
    updateHUD();
  }

  /* ------------------------------------------------------------------ */
  /* 997 Blast (EMP)                                                     */
  /* ------------------------------------------------------------------ */
  function fireEmp() {
    if (state !== "playing" || charge < 100) return;
    charge = 0;
    sound.emp();
    for (const s of ships) {
      if (!s.dead) destroyShip(s, { giveCharge: false });
    }
    addPopup(view.W / 2, view.H / 2, "997 BLAST");
    if (!reduced) {
      shock = { t: 0 };
    } else {
      borderFlash = 0.4;
    }
    updateHUD();
  }

  /* ------------------------------------------------------------------ */
  /* Update loop                                                         */
  /* ------------------------------------------------------------------ */
  function update(dt) {
    playMs += dt * 1000;

    if (queue.length > 0) {
      spawnTimer -= dt * 1000;
      if (spawnTimer <= 0) {
        spawn();
        spawnTimer = cfg.spawnMs * rand(0.8, 1.2);
      }
    }

    const dy = defenseY();
    for (const s of ships) {
      if (s.dead) continue;
      s.y += s.speed * dt;
      if (!reduced) {
        s.x = clamp(s.baseX + Math.sin(playMs / 900 + s.phase) * 12, 40, view.W - 40);
      }
      if (s.hitFlash > 0) s.hitFlash -= dt;
      const half = shipHalf(s);
      if (s.y + half.h >= dy) loseShield(s);
    }
    ships = ships.filter((s) => !s.dead);
    if (lock && lock.dead) lock = null;

    // wave cleared — the radar pauses on a Security Checkpoint that gates
    // entry into the next wave (a cleared penalty swarm advances directly)
    if (state === "playing" && queue.length === 0 && ships.length === 0) {
      if (ckSwarmActive) startWave(waveIndex + 1);
      else openCheckpoint(waveIndex + 1);
    }

    for (const b of bolts) b.p += dt / 0.11;
    bolts = bolts.filter((b) => {
      if (b.p >= 1) {
        if (!reduced) addParticles(b.x1, b.y1, 2, false);
        return false;
      }
      return true;
    });

    for (const p of particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
    }
    particles = particles.filter((p) => p.life > 0);

    for (const p of popups) {
      p.life -= dt;
      p.y += p.vy * dt;
    }
    popups = popups.filter((p) => p.life > 0);

    for (const f of flashes) f.life -= dt;
    flashes = flashes.filter((f) => f.life > 0);

    if (shock) {
      shock.t += dt / 0.6;
      if (shock.t >= 1) shock = null;
    }
    if (borderFlash > 0) borderFlash -= dt;
    if (shake > 0) shake = Math.max(0, shake - dt * 24);
  }

  /* ------------------------------------------------------------------ */
  /* Render                                                              */
  /* ------------------------------------------------------------------ */
  function drawGrid() {
    ctx.strokeStyle = C.rule;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1;
    ctx.beginPath();
    const step = 46;
    for (let x = step; x < view.W; x += step) {
      ctx.moveTo(Math.round(x) + 0.5, 0);
      ctx.lineTo(Math.round(x) + 0.5, view.H);
    }
    for (let y = step; y < view.H; y += step) {
      ctx.moveTo(0, Math.round(y) + 0.5);
      ctx.lineTo(view.W, Math.round(y) + 0.5);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function drawDefense() {
    const dy = defenseY();
    ctx.strokeStyle = C.stamp;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([9, 6]);
    ctx.beginPath();
    ctx.moveTo(0, dy);
    ctx.lineTo(view.W, dy);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = "10px " + MONO;
    ctx.fillStyle = C.stamp;
    ctx.textAlign = "right";
    ctx.fillText("DEFENCE LINE · 997", view.W - 10, dy + 14);
    ctx.textAlign = "left";
  }

  function drawPlayer() {
    const x = view.W / 2;
    const y = view.H - 18;
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.moveTo(x, y - 16);
    ctx.lineTo(x - 13, y);
    ctx.lineTo(x + 13, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = C.marker;
    ctx.fillRect(x - 2, y - 14, 4, 4);
  }

  function drawWordLabel(s) {
    const word = s.words[s.wordIdx];
    const fs = s.boss ? 16 : 15;
    ctx.font = (s.boss ? "600 " : "") + fs + "px " + MONO;
    ctx.textBaseline = "alphabetic";
    const rest = s.boss ? "-" + s.words.slice(s.wordIdx + 1).join("-") : "";
    const restW = rest ? ctx.measureText(rest).width : 0;
    const wordW = ctx.measureText(word).width;
    let x = s.x - (wordW + restW) / 2;
    const y = s.y - (s.boss ? 20 : 13);
    const isLock = s === lock;

    for (let i = 0; i < word.length; i++) {
      const ch = word.charAt(i);
      const cw = ctx.measureText(ch).width;
      if (isLock && i === s.typed) {
        ctx.fillStyle = C.marker;
        ctx.fillRect(x - 1.5, y - fs, cw + 3, fs + 3);
        ctx.fillStyle = C.ink;
        ctx.fillText(ch, x, y);
        ctx.fillStyle = C.stamp;
        ctx.fillRect(x - 1.5, y + 2.5, cw + 3, 2);
      } else if (isLock && i < s.typed) {
        ctx.fillStyle = C.game;
        ctx.fillText(ch, x, y);
      } else {
        ctx.fillStyle = C.ink;
        ctx.fillText(ch, x, y);
      }
      x += cw;
    }
    if (rest) {
      ctx.fillStyle = C.inkMuted;
      ctx.fillText(rest, x, y);
    }
    ctx.textBaseline = "alphabetic";
  }

  function drawShip(s) {
    const half = shipHalf(s);
    const w = half.w * 2;
    const h = half.h * 2;
    const x = s.x - half.w;
    const y = s.y - half.h;

    if (s.boss) {
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, w, h);
      // hatch plating
      ctx.lineWidth = 1;
      ctx.strokeStyle = C.ruleStrong;
      ctx.beginPath();
      for (let i = -h; i < w; i += 8) {
        ctx.moveTo(x + Math.max(i, 0), y + Math.max(-i, 0));
        ctx.lineTo(x + Math.min(i + h, w), y + Math.min(h, h - i));
      }
      ctx.stroke();
      // danger stamp block
      ctx.fillStyle = s.hitFlash > 0 ? C.marker : C.stamp;
      ctx.fillRect(x, y, 8, 8);
      // remaining-word pips
      const left = s.words.length - s.wordIdx;
      for (let i = 0; i < left; i++) {
        ctx.fillStyle = C.ink;
        ctx.fillRect(x + w - 6 - i * 8, y + h - 5, 5, 5);
      }
    } else {
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, w, h);
      ctx.fillStyle = s.hitFlash > 0 ? C.marker : C.ink;
      ctx.fillRect(s.x - 4, s.y - 4, 8, 8);
    }

    drawWordLabel(s);

    // targeting reticle on the locked ship
    if (s === lock) {
      ctx.strokeStyle = C.stamp;
      ctx.lineWidth = 2;
      const m = 6;
      const L = 9;
      const bx = x - m;
      const by = y - m;
      const bw = w + m * 2;
      const bh = h + m * 2;
      ctx.beginPath();
      ctx.moveTo(bx, by + L); ctx.lineTo(bx, by); ctx.lineTo(bx + L, by);
      ctx.moveTo(bx + bw - L, by); ctx.lineTo(bx + bw, by); ctx.lineTo(bx + bw, by + L);
      ctx.moveTo(bx, by + bh - L); ctx.lineTo(bx, by + bh); ctx.lineTo(bx + L, by + bh);
      ctx.moveTo(bx + bw - L, by + bh); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx + bw, by + bh - L);
      ctx.stroke();
      // hairline sight from the interceptor
      ctx.strokeStyle = C.stamp;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(view.W / 2, view.H - 34);
      ctx.lineTo(s.x, s.y + half.h + 4);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  function drawBolts() {
    ctx.strokeStyle = C.stamp;
    ctx.lineWidth = 2.5;
    for (const b of bolts) {
      const p0 = Math.max(0, b.p - 0.18);
      const ax = b.x0 + (b.x1 - b.x0) * p0;
      const ay = b.y0 + (b.y1 - b.y0) * p0;
      const bx = b.x0 + (b.x1 - b.x0) * b.p;
      const by = b.y0 + (b.y1 - b.y0) * b.p;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    }
  }

  function drawParticles() {
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  function drawFlashes() {
    for (const f of flashes) {
      ctx.globalAlpha = Math.max(0, f.life / f.max) * 0.9;
      ctx.fillStyle = f.color;
      ctx.fillRect(f.x - f.w / 2, f.y - f.h / 2, f.w, f.h);
    }
    ctx.globalAlpha = 1;
  }

  function drawPopups() {
    ctx.font = "600 14px " + MONO;
    for (const p of popups) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = C.ink;
      ctx.textAlign = "center";
      ctx.fillText(p.text, p.x, p.y);
    }
    ctx.textAlign = "left";
    ctx.globalAlpha = 1;
  }

  function drawShock() {
    if (!shock) return;
    const side = shock.t * Math.max(view.W, view.H) * 1.1;
    ctx.strokeStyle = C.stamp;
    ctx.lineWidth = 3;
    ctx.strokeRect(view.W / 2 - side / 2, view.H / 2 - side / 2, side, side);
    ctx.strokeStyle = C.marker;
    ctx.lineWidth = 1.5;
    const inner = side * 0.86;
    ctx.strokeRect(view.W / 2 - inner / 2, view.H / 2 - inner / 2, inner, inner);
  }

  function render() {
    ctx.save();
    if (shake > 0) {
      ctx.translate(rand(-shake, shake), rand(-shake, shake));
    }
    ctx.fillStyle = C.paper;
    ctx.fillRect(-8, -8, view.W + 16, view.H + 16);
    drawGrid();
    drawDefense();
    for (const s of ships) drawShip(s);
    drawBolts();
    drawPlayer();
    drawParticles();
    drawFlashes();
    drawPopups();
    drawShock();
    if (borderFlash > 0) {
      ctx.globalAlpha = Math.min(1, borderFlash * 2);
      ctx.strokeStyle = C.stamp;
      ctx.lineWidth = 5;
      ctx.strokeRect(2.5, 2.5, view.W - 5, view.H - 5);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  /* ------------------------------------------------------------------ */
  /* HUD                                                                 */
  /* ------------------------------------------------------------------ */
  function accuracy() {
    if (totalKeys === 0) return 100;
    return Math.round((correctKeys / totalKeys) * 100);
  }

  function wpm() {
    if (playMs < 3000) return 0;
    return Math.round(correctKeys / 5 / (playMs / 60000));
  }

  function updateHUD() {
    els.hudScore.textContent = String(score);
    els.hudCombo.textContent = "×" + combo;
    els.hudWpm.textContent = String(wpm());
    els.hudAcc.textContent = accuracy() + "%";
    const pips = els.pips.children;
    for (let i = 0; i < pips.length; i++) {
      pips[i].classList.toggle("is-lost", i >= shields);
    }
    els.pips.setAttribute("aria-label", "Shields remaining: " + Math.max(0, shields));

    const ready = charge >= 100;
    els.empFill.style.width = charge + "%";
    els.empFill.classList.toggle("is-full", ready);
    els.empBar.setAttribute("aria-valuenow", String(Math.round(charge)));
    els.empBtn.disabled = !(ready && state === "playing");
    els.empBtn.classList.toggle("is-ready", ready && state === "playing");

    if (lock && !lock.dead) {
      const word = lock.words[lock.wordIdx];
      const done = word.slice(0, lock.typed);
      els.lock.innerHTML = "TARGET <strong></strong>";
      els.lock.querySelector("strong").textContent = done + "▪" + word.slice(lock.typed);
    } else {
      els.lock.textContent = "NO LOCK — awaiting keystroke";
    }
  }

  /* ------------------------------------------------------------------ */
  /* Security Checkpoint — wave gate                                    */
  /* ------------------------------------------------------------------ */
  const CK_KEYS = ["A", "B", "C", "D"];
  const CK_BUTTONS = ["ckA", "ckB", "ckC", "ckD"];
  let ckCurrent = null;
  let ckAnswered = false;

  function openCheckpoint(afterWave) {
    if (state !== "playing") return;
    const clearedWave = afterWave - 1;
    saveProgress(clearedWave);
    state = "checkpoint";
    ckPendingWave = afterWave;
    ckCurrent = getCheckpoint(afterWave - 1);
    ckAnswered = false;
    ckLastCorrect = false;
    ckFatal = false;
    mobileInput.blur();

    els.ckPill.textContent = "Wave " + pad2(afterWave - 1) + " cleared";
    els.ckScenario.textContent = ckCurrent.scenario;
    for (let i = 0; i < 4; i++) {
      const btn = els[CK_BUTTONS[i]];
      btn.classList.remove("ck-ok", "ck-bad", "ck-dim");
      btn.querySelector(".ig-ck-text").textContent = ckCurrent.answers[i];
      btn.disabled = false;
    }
    els.ckResult.hidden = true;
    els.ckNextBtn.hidden = true;
    els.ckCloseBtn.hidden = true;
    els.ckCloseBtn.textContent = "Continue";
    els.ck.hidden = false;
    els.ckA.focus();
    sound.wave();
  }

  function answerCheckpoint(idx) {
    if (state !== "checkpoint" || ckAnswered || !ckCurrent) return;
    ckAnswered = true;
    const correct = idx === ckCurrent.correct;

    for (let i = 0; i < 4; i++) {
      const btn = els[CK_BUTTONS[i]];
      btn.disabled = true;
      if (i === ckCurrent.correct) btn.classList.add("ck-ok");
      else if (i === idx) btn.classList.add("ck-bad");
      else btn.classList.add("ck-dim");
    }

    if (correct) {
      ckSolved++;
      ckLastCorrect = true;
      score += CK_BONUS;
      charge = 100; // recharges 997 Blast
      addPopup(view.W / 2, view.H / 2, "+" + CK_BONUS + " · 997 READY");
      els.ckVerdict.textContent = "✓ Correct · +" + CK_BONUS + " marks · 997 recharged";
      els.ckVerdict.className = "interceptor-ck-verdict interceptor-ck-verdict--ok";
      sound.hit();
    } else {
      ckFailed++;
      ckLastCorrect = false;
      score = Math.max(0, score - CK_PENALTY);
      shields--;
      els.ckVerdict.textContent =
        "✕ Wrong · −" + CK_PENALTY + " marks · shield lost · penalty swarm inbound";
      els.ckVerdict.className = "interceptor-ck-verdict interceptor-ck-verdict--bad";
      sound.err();
      sound.shield();
    }

    els.ckExplain.textContent = ckCurrent.explain;
    saveProgress(Math.max(0, ckPendingWave - 1));
    els.ckResult.hidden = false;
    if (correct) {
      els.ckNextBtn.hidden = false;
      els.ckNextBtn.focus();
    } else {
      els.ckCloseBtn.hidden = false;
      els.ckCloseBtn.focus();
    }
    updateHUD();

    if (shields <= 0) {
      // the failed checkpoint breached the last shield — show the
      // explanation first, then debrief when the player continues
      ckFatal = true;
      els.ckCloseBtn.textContent = "See Debrief";
    }
  }

  function continueAfterCheckpoint() {
    if (state !== "checkpoint") return;
    if (ckFatal) {
      els.ckCloseBtn.textContent = "Continue";
      gameOver();
      return;
    }
    els.ck.hidden = true;
    state = "playing";
    if (!ckLastCorrect) {
      // the answer was wrong — launch the penalty swarm immediately
      spawnPenaltySwarm();
    }
    if (window.matchMedia("(pointer: coarse)").matches) {
      mobileInput.focus({ preventScroll: true });
    }
    updateHUD();
  }

  function advanceWave() {
    if (state !== "checkpoint") return;
    const next = ckPendingWave;
    els.ck.hidden = true;
    startWave(next);
    state = "playing";
    if (window.matchMedia("(pointer: coarse)").matches) {
      mobileInput.focus({ preventScroll: true });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Game flow                                                           */
  /* ------------------------------------------------------------------ */
  function reset() {
    ships = [];
    bolts = [];
    particles = [];
    popups = [];
    flashes = [];
    shock = null;
    lock = null;
    score = 0;
    combo = 0;
    correctKeys = 0;
    totalKeys = 0;
    intercepted = 0;
    shields = 3;
    charge = 0;
    playMs = 0;
    waveIndex = 0;
    queue = [];
    borderFlash = 0;
    shake = 0;
    ckSolved = 0;
    ckFailed = 0;
    ckLastCorrect = false;
    ckPendingWave = 0;
    ckSwarmActive = false;
    ckFatal = false;
    ckCurrent = null;
    ckAnswered = false;
  }

  function startGame() {
    reset();
    els.brief.hidden = true;
    els.pause.hidden = true;
    els.over.hidden = true;
    els.ck.hidden = true;
    els.pauseBtn.disabled = false;
    els.restartBtn.disabled = false;
    state = "playing";
    startWave(1);
    updateHUD();
    if (window.matchMedia("(pointer: coarse)").matches) {
      mobileInput.focus({ preventScroll: true });
    }
  }

  function pauseGame() {
    if (state !== "playing") return;
    state = "paused";
    els.pausePill.textContent = "Wave " + pad2(waveIndex);
    els.pause.hidden = false;
    els.pauseBtn.textContent = "Resume";
    updateHUD();
  }

  function resumeGame() {
    if (state !== "paused") return;
    state = "playing";
    els.pause.hidden = true;
    els.pauseBtn.textContent = "Pause";
    updateHUD();
  }

  function togglePause() {
    if (state === "playing") pauseGame();
    else if (state === "paused") resumeGame();
  }

  function gameOver() {
    state = "gameover";
    saveProgress();
    els.ck.hidden = true;
    els.pauseBtn.disabled = true;
    els.restartBtn.disabled = false;
    els.overPill.textContent = "Wave " + pad2(waveIndex);
    els.oScore.textContent = String(score);
    els.oWave.textContent = pad2(waveIndex);
    els.oWpm.textContent = String(wpm());
    els.oAcc.textContent = accuracy() + "%";
    els.oInt.textContent = String(intercepted);
    els.oCk.textContent = ckSolved + " / " + (ckSolved + ckFailed);
    els.over.hidden = false;
    updateHUD();
  }

  window.addEventListener("pagehide", () => saveProgress());

  /* ------------------------------------------------------------------ */
  /* Input wiring                                                        */
  /* ------------------------------------------------------------------ */
  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const inInput = e.target === mobileInput;

    if (e.key === "Escape") {
      if (state === "playing" || state === "paused") {
        e.preventDefault();
        togglePause();
      }
      return;
    }
    if (e.key === "Enter") {
      if (state === "checkpoint") {
        e.preventDefault();
        if (ckAnswered) {
          if (!els.ckNextBtn.hidden) advanceWave();
          else continueAfterCheckpoint();
        }
        return;
      }
      if (inInput) {
        e.preventDefault();
        if (state === "playing") fireEmp();
      } else if (state === "briefing") {
        e.preventDefault();
        startGame();
      } else if (state === "gameover") {
        e.preventDefault();
        startGame();
      } else if (state === "playing") {
        fireEmp();
      }
      return;
    }
    if (state === "checkpoint") {
      // A–D select an answer while the checkpoint modal is open
      const k = String(e.key).toUpperCase();
      const idx = CK_KEYS.indexOf(k);
      if (idx >= 0) {
        e.preventDefault();
        answerCheckpoint(idx);
      }
      return;
    }
    if (inInput) return; // letters handled by the input's own event
    if (state !== "playing") return;
    if (e.key.length === 1) {
      e.preventDefault();
      handleChar(e.key);
    }
  });

  mobileInput.addEventListener("input", (e) => {
    const data = e.data || mobileInput.value.slice(-1);
    mobileInput.value = "";
    if (state === "checkpoint" && data) {
      const idx = CK_KEYS.indexOf(String(data).toUpperCase());
      if (idx >= 0) answerCheckpoint(idx);
      return;
    }
    if (data) handleChar(data);
  });

  canvas.addEventListener("pointerdown", () => {
    if (state === "playing" && window.matchMedia("(pointer: coarse)").matches) {
      mobileInput.focus({ preventScroll: true });
    }
  });

  $("igStartBtn").addEventListener("click", startGame);
  $("igResumeBtn").addEventListener("click", resumeGame);
  $("igPauseRestartBtn").addEventListener("click", startGame);
  $("igAgainBtn").addEventListener("click", startGame);
  els.ckA.addEventListener("click", () => answerCheckpoint(0));
  els.ckB.addEventListener("click", () => answerCheckpoint(1));
  els.ckC.addEventListener("click", () => answerCheckpoint(2));
  els.ckD.addEventListener("click", () => answerCheckpoint(3));
  els.ckNextBtn.addEventListener("click", advanceWave);
  els.ckCloseBtn.addEventListener("click", continueAfterCheckpoint);
  els.restartBtn.addEventListener("click", startGame);
  els.pauseBtn.addEventListener("click", togglePause);
  els.empBtn.addEventListener("click", fireEmp);

  els.muteBtn.addEventListener("click", () => {
    const muted = els.muteBtn.getAttribute("aria-pressed") === "true";
    els.muteBtn.setAttribute("aria-pressed", String(!muted));
    els.muteBtn.textContent = muted ? "Mute" : "Unmute";
    sound.setEnabled(muted); // pressing "Mute" while on → sound off
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && state === "playing") pauseGame();
  });

  /* ------------------------------------------------------------------ */
  /* Main loop                                                           */
  /* ------------------------------------------------------------------ */
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (state === "playing") {
      update(dt);
      hudClock += dt;
      if (hudClock >= 0.25) {
        hudClock = 0;
        updateHUD();
      }
    } else {
      // keep cosmetic decay alive behind overlays
      if (borderFlash > 0) borderFlash -= dt;
    }
    render();
    requestAnimationFrame(frame);
  }

  updateHUD();
  requestAnimationFrame(frame);
})();
