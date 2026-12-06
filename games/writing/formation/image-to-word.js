// Writing > Formation > Image to Word
window.initGame = function (stageId) {
  const stage = document.getElementById(stageId);
  const GAME_NAME = "Image to Word";
  const MAX_PER_LEVEL = 10;
  const SAY = "Tap the letters to spell the picture.";

  // Word bank. Used by Endless Mode only (its random feature).
  // Removed from the earlier bank: TABLE (no table picture, it showed a chair),
  // BACK, LIP, CHEEK, KNEE, TOE, MUD, NECK (each shared or had an unclear picture).
  const WORD_BANK = [
    // Animals
    { emoji: "🐱", word: "CAT" }, { emoji: "🐶", word: "DOG" }, { emoji: "🐷", word: "PIG" },
    { emoji: "🐄", word: "COW" }, { emoji: "🐦", word: "BIRD" }, { emoji: "🐟", word: "FISH" },
    { emoji: "🐸", word: "FROG" }, { emoji: "🐻", word: "BEAR" }, { emoji: "🦆", word: "DUCK" },
    { emoji: "🦁", word: "LION" }, { emoji: "🐒", word: "MONKEY" }, { emoji: "🐴", word: "HORSE" },
    { emoji: "🐑", word: "SHEEP" }, { emoji: "🐭", word: "MOUSE" }, { emoji: "🐍", word: "SNAKE" },
    { emoji: "🐯", word: "TIGER" }, { emoji: "🦓", word: "ZEBRA" }, { emoji: "🐺", word: "WOLF" },
    { emoji: "🦊", word: "FOX" }, { emoji: "🐞", word: "BUG" },
    // Nature
    { emoji: "☀️", word: "SUN" }, { emoji: "🌙", word: "MOON" }, { emoji: "⭐", word: "STAR" },
    { emoji: "🌳", word: "TREE" }, { emoji: "🍃", word: "LEAF" }, { emoji: "🌸", word: "FLOWER" },
    { emoji: "🌧️", word: "RAIN" }, { emoji: "❄️", word: "SNOW" }, { emoji: "💨", word: "WIND" },
    { emoji: "🪨", word: "ROCK" }, { emoji: "⛰️", word: "HILL" }, { emoji: "🏞️", word: "LAKE" },
    { emoji: "🌊", word: "SEA" }, { emoji: "🏖️", word: "SAND" }, { emoji: "🌿", word: "GRASS" },
    { emoji: "🌵", word: "BUSH" }, { emoji: "☁️", word: "CLOUD" }, { emoji: "🌈", word: "RAINBOW" },
    { emoji: "🌍", word: "EARTH" },
    // Food & Drink
    { emoji: "🍎", word: "APPLE" }, { emoji: "🍌", word: "BANANA" }, { emoji: "🍇", word: "GRAPE" },
    { emoji: "🍋", word: "LEMON" }, { emoji: "🍉", word: "MELON" }, { emoji: "🍓", word: "BERRY" },
    { emoji: "🌽", word: "CORN" }, { emoji: "🍚", word: "RICE" }, { emoji: "🍞", word: "BREAD" },
    { emoji: "🎂", word: "CAKE" }, { emoji: "🥛", word: "MILK" }, { emoji: "🧃", word: "JUICE" },
    { emoji: "💧", word: "WATER" }, { emoji: "🥚", word: "EGG" }, { emoji: "🧀", word: "CHEESE" },
    { emoji: "🍕", word: "PIZZA" }, { emoji: "🍬", word: "CANDY" }, { emoji: "🍪", word: "COOKIE" },
    { emoji: "🥜", word: "NUT" }, { emoji: "🍗", word: "MEAT" },
    // Body Parts
    { emoji: "👤", word: "HEAD" }, { emoji: "👁️", word: "EYE" }, { emoji: "👂", word: "EAR" },
    { emoji: "👃", word: "NOSE" }, { emoji: "👄", word: "MOUTH" }, { emoji: "🦷", word: "TOOTH" },
    { emoji: "✋", word: "HAND" }, { emoji: "💪", word: "ARM" }, { emoji: "🦵", word: "LEG" },
    { emoji: "🦶", word: "FOOT" }, { emoji: "💇", word: "HAIR" }, { emoji: "😊", word: "FACE" },
    { emoji: "👆", word: "FINGER" }, { emoji: "💅", word: "NAIL" },
    // Objects & Home
    { emoji: "🛏️", word: "BED" }, { emoji: "🪑", word: "CHAIR" }, { emoji: "🚪", word: "DOOR" },
    { emoji: "💻", word: "LAPTOP" }, { emoji: "💡", word: "LAMP" }, { emoji: "⏰", word: "CLOCK" },
    { emoji: "📚", word: "BOOK" }, { emoji: "🖊️", word: "PEN" }, { emoji: "🎒", word: "BAG" },
    { emoji: "📦", word: "BOX" }, { emoji: "🧸", word: "TOY" }, { emoji: "⚽", word: "BALL" },
    { emoji: "🚗", word: "CAR" }, { emoji: "🚌", word: "BUS" }, { emoji: "🚲", word: "BIKE" },
    { emoji: "🔑", word: "KEY" }, { emoji: "🧢", word: "HAT" }, { emoji: "👟", word: "SHOE" },
    { emoji: "👕", word: "SHIRT" },
    // Colors & Actions
    { emoji: "🔴", word: "RED" }, { emoji: "🔵", word: "BLUE" }, { emoji: "🟢", word: "GREEN" },
    { emoji: "🟡", word: "YELLOW" }, { emoji: "🩷", word: "PINK" }, { emoji: "⚫", word: "BLACK" },
    { emoji: "⚪", word: "WHITE" }, { emoji: "🟤", word: "BROWN" }, { emoji: "🏃", word: "RUN" },
    { emoji: "🦘", word: "JUMP" }, { emoji: "🎮", word: "PLAY" }, { emoji: "🎤", word: "SING" },
    { emoji: "💃", word: "DANCE" }, { emoji: "📖", word: "READ" }, { emoji: "✍️", word: "WRITE" },
    { emoji: "🎨", word: "DRAW" }, { emoji: "😴", word: "SLEEP" }, { emoji: "🌅", word: "WAKE" },
    { emoji: "🍽️", word: "EAT" }, { emoji: "🥤", word: "DRINK" }
  ];

  // Fixed 15 levels for normal play (nothing random).
  const LEVEL_WORDS = [
    "CAT", "SUN", "APPLE", "EYE", "BED", "RED", "DOG", "STAR",
    "MILK", "HAND", "CAR", "BALL", "FISH", "TREE", "BOOK"
  ].map(w => WORD_BANK.find(e => e.word === w));
  const LEVEL_COUNT = LEVEL_WORDS.length;

  let endless = false;                              // Endless Mode: random words, not tracked
  let session = [];                                 // the words of the current run
  let levelIndex = 0;
  let built = "";                                   // letters typed so far in this level
  let roundId = 0;
  let busy = false;
  let mistakes = new Array(LEVEL_COUNT).fill(0);    // one slot per level
  let score = 0;

  const tracker = () => (window.GameHub && window.GameHub.tracking) || null;
  const tracking = () => !endless;
  tracker()?.start({
    gameCode: stage.dataset.gameCode || window.GAME_CONTEXT?.gameCode,
    roundCount: LEVEL_COUNT,
    gameVersion: Number(stage.dataset.gameVersion || window.GAME_CONTEXT?.gameVersion || 1)
  });

  const speak = (text) => window.GameHub.speak(text);

  function shuffle(arr) {                           // used by Endless Mode only
    return arr.sort(() => Math.random() - 0.5);
  }

  function getResults() {
    return {
      game: GAME_NAME,
      mistakes: mistakes.slice(),
      score,
      maxScore: LEVEL_COUNT * MAX_PER_LEVEL
    };
  }

  function makeListenButton(text) {
    const b = document.createElement("button");
    b.className = "game-btn";
    b.style.margin = "0 auto";
    b.innerHTML = "🔊 Listen";
    b.onclick = () => {
      window.GameHub.playSound("click");
      speak(text);
    };
    return b;
  }

  function startSession() {
    session = endless ? shuffle([...WORD_BANK]).slice(0, LEVEL_COUNT) : LEVEL_WORDS;
    levelIndex = 0;
    renderLevel();
  }

  function nextRound() {
    levelIndex++;
    if (levelIndex >= session.length) {
      if (endless) startSession();              // Endless Mode keeps going with new words
      else finish();
    } else {
      if (tracking()) tracker()?.flush();
      renderLevel();
    }
  }

  function finish() {
    busy = true;
    if (tracking()) tracker()?.finish();
    if (typeof window.onGameFinished === "function") window.onGameFinished(getResults());
    window.GameHub.showComplete("Word Builder!", "You spelled every picture word correctly.");
  }

  function renderLevel() {
    roundId++;
    busy = false;
    built = "";
    if (tracking()) tracker()?.setCurrentRound(levelIndex + 1);
    const id = roundId;
    const r = session[levelIndex];
    const letters = r.word.split("");

    // Fixed distractors: the first three alphabet letters that are not in the word.
    // The keys are sorted alphabetically, so the order never changes between plays.
    const distractors = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")
      .filter(l => !letters.includes(l))
      .slice(0, 3);
    const pool = [...letters, ...distractors].sort();

    const roundInfo = endless ? "Endless Mode" : `Round ${levelIndex + 1} / ${LEVEL_COUNT}`;

    stage.innerHTML = `
      <style>
        .iw-wrap{display:flex;flex-direction:column;align-items:center;gap:18px;padding:20px;width:100%;}
        .iw-header{width:100%;display:flex;justify-content:space-between;align-items:center;padding:0 10px;}
        .iw-toggle{font-size:0.85rem;font-weight:700;color:var(--text-muted);background:var(--card-bg);padding:6px 14px;border-radius:20px;cursor:pointer;border:2px solid transparent;transition:all 0.2s;}
        .iw-toggle.active{background:var(--primary-green);color:white;border-color:var(--primary-green);}
        .iw-say{font-size:1.2rem;font-weight:700;color:var(--text-dark);text-align:center;}
        .iw-emoji{font-size:5rem;filter: drop-shadow(0 4px 6px rgba(0,0,0,0.1));}
        .iw-slots{display:flex;gap:8px;}
        .iw-slot{width:52px;height:60px;border-bottom:4px solid var(--primary-blue);display:flex;align-items:center;justify-content:center;font-size:1.8rem;font-weight:800;color:var(--text-dark);transition:all 0.3s;}
        .iw-pool{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;max-width:420px;}
        .iw-key{width:52px;height:52px;border-radius:12px;background:white;border:2px solid var(--primary-blue);color:var(--primary-blue);font-size:1.4rem;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all 0.2s;box-shadow:0 3px 0 #2b6cb0;}
        .iw-key:hover{background:#EBF8FF;transform:translateY(-2px);}
        .iw-key:active{transform:translateY(1px);box-shadow:0 1px 0 #2b6cb0;}
        .iw-key.used{visibility:hidden;pointer-events:none;}
      </style>
      <div class="iw-wrap">
        <div class="iw-header">
          <span style="font-weight:700; color:var(--primary-blue); font-size: 1.1rem;">${roundInfo}</span>
          <div class="iw-toggle ${endless ? "active" : ""}" id="endless-toggle">♾️ Endless Mode</div>
        </div>
        <div class="iw-say">${SAY}</div>
        <div id="iw-listen"></div>
        <div class="iw-emoji gemoji">${r.emoji}</div>
        <div class="iw-slots" id="iw-slots"></div>
        <div class="iw-pool" id="iw-pool"></div>
      </div>
    `;

    stage.querySelector("#iw-listen").appendChild(makeListenButton(SAY));

    stage.querySelector("#endless-toggle").onclick = () => {
      endless = !endless;
      window.GameHub.playSound("click");
      startSession();
    };

    const slotsEl = stage.querySelector("#iw-slots");
    letters.forEach(() => {
      const s = document.createElement("div");
      s.className = "iw-slot";
      slotsEl.appendChild(s);
    });

    const poolEl = stage.querySelector("#iw-pool");
    pool.forEach(ch => {
      const key = document.createElement("div");
      key.className = "iw-key";
      key.textContent = ch;
      key.onclick = () => handlePick(ch, key);
      poolEl.appendChild(key);
    });

    setTimeout(() => { if (id === roundId) speak(SAY); }, 600);
  }

  function handlePick(ch, keyEl) {
    if (busy) return;
    const word = session[levelIndex].word;

    if (ch === word[built.length]) {
      window.GameHub.playSound("correct");
      const rect = keyEl.getBoundingClientRect();
      window.GameHub.triggerVFX(rect.left + rect.width / 2, rect.top + rect.height / 2);

      keyEl.classList.add("used");
      built += ch;

      const slot = stage.querySelectorAll("#iw-slots .iw-slot")[built.length - 1];
      slot.textContent = ch;
      slot.style.color = "var(--primary-green)";
      slot.style.borderBottomColor = "var(--primary-green)";
      slot.style.transform = "scale(1.1)";
      setTimeout(() => { slot.style.transform = "scale(1)"; }, 200);

      if (built.length === word.length) {
        busy = true;
        if (tracking()) score += Math.max(2, MAX_PER_LEVEL - 2 * mistakes[levelIndex]);
        speak(word);
        const id = roundId;
        setTimeout(() => { if (id === roundId) nextRound(); }, 900);
      }
    } else {
      if (tracking()) {
        mistakes[levelIndex]++;
        tracker()?.mistake(levelIndex + 1);
      }
      window.GameHub.playSound("wrong");
      keyEl.style.borderColor = "#E53E3E";
      keyEl.style.color = "#E53E3E";
      keyEl.style.transform = "translateX(-4px)";
      setTimeout(() => { keyEl.style.transform = "translateX(4px)"; }, 50);
      setTimeout(() => {
        keyEl.style.transform = "translateX(0)";
        keyEl.style.borderColor = "var(--primary-blue)";
        keyEl.style.color = "var(--primary-blue)";
      }, 100);
    }
  }

  startSession();
  window.nextRound = nextRound;
  window.getGameResults = getResults;
  // No window.previousRound: this game has no "previous" navigation.
};