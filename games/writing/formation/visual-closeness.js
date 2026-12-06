// Writing > Formation > Visual closeness
window.initGame = function (stageId) {
  const stage = document.getElementById(stageId);
  const GAME_NAME = "Visual closeness";
  const MAX_PER_LEVEL = 10;

  // Fixed levels: nothing is randomized.
  // `say` is the instruction spoken with TTS (also listed in the voice-over txt).
  const gameData = [
    // Phase 1: Sound-to-Shape Match (levels 1-5)
    { phase: 1, say: "Find the letter M. Drag it to the box.", target: "m", options: ["m", "n"] },
    { phase: 1, say: "Find the letter N. Drag it to the box.", target: "n", options: ["n", "h"] },
    { phase: 1, say: "Find the letter W. Drag it to the box.", target: "w", options: ["w", "m"] },
    { phase: 1, say: "Find the letter T. Drag it to the box.", target: "t", options: ["t", "l"] },
    { phase: 1, say: "Find the letter H. Drag it to the box.", target: "h", options: ["h", "k"] },

    // Phase 2: Find the Intruder (levels 6-10)
    { phase: 2, say: "Find the different letter!", items: ["n", "n", "m", "n"], answer: "m" },
    { phase: 2, say: "Find the different letter!", items: ["h", "h", "t", "h"], answer: "t" },
    { phase: 2, say: "Find the different letter!", items: ["w", "w", "v", "w"], answer: "v" },
    { phase: 2, say: "Find the different letter!", items: ["l", "l", "l", "t"], answer: "t" },
    { phase: 2, say: "Find the different letter!", items: ["p", "p", "q", "p"], answer: "q" },

    // Phase 3: Complete the Word with Image (levels 11-15)
    { phase: 3, say: "Look at the picture and complete the word!", image: "🎩", wordParts: ["_", "a", "t"], target: "h", options: ["h", "m", "t"] },
    { phase: 3, say: "Look at the picture and complete the word!", image: "🐷", wordParts: ["_", "i", "g"], target: "p", options: ["p", "q", "b"] },
    { phase: 3, say: "Look at the picture and complete the word!", image: "🕸️", wordParts: ["n", "e", "_"], target: "t", options: ["t", "l", "h"] },
    { phase: 3, say: "Look at the picture and complete the word!", image: "🐔", wordParts: ["_", "e", "n"], target: "h", options: ["h", "n", "m"] },
    { phase: 3, say: "Look at the picture and complete the word!", image: "🧢", wordParts: ["_", "a", "p"], target: "c", options: ["c", "e", "o"] }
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
  //  - dropped on a zone that rejects it   -> mistake, zone.onWrong(), tile snaps back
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
        if (zone.onWrong) zone.onWrong(tile);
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
    window.GameHub.showComplete("Visual Master!", "You can tell apart even the trickiest letters.");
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

  // ================= PHASE 1: Sound-to-Shape Match (drag) =================
  function renderPhase1(wrap, round) {
    const dropZone = document.createElement("div");
    dropZone.style.cssText = "width:100px; height:100px; border:3px dashed var(--text-muted); border-radius:16px; display:flex; align-items:center; justify-content:center; font-size:3rem; font-weight:800; color:var(--text-muted); background:var(--card-bg); margin: 10px auto; transition: all 0.3s;";
    dropZone.textContent = "?";
    wrap.appendChild(dropZone);

    const tray = document.createElement("div");
    tray.style.cssText = "display:flex; gap:20px; justify-content:center; margin-top:10px;";
    wrap.appendChild(tray);

    round.options.forEach(letter => {
      const tile = document.createElement("div");
      tile.className = "vc-letter";
      tile.style.cssText = "width:80px; height:80px; border-radius:16px; background:var(--primary-green); color:white; display:flex; align-items:center; justify-content:center; font-size:2.5rem; font-weight:800; cursor:grab; box-shadow:0 4px 0 #2f855a; user-select:none;";
      tile.textContent = letter;
      tile.dataset.value = letter;
      tray.appendChild(tile);

      attachDrag(tile, [{
        el: dropZone,
        accept: v => v === round.target,
        onWrong: () => speak("Try again"),
        onOk: (t, x, y) => {
          window.GameHub.playSound("correct");
          window.GameHub.triggerVFX(x, y);
          dropZone.textContent = t.dataset.value;
          dropZone.style.color = "var(--primary-green)";
          dropZone.style.border = "3px solid var(--primary-green)";
          dropZone.style.background = "rgba(72,187,120,0.1)";
          t.style.visibility = "hidden";
          winRound(1000);
        }
      }]);
    });
  }

  // ================= PHASE 2: Find the Intruder (tap) =================
  function renderPhase2(wrap, round) {
    const grid = document.createElement("div");
    grid.style.cssText = "display:grid; grid-template-columns: repeat(2, 1fr); gap:20px; max-width:300px; margin: 0 auto;";
    wrap.appendChild(grid);

    round.items.forEach(letter => {
      const btn = document.createElement("div");
      btn.className = "ss-opt";
      btn.style.cssText = "width:100px; height:100px; border-radius:16px; background:white; border:3px solid var(--primary-blue); display:flex; align-items:center; justify-content:center; font-size:3.5rem; font-weight:800; color:var(--primary-blue); cursor:pointer; transition: transform 0.2s; user-select:none;";
      btn.textContent = letter;

      btn.onclick = (e) => {
        if (busy) return;
        if (letter === round.answer) {
          window.GameHub.playSound("correct");
          window.GameHub.triggerVFX(e.clientX, e.clientY);
          btn.style.background = "var(--primary-green)";
          btn.style.color = "white";
          btn.style.borderColor = "var(--primary-green)";
          winRound(800);
        } else {
          recordMistake();
          speak("Oops, look closer");
          btn.style.borderColor = "#E53E3E";
          btn.style.color = "#E53E3E";
          shake(btn);
          setTimeout(() => {
            btn.style.borderColor = "var(--primary-blue)";
            btn.style.color = "var(--primary-blue)";
          }, 400);
        }
      };
      grid.appendChild(btn);
    });
  }

  // ================= PHASE 3: Complete the Word (drag) =================
  function renderPhase3(wrap, round) {
    const picture = document.createElement("div");
    picture.style.cssText = "font-size:4rem; margin: 10px auto; text-align:center; filter: drop-shadow(0 4px 6px rgba(0,0,0,0.1));";
    picture.textContent = round.image;
    wrap.appendChild(picture);

    const wordDisplay = document.createElement("div");
    wordDisplay.style.cssText = "display:flex; gap:10px; margin: 10px auto; align-items:center; justify-content:center;";
    wrap.appendChild(wordDisplay);

    let slot = null;
    round.wordParts.forEach(part => {
      const cell = document.createElement("div");
      if (part === "_") {
        cell.style.cssText = "width:60px; height:70px; border-bottom:4px solid var(--primary-blue); display:flex; align-items:center; justify-content:center; font-size:3rem; font-weight:800; color:var(--primary-blue); background:rgba(74,144,226,0.05); border-radius:8px 8px 0 0;";
        cell.textContent = "?";
        slot = cell;
      } else {
        cell.style.cssText = "width:60px; height:70px; display:flex; align-items:center; justify-content:center; font-size:3rem; font-weight:800; color:var(--text-dark);";
        cell.textContent = part;
      }
      wordDisplay.appendChild(cell);
    });

    const tray = document.createElement("div");
    tray.style.cssText = "display:flex; gap:15px; justify-content:center; margin-top:20px;";
    wrap.appendChild(tray);

    round.options.forEach(letter => {
      const tile = document.createElement("div");
      tile.className = "vc-letter";
      tile.style.cssText = "width:60px; height:60px; border-radius:12px; background:var(--primary-green); color:white; display:flex; align-items:center; justify-content:center; font-size:2.2rem; font-weight:800; cursor:grab; box-shadow:0 4px 0 #2f855a; user-select:none;";
      tile.textContent = letter;
      tile.dataset.value = letter;
      tray.appendChild(tile);

      attachDrag(tile, [{
        el: slot,
        accept: v => v === round.target,
        onWrong: () => speak("Try another letter"),
        onOk: (t, x, y) => {
          window.GameHub.playSound("correct");
          window.GameHub.triggerVFX(x, y);
          slot.textContent = t.dataset.value;
          slot.style.borderBottom = "4px solid var(--primary-green)";
          slot.style.background = "rgba(72,187,120,0.1)";
          t.style.visibility = "hidden";
          winRound(1000);
        }
      }]);
    });
  }

  renderLevel();
  window.nextRound = nextRound;
  window.getGameResults = getResults;
  // No window.previousRound: this game has no "previous" navigation.
};