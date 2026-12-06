// Writing > Formation > Big and Small Letters
window.initGame = function (stageId) {
  const stage = document.getElementById(stageId);
  const GAME_NAME = "Big and Small Letters";
  const MAX_PER_LEVEL = 10;

  // Fixed levels: nothing is randomized.
  // `say` is the instruction spoken with TTS (also listed in the voice-over txt).
  const gameData = [
    // Phase 1: Match uppercase with lowercase (levels 1-5)
    { phase: 1, say: "Match the lowercase twin for A.", target: "A", options: ["a", "e", "d"], correct: "a" },
    { phase: 1, say: "Match the lowercase twin for B.", target: "B", options: ["b", "d", "p"], correct: "b" },
    { phase: 1, say: "Match the lowercase twin for M.", target: "M", options: ["m", "n", "w"], correct: "m" },
    { phase: 1, say: "Match the lowercase twin for T.", target: "T", options: ["t", "f", "l"], correct: "t" },
    { phase: 1, say: "Match the lowercase twin for H.", target: "H", options: ["h", "n", "k"], correct: "h" },

    // Phase 2: Sort the family into BIG and small boxes (levels 6-10)
    { phase: 2, say: "Sort the letters into their correct boxes!", letters: ["A", "a", "T", "t"] },
    { phase: 2, say: "Sort the letters into their correct boxes!", letters: ["M", "m", "R", "r"] },
    { phase: 2, say: "Sort the letters into their correct boxes!", letters: ["B", "b", "D", "d"] },
    { phase: 2, say: "Sort the letters into their correct boxes!", letters: ["P", "p", "Q", "q"] },
    { phase: 2, say: "Sort the letters into their correct boxes!", letters: ["H", "h", "K", "k"] },

    // Phase 3: Tricky letters challenge (levels 11-15)
    { phase: 3, say: "Find the UPPERCASE twin for c.", target: "c", options: ["C", "O", "Q"], correct: "C" },
    { phase: 3, say: "Find the UPPERCASE twin for s.", target: "s", options: ["S", "C", "U"], correct: "S" },
    { phase: 3, say: "Find the lowercase twin for V.", target: "V", options: ["v", "u", "w"], correct: "v" },
    { phase: 3, say: "Find the lowercase twin for W.", target: "W", options: ["w", "v", "u"], correct: "w" },
    { phase: 3, say: "Find the UPPERCASE twin for b.", target: "b", options: ["B", "D", "P"], correct: "B" }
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
    window.GameHub.showComplete("You're a Master!", "You conquered all the letter twin challenges!");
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
      <span style="font-weight:600; color:var(--text-muted); font-size: 0.9rem; background: var(--card-bg); padding: 4px 12px; border-radius: 20px;">Phase ${round.phase}</span>
    `;
    wrap.appendChild(header);

    const title = document.createElement("div");
    title.style.cssText = "font-size:1.2rem; font-weight:700; color:var(--text-dark); text-align:center; margin-bottom:12px;";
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

  // Builds the letter tiles for a level (fixed order, no shuffling)
  function makeTile(letter, style) {
    const tile = document.createElement("div");
    tile.className = "cnd-circle";
    tile.style.cssText = style;
    tile.textContent = letter;
    tile.dataset.value = letter;
    return tile;
  }

  // ================= PHASE 1: Match the lowercase twin (drag) =================
  function renderPhase1(wrap, round) {
    const big = document.createElement("div");
    big.style.cssText = "text-align:center; font-size:4rem; font-weight:800; color:var(--primary-blue); margin-bottom:10px;";
    big.textContent = round.target;
    wrap.appendChild(big);

    const board = document.createElement("div");
    board.style.cssText = "position:relative; width:300px; height:150px; background:var(--card-bg); border:2px solid #E2E8F0; border-radius:16px; display:flex; justify-content:center; align-items:center; margin: 0 auto;";
    const slot = document.createElement("div");
    slot.style.cssText = "width:80px; height:80px; border:3px dashed #CBD5E0; border-radius:12px; display:flex; justify-content:center; align-items:center; font-size:2.5rem; font-weight:700; color:var(--text-muted);";
    slot.textContent = "?";
    board.appendChild(slot);
    wrap.appendChild(board);

    const tray = document.createElement("div");
    tray.style.cssText = "display:flex; justify-content:center; gap:20px; margin-top:30px;";
    wrap.appendChild(tray);

    round.options.forEach(opt => {
      const tile = makeTile(opt, "width:70px; height:70px; border-radius:12px; background:var(--primary-blue); color:white; display:flex; justify-content:center; align-items:center; font-size:2rem; font-weight:700; cursor:grab; box-shadow:0 4px 0 #2b6cb0; user-select:none;");
      tray.appendChild(tile);

      attachDrag(tile, [{
        el: slot,
        accept: v => v === round.correct,
        onOk: (t, x, y) => {
          window.GameHub.playSound("correct");
          window.GameHub.triggerVFX(x, y);
          slot.textContent = t.dataset.value;
          slot.style.background = "var(--primary-green)";
          slot.style.color = "white";
          slot.style.borderStyle = "solid";
          slot.style.borderColor = "var(--primary-green)";
          t.style.visibility = "hidden";
          winRound(800);
        }
      }]);
    });
  }

  // ================= PHASE 2: Sort into BIG / small boxes (drag) =================
  function renderPhase2(wrap, round) {
    const boxes = document.createElement("div");
    boxes.style.cssText = "display:flex; gap:30px; margin-bottom:30px; justify-content:center;";
    wrap.appendChild(boxes);

    const makeBox = (id, label, sub, color, bg) => {
      const box = document.createElement("div");
      box.id = id;
      box.style.cssText = `width:140px; height:160px; border:3px dashed ${color}; border-radius:16px; display:flex; flex-direction:column; justify-content:center; align-items:center; background:${bg}; transition: background 0.3s;`;
      box.innerHTML = `<span style="font-size:1.5rem; font-weight:800; color:${color};">${label}</span>
                       <span style="font-size:0.8rem; color:var(--text-muted);">${sub}</span>`;
      boxes.appendChild(box);
      return box;
    };
    const boxUpper = makeBox("box-upper", "BIG", "(Uppercase)", "var(--primary-blue)", "rgba(74,144,226,0.05)");
    const boxLower = makeBox("box-lower", "small", "(Lowercase)", "var(--primary-green)", "rgba(72,187,120,0.05)");

    const tray = document.createElement("div");
    tray.style.cssText = "display:flex; justify-content:center; gap:15px; flex-wrap:wrap; max-width:400px; margin: 0 auto;";
    wrap.appendChild(tray);

    let sorted = 0;
    const flash = (box, color) => {
      box.style.background = color;
      setTimeout(() => { box.style.background = box === boxUpper ? "rgba(74,144,226,0.05)" : "rgba(72,187,120,0.05)"; }, 300);
    };

    round.letters.forEach(letter => {
      const tile = makeTile(letter, "width:60px; height:60px; border-radius:12px; background:var(--card-bg); border:2px solid #E2E8F0; color:var(--text-dark); display:flex; justify-content:center; align-items:center; font-size:1.8rem; font-weight:700; cursor:grab; box-shadow:0 4px 0 #CBD5E0; user-select:none;");
      tray.appendChild(tile);

      attachDrag(tile, [
        {
          el: boxUpper,
          accept: v => v === v.toUpperCase(),
          onOk: (t, x, y) => {
            window.GameHub.playSound("correct");
            window.GameHub.triggerVFX(x, y);
            flash(boxUpper, "var(--primary-blue)");
            t.style.visibility = "hidden";
            if (++sorted === round.letters.length) winRound(800);
          }
        },
        {
          el: boxLower,
          accept: v => v === v.toLowerCase(),
          onOk: (t, x, y) => {
            window.GameHub.playSound("correct");
            window.GameHub.triggerVFX(x, y);
            flash(boxLower, "var(--primary-green)");
            t.style.visibility = "hidden";
            if (++sorted === round.letters.length) winRound(800);
          }
        }
      ]);
    });
  }

  // ================= PHASE 3: Tricky twins (drag) =================
  function renderPhase3(wrap, round) {
    const board = document.createElement("div");
    board.style.cssText = "position:relative; width:300px; height:150px; background:var(--card-bg); border:2px solid #E2E8F0; border-radius:16px; display:flex; justify-content:center; align-items:center; margin: 0 auto 20px;";
    const slot = document.createElement("div");
    slot.style.cssText = "width:80px; height:80px; border:3px dashed #CBD5E0; border-radius:12px; display:flex; justify-content:center; align-items:center; font-size:2.5rem; font-weight:700; color:var(--text-muted);";
    slot.textContent = round.target;
    board.appendChild(slot);
    wrap.appendChild(board);

    const tray = document.createElement("div");
    tray.style.cssText = "display:flex; justify-content:center; gap:20px; margin-top:10px;";
    wrap.appendChild(tray);

    round.options.forEach(opt => {
      const tile = makeTile(opt, "width:70px; height:70px; border-radius:12px; background:var(--primary-green); color:white; display:flex; justify-content:center; align-items:center; font-size:2rem; font-weight:700; cursor:grab; box-shadow:0 4px 0 #2f855a; user-select:none;");
      tray.appendChild(tile);

      attachDrag(tile, [{
        el: slot,
        accept: v => v === round.correct,
        onOk: (t, x, y) => {
          window.GameHub.playSound("correct");
          window.GameHub.triggerVFX(x, y);
          slot.textContent = t.dataset.value;
          slot.style.background = "var(--primary-green)";
          slot.style.color = "white";
          slot.style.borderStyle = "solid";
          slot.style.borderColor = "var(--primary-green)";
          t.style.visibility = "hidden";
          winRound(800);
        }
      }]);
    });
  }

  renderLevel();
  window.nextRound = nextRound;
  window.getGameResults = getResults;
  // No window.previousRound: this game has no "previous" navigation.
};