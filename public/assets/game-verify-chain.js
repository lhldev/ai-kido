// Game 03: Verify Chain — verification-habit Snake on a 20x20 grid.
// Loaded exclusively by /game/verify-chain (game/verify-chain.html)
// Progressive enhancement only: the page ships a noscript briefing and a
// static Field Manual below the mount. No localStorage, no cookies.
//
// Every teal check eaten opens a VERIFICATION QUIZ: a hard scenario question
// tied to the six workshop lessons (AI impersonation, deepfakes, mirror
// sites, forged documents, Semak Mule, NSRC 997). Correct answers lock in
// the points and grow the chain; wrong answers cost score, chain length
// and — when the chain is too short to shrink — a shield life. Hitting a
// red scam trap, wall, or your own chain costs a shield immediately.
(() => {
  const mount = document.getElementById("verify-chain-app");
  if (!mount) return;

  /* ------------------------------------------------------------------ */
  /* Content: real AI-kido verification habits and AI scam traps        */
  /* ------------------------------------------------------------------ */

  const GRID = 20;

  const SAFE_NODES = [
    {
      label: "CALLBACK",
      lesson:
        "Call the person back on their real saved number — a cloned voice cannot answer it."
    },
    {
      label: "TYPE URL",
      lesson:
        "Type the bank's web address yourself. Never tap login links sent by message."
    },
    {
      label: "CALL 997",
      lesson:
        "If money has already moved, dial the NSRC hotline 997 immediately to freeze the transfer."
    },
    {
      label: "SEMAK MULE",
      lesson:
        "Check PDRM's Semak Mule list before paying any unfamiliar account."
    },
    {
      label: "CHECK WHOIS",
      lesson:
        "Look the domain up — scam mirror sites are days old, real banks are years old."
    },
    {
      label: "VERIFY PDF",
      lesson:
        "A genuine regulator never demands payment or passwords through a PDF form."
    },
    {
      label: "REAL APP",
      lesson:
        "Install banking apps only from the official app stores, never from chat links."
    },
    {
      label: "WAIT 5 MIN",
      lesson:
        "Real urgency survives a five-minute pause. Manufactured urgency cannot."
    }
  ];

  const TRAP_NODES = [
    {
      label: "VOICE CLONE",
      lesson:
        "A 3-second voice clip is enough for AI to clone a voice — verify with a callback, not by trust."
    },
    {
      label: "MIRROR SITE",
      lesson:
        "Lookalike login pages harvest credentials — type the bank's URL yourself instead."
    },
    {
      label: "FAKE TAC",
      lesson:
        "No bank will ever ask you to read out your TAC or OTP over chat or a call."
    },
    {
      label: "DEEPFAKE",
      lesson:
        "Even video can be faked — confirm on a second, independent channel before acting."
    },
    {
      label: "FAKE PDF",
      lesson:
        "Forged 'regulatory' PDFs rush you to pay — real regulators bill through official channels."
    }
  ];

  const LESSON_STAGES = [
    "Voice Clone Panic",
    "Mirror Login",
    "Fake TAC Pressure",
    "Deepfake Boss Call",
    "Forged PDF Demand",
    "Full-Chain Verifier"
  ];

  /* ------------------------------------------------------------------ */
  /* Verification gate deck — hard scenario questions, one per gate.    */
  /* Each is tied to a workshop lesson and carries a sharp takeaway.    */
  /* ------------------------------------------------------------------ */

  const QUIZ_DECK = [
    {
      tag: "AI Impersonation",
      text: "A WhatsApp voice note from an unknown number says it is your cousin: new phone, old one dropped, needs RM800 today — “don't tell anyone yet”. What is the strongest check?",
      options: [
        "Ask them a personal question over chat to prove who they are",
        "Call your cousin's saved number — the one you already have",
        "Reply asking for a quick selfie to compare"
      ],
      answer: 1,
      takeaway:
        "Chat answers, selfies and voices can all be faked. A callback to the saved number is the one test a clone cannot pass."
    },
    {
      tag: "AI Impersonation",
      text: "The message ends with “please don't tell Dad yet”. Why did the scammer add that line?",
      options: [
        "To keep a family matter private, as claimed",
        "To prove the caller knows your family",
        "To isolate you from the person most likely to spot the scam"
      ],
      answer: 2,
      takeaway:
        "Secrecy plus urgency is the scam formula. Breaking the secrecy — telling someone — breaks the scam."
    },
    {
      tag: "AI Impersonation",
      text: "True or false: if a voice note sounds exactly like your mother — same accent, same nickname — it is safe to assume it is really her.",
      options: ["True", "False"],
      answer: 1,
      takeaway:
        "Cloning a voice takes seconds of audio. A perfect voice match is not identity — the saved number is."
    },
    {
      tag: "AI Impersonation",
      text: "A caller says he is from the bank's fraud unit and needs the 6-digit TAC just sent to your phone to “cancel a fraudulent transfer” in progress.",
      options: [
        "Read the TAC quickly — delays let the thief win",
        "Hang up and call the bank's official number yourself; no bank staff ever needs your TAC",
        "Read only the last three digits, as a compromise"
      ],
      answer: 1,
      takeaway:
        "Whoever asks for your TAC — fully or partially, urgently or politely — is the fraud."
    },
    {
      tag: "Mirror Sites",
      text: "You search “Bank Maju login”. The top result loads a page with the bank's exact colours and a padlock in the address bar. Safest move?",
      options: [
        "Log in — the padlock proves the page is the bank's",
        "Skip the link; type the bank's official address yourself or open the official app",
        "Log in, then change your password immediately afterwards"
      ],
      answer: 1,
      takeaway:
        "A padlock means the connection is encrypted, not that the site is genuine. Mirror sites copy logo and padlock in minutes."
    },
    {
      tag: "Mirror Sites",
      text: "The bank's genuine domain is bankmaju.com.my. Which address is safe to log into?",
      options: [
        "www.bankmaju.com.my.verify-alert.example",
        "bankmaju.com.my",
        "Either — the bank's name appears in both"
      ],
      answer: 1,
      takeaway:
        "Read a domain right to left: only bankmaju.com.my is owned by the bank. Everything before it is decoration."
    },
    {
      tag: "Mirror Sites",
      text: "True or false: a website with HTTPS, the bank's logo and an exact copy of the login page is safe to log into.",
      options: ["True", "False"],
      answer: 1,
      takeaway:
        "Logos and layout are copied in minutes. Only the URL you typed yourself proves the site."
    },
    {
      tag: "Mirror Sites",
      text: "An SMS reads: “Your parcel is held. Confirm delivery: pos-secure.example/pay”. The most reliable response?",
      options: [
        "Open the link but do not pay anything",
        "Ignore the link; check the parcel in the official courier app or by typing the courier's site yourself",
        "Reply STOP to the number to unsubscribe"
      ],
      answer: 1,
      takeaway:
        "Delivery scams mirror real courier flows. The check is the same as for banks: go there yourself, never via the link."
    },
    {
      tag: "Deepfakes",
      text: "On a video call, your “boss” urgently asks you to buy gift cards. The face and voice look right. What would actually prove it is them?",
      options: [
        "Ask them to wave a hand over their face — deepfakes glitch",
        "Nothing on the call — hang up and confirm on a second, independent channel",
        "Check that the call is on the company's official meeting platform"
      ],
      answer: 1,
      takeaway:
        "Live deepfakes are clean enough to pass glitch tests, and platforms verify accounts, not faces. Use a second channel."
    },
    {
      tag: "Deepfakes",
      text: "A viral video shows a famous investor promising guaranteed returns from a new AI fund, with a link to “register today”. The strongest check?",
      options: [
        "Look for unnatural lip movements before trusting it",
        "Verify the claim on the investor's official account or mainstream news before acting",
        "Register with a small amount first to test the fund"
      ],
      answer: 1,
      takeaway:
        "A video with no glitches proves nothing. Check the claim through an official source — and guaranteed returns do not exist."
    },
    {
      tag: "Deepfakes",
      text: "True or false: if a video looks flawless — smooth lips, clear audio, no artefacts — it must be genuine.",
      options: ["True", "False"],
      answer: 1,
      takeaway:
        "Modern deepfakes are clean. “It looks real” is not verification; the source is."
    },
    {
      tag: "Forged Documents",
      text: "An email attachment, “Summons_Final.pdf”, claims to be from a government agency: pay RM1,200 to a private bank account within 24 hours or face arrest. The strongest giveaway?",
      options: [
        "The word “Final” in the file name",
        "A government body demanding payment to a private account through a PDF",
        "The 24-hour deadline"
      ],
      answer: 1,
      takeaway:
        "Real agencies bill through official channels and never demand transfers to personal accounts. The account, not the letterhead, is the tell."
    },
    {
      tag: "Forged Documents",
      text: "A “Bank Negara” letter with an official-looking seal asks you to move your savings to a “safe account” while an “investigation” proceeds. Real regulators:",
      options: [
        "Sometimes do this, but only for large sums",
        "Never ask you to move money to a “safe account” — that request alone marks the scam",
        "Will hold your money themselves if you reply with your details first"
      ],
      answer: 1,
      takeaway:
        "“Move your money to a safe account” is not a procedure — it is the scam itself."
    },
    {
      tag: "Semak Mule",
      text: "A marketplace seller offers a phone below market price and gives a personal bank account for “urgent” payment. Before paying you should:",
      options: [
        "Send a small test transfer first to check the seller is honest",
        "Check the account on PDRM's Semak Mule list — and if it is flagged, do not pay",
        "Ask the seller for a photo of their IC to prove identity"
      ],
      answer: 1,
      takeaway:
        "Semak Mule flags accounts used to move scam money. A test transfer still lands in the mule's account, and ICs are stolen or forged."
    },
    {
      tag: "Semak Mule",
      text: "A “part-time job” asks you to receive payments into your own account and forward them, minus a 10% commission. What are you actually being hired as?",
      options: [
        "A payment processor — normal for remote work",
        "A money mule — your account moves scam money and you can be charged for it",
        "A recruiter's assistant — the risk stays with the sender"
      ],
      answer: 1,
      takeaway:
        "Lending your account to move other people's money is the crime, not the job. Check the account on Semak Mule; refuse the “work”."
    },
    {
      tag: "NSRC 997",
      text: "You realise you transferred RM2,000 to a scammer five minutes ago. Who do you call first?",
      options: [
        "The scammer's number, to demand a refund",
        "NSRC at 997 — the National Scam Response Centre can move to freeze and trace the transfer",
        "Your bank's branch, to book an appointment tomorrow"
      ],
      answer: 1,
      takeaway:
        "997 exists for exactly these first minutes. Speed, not argument, is what recovers money."
    },
    {
      tag: "NSRC 997",
      text: "Which pairing is correct?",
      options: [
        "Semak Mule checks accounts for mule history; 997 is the emergency response line after a scam",
        "Semak Mule reports scams to the bank; 997 checks whether an account is flagged",
        "Semak Mule and 997 are both bank hotline services"
      ],
      answer: 0,
      takeaway: "Semak before you pay. 997 after it goes wrong."
    },
    {
      tag: "AI Impersonation",
      text: "Which sequence is the standard AI scam pattern?",
      options: [
        "Inform → verify → resolve",
        "Hack → encrypt → demand ransom",
        "Imitate → pressure → exploit"
      ],
      answer: 2,
      takeaway:
        "Imitate someone you trust, manufacture urgency, exploit it for money or codes. Spot any step and the chain breaks."
    }
  ];

  const BONUS_INTERVAL = 12000; // ms of play between red-flag spawns
  const BONUS_LIFE = 8000; // ms before the red flag fades
  const SAFE_PER_STAGE = 4;
  const GRACE_MS = 1200; // movement hold after a gate, so no one dies mid-read

  /* ------------------------------------------------------------------ */
  /* Design tokens (DESIGN.md, read from the stylesheet with fallbacks) */
  /* ------------------------------------------------------------------ */

  const rootStyle = getComputedStyle(document.documentElement);
  const cssVar = (name, fallback) => {
    const v = rootStyle.getPropertyValue(name).trim();
    return v || fallback;
  };
  const PAPER = cssVar("--paper", "#F7F3EA");
  const INK = cssVar("--ink", "#14110F");
  const INK_MUTED = cssVar("--ink-muted", "#5A544C");
  const RULE = cssVar("--rule", "#D9D1C1");
  const RULE_STRONG = cssVar("--rule-strong", "#B7AC97");
  const STAMP = cssVar("--stamp", "#B23A2E");
  const MARKER = cssVar("--marker", "#F2E14C");
  const GAME = cssVar("--game", "#15524F");
  const MONO = '"JetBrains Mono", ui-monospace, "SFMono-Regular", monospace';

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ------------------------------------------------------------------ */
  /* DOM: built once; only text nodes update afterwards                 */
  /* ------------------------------------------------------------------ */

  mount.innerHTML = `
    <div class="vc-toolbar">
      <div class="vc-toolbar-meta">
        <span class="stage-kicker">Game 03 · Live Run</span>
      </div>
      <div class="vc-toolbar-controls">
        <button type="button" class="vc-ctrl-btn vc-ctrl-btn--primary" id="vc-toggle-btn">Start Run</button>
        <button type="button" class="vc-ctrl-btn" id="vc-mute-btn" aria-pressed="false">Sound: On</button>
        <button type="button" class="vc-ctrl-btn" id="vc-classic-btn" aria-pressed="false">Classic 1-Life</button>
        <button type="button" class="vc-ctrl-btn" id="vc-restart-btn">Restart</button>
      </div>
    </div>

    <dl class="game-hud vc-hud" aria-label="Verify Chain run status">
      <div class="hud-item">
        <dt>Score</dt>
        <dd id="vc-score">0</dd>
      </div>
      <div class="hud-item">
        <dt>Best Score</dt>
        <dd id="vc-best">0</dd>
      </div>
      <div class="hud-item">
        <dt>Chain Length</dt>
        <dd id="vc-chain">3</dd>
      </div>
      <div class="hud-item">
        <dt>Lesson Stage</dt>
        <dd id="vc-stage">1 / 6</dd>
      </div>
      <div class="hud-item hud-item--danger">
        <dt>Shield Lives</dt>
        <dd><span class="vc-shields" id="vc-lives">■ ■ ■</span></dd>
      </div>
      <div class="game-progress-bar" aria-hidden="true">
        <div class="game-progress-fill" id="vc-progress" style="width:0%"></div>
      </div>
    </dl>

    <div class="vc-workspace">
      <div class="vc-board-frame">
        <div class="vc-legend">
          <div class="vc-legend-items">
            <span class="vc-legend-item"><span class="vc-swatch vc-swatch--safe" aria-hidden="true">✓</span>Check → Quiz · +100</span>
            <span class="vc-legend-item"><span class="vc-swatch vc-swatch--trap" aria-hidden="true">✗</span>Trap · −1 shield</span>
            <span class="vc-legend-item"><span class="vc-swatch vc-swatch--bonus" aria-hidden="true">!</span>Red flag · +250</span>
          </div>
          <span>20 × 20 grid</span>
        </div>
        <div class="vc-canvas-wrap" id="vc-canvas-wrap">
          <canvas class="vc-canvas" id="vc-canvas" role="img"
            aria-label="Verification Chain grid. Steer with arrow keys, WASD, swipe, or the on-screen D-pad. Answer verification quizzes with keys 1 to 3."></canvas>
          <div class="vc-overlay" id="vc-overlay" hidden>
            <div class="vc-overlay-card" id="vc-overlay-card">
              <p class="vc-overlay-kicker" id="vc-overlay-kicker">Briefing</p>
              <h3 id="vc-overlay-title">Chain your checks.</h3>
              <p id="vc-overlay-text">Steer with arrow keys or WASD. Eat a teal check (✓) to trigger a scam-awareness quiz — answer right to score +100 and grow; wrong answers cost 60 pts and a segment. Avoid red traps (✗), walls, and your own tail.</p>
              <div class="vc-overlay-actions">
                <button type="button" class="vc-ctrl-btn vc-ctrl-btn--primary" id="vc-overlay-btn">Start Run</button>
              </div>
            </div>
          </div>
        </div>
        <div class="vc-controls-bar">
          <div class="vc-dpad" aria-label="Steering controls">
            <button type="button" class="vc-dpad-btn vc-dpad-btn--up" data-dir="up" aria-label="Steer up">↑</button>
            <button type="button" class="vc-dpad-btn vc-dpad-btn--left" data-dir="left" aria-label="Steer left">←</button>
            <button type="button" class="vc-dpad-btn vc-dpad-btn--down" data-dir="down" aria-label="Steer down">↓</button>
            <button type="button" class="vc-dpad-btn vc-dpad-btn--right" data-dir="right" aria-label="Steer right">→</button>
          </div>
          <div class="vc-dpad-side">
            <p class="vc-dpad-hint">Arrow keys / WASD to steer · Space or Esc to pause · swipe the grid on touch · keys 1–3 answer verification gates.</p>
          </div>
        </div>
        <div class="vc-overlay vc-overlay--quiz" id="vc-quiz" hidden role="dialog" aria-labelledby="vc-quiz-title">
          <div class="vc-quiz-card">
            <p class="vc-overlay-kicker" id="vc-quiz-kicker">Verification Gate</p>
            <h3 id="vc-quiz-title">Scenario</h3>
            <p class="vc-quiz-text" id="vc-quiz-text"></p>
            <div class="vc-quiz-options" id="vc-quiz-options" role="group" aria-label="Answer options"></div>
            <div class="vc-quiz-feedback" id="vc-quiz-feedback" hidden>
              <p class="vc-quiz-verdict" id="vc-quiz-verdict"></p>
              <p class="vc-quiz-takeaway" id="vc-quiz-takeaway"></p>
              <button type="button" class="vc-ctrl-btn vc-ctrl-btn--primary" id="vc-quiz-continue">Resume run</button>
            </div>
          </div>
        </div>
      </div>

      <div>
        <p class="stage-kicker" id="vc-stage-kicker">Lesson Stage 1 / 6 · ${LESSON_STAGES[0]}</p>
        <p class="vc-target-badge" id="vc-target-label">CALLBACK</p>
        <p class="vc-target-copy" id="vc-target-copy">${SAFE_NODES[0].lesson}</p>
        <div class="vc-bonus-banner" id="vc-bonus-banner" hidden>
          RED FLAG! on the grid — reach it before it fades: +250 pts and one scam trap cleared.
        </div>
        <p class="stage-kicker">Verification Log</p>
        <ul class="vc-log-list" id="vc-log"></ul>
      </div>
    </div>

    <div class="vc-debrief-wrap" id="vc-debrief" hidden></div>
  `;

  const $ = (id) => document.getElementById(id);
  const canvas = $("vc-canvas");
  const ctx = canvas.getContext("2d");
  const wrap = $("vc-canvas-wrap");
  const overlay = $("vc-overlay");
  const overlayCard = $("vc-overlay-card");
  const overlayKicker = $("vc-overlay-kicker");
  const overlayTitle = $("vc-overlay-title");
  const overlayText = $("vc-overlay-text");
  const overlayBtn = $("vc-overlay-btn");
  const quizOverlay = $("vc-quiz");
  const quizKicker = $("vc-quiz-kicker");
  const quizTitle = $("vc-quiz-title");
  const quizText = $("vc-quiz-text");
  const quizOptions = $("vc-quiz-options");
  const quizFeedback = $("vc-quiz-feedback");
  const quizVerdict = $("vc-quiz-verdict");
  const quizTakeaway = $("vc-quiz-takeaway");
  const quizContinueBtn = $("vc-quiz-continue");
  const toggleBtn = $("vc-toggle-btn");
  const muteBtn = $("vc-mute-btn");
  const classicBtn = $("vc-classic-btn");
  const restartBtn = $("vc-restart-btn");
  const scoreEl = $("vc-score");
  const bestEl = $("vc-best");
  const chainEl = $("vc-chain");
  const stageEl = $("vc-stage");
  const livesEl = $("vc-lives");
  const progressEl = $("vc-progress");
  const stageKickerEl = $("vc-stage-kicker");
  const targetLabelEl = $("vc-target-label");
  const targetCopyEl = $("vc-target-copy");
  const bonusBanner = $("vc-bonus-banner");
  const logList = $("vc-log");
  const debriefWrap = $("vc-debrief");

  /* ------------------------------------------------------------------ */
  /* Run state                                                          */
  /* ------------------------------------------------------------------ */

  let phase = "briefing"; // briefing | playing | paused | quiz | over
  let snake = [];
  let dir = { x: 0, y: -1 };
  let dirQueue = [];
  let traps = []; // {x, y, label, lesson}
  let food = null; // {x, y, ...SAFE_NODES entry}
  let bonus = null; // {x, y, expires}
  let nextBonusAt = BONUS_INTERVAL;
  let score = 0;
  let best = window.aikidoProgress ? window.aikidoProgress.get().verifyChain.bestScore : 0; // persisted locally via localStorage
  let lives = 3;
  let maxLives = 3;
  let classic = false;
  let stage = 1;
  let safeCount = 0;
  let collected = {}; // safe node label -> count
  let trapsHit = 0;
  let clock = 0; // ms of active play (pauses excluded)
  let acc = 0;
  let graceMs = 0; // movement hold after a gate closes

  // Gate state
  let deck = []; // shuffled indices into QUIZ_DECK
  let gateQuiz = null; // current QUIZ_DECK entry
  let gateCorrect = null; // null until answered
  let pending = null; // { entity, head }
  let gatesAsked = 0;
  let gatesPassed = 0;
  let missedNotes = []; // takeaways from failed gates, for the debrief

  const tickMs = () => Math.max(88, 168 - (stage - 1) * 16);
  const trapTargetCount = () => 2 + stage;

  function shuffleDeck() {
    deck = QUIZ_DECK.map((_, i) => i);
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
  }

  function nextQuiz() {
    if (!deck.length) shuffleDeck();
    return QUIZ_DECK[deck.pop()];
  }

  function occupied(x, y) {
    if (food && food.x === x && food.y === y) return true;
    if (bonus && bonus.x === x && bonus.y === y) return true;
    return (
      traps.some((t) => t.x === x && t.y === y) ||
      snake.some((s) => s.x === x && s.y === y)
    );
  }

  function freeCell(minDist = 0) {
    const hx = snake.length ? snake[0].x : -99;
    const hy = snake.length ? snake[0].y : -99;
    for (let i = 0; i < 500; i++) {
      const x = Math.floor(Math.random() * GRID);
      const y = Math.floor(Math.random() * GRID);
      if (occupied(x, y)) continue;
      if (minDist && Math.abs(x - hx) + Math.abs(y - hy) < minDist) continue;
      return { x, y };
    }
    for (let y = 0; y < GRID; y++) {
      for (let x = 0; x < GRID; x++) {
        if (!occupied(x, y)) return { x, y };
      }
    }
    return null;
  }

  function spawnFood() {
    let idx = Math.floor(Math.random() * SAFE_NODES.length);
    if (food && SAFE_NODES.length > 1) {
      while (SAFE_NODES[idx].label === food.label) {
        idx = Math.floor(Math.random() * SAFE_NODES.length);
      }
    }
    const spot = freeCell();
    if (!spot) return;
    food = { x: spot.x, y: spot.y, ...SAFE_NODES[idx] };
    targetLabelEl.textContent = food.label;
    targetCopyEl.textContent = food.lesson;
  }

  function addTrap() {
    const trapDef = TRAP_NODES[Math.floor(Math.random() * TRAP_NODES.length)];
    const spot = freeCell(4); // never spawn right on top of the head
    if (!spot) return;
    traps.push({ x: spot.x, y: spot.y, ...trapDef });
  }

  function resetSnake() {
    // Find a clear vertical 3-cell run near the centre to respawn at.
    for (let r = 0; r < 40; r++) {
      const x = 10 + (r % 5) - 2;
      const y = 13 + Math.floor(r / 5);
      if (
        !occupied(x, y) &&
        !occupied(x, y + 1) &&
        !occupied(x, y + 2) &&
        x >= 0 &&
        x < GRID &&
        y + 2 < GRID
      ) {
        snake = [
          { x, y },
          { x, y: y + 1 },
          { x, y: y + 2 }
        ];
        dir = { x: 0, y: -1 };
        dirQueue = [];
        acc = 0;
        return;
      }
    }
    snake = [
      { x: 10, y: 10 },
      { x: 10, y: 11 },
      { x: 10, y: 12 }
    ];
    dir = { x: 0, y: -1 };
    dirQueue = [];
    acc = 0;
  }

  function resetRun() {
    phase = "briefing";
    score = 0;
    lives = maxLives;
    stage = 1;
    safeCount = 0;
    collected = {};
    trapsHit = 0;
    clock = 0;
    acc = 0;
    graceMs = 0;
    bonus = null;
    nextBonusAt = BONUS_INTERVAL;
    bonusBanner.hidden = true;
    traps = [];
    snake = [];
    food = null;
    pending = null;
    gateQuiz = null;
    gateCorrect = null;
    gatesAsked = 0;
    gatesPassed = 0;
    missedNotes = [];
    shuffleDeck();
    quizOverlay.hidden = true;
    quizFeedback.hidden = true;
    quizOptions.innerHTML = "";
    resetSnake();
    while (traps.length < trapTargetCount()) addTrap();
    spawnFood();
    logList.innerHTML = "";
    debriefWrap.hidden = true;
    debriefWrap.innerHTML = "";
    updateHud();
    updateStagePanel();
  }

  /* ------------------------------------------------------------------ */
  /* HUD + panels                                                       */
  /* ------------------------------------------------------------------ */

  function updateHud() {
    scoreEl.textContent = String(score);
    bestEl.textContent = String(best);
    chainEl.textContent = String(snake.length);
    stageEl.textContent = `${stage} / 6`;
    const pips = [];
    for (let i = 0; i < maxLives; i++) pips.push(i < lives ? "■" : "□");
    livesEl.textContent = pips.join(" ");
    progressEl.style.width = `${((safeCount % SAFE_PER_STAGE) / SAFE_PER_STAGE) * 100}%`;
  }

  function updateStagePanel() {
    stageKickerEl.textContent = `Lesson Stage ${stage} / 6 · ${LESSON_STAGES[stage - 1]}`;
  }

  function addLog(kind, tag, note, text) {
    const li = document.createElement("li");
    const itemClass =
      kind === "trap"
        ? "vc-log-item vc-log-item--trap"
        : kind === "bonus"
        ? "vc-log-item vc-log-item--bonus"
        : "vc-log-item";
    li.className = itemClass;
    li.innerHTML = `
      <div class="vc-log-head">
        <span class="vc-log-tag"></span>
        <span class="vc-log-lesson"></span>
      </div>
      <p class="vc-log-text"></p>`;
    li.querySelector(".vc-log-tag").textContent = tag;
    li.querySelector(".vc-log-lesson").textContent = note;
    li.querySelector(".vc-log-text").textContent = text;
    logList.prepend(li);
    while (logList.children.length > 24) logList.lastChild.remove();
  }

  /* ------------------------------------------------------------------ */
  /* Optional Web Audio chimes (no files, created on first gesture)     */
  /* ------------------------------------------------------------------ */

  let audioCtx = null;
  let muted = false;

  function ensureAudio() {
    if (audioCtx || muted) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      audioCtx = new AudioCtx();
    } catch {
      audioCtx = null;
    }
  }

  function tone(freq, dur, type, when, vol) {
    if (muted || !audioCtx) return;
    try {
      if (audioCtx.state === "suspended") audioCtx.resume();
      const t0 = audioCtx.currentTime + (when || 0);
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type || "triangle";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(vol || 0.07, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch {
      // audio is optional; ignore failures
    }
  }

  const chimeEat = () => tone(660, 0.12, "triangle", 0);
  const chimeBonus = () => {
    tone(880, 0.1, "triangle", 0);
    tone(1174, 0.14, "triangle", 0.1);
  };
  const chimeHit = () => tone(150, 0.28, "sawtooth", 0, 0.05);
  const chimeStage = () => {
    tone(523, 0.1, "triangle", 0);
    tone(659, 0.14, "triangle", 0.1);
  };
  const chimeGateOk = () => {
    tone(587, 0.09, "triangle", 0);
    tone(784, 0.12, "triangle", 0.09);
  };
  const chimeOver = () => {
    tone(220, 0.3, "triangle", 0);
    tone(165, 0.45, "triangle", 0.18);
  };

  /* ------------------------------------------------------------------ */
  /* Verification gates (the quiz layer)                                */
  /* ------------------------------------------------------------------ */

  let quizOptionButtons = [];

  function startGate(entity, head) {
    pending = { entity, head };
    gateQuiz = nextQuiz();
    gateCorrect = null;

    quizKicker.textContent = `Verification Quiz · ${entity.label}`;
    quizTitle.textContent = gateQuiz.tag;
    quizText.textContent = gateQuiz.text;

    quizOptions.innerHTML = "";
    quizOptionButtons = gateQuiz.options.map((opt, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "vc-quiz-opt";
      btn.innerHTML = `
        <span class="vc-quiz-opt-num" aria-hidden="true"></span>
        <span class="vc-quiz-opt-text"></span>`;
      btn.querySelector(".vc-quiz-opt-num").textContent = String(idx + 1).padStart(2, "0");
      btn.querySelector(".vc-quiz-opt-text").textContent = opt;
      btn.addEventListener("click", () => {
        ensureAudio();
        chooseOption(idx);
      });
      quizOptions.appendChild(btn);
      return btn;
    });

    quizFeedback.hidden = true;
    quizOverlay.hidden = false;
    phase = "quiz";
    if (quizOptionButtons[0]) quizOptionButtons[0].focus();
  }

  function chooseOption(idx) {
    if (phase !== "quiz" || gateCorrect !== null || !gateQuiz) return;
    gateCorrect = idx === gateQuiz.answer;

    quizOptionButtons.forEach((btn, i) => {
      btn.disabled = true;
      if (i === gateQuiz.answer) btn.classList.add("vc-quiz-opt--correct");
      else if (i === idx) btn.classList.add("vc-quiz-opt--wrong");
    });

    quizFeedback.classList.toggle(
      "vc-quiz-feedback--correct",
      gateCorrect
    );
    quizFeedback.classList.toggle("vc-quiz-feedback--wrong", !gateCorrect);
    quizVerdict.textContent = gateCorrect
      ? "Correct · +100 locked in"
      : "Wrong · −60 and the chain weakens";
    quizTakeaway.textContent = gateQuiz.takeaway;
    quizFeedback.hidden = false;
    if (gateCorrect) chimeGateOk();
    else chimeHit();
    quizContinueBtn.focus();
  }

  function continueGate() {
    if (phase !== "quiz" || gateCorrect === null || !pending) return;

    const { entity, head } = pending;
    const correct = gateCorrect;
    const takeaway = gateQuiz ? gateQuiz.takeaway : entity.lesson;

    pending = null;
    gateQuiz = null;
    gateCorrect = null;
    gatesAsked += 1;
    if (correct) gatesPassed += 1;
    if (!correct && !missedNotes.includes(takeaway)) missedNotes.push(takeaway);

    quizOverlay.hidden = true;
    phase = "playing";
    graceMs = GRACE_MS;
    acc = 0;

    if (correct) {
      snake.unshift(head); // the habit locks in: chain grows by one
      score += 100;
      safeCount += 1;
      collected[entity.label] = (collected[entity.label] || 0) + 1;
      best = Math.max(best, score);
      chimeEat();
      addLog("safe", entity.label, "+100 · quiz passed", entity.lesson);
      checkStageUp();
      spawnFood();
      if (window.aikidoProgress) {
        window.aikidoProgress.recordVerifyChain({
          score,
          stage,
          checks: safeCount,
          completed: stage >= 6,
        });
      }
      updateHud();
    } else {
      // Wrong answer costs marks and a chain segment (or a shield at min length).
      score -= 60;
      if (window.aikidoProgress) {
        window.aikidoProgress.recordVerifyChain({
          score,
          stage,
          checks: safeCount,
          completed: stage >= 6,
        });
      }
      addTrap();
      if (snake.length > 3) {
        snake.pop();
        addLog("trap", "QUIZ FAILED", "−60 · −1 segment", takeaway);
        updateHud();
      } else {
        addLog("trap", "QUIZ FAILED", "−60 · −1 shield", takeaway);
        loseShield("QUIZ FAILED", takeaway);
      }
    }
  }

  function checkStageUp() {
    if (safeCount % SAFE_PER_STAGE === 0 && stage < LESSON_STAGES.length) {
      stage += 1;
      chimeStage();
      addLog(
        "safe",
        "STAGE UP",
        `Lesson ${stage}`,
        `Lesson ${stage} · ${LESSON_STAGES[stage - 1]} — the chain moves faster and a new scam trap joins the board.`
      );
      updateStagePanel();
      while (traps.length < trapTargetCount()) addTrap();
    }
  }

  /* ------------------------------------------------------------------ */
  /* Core step                                                          */
  /* ------------------------------------------------------------------ */

  function loseShield(tag, lesson) {
    lives -= 1;
    chimeHit();
    addLog("trap", tag, "−1 shield", lesson);
    updateHud();
    if (lives <= 0) {
      gameOver();
    } else {
      resetSnake();
    }
  }

  function step() {
    if (dirQueue.length) {
      const next = dirQueue.shift();
      if (!(next.x === -dir.x && next.y === -dir.y)) dir = next;
    }

    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    // Walls
    if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID) {
      loseShield(
        "WALL",
        "The grid edge ends the run — steer with room to turn before you reach a wall."
      );
      return;
    }

    const eatsFood = food && head.x === food.x && head.y === food.y;
    const eatsBonus = bonus && head.x === bonus.x && head.y === bonus.y;

    // Own chain (the tail cell vacates this tick unless the chain grows)
    const body = eatsFood || eatsBonus ? snake : snake.slice(0, -1);
    if (body.some((s) => s.x === head.x && s.y === head.y)) {
      loseShield(
        "OWN CHAIN",
        "You crossed your own verification chain — plan turns one step ahead of your head."
      );
      return;
    }

    // Scam trap — classic hazard: lose a shield immediately
    const trapIdx = traps.findIndex((t) => t.x === head.x && t.y === head.y);
    if (trapIdx !== -1) {
      const entity = traps[trapIdx];
      traps.splice(trapIdx, 1);
      trapsHit += 1;
      while (traps.length < trapTargetCount()) addTrap();
      loseShield(entity.label, entity.lesson);
      return;
    }

    // Safe check: triggers a hard quiz before locking in
    if (eatsFood) {
      startGate(food, head);
      return;
    }

    snake.unshift(head);

    if (eatsBonus) {
      score += 250;
      best = Math.max(best, score);
      chimeBonus();
      let clearedText =
        "You spotted the red flag — the board is already clear of scam traps.";
      if (traps.length > 0) {
        const removed = traps.splice(
          Math.floor(Math.random() * traps.length),
          1
        )[0];
        clearedText = `Red flag spotted: the ${removed.label} trap was cleared from the board.`;
      }
      addLog("bonus", "RED FLAG!", "+250", clearedText);
      bonus = null;
      nextBonusAt = clock + BONUS_INTERVAL;
      bonusBanner.hidden = true;
      snake.pop(); // bonus is a flag, not a habit: no growth
      updateHud();
    } else {
      snake.pop();
    }
  }

  function updateBonus() {
    if (bonus) {
      if (clock > bonus.expires) {
        bonus = null;
        nextBonusAt = clock + BONUS_INTERVAL;
        bonusBanner.hidden = true;
      }
      return;
    }
    if (clock >= nextBonusAt) {
      const spot = freeCell();
      if (spot) {
        bonus = { x: spot.x, y: spot.y, expires: clock + BONUS_LIFE };
        bonusBanner.hidden = false;
      } else {
        nextBonusAt = clock + 3000;
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* Canvas rendering — paper, hairlines, ink. No gradients or shadows. */
  /* ------------------------------------------------------------------ */

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }

  function drawCellLabel(ox, oy, board, cell, col, label) {
    if (cell < 13) return;
    const fs = Math.max(8, cell * 0.34);
    ctx.font = `500 ${fs}px ${MONO}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    const x = ox + col.x * cell;
    const y = oy + col.y * cell;
    const above = col.y > 0;
    const ty = above ? y - 3 : y + cell + fs + 3;
    const tw = ctx.measureText(label).width;
    const cx = Math.min(
      Math.max(ox + tw / 2 + 3, x + cell / 2),
      ox + board - tw / 2 - 3
    );
    ctx.fillStyle = PAPER;
    ctx.fillRect(cx - tw / 2 - 3, ty - fs, tw + 6, fs + 3);
    ctx.strokeStyle = RULE;
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - tw / 2 - 2.5, ty - fs + 0.5, tw + 5, fs + 2);
    ctx.fillStyle = INK;
    ctx.fillText(label, cx, ty);
  }

  function draw() {
    const w = canvas.width;
    const h = canvas.height;
    if (!w || !h) return;
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);

    const board = Math.min(w, h);
    const cell = board / GRID;
    const ox = Math.round((w - board) / 2);
    const oy = Math.round((h - board) / 2);

    // Hairline grid
    ctx.strokeStyle = RULE;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 1; i < GRID; i++) {
      const x = ox + Math.round(i * cell) + 0.5;
      ctx.moveTo(x, oy);
      ctx.lineTo(x, oy + board);
      const y = oy + Math.round(i * cell) + 0.5;
      ctx.moveTo(ox, y);
      ctx.lineTo(ox + board, y);
    }
    ctx.stroke();

    // Playfield frame
    ctx.strokeStyle = RULE_STRONG;
    ctx.strokeRect(ox + 0.5, oy + 0.5, board - 1, board - 1);

    // Scam traps: red blocks with an X
    for (const t of traps) {
      const x = ox + t.x * cell;
      const y = oy + t.y * cell;
      const inset = Math.max(1, cell * 0.08);
      ctx.fillStyle = STAMP;
      ctx.fillRect(x + inset, y + inset, cell - 2 * inset, cell - 2 * inset);
      const m = cell * 0.28;
      ctx.strokeStyle = PAPER;
      ctx.lineWidth = Math.max(2, cell * 0.1);
      ctx.beginPath();
      ctx.moveTo(x + m, y + m);
      ctx.lineTo(x + cell - m, y + cell - m);
      ctx.moveTo(x + cell - m, y + m);
      ctx.lineTo(x + m, y + cell - m);
      ctx.stroke();
    }

    // Red flag bonus: marker-yellow block, ink frame, "!" glyph
    if (bonus) {
      const x = ox + bonus.x * cell;
      const y = oy + bonus.y * cell;
      const inset = Math.max(1, cell * 0.1);
      const pulse = reduceMotion.matches
        ? inset
        : inset + (Math.sin(clock / 160) + 1) * Math.max(1, cell * 0.04);
      ctx.fillStyle = MARKER;
      ctx.fillRect(x + pulse, y + pulse, cell - 2 * pulse, cell - 2 * pulse);
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(1, cell * 0.07);
      ctx.strokeRect(x + pulse, y + pulse, cell - 2 * pulse, cell - 2 * pulse);
      ctx.fillStyle = INK;
      ctx.font = `700 ${Math.max(8, cell * 0.55)}px ${MONO}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("!", x + cell / 2, y + cell / 2 + cell * 0.04);
    }

    // Safe check target: teal block with a paper check mark
    if (food) {
      const x = ox + food.x * cell;
      const y = oy + food.y * cell;
      const inset = Math.max(1, cell * 0.08);
      ctx.fillStyle = GAME;
      ctx.fillRect(x + inset, y + inset, cell - 2 * inset, cell - 2 * inset);
      ctx.strokeStyle = PAPER;
      ctx.lineWidth = Math.max(2, cell * 0.12);
      ctx.lineCap = "square";
      ctx.beginPath();
      ctx.moveTo(x + cell * 0.3, y + cell * 0.54);
      ctx.lineTo(x + cell * 0.45, y + cell * 0.7);
      ctx.lineTo(x + cell * 0.74, y + cell * 0.32);
      ctx.stroke();
      ctx.lineCap = "butt";
      drawCellLabel(ox, oy, board, cell, food, food.label);
    }

    // Verification chain: teal head, ink body, square segments with gaps
    const gap = Math.max(1, cell * 0.09);
    for (let i = snake.length - 1; i >= 0; i--) {
      const s = snake[i];
      ctx.fillStyle = i === 0 ? GAME : INK;
      ctx.fillRect(
        ox + s.x * cell + gap,
        oy + s.y * cell + gap,
        cell - 2 * gap,
        cell - 2 * gap
      );
    }

    // Post-gate hold: a static READY plate so no one dies mid-read
    if (phase === "playing" && graceMs > 0) {
      const fs = Math.max(12, board * 0.05);
      ctx.font = `700 ${fs}px ${MONO}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const tw = ctx.measureText("READY").width;
      const bw = tw + fs;
      const bh = fs * 1.6;
      const bx = ox + (board - bw) / 2;
      const by = oy + (board - bh) / 2;
      ctx.fillStyle = PAPER;
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(2, fs * 0.08);
      ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
      ctx.fillStyle = INK;
      ctx.fillText("READY", ox + board / 2, oy + board / 2 + fs * 0.05);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Overlays and debrief                                               */
  /* ------------------------------------------------------------------ */

  function showOverlay(kind) {
    overlay.hidden = false;
    if (kind === "briefing") {
      overlayCard.classList.remove("vc-overlay-card--danger");
      overlayKicker.textContent = "Briefing · Verification Snake";
      overlayTitle.textContent = "Chain your checks.";
      overlayText.textContent =
        "Steer with arrow keys or WASD. Eat a teal check (✓) to trigger a scam-awareness quiz — answer right to score +100 and grow; wrong answers cost 60 pts and a segment. Avoid red traps (✗), walls, and your own tail.";
      overlayBtn.textContent = "Start Run";
    } else if (kind === "paused") {
      overlayCard.classList.remove("vc-overlay-card--danger");
      overlayKicker.textContent = "Paused";
      overlayTitle.textContent = "Run Paused";
      overlayText.textContent =
        "Press Space, Esc, or Resume to continue. Every independent check you chain makes the next scam harder to land.";
      overlayBtn.textContent = "Resume";
    } else {
      overlayCard.classList.add("vc-overlay-card--danger");
      overlayKicker.textContent = "Run Ended · Shield Lives Spent";
      overlayTitle.textContent = "Verification Chain Broken";
      overlayText.textContent = `Final score ${score} · ${safeCount} checks locked in · ${gatesPassed}/${gatesAsked} gates passed · Lesson Stage ${stage} of 6. Your full debrief is filed below the board.`;
      overlayBtn.textContent = "Play Again";
    }
  }

  function hideOverlay() {
    overlay.hidden = true;
  }

  function renderDebrief() {
    const habitLines = SAFE_NODES.filter((n) => collected[n.label]).map(
      (n) => `
        <li>
          <p class="mono" style="font-size:0.75rem;color:var(--ink-muted);text-transform:uppercase;">
            ${n.label} × ${collected[n.label]} · +${collected[n.label] * 100} pts
          </p>
          <p style="margin-top:0.2rem;">${n.lesson}</p>
        </li>`
    );

    const habitsHtml = habitLines.length
      ? habitLines.join("")
      : `<li><p>No checks were locked in this run — every one must pass its verification gate first.</p></li>`;

    const missedHtml = missedNotes.length
      ? `
        <h3>Missed Gates · Read These Again</h3>
        <ol class="debrief-list">
          ${missedNotes
            .map((note) => `<li><p>${note}</p></li>`)
            .join("")}
        </ol>`
      : "";

    debriefWrap.innerHTML = `
      <article class="debrief-card">
        <div class="debrief-top">
          <div>
            <p class="stage-kicker">Game 03 Complete · Verify Chain</p>
            <h2 style="margin-top:0.35rem;">Verification Debrief</h2>
          </div>
          <p class="case-stamp">Filed</p>
        </div>
        <dl class="debrief-score-grid">
          <div class="debrief-stat">
            <dt>Final Score</dt>
            <dd>${score}</dd>
          </div>
          <div class="debrief-stat">
            <dt>Checks Locked In</dt>
            <dd>${safeCount}</dd>
          </div>
          <div class="debrief-stat">
            <dt>Gates Passed</dt>
            <dd>${gatesPassed} / ${gatesAsked}</dd>
          </div>
          <div class="debrief-stat">
            <dt>Lesson Reached</dt>
            <dd>${stage} / 6</dd>
          </div>
          <div class="debrief-stat">
            <dt>Traps Hit</dt>
            <dd>${trapsHit}</dd>
          </div>
        </dl>
        <h3>Verification Habits Collected</h3>
        <ol class="debrief-list">${habitsHtml}</ol>
        ${missedHtml}
        <div class="actions">
          <button type="button" class="btn btn--solid" id="vc-play-again">Play Again</button>
          <a class="btn" href="/game">All games</a>
        </div>
      </article>`;

    const playAgain = $("vc-play-again");
    if (playAgain) {
      playAgain.addEventListener("click", () => {
        playAgain.blur();
        resetRun();
        startRun();
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Run lifecycle                                                      */
  /* ------------------------------------------------------------------ */

  function startRun() {
    ensureAudio();
    phase = "playing";
    graceMs = GRACE_MS; // small hold at the start of every run
    hideOverlay();
    toggleBtn.textContent = "Pause";
  }

  function pauseRun() {
    if (phase !== "playing") return;
    phase = "paused";
    showOverlay("paused");
    toggleBtn.textContent = "Resume";
  }

  function resumeRun() {
    if (phase !== "paused") return;
    phase = "playing";
    graceMs = GRACE_MS;
    hideOverlay();
    toggleBtn.textContent = "Pause";
  }

  function gameOver() {
    phase = "over";
    best = Math.max(best, score);
    if (window.aikidoProgress) {
      window.aikidoProgress.recordVerifyChain({
        score,
        stage,
        checks: safeCount,
        completed: stage >= 6,
      });
    }
    chimeOver();
    updateHud();
    showOverlay("over");
    renderDebrief();
    debriefWrap.hidden = false;
    toggleBtn.textContent = "Start Run";
  }

  /* ------------------------------------------------------------------ */
  /* Main loop                                                          */
  /* ------------------------------------------------------------------ */

  let lastFrame = performance.now();
  function frame(now) {
    const dt = Math.min(100, now - lastFrame);
    lastFrame = now;
    if (phase === "playing") {
      if (graceMs > 0) {
        graceMs -= dt; // gates and respawns hold movement briefly
      } else {
        clock += dt;
        acc += dt;
        const tick = tickMs();
        while (acc >= tick && phase === "playing") {
          acc -= tick;
          step();
        }
        if (phase === "playing") updateBonus();
      }
    }
    draw();
    window.requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------------ */
  /* Input                                                              */
  /* ------------------------------------------------------------------ */

  const DIRS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
  };

  function queueDir(name) {
    if (phase !== "playing") return;
    const next = DIRS[name];
    if (!next) return;
    const last = dirQueue.length ? dirQueue[dirQueue.length - 1] : dir;
    if (next.x === -last.x && next.y === -last.y) return; // no 180° turns
    if (next.x === last.x && next.y === last.y) return;
    if (dirQueue.length < 2) dirQueue.push(next);
  }

  const KEY_DIRS = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
    w: "up",
    s: "down",
    a: "left",
    d: "right",
    W: "up",
    S: "down",
    A: "left",
    D: "right"
  };

  window.addEventListener("keydown", (e) => {
    // Never hijack browser/editor shortcuts (Ctrl+A, Cmd+R, Alt+…)
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const key = e.key;
    const dirKey = KEY_DIRS[key];
    if (phase === "playing") {
      if (dirKey) {
        e.preventDefault(); // keep the page from scrolling during play
        queueDir(dirKey);
      } else if (key === " " || key === "Escape") {
        e.preventDefault();
        pauseRun();
      }
    } else if (phase === "quiz") {
      if (key >= "1" && key <= "9") {
        const idx = Number(key) - 1;
        if (idx < quizOptionButtons.length) {
          e.preventDefault();
          chooseOption(idx);
        }
      } else if (dirKey) {
        e.preventDefault(); // no page scroll while a gate is open
      } else if ((key === " " || key === "Enter") && e.target === document.body) {
        e.preventDefault();
        continueGate();
      }
    } else if (phase === "paused") {
      if (key === " " || key === "Escape") {
        if (e.target instanceof HTMLButtonElement) return; // let buttons activate
        e.preventDefault();
        resumeRun();
      }
    }
  });

  // Touch swipe + tap-to-pause on the canvas
  let touchStart = null;
  canvas.addEventListener("pointerdown", (e) => {
    ensureAudio();
    touchStart = { x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener("pointerup", (e) => {
    if (!touchStart) return;
    const dx = e.clientX - touchStart.x;
    const dy = e.clientY - touchStart.y;
    touchStart = null;
    const dist = Math.hypot(dx, dy);
    if (dist >= 24) {
      if (Math.abs(dx) > Math.abs(dy)) {
        queueDir(dx > 0 ? "right" : "left");
      } else {
        queueDir(dy > 0 ? "down" : "up");
      }
    } else if (phase === "playing" || phase === "paused") {
      if (phase === "playing") pauseRun();
      else resumeRun();
    }
  });
  canvas.addEventListener("pointercancel", () => {
    touchStart = null;
  });

  // On-screen D-pad (48px+ tap targets per the page CSS)
  document.querySelectorAll(".vc-dpad-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      queueDir(btn.dataset.dir);
      e.currentTarget.blur(); // keep Space reserved for pause
    });
  });

  quizContinueBtn.addEventListener("click", (e) => {
    continueGate();
    e.currentTarget.blur();
  });

  toggleBtn.addEventListener("click", (e) => {
    ensureAudio();
    if (phase === "quiz") {
      // A gate is open: it must be answered before anything else happens.
      if (quizOptionButtons[0]) quizOptionButtons[0].focus();
    } else if (phase === "briefing" || phase === "over") {
      resetRun();
      startRun();
    } else if (phase === "playing") {
      pauseRun();
    } else if (phase === "paused") {
      resumeRun();
    }
    e.currentTarget.blur();
  });

  overlayBtn.addEventListener("click", (e) => {
    ensureAudio();
    if (phase === "briefing" || phase === "over") {
      resetRun();
      startRun();
    } else if (phase === "paused") {
      resumeRun();
    }
    e.currentTarget.blur();
  });

  restartBtn.addEventListener("click", (e) => {
    const wasBriefing = phase === "briefing";
    resetRun();
    if (wasBriefing) {
      showOverlay("briefing");
    } else {
      startRun();
    }
    e.currentTarget.blur();
  });

  muteBtn.addEventListener("click", (e) => {
    muted = !muted;
    muteBtn.textContent = muted ? "Sound: Off" : "Sound: On";
    muteBtn.setAttribute("aria-pressed", muted ? "true" : "false");
    if (!muted) ensureAudio();
    e.currentTarget.blur();
  });

  classicBtn.addEventListener("click", (e) => {
    classic = !classic;
    classicBtn.setAttribute("aria-pressed", classic ? "true" : "false");
    maxLives = classic ? 1 : 3;
    lives = maxLives; // switching modes resets shields to the new mode's count
    updateHud();
    e.currentTarget.blur();
  });

  /* ------------------------------------------------------------------ */
  /* Boot                                                               */
  /* ------------------------------------------------------------------ */

  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(resizeCanvas).observe(wrap);
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();
  resetRun();
  showOverlay("briefing");
  window.requestAnimationFrame(frame);
})();
