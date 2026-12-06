// Writing > Formation > The Password (Position Writing)
window.initGame = function (stageId) {
  const stage = document.getElementById(stageId);
  const GAME_NAME = "The Password";
  const MAX_PER_LEVEL = 10;

  // Fixed levels: nothing is randomized.
  // missing = index of the hidden letter (levels 1-5 first letter, 6-10 last letter, 11-15 middle letter).
  // options = the three letter tiles, always in this order (correct letter is one of them).
  const gameData = [
    { word: "CAT", missing: 0, options: ["M", "C", "R"] },
    { word: "DOG", missing: 0, options: ["K", "D", "R"] },
    { word: "SUN", missing: 0, options: ["B", "S", "W"] },
    { word: "BAT", missing: 0, options: ["G", "T", "B"] },
    { word: "PIG", missing: 0, options: ["L", "P", "F"] },
    { word: "HAT", missing: 2, options: ["O", "T", "J"] },
    { word: "CUP", missing: 2, options: ["Y", "P", "H"] },
    { word: "BED", missing: 2, options: ["K", "A", "D"] },
    { word: "BUS", missing: 2, options: ["Z", "S", "X"] },
    { word: "CAR", missing: 2, options: ["R", "U", "E"] },
    { word: "BOX", missing: 1, options: ["I", "O", "U"] },
    { word: "MUG", missing: 1, options: ["N", "U", "V"] },
    { word: "NET", missing: 1, options: ["I", "E", "Z"] },
    { word: "LOG", missing: 1, options: ["H", "O", "Y"] },
    { word: "TOY", missing: 1, options: ["X", "J", "O"] }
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
    window.GameHub.showComplete("Password Accepted!", "You successfully unlocked all words!");
  }

  function renderLevel() {
    roundId++;
    busy = false;
    tracker()?.setCurrentRound(levelIndex + 1);
    const round = gameData[levelIndex];
    const id = roundId;
    const instruction = `Listen to the word ${round.word}. Drag the missing letter into the empty box.`;

    stage.innerHTML = `
      <style>
        .pw-header { display: flex; justify-content: space-between; width: 100%; max-width: 400px; font-weight: bold; color: var(--text-dark); margin-bottom: 10px; }
        .pw-title { font-size: 1.2rem; }
        .pw-round { font-size: 1.1rem; background: #E2E8F0; padding: 4px 12px; border-radius: 12px; color: var(--text-muted); }
        .pw-say { font-size: 1.1rem; font-weight: 700; color: var(--text-dark); text-align: center; margin: 10px 0; }
        .pw-lock-screen { display: flex; gap: 15px; margin: 20px 0; padding: 20px; background: #F7FAFC; border-radius: 16px; box-shadow: inset 0 4px 6px rgba(0,0,0,0.3); }
        .pw-slot { width: 60px; height: 80px; background: rgba(255,255,255,0.1); border: 3px solid var(--text-muted); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 2.5rem; font-weight: bold; color: var(--text-dark); transition: var(--transition); }
        .pw-slot.empty { border: 3px dashed var(--text-muted); color: transparent; }
        .pw-options { display: flex; gap: 20px; margin-top: 20px; }
        .pw-letter { width: 60px; height: 60px; background: white; border: 3px solid #E2E8F0; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 2rem; font-weight: bold; color: var(--text-dark); cursor: grab; box-shadow: 0 4px 0 #CBD5E0; touch-action: none; position: relative; z-index: 10; transition: border-color 0.2s; user-select: none; }
        .pw-letter:hover { border-color: var(--primary-blue); }
        .success-flash .pw-slot { background: var(--primary-green) !important; border-color: white !important; color: white !important; }
      </style>

      <div class="cd-wrap">
        <div class="pw-header">
          <div class="pw-title">The Password</div>
          <div class="pw-round">Round ${levelIndex + 1}/${gameData.length}</div>
        </div>
        <div class="pw-say">${instruction}</div>
        <div id="pw-listen"></div>

        <div class="pw-lock-screen" id="pw-lock">
          ${[0, 1, 2].map(i => `
            <div class="pw-slot ${i === round.missing ? "empty target-slot" : ""}" id="slot-${i}">
              ${i === round.missing ? "?" : round.word[i]}
            </div>`).join("")}
        </div>

        <div class="pw-options" id="pw-options"></div>
      </div>
    `;

    stage.querySelector("#pw-listen").appendChild(makeListenButton(instruction));

    const slot = stage.querySelector(".target-slot");
    const tray = stage.querySelector("#pw-options");

    round.options.forEach(letter => {
      const tile = document.createElement("div");
      tile.className = "pw-letter";
      tile.textContent = letter;
      tile.dataset.value = letter;
      tray.appendChild(tile);

      attachDrag(tile, [{
        el: slot,
        accept: v => v === round.word[round.missing],
        onOk: (t, x, y) => {
          window.GameHub.playSound("correct");
          window.GameHub.triggerVFX(x, y);
          slot.textContent = t.dataset.value;
          slot.classList.remove("empty");
          stage.querySelector("#pw-lock").classList.add("success-flash");
          t.style.visibility = "hidden";
          speak(round.word);
          winRound(1500);
        }
      }]);
    });

    // Read the instruction aloud when the level opens
    setTimeout(() => { if (id === roundId) speak(instruction); }, 600);
  }

  renderLevel();
  window.nextRound = nextRound;
  window.getGameResults = getResults;
  // No window.previousRound: this game has no "previous" navigation.
};