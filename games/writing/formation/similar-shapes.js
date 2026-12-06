// Writing > Formation > Similar shapes
window.initGame = function (stageId) {
  const stage = document.getElementById(stageId);
  const GAME_NAME = "Similar shapes";
  const MAX_PER_LEVEL = 10;

  // Fixed levels: nothing is randomized.
  // `say` is the instruction spoken with TTS (also listed in the voice-over txt).
  const gameData = [
    // Phase 1: Odd One Out (levels 1-5)
    { phase: 1, say: "Find the different letter!", items: ["b", "b", "d", "b"], answer: "d" },
    { phase: 1, say: "Find the different letter!", items: ["p", "p", "p", "q"], answer: "q" },
    { phase: 1, say: "Find the different letter!", items: ["n", "n", "u", "n"], answer: "u" },
    { phase: 1, say: "Find the different letter!", items: ["l", "l", "j", "l"], answer: "j" },
    { phase: 1, say: "Find the different letter!", items: ["m", "m", "w", "m"], answer: "w" },

    // Phase 2: Shadow Match (levels 6-10)
    { phase: 2, say: "Match the shadow!", target: "d", options: ["b", "d", "p"] },
    { phase: 2, say: "Match the shadow!", target: "q", options: ["p", "q", "d"] },
    { phase: 2, say: "Match the shadow!", target: "u", options: ["u", "n", "v"] },
    { phase: 2, say: "Match the shadow!", target: "j", options: ["i", "j", "l"] },
    { phase: 2, say: "Match the shadow!", target: "p", options: ["q", "p", "b"] },

    // Phase 3: Mirror Challenge (levels 11-15)
    { phase: 3, say: "Find the exact twin!", target: "b", options: ["d", "b", "p"] },
    { phase: 3, say: "Find the exact twin!", target: "d", options: ["b", "q", "d"] },
    { phase: 3, say: "Find the exact twin!", target: "n", options: ["u", "n", "h"] },
    { phase: 3, say: "Find the exact twin!", target: "p", options: ["q", "d", "p"] },
    { phase: 3, say: "Find the exact twin!", target: "u", options: ["n", "v", "u"] }
  ];

  let levelIndex = 0;
  let roundId = 0;                                    // ignores timers left over from an earlier round
  let busy = false;                                   // blocks input while a round is being resolved
  let mistakes = new Array(gameData.length).fill(0);  // one slot per level
  let score = 0;

  const tracker = () => (window.GameHub && window.GameHub.tracking) || null;
  tracker()?.start({
    gameCode: stage.dataset.gameCode || window.GAME_CONTEXT?.gameCode,
    roundCount: gameData.length,
    gameVersion: Number(stage.dataset.gameVersion || window.GAME_CONTEXT?.gameVersion || 1)
  });

  const speak = (text) => window.GameHub.speak(text);

  function recordMistake() {
    mistakes[levelIndex]++;
    tracker()?.mistake(levelIndex + 1);
    window.GameHub.playSound("wrong");
  }

  function shake(el) {
    el.style.transform = "translateX(-5px)";
    setTimeout(() => { el.style.transform = "translateX(5px)"; }, 50);
    setTimeout(() => { el.style.transform = "translateX(0)"; }, 100);
  }

  function getResults() {
    return {
      game: GAME_NAME,
      mistakes: mistakes.slice(),
      score,
      maxScore: gameData.length * MAX_PER_LEVEL
    };
  }

  function hitZone(el, x, y, pad = 20) {
    const r = el.getBoundingClientRect();
    return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
  }

  // Makes a tile draggable and decides what a drop means:
  //  - dropped on a zone that accepts it   -> zone.onOk(tile, x, y)
  //  - dropped on a zone that rejects it   -> mistake, tile snaps back
  //  - dropped on empty space              -> tile snaps back (not a mistake)
  //  - a plain tap with no movement         -> ignored
  function attachDrag(tile, zones) {
    let start = null;
    const markStart = () => {
      const r = tile.getBoundingClientRect();
      start = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    };
    tile.addEventListener("mousedown", markStart);
    tile.addEventListener("touchstart", markStart, { passive: true });

    window.GameHub.utils.makeDraggable(tile, (x, y) => {
      const from = start;
      start = null;
      if (!from) return;
      if (busy || Math.hypot(x - from.x, y - from.y) < 6) {
        tile.resetPosition();
        return;
      }
      const zone = zones.find(z => hitZone(z.el, x, y, z.pad));
      if (!zone) {
        tile.resetPosition();
      } else if (zone.accept(tile.dataset.value)) {
        zone.onOk(tile, x, y);
      } else {
        recordMistake();
        tile.resetPosition();
      }
    });
  }

  function makeListenButton(text) {
    const b = document.createElement("button");
    b.className = "game-btn";
    b.style.margin = "0 auto 12px";
    b.innerHTML = "🔊 Listen";
    b.onclick = () => {
      window.GameHub.playSound("click");
      speak(text);
    };
    return b;
  }

  // Scores the level (10 points, -2 per mistake, minimum 2) and moves on.
  function winRound(delayMs) {
    busy = true;
    score += Math.max(2, MAX_PER_LEVEL - 2 * mistakes[levelIndex]);
    const id = roundId;
    setTimeout(() => { if (id === roundId) nextRound(); }, delayMs);
  }

  function nextRound() {
    if (levelIndex >= gameData.length - 1) {
      finish();
    } else {
      tracker()?.flush();
      levelIndex++;
      renderLevel();
    }
  }

  function finish() {
    busy = true;
    tracker()?.finish();
    if (typeof window.onGameFinished === "function") window.onGameFinished(getResults());
    window.GameHub.showComplete("Mirror Master!", "You conquered every look-alike and mirrored letter challenge.");
  }

  function renderLevel() {
    roundId++;
    busy = false;
    tracker()?.setCurrentRound(levelIndex + 1);
    const round = gameData[levelIndex];
    const id = roundId;

    stage.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.className = "cd-wrap";

    const header = document.createElement("div");
    header.style.cssText = "width:100%; display:flex; justify-content:space-between; align-items:center; margin-bottom:15px; padding: 0 10px;";
    header.innerHTML = `
      <span style="font-weight:700; color:var(--primary-blue); font-size: 1.1rem;">Round ${levelIndex + 1}/${gameData.length}</span>
      <span style="font-weight:600; color:var(--text-muted); font-size: 0.85rem; background: var(--card-bg); padding: 4px 12px; border-radius: 20px;">Phase ${round.phase}</span>
    `;
    wrap.appendChild(header);

    const title = document.createElement("div");
    title.className = "ss-title";
    title.style.cssText = "font-size:1.3rem; font-weight:700; color:var(--text-dark); text-align:center; margin-bottom:10px;";
    title.textContent = round.say;
    wrap.appendChild(title);
    wrap.appendChild(makeListenButton(round.say));

    if (round.phase === 1) renderPhase1(wrap, round);
    else if (round.phase === 2) renderPhase2(wrap, round);
    else renderPhase3(wrap, round);

    stage.appendChild(wrap);

    // Read the instruction aloud when the level opens
    setTimeout(() => { if (id === roundId) speak(round.say); }, 600);
  }

  // ================= PHASE 1: Odd One Out (tap) =================
  function renderPhase1(wrap, round) {
    const grid = document.createElement("div");
    grid.style.cssText = "display:grid; grid-template-columns: repeat(2, 1fr); gap:20px; margin-top:10px;";

    round.items.forEach(letter => {
      const btn = document.createElement("div");
      btn.className = "ss-opt";
      btn.style.cssText = "width:100px; height:100px; border-radius:16px; background:white; border:3px solid var(--primary-blue); display:flex; align-items:center; justify-content:center; font-size:3.5rem; font-weight:800; color:var(--primary-blue); cursor:pointer; transition: transform 0.2s, background 0.2s; user-select:none;";
      btn.textContent = letter;

      btn.onmouseenter = () => { if (!busy) { btn.style.transform = "scale(1.05)"; btn.style.background = "#EBF8FF"; } };
      btn.onmouseleave = () => { btn.style.transform = "scale(1)"; if (!busy) btn.style.background = "white"; };

      btn.onclick = (e) => {
        if (busy) return;
        if (letter === round.answer) {
          window.GameHub.playSound("correct");
          window.GameHub.triggerVFX(e.clientX, e.clientY);
          btn.style.background = "var(--primary-green)";
          btn.style.color = "white";
          btn.style.borderColor = "var(--primary-green)";
          winRound(600);
        } else {
          recordMistake();
          shake(btn);
        }
      };
      grid.appendChild(btn);
    });
    wrap.appendChild(grid);
  }

  // ================= PHASE 2: Shadow Match (drag) =================
  function renderPhase2(wrap, round) {
    const shadow = document.createElement("div");
    shadow.id = "shadow-target";
    shadow.style.cssText = "width:140px; height:140px; border:4px dashed var(--text-muted); border-radius:20px; display:flex; align-items:center; justify-content:center; font-size:6rem; font-weight:800; color:#0000002e; background:rgba(0,0,0,0.03); margin: 20px auto; position:relative;";
    shadow.textContent = round.target;
    wrap.appendChild(shadow);

    const tray = document.createElement("div");
    tray.style.cssText = "display:flex; justify-content:center; gap:20px; margin-top:10px;";

    round.options.forEach(letter => {
      const tile = document.createElement("div");
      tile.className = "ss-opt";
      tile.style.cssText = "width:90px; height:90px; border-radius:16px; background:var(--primary-blue); color:white; display:flex; align-items:center; justify-content:center; font-size:3rem; font-weight:800; cursor:grab; box-shadow:0 4px 0 #2b6cb0; user-select:none;";
      tile.textContent = letter;
      tile.dataset.value = letter;
      tray.appendChild(tile);

      attachDrag(tile, [{
        el: shadow,
        accept: v => v === round.target,
        onOk: (t, x, y) => {
          window.GameHub.playSound("correct");
          window.GameHub.triggerVFX(x, y);
          shadow.style.color = "var(--primary-green)";
          shadow.style.border = "4px solid var(--primary-green)";
          shadow.style.background = "rgba(72,187,120,0.1)";
          t.style.visibility = "hidden";
          winRound(700);
        }
      }]);
    });
    wrap.appendChild(tray);
  }

  // ================= PHASE 3: Exact Twin (tap) =================
  function renderPhase3(wrap, round) {
    const target = document.createElement("div");
    target.style.cssText = "text-align:center; font-size:6rem; font-weight:800; color:var(--primary-blue); margin: 10px 0; text-shadow: 2px 2px 0px rgba(0,0,0,0.1);";
    target.textContent = round.target;
    wrap.appendChild(target);

    const grid = document.createElement("div");
    grid.style.cssText = "display:flex; justify-content:center; gap:20px; margin-top:10px;";

    round.options.forEach(letter => {
      const btn = document.createElement("div");
      btn.className = "ss-opt";
      btn.style.cssText = "width:100px; height:100px; border-radius:16px; background:white; border:3px solid var(--primary-green); display:flex; align-items:center; justify-content:center; font-size:3.5rem; font-weight:800; color:var(--primary-green); cursor:pointer; transition: transform 0.2s; user-select:none;";
      btn.textContent = letter;

      btn.onclick = (e) => {
        if (busy) return;
        if (letter === round.target) {
          window.GameHub.playSound("correct");
          window.GameHub.triggerVFX(e.clientX, e.clientY);
          btn.style.background = "var(--primary-green)";
          btn.style.color = "white";
          winRound(600);
        } else {
          recordMistake();
          btn.style.borderColor = "#E53E3E";
          btn.style.color = "#E53E3E";
          setTimeout(() => {
            btn.style.borderColor = "var(--primary-green)";
            btn.style.color = "var(--primary-green)";
          }, 400);
        }
      };
      grid.appendChild(btn);
    });
    wrap.appendChild(grid);
  }

  renderLevel();
  window.nextRound = nextRound;
  window.getGameResults = getResults;
  // No window.previousRound: this game has no "previous" navigation.
};