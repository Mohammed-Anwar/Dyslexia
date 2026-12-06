// Writing > Expression > Daily phrases
window.initGame = function (stageId) {
  const currentStage = document.getElementById(stageId);
  if (!currentStage) return;

  const POINTS_PER_LEVEL = 10;

  const gameData = [
    // --- Phase 1: Choose the response (Levels 1-5) ---
    { phase: 1, type: 'choice', instruction: "Listen, then choose the right thing to say.", situation: "Good morning!", emoji: "☀️", options: ["Good night!", "Good morning!", "Goodbye!"], answer: "Good morning!" },
    { phase: 1, type: 'choice', instruction: "Listen, then choose the right thing to say.", situation: "Here is a present for you.", emoji: "🎁", options: ["I am sorry.", "Thank you.", "Hello."], answer: "Thank you." },
    { phase: 1, type: 'choice', instruction: "Listen, then choose the right thing to say.", situation: "Ah-choo!", emoji: "🤧", options: ["Excuse me.", "Bless you.", "Please."], answer: "Bless you." },
    { phase: 1, type: 'choice', instruction: "Listen, then choose the right thing to say.", situation: "Oops! I broke the cup.", emoji: "💥", options: ["You are welcome.", "I am very sorry.", "Good job."], answer: "I am very sorry." },
    { phase: 1, type: 'choice', instruction: "Listen, then choose the right thing to say.", situation: "Thank you for your help.", emoji: "🤝", options: ["See you later.", "I am fine.", "You are welcome."], answer: "You are welcome." },

    // --- Phase 2: Unscramble (Levels 6-10) ---
    { phase: 2, type: 'unscramble', instruction: "Put the words in the right order.", situation: "I need to go to the bathroom.", emoji: "🚻", words: ["go", "?", "May", "to the toilet", "I"], answer: "May I go to the toilet?" },
    { phase: 2, type: 'unscramble', instruction: "Put the words in the right order.", situation: "I didn't hear what the teacher said.", emoji: "👂", words: ["please", "repeat", "?", "Can", "that", "you"], answer: "Can you repeat that please?" },
    { phase: 2, type: 'unscramble', instruction: "Put the words in the right order.", situation: "I need a pen.", emoji: "🖊️", words: ["a pen", "?", "borrow", "Can", "I"], answer: "Can I borrow a pen?" },
    { phase: 2, type: 'unscramble', instruction: "Put the words in the right order.", situation: "I need to talk to them.", emoji: "🗣️", words: [",", "please", "Excuse", ".", "me"], answer: "Excuse me, please." },
    { phase: 2, type: 'unscramble', instruction: "Put the words in the right order.", situation: "I am leaving now.", emoji: "👋", words: ["tomorrow", ".", "See", "you"], answer: "See you tomorrow." },

    // --- Phase 3: Type the missing word (Levels 11-15) ---
    { phase: 3, type: 'typing', instruction: "Type the missing word.", situation: "Asking about the price of a toy.", emoji: "🧸", prefix: "How", suffix: "is this toy?", answer: "much" },
    { phase: 3, type: 'typing', instruction: "Type the missing word.", situation: "Wishing a friend a happy birthday.", emoji: "🎂", prefix: "", suffix: "birthday to you!", answer: "Happy" },
    { phase: 3, type: 'typing', instruction: "Type the missing word.", situation: "Asking a friend how they are.", emoji: "😊", prefix: "How", suffix: "you today?", answer: "are" },
    { phase: 3, type: 'typing', instruction: "Type the missing word.", situation: "Offering help to someone.", emoji: "🙋", prefix: "Can I", suffix: "you?", answer: "help" },
    { phase: 3, type: 'typing', instruction: "Type the missing word.", situation: "Going to sleep.", emoji: "🌙", prefix: "Good", suffix: ", Mom.", answer: "night" }
  ];

  const TOTAL = gameData.length;
  let levelIndex = 0;
  let mistakes = new Array(TOTAL).fill(0);   // one slot per level, never shown in the UI
  let score = 0;
  let zoneWords = [];                        // bank indexes placed in the answer zone (unscramble)
  let locked = false;                        // true while a level is being completed

  const tracker = () => (window.GameHub && window.GameHub.tracking) || null;
  tracker()?.start({
    gameCode: currentStage.dataset.gameCode || window.GAME_CONTEXT?.gameCode,
    roundCount: TOTAL,
    gameVersion: Number(currentStage.dataset.gameVersion || window.GAME_CONTEXT?.gameVersion || 1)
  });

  const normalize = str => String(str).toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/\s+([?.,])/g, '$1')
    .trim();

  function say(text) {
    if (window.GameHub && text) window.GameHub.speak(text, 'en-US');
  }

  function shake(el) {
    if (!el) return;
    el.classList.add('shake');
    setTimeout(() => el.classList.remove('shake'), 400);
  }

  function markMistake() {
    mistakes[levelIndex]++;
    tracker()?.mistake(levelIndex + 1);
    if (window.GameHub) window.GameHub.playSound("wrong");
  }

  function completeLevel(anchor) {
    if (locked) return;
    locked = true;
    score += POINTS_PER_LEVEL;
    if (window.GameHub) {
      window.GameHub.playSound("correct");
      if (anchor) {
        const rect = anchor.getBoundingClientRect();
        window.GameHub.triggerVFX(rect.left + rect.width / 2, rect.top + rect.height / 2);
      }
    }
    setTimeout(() => {
      if (levelIndex >= TOTAL - 1) tracker()?.finish();
      else tracker()?.flush();
      levelIndex++;
      if (levelIndex >= TOTAL) finishGame();
      else renderLevel(currentStage);
    }, 800);
  }

  function finishGame() {
    const maxScore = TOTAL * POINTS_PER_LEVEL;
    const msg = `You picked the perfect phrase for every situation! Score: ${score} / ${maxScore}`;
    if (window.GameHub) window.GameHub.showComplete("Polite & Kind!", msg);
    else alert(msg);
  }

  // --- Choice (Phase 1) ---
  function pickChoice(chip, stage) {
    if (locked || chip.classList.contains('used')) return;
    const r = gameData[levelIndex];
    const value = r.options[Number(chip.dataset.idx)];
    const zone = stage.querySelector('#answer-zone');
    if (value === r.answer) {
      zone.innerHTML = `<div class="word-chip picked">${value}</div>`;
      completeLevel(zone);
    } else {
      chip.classList.add('used');   // a wrong option can't be picked again, so one wrong tap = one mistake
      markMistake();
      shake(chip);
    }
  }

  function setupChoice(stage) {
    stage.querySelectorAll('.options-bank .word-chip').forEach(chip => {
      chip.addEventListener('click', () => pickChoice(chip, stage));
      chip.addEventListener('dragstart', e => e.dataTransfer.setData('text/plain', chip.dataset.idx));
    });
    addDropHandlers(stage.querySelector('#answer-zone'), idx => {
      const chip = stage.querySelector(`.options-bank .word-chip[data-idx="${idx}"]`);
      if (chip) pickChoice(chip, stage);
    });
  }

  // --- Unscramble (Phase 2) ---
  function addDropHandlers(zone, onDrop) {
    zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('drag-over'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
    zone.addEventListener('drop', e => {
      e.preventDefault();
      zone.classList.remove('drag-over');
      onDrop(e.dataTransfer.getData('text/plain'));
    });
  }

  function placeWord(idx, stage) {
    if (locked) return;
    const chip = stage.querySelector(`#word-bank .word-chip[data-idx="${idx}"]`);
    if (!chip || chip.classList.contains('used')) return;
    zoneWords.push(idx);
    chip.classList.add('used');
    renderZone(stage);
  }

  function returnWord(zonePos, stage) {
    const idx = zoneWords.splice(zonePos, 1)[0];
    const chip = stage.querySelector(`#word-bank .word-chip[data-idx="${idx}"]`);
    if (chip) chip.classList.remove('used');
    renderZone(stage);
  }

  function renderZone(stage) {
    const r = gameData[levelIndex];
    const zone = stage.querySelector('#answer-zone');
    zone.innerHTML = '';
    if (zoneWords.length === 0) {
      zone.innerHTML = '<span class="placeholder-text">Tap or drag the words here</span>';
      return;
    }
    zoneWords.forEach((idx, pos) => {
      const chip = document.createElement('div');
      chip.className = 'word-chip picked';
      chip.textContent = r.words[idx];
      chip.onclick = e => { e.stopPropagation(); returnWord(pos, stage); };
      zone.appendChild(chip);
    });
  }

  function setupUnscramble(stage) {
    stage.querySelectorAll('#word-bank .word-chip').forEach(chip => {
      chip.addEventListener('click', () => placeWord(Number(chip.dataset.idx), stage));
      chip.addEventListener('dragstart', e => e.dataTransfer.setData('text/plain', chip.dataset.idx));
    });
    addDropHandlers(stage.querySelector('#answer-zone'), idx => placeWord(Number(idx), stage));
    stage.querySelector('.check-btn').addEventListener('click', () => checkUnscramble(stage));
  }

  function checkUnscramble(stage) {
    if (locked) return;
    const r = gameData[levelIndex];
    const zone = stage.querySelector('#answer-zone');
    if (zoneWords.length === 0) { shake(zone); return; }   // empty check is not a mistake
    const attempt = zoneWords.map(i => r.words[i]).join(' ');
    if (normalize(attempt) === normalize(r.answer)) {
      completeLevel(zone);
    } else {
      markMistake();
      shake(zone);
      setTimeout(() => {
        zoneWords = [];
        stage.querySelectorAll('#word-bank .word-chip').forEach(c => c.classList.remove('used'));
        renderZone(stage);
      }, 450);
    }
  }

  // --- Typing (Phase 3) ---
  function checkTyping(stage) {
    if (locked) return;
    const r = gameData[levelIndex];
    const input = stage.querySelector('#typing-input');
    const val = input.value.trim().toLowerCase();
    if (!val) { shake(input); return; }   // empty check is not a mistake
    if (val === r.answer.toLowerCase()) {
      completeLevel(input);
    } else {
      markMistake();
      shake(input);
      input.value = '';
      input.focus();
    }
  }

  // --- Rendering ---
  function renderLevel(stage) {
    const r = gameData[levelIndex];
    locked = false;
    zoneWords = [];
    tracker()?.setCurrentRound(levelIndex + 1);

    const phaseName = r.phase === 1 ? "Phase 1: Choose the Response"
      : r.phase === 2 ? "Phase 2: Unscramble the Words"
      : "Phase 3: Complete the Sentence";

    let interactionHTML = '';
    if (r.type === 'choice') {
      interactionHTML = `
        <div class="drop-zone" id="answer-zone"><span class="placeholder-text">Tap or drag your answer here</span></div>
        <div class="options-bank">
          ${r.options.map((opt, i) => `<div class="word-chip" draggable="true" data-idx="${i}">${opt}</div>`).join('')}
        </div>`;
    } else if (r.type === 'unscramble') {
      interactionHTML = `
        <div class="drop-zone" id="answer-zone"><span class="placeholder-text">Tap or drag the words here</span></div>
        <div class="options-bank" id="word-bank">
          ${r.words.map((w, i) => `<div class="word-chip" draggable="true" data-idx="${i}">${w}</div>`).join('')}
        </div>
        <button class="game-btn success check-btn" style="margin-top:20px;">Check Answer</button>`;
    } else {
      interactionHTML = `
        <div class="typing-zone">
          <span class="typing-prefix">${r.prefix}</span>
          <input type="text" id="typing-input" class="typing-input" placeholder="..." autocomplete="off">
          <span class="typing-suffix">${r.suffix}</span>
        </div>
        <button class="game-btn success check-btn" style="margin-top:20px;">Check Answer</button>`;
    }

    stage.innerHTML = `
      <style>
        .cd-wrap { display:flex; flex-direction:column; align-items:center; gap:14px; padding:20px; width:100%; height:100%; font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; user-select: none; -webkit-user-select: none; }
        .pp-header { display:flex; justify-content:space-between; align-items:center; width:100%; max-width:600px; }
        .phase-indicator { font-size: 0.85rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.1em; color: var(--primary-blue); }
        .header-right { display:flex; align-items:center; gap:12px; }
        .round-indicator { font-size: 0.9rem; color: var(--text-muted); font-weight: 600; }
        .listen-btn { background: var(--primary-blue); border: none; border-radius: 50%; width: 40px; height: 40px; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; color: white; transition: var(--transition); }
        .listen-btn:hover { transform: scale(1.1); background: #357ABD; }
        .comic-scene { display: flex; flex-direction: column; align-items: center; gap: 30px; width: 100%; max-width: 600px; margin-top: 20px; }
        .character-box { display: flex; align-items: flex-start; gap: 15px; width: 100%; }
        .emoji-avatar { font-size: 3rem; background: white; border-radius: 50%; width: 70px; height: 70px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 6px rgba(0,0,0,0.05); border: 2px solid #E2E8F0; flex-shrink: 0; }
        .speech-bubble { background: white; border: 2px solid var(--primary-blue); border-radius: 20px; border-top-left-radius: 4px; padding: 16px 20px; font-size: 1.1rem; font-weight: 600; color: var(--text-dark); position: relative; box-shadow: 0 4px 6px rgba(0,0,0,0.05); display: flex; align-items: center; gap: 10px; flex: 1; }
        .voice-btn { background: var(--bg-light); border: none; border-radius: 50%; width: 36px; height: 36px; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; transition: var(--transition); flex-shrink: 0; }
        .voice-btn:hover { background: var(--primary-blue); color: white; transform: scale(1.1); }
        .player-response { display: flex; align-items: flex-end; gap: 15px; width: 100%; flex-direction: row-reverse; }
        .player-bubble { background: var(--primary-blue); color: white; border-radius: 20px; border-top-right-radius: 4px; padding: 20px; width: 100%; min-height: 80px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        .drop-zone { width: 100%; min-height: 60px; border: 2px dashed #CBD5E0; border-radius: 12px; background: rgba(255,255,255,0.5); display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 8px; padding: 10px; transition: var(--transition); }
        .drop-zone.drag-over { border-color: var(--primary-green); background: #F0FFF4; }
        .placeholder-text { color: #A0AEC0; font-size: 0.9rem; font-weight: 500; }
        .options-bank { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin-top: 15px; }
        .word-chip { padding: 10px 18px; background: white; border: 2px solid var(--primary-blue); color: var(--primary-blue); border-radius: 50px; font-weight: 700; cursor: pointer; transition: var(--transition); user-select: none; }
        .word-chip:hover { background: var(--primary-blue); color: white; transform: translateY(-2px); }
        .word-chip.used { opacity: 0.35; pointer-events: none; }
        .word-chip.picked { background: var(--primary-blue); color: white; border-color: var(--primary-blue); }
        .typing-zone { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; justify-content: center; font-size: 1.3rem; font-weight: 700; color: white; }
        .typing-input { width: 120px; padding: 8px 12px; border: none; border-radius: 8px; font-size: 1.2rem; font-weight: 700; text-align: center; color: var(--text-dark); outline: none; border-bottom: 3px solid rgba(255,255,255,0.5); background: rgba(255,255,255,0.9); }
        .typing-input:focus { border-bottom-color: white; }
        @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-8px); } 75% { transform: translateX(8px); } }
        .shake { animation: shake 0.4s ease-in-out; border-color: #E53E3E !important; }
      </style>
      <div class="cd-wrap">
        <div class="pp-header">
          <div class="phase-indicator">${phaseName}</div>
          <div class="header-right">
            <span class="round-indicator">Level ${levelIndex + 1} / ${TOTAL}</span>
            <button class="listen-btn gemoji" title="Listen">🔊</button>
          </div>
        </div>
        <div class="comic-scene">
          <div class="character-box">
            <div class="emoji-avatar gemoji">${r.emoji}</div>
            <div class="speech-bubble">
              <span>${r.situation}</span>
              <button class="voice-btn gemoji" title="Listen to the situation">🔊</button>
            </div>
          </div>
          <div class="player-response">
            <div class="emoji-avatar gemoji" style="background:var(--primary-blue); border-color:white; color:white;">👤</div>
            <div class="player-bubble">
              ${interactionHTML}
            </div>
          </div>
        </div>
      </div>
    `;

    stage.querySelector('.listen-btn').onclick = () => say(r.instruction);
    stage.querySelector('.voice-btn').onclick = () => say(r.situation);

    if (r.type === 'choice') setupChoice(stage);
    else if (r.type === 'unscramble') setupUnscramble(stage);
    else {
      stage.querySelector('.check-btn').addEventListener('click', () => checkTyping(stage));
      const input = stage.querySelector('#typing-input');
      input.addEventListener('keydown', e => { if (e.key === 'Enter') checkTyping(stage); });
      setTimeout(() => input.focus(), 100);
    }

    say(r.instruction);
  }

  // Skip (used by the hub's Next button): moves on without points
  function nextRound() {
    if (levelIndex < TOTAL - 1) {
      levelIndex++;
      renderLevel(currentStage);
    } else {
      finishGame();
    }
  }

  renderLevel(currentStage);
  window.nextRound = nextRound;
};