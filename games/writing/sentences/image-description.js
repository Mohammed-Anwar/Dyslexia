window.initGame = function (stageId) {
  const stage = document.getElementById(stageId);

  // ===================== DATABASE =====================
  // One object per level (15 levels, 3 stages)
  // stage         : 1 = build the sentence by tapping words
  //                 2 = type the missing word
  //                 3 = type the full sentence (with a word bank)
  // scene         : emoji picture shown to the child
  // instruction   : shown on screen AND spoken with TTS
  // words         : (stage 1 & 3) the words, already in a fixed scrambled order
  // partialSentence: (stage 2) sentence with ___ for the missing word
  // answer        : the correct sentence (or missing word in stage 2)
  const gameData = [
    { stage: 1, scene: "👧🥛", instruction: "Look at the picture. Tap the words to build the sentence.",
      words: ["drinks", "The", "girl", "milk.", "eats"], answer: "The girl drinks milk." },
    { stage: 1, scene: "🌱🟫", instruction: "Look at the picture. Put the words in the right order.",
      words: ["soil.", "under", "Roots", "the", "grow", "fly"], answer: "Roots grow under the soil." },
    { stage: 1, scene: "🦅☁️", instruction: "Think about what the picture shows. Tap the words in order.",
      words: ["eagle", "wings.", "The", "has", "reads"], answer: "The eagle has wings." },
    { stage: 1, scene: "🥭🌳", instruction: "Look at the trees. Tap the words in the right order.",
      words: ["on", "Mangoes", "trees.", "grow", "sleep"], answer: "Mangoes grow on trees." },
    { stage: 1, scene: "❤️🩸", instruction: "Think about your heart. Tap the words in the right order.",
      words: ["heart", "blood.", "pumps", "Our", "drinks"], answer: "Our heart pumps blood." },

    { stage: 2, scene: "👦🚲", instruction: "Look at the picture. Type the missing word.",
      partialSentence: "The boy rides a ___", answer: "bike" },
    { stage: 2, scene: "👦🦷", instruction: "Look at the picture. Type the missing word in the blank.",
      partialSentence: "We chew food with our ___", answer: "teeth" },
    { stage: 2, scene: "🐎💨", instruction: "Think about what horses do. Type the missing word.",
      partialSentence: "Horses are very ___", answer: "fast" },
    { stage: 2, scene: "🌻🚿", instruction: "Think about what plants need. Type the missing word.",
      partialSentence: "The plant needs ___", answer: "water" },
    { stage: 2, scene: "🎣🐟", instruction: "Think about what fishermen catch. Type the missing word.",
      partialSentence: "Fishermen catch ___", answer: "fish" },

    { stage: 3, scene: "👧👦🌳", instruction: "Look at the picture. Type the whole sentence. Use the word bank to help you.",
      words: ["park.", "They", "sleep", "the", "play", "in"], answer: "They play in the park." },
    { stage: 3, scene: "👦🌬️", instruction: "Look at the picture. Type the whole sentence. Use the word bank.",
      words: ["breathe", "water", "We", "air."], answer: "We breathe air." },
    { stage: 3, scene: "🦌✨", instruction: "Look at the picture. Type the whole sentence.",
      words: ["beautiful.", "gazelle", "looks", "The", "ugly"], answer: "The gazelle looks beautiful." },
    { stage: 3, scene: "👨🌾🎋", instruction: "Look at the picture. Type the whole sentence. Use the word bank for help.",
      words: ["sugar", "grow", "read", "We", "cane."], answer: "We grow sugar cane." },
    { stage: 3, scene: "🐦🦜", instruction: "Look at the picture. Type the whole sentence. Remember the full stop.",
      words: ["has", "teeth", "bird", "a", "The", "beak."], answer: "The bird has a beak." }
  ];

  let levelIndex = 0;
  let score = 0;
  let solved = false; // blocks double-checks after a correct answer
  // Mistakes: one slot per level. Never shown in the UI.
  let mistakes = gameData.map(() => 0);
  window.getGameStats = () => ({ score, mistakes: [...mistakes] });

  const tracker = () => (window.GameHub && window.GameHub.tracking) || null;
  tracker()?.start({
    gameCode: stage.dataset.gameCode || window.GAME_CONTEXT?.gameCode,
    roundCount: gameData.length,
    gameVersion: Number(stage.dataset.gameVersion || window.GAME_CONTEXT?.gameVersion || 1)
  });

  const STAGE_NAMES = {
    1: "Stage 1: Build the Sentence",
    2: "Stage 2: Fill in the Blank",
    3: "Stage 3: Write the Sentence"
  };

  function speak(text) {
    if (window.GameHub && typeof window.GameHub.speak === 'function') window.GameHub.speak(text, 'en-US');
  }

  function normalizeText(text) {
    return text.trim().toLowerCase().replace(/\s+/g, ' ');
  }

  function addScore(points) {
    score += points;
    const el = document.getElementById('id-score');
    if (el) el.textContent = score;
  }

  function nextRound() {
    if (levelIndex >= gameData.length - 1) {
      tracker()?.finish();
      window.GameHub.showComplete("Amazing Writer!", `You built and wrote all the sentences! Score: ${score}`);
    } else {
      tracker()?.flush();
      levelIndex++;
      renderLevel();
    }
  }

  function renderLevel() {
    const r = gameData[levelIndex];
    solved = false;
    tracker()?.setCurrentRound(levelIndex + 1);

    let specificHTML = "";

    if (r.stage === 1) {
      specificHTML = `
        <div class="drop-zone" id="drop-zone"></div>
        <div class="word-bank" id="word-bank">
          ${r.words.map((word, i) => `<div class="word-chip" data-word="${word}" data-id="w${i}">${word}</div>`).join('')}
        </div>
        <div style="display:flex; gap:10px;">
          <button title="Clear" class="game-btn secondary" id="clear-btn">❌</button>
          <button title="Check Answer" class="game-btn success" id="check-btn">Check Answer</button>
        </div>`;
    } else if (r.stage === 2) {
      const parts = r.partialSentence.split("___");
      specificHTML = `
        <div class="sentence-prompt">
          <span>${parts[0]}</span>
          <input type="text" class="typing-input" id="typing-input" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" style="width:120px; display:inline-block; margin:0 5px;">
          <span>${parts[1]}</span>
        </div>
        <button class="game-btn success" id="check-btn" style="margin-top:20px;">Check Answer</button>`;
    } else {
      specificHTML = `
        <input type="text" class="typing-input" id="typing-input" placeholder="Type your sentence here..." autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">
        <div style="margin-top:15px;">
          <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:8px; font-weight:600;">Word Bank:</p>
          <div class="word-bank">
            ${r.words.map(word => `<div class="word-chip" style="cursor:default; background:#F8FAFC; border-color:#CBD5E0;">${word}</div>`).join('')}
          </div>
        </div>
        <button class="game-btn success" id="check-btn" style="margin-top:20px;">Check Answer</button>`;
    }

    stage.innerHTML = `
      <style>
        .cd-wrap { display:flex; flex-direction:column; align-items:center; gap:20px; padding:30px; width:100%; height:100%; user-select:none; -webkit-user-select:none; overflow-y:auto; }
        .id-header { display:flex; justify-content:space-between; width:100%; max-width:500px; color:var(--text-muted); font-weight:700; font-size:0.9rem; }
        .id-instr { display:flex; align-items:center; gap:10px; font-weight:700; color:var(--text-dark); font-size:1.05rem; text-align:center; }
        .listen-btn { background:white; border:2px solid var(--primary-blue); border-radius:50%; width:40px; height:40px; display:flex; align-items:center; justify-content:center; cursor:pointer; font-size:1.1rem; flex-shrink:0; transition:var(--transition); }
        .listen-btn:hover { background:var(--primary-blue); color:white; }
        .scene-display { font-size:5rem; background:var(--card-bg); border:2px solid #E2E8F0; border-radius:20px; padding:20px 40px; margin-bottom:10px; }
        .word-bank { display:flex; flex-wrap:wrap; gap:10px; justify-content:center; min-height:50px; width:100%; }
        .word-chip { padding:10px 16px; background:white; border:2px solid var(--primary-blue); border-radius:12px; font-weight:600; cursor:pointer; user-select:none; transition:var(--transition); font-size:1.1rem; }
        .word-chip:hover { background:#EBF8FF; transform:translateY(-2px); }
        .word-chip.used { opacity:0.4; pointer-events:none; background:#E2E8F0; border-color:#CBD5E0; transform:none; }
        .drop-zone { min-height:70px; width:100%; max-width:500px; border:2px dashed var(--primary-blue); border-radius:12px; display:flex; flex-wrap:wrap; gap:10px; padding:15px; align-items:center; justify-content:center; background:#F8FAFC; transition:var(--transition); }
        .drop-zone .word-chip { border-color:var(--primary-green); background:#F0FFF4; }
        .typing-input { width:100%; max-width:400px; padding:14px; font-size:1.2rem; border:2px solid var(--primary-blue); border-radius:12px; text-align:center; font-weight:600; outline:none; transition:var(--transition); user-select:text; -webkit-user-select:text; }
        .typing-input:focus { border-color:var(--primary-green); box-shadow:0 0 0 4px rgba(72,187,120,0.2); }
        .sentence-prompt { font-size:1.4rem; font-weight:700; color:var(--text-dark); text-align:center; display:flex; align-items:center; justify-content:center; flex-wrap:wrap; gap:5px; }
        @keyframes shake { 0%, 100% { transform:translateX(0); } 25% { transform:translateX(-8px); } 75% { transform:translateX(8px); } }
        .shake-anim { animation:shake 0.4s ease-in-out; }
      </style>

      <div class="cd-wrap">
        <div class="id-header">
          <span>${STAGE_NAMES[r.stage]}</span>
          <span>Round ${levelIndex + 1} / ${gameData.length} · ⭐ <span id="id-score">${score}</span></span>
        </div>
        <div class="id-instr">
          <span>${r.instruction}</span>
          <button class="listen-btn" id="id-listen" title="Listen">🔊</button>
        </div>
        <div class="scene-display">${r.scene}</div>
        ${specificHTML}
      </div>
    `;

    document.getElementById('id-listen').addEventListener('click', () => speak(r.instruction));
    document.getElementById('check-btn').addEventListener('click', () => handleCheck(r));

    if (r.stage === 1) {
      const wordBank = document.getElementById('word-bank');
      const dropZone = document.getElementById('drop-zone');

      // Tap a word in the bank to move it into the sentence
      wordBank.addEventListener('click', e => {
        const chip = e.target.closest('.word-chip');
        if (!chip || chip.classList.contains('used')) return;
        chip.classList.add('used');
        const clone = chip.cloneNode(true);
        clone.classList.remove('used');
        clone.dataset.sourceId = chip.dataset.id;
        dropZone.appendChild(clone);
      });

      // Tap a word in the sentence to send it back to the bank
      dropZone.addEventListener('click', e => {
        const chip = e.target.closest('.word-chip');
        if (!chip) return;
        const original = wordBank.querySelector(`[data-id="${chip.dataset.sourceId}"]`);
        if (original) original.classList.remove('used');
        chip.remove();
      });

      document.getElementById('clear-btn').addEventListener('click', () => {
        dropZone.innerHTML = "";
        wordBank.querySelectorAll('.word-chip').forEach(c => c.classList.remove('used'));
      });
    } else {
      const input = document.getElementById('typing-input');
      input.addEventListener('keydown', e => {
        if (e.key === 'Enter') handleCheck(r);
      });
      setTimeout(() => input.focus(), 100);
    }

    speak(r.instruction);
  }

  function handleCheck(r) {
    if (solved) return;

    let userText, target;
    if (r.stage === 1) {
      const dropZone = document.getElementById('drop-zone');
      userText = Array.from(dropZone.children).map(c => c.textContent).join(' ');
      target = dropZone;
    } else {
      const input = document.getElementById('typing-input');
      userText = input.value;
      target = input;
    }

    // Empty check: not a mistake, just repeat the instruction
    if (normalizeText(userText) === "") {
      speak(r.instruction);
      return;
    }

    if (normalizeText(userText) === normalizeText(r.answer)) {
      solved = true;
      window.GameHub.playSound('correct');
      const btn = document.getElementById('check-btn');
      const rect = btn.getBoundingClientRect();
      window.GameHub.triggerVFX(rect.left + rect.width / 2, rect.top + rect.height / 2);
      addScore(20);
      setTimeout(nextRound, 800);
    } else {
      mistakes[levelIndex]++;
      tracker()?.mistake(levelIndex + 1);
      window.GameHub.playSound('wrong');
      target.classList.add('shake-anim');
      setTimeout(() => target.classList.remove('shake-anim'), 400);

      if (r.stage !== 1) {
        const input = document.getElementById('typing-input');
        input.value = "";
        input.focus();
      }
    }
  }

  renderLevel();
  window.nextRound = nextRound;
};