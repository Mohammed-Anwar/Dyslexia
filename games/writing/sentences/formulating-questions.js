window.initGame = function (stageId) {
  const stage = document.getElementById(stageId);

  // ===================== DATABASE =====================
  // One object per level (15 levels, 3 stages)
  // stage       : 1 = basic "to be" questions, 2 = present continuous, 3 = auxiliary verbs
  // icon        : emoji shown in the header
  // answer      : the statement the child must form a question for (also spoken on demand)
  // instruction : shown on screen AND spoken with TTS
  // correct     : the question in CORRECT order, one token per tap
  // blocks      : all the word chips shown (includes distractors)
  const gameData = [
    { stage: 1, icon: "🌳", answer: "The boy is in the park.",
      instruction: "Read the answer. Tap the words to ask where the boy is.",
      correct: ["Where", "is", "the", "boy", "?"],
      blocks: ["Where", "is", "the", "boy", "?", "Who"] },
    { stage: 1, icon: "🍎", answer: "The apple is red.",
      instruction: "Read the answer. Tap the words to ask about the color of the apple.",
      correct: ["What", "color", "is", "the", "apple", "?"],
      blocks: ["What", "color", "is", "the", "apple", "?", "When"] },
    { stage: 1, icon: "👫", answer: "Ali is my friend.",
      instruction: "Read the answer. Tap the words to ask who Ali is.",
      correct: ["Who", "is", "Ali", "?"],
      blocks: ["Who", "is", "Ali", "?", "Where"] },
    { stage: 1, icon: "🐈", answer: "The cat is sleeping.",
      instruction: "Read the answer. Tap the words to ask what the cat is doing.",
      correct: ["What", "is", "the", "cat", "doing", "?"],
      blocks: ["What", "is", "the", "cat", "doing", "?"] },
    { stage: 1, icon: "👩‍🍳", answer: "My mom is cooking dinner.",
      instruction: "Read the answer. Tap the words to ask who is cooking dinner.",
      correct: ["Who", "is", "cooking", "dinner", "?"],
      blocks: ["Who", "is", "cooking", "dinner", "?", "Where"] },

    { stage: 2, icon: "👨‍🌾", answer: "The farmer is growing rice.",
      instruction: "Read the answer. Tap the words to ask what the farmer is growing.",
      correct: ["What", "is", "the", "farmer", "growing", "?"],
      blocks: ["What", "is", "the", "farmer", "growing", "?"] },
    { stage: 2, icon: "🦢", answer: "The pelican is eating a fish.",
      instruction: "Read the answer. Tap the words to ask what the pelican is eating.",
      correct: ["What", "is", "the", "pelican", "eating", "?"],
      blocks: ["What", "is", "the", "pelican", "eating", "?"] },
    { stage: 2, icon: "⚽", answer: "The children are playing football.",
      instruction: "Read the answer. Tap the words to ask what the children are playing.",
      correct: ["What", "are", "the", "children", "playing", "?"],
      blocks: ["What", "are", "the", "children", "playing", "?"] },
    { stage: 2, icon: "🐪", answer: "The camel is walking in the desert.",
      instruction: "Read the answer. Tap the words to ask where the camel is walking.",
      correct: ["Where", "is", "the", "camel", "walking", "?"],
      blocks: ["Where", "is", "the", "camel", "walking", "?"] },
    { stage: 2, icon: "🏥", answer: "The doctor is working in the hospital.",
      instruction: "Read the answer. Tap the words to ask where the doctor is working.",
      correct: ["Where", "is", "the", "doctor", "working", "?"],
      blocks: ["Where", "is", "the", "doctor", "working", "?"] },

    { stage: 3, icon: "🏫", answer: "Ahmed went to school.",
      instruction: "Read the answer. Use did to build the question about the place.",
      correct: ["Where", "did", "Ahmed", "go", "?"],
      blocks: ["Where", "did", "Ahmed", "go", "?", "does"] },
    { stage: 3, icon: "🕖", answer: "The movie starts at 7 PM.",
      instruction: "Read the answer. Use the helping word does to ask about the time.",
      correct: ["When", "does", "the", "movie", "start", "?"],
      blocks: ["When", "does", "the", "movie", "start", "?"] },
    { stage: 3, icon: "🦊", answer: "Foxes live in the desert.",
      instruction: "Read the answer. Use do to build the question about the place.",
      correct: ["Where", "do", "foxes", "live", "?"],
      blocks: ["Where", "do", "foxes", "live", "?", "did"] },
    { stage: 3, icon: "🌬️", answer: "We breathe air.",
      instruction: "Read the answer. Use do to build the question about the air.",
      correct: ["What", "do", "we", "breathe", "?"],
      blocks: ["What", "do", "we", "breathe", "?", "is"] },
    { stage: 3, icon: "🦅", answer: "The eagle has strong wings.",
      instruction: "Read the answer. Use does to build the question about the wings.",
      correct: ["What", "does", "the", "eagle", "have", "?"],
      blocks: ["What", "does", "the", "eagle", "have", "?", "has"] }
  ];

  let levelIndex = 0;
  let score = 0;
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
    1: "Stage 1: Basic 'To Be' Questions",
    2: "Stage 2: Present Continuous",
    3: "Stage 3: Auxiliary Verbs Challenge"
  };

  function speak(text) {
    if (window.GameHub && typeof window.GameHub.speak === 'function') window.GameHub.speak(text, 'en-US');
  }

  function addScore(points) {
    score += points;
    const el = document.getElementById('fq-score');
    if (el) el.textContent = score;
  }

  function nextRound() {
    if (levelIndex >= gameData.length - 1) {
      tracker()?.finish();
      window.GameHub.showComplete("Question Master!", `You perfectly formulated every question! Score: ${score}`);
    } else {
      tracker()?.flush();
      levelIndex++;
      renderLevel();
    }
  }

  function renderLevel() {
    const r = gameData[levelIndex];
    const poolWords = [...r.blocks].reverse(); // fixed order, no randomness
    let builtCount = 0;
    tracker()?.setCurrentRound(levelIndex + 1);

    stage.innerHTML = `
      <style>
        .fq-wrap { display: flex; flex-direction: column; align-items: center; gap: 20px; padding: 24px; width: 100%; user-select: none; -webkit-user-select: none; }
        .fq-header { display: flex; align-items: center; gap: 12px; }
        .fq-icon { font-size: 2.5rem; }
        .fq-title { font-weight: 700; color: var(--text-muted); font-size: 0.95rem; text-transform: uppercase; letter-spacing: 0.05em; }
        .fq-instr { display: flex; align-items: center; gap: 10px; font-weight: 700; color: var(--text-dark); font-size: 1.05rem; text-align: center; }
        .listen-btn { background: white; border: 2px solid var(--primary-blue); border-radius: 50%; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 1.2rem; flex-shrink: 0; transition: var(--transition); }
        .listen-btn:hover { background: var(--primary-blue); color: white; transform: scale(1.05); }
        .listen-btn:active { transform: scale(0.95); }
        .fq-answer-box { display: flex; align-items: center; gap: 12px; background: var(--card-bg); border: 2px solid #E2E8F0; border-radius: 14px; padding: 16px 24px; width: min(550px, 95%); }
        .fq-answer-text { font-size: 1.15rem; font-weight: 700; color: var(--text-dark); flex: 1; }
        .fq-line { width: min(550px, 95%); min-height: 65px; background: #F8FAFC; border: 2px dashed #CBD5E0; border-radius: 14px; display: flex; gap: 8px; align-items: center; flex-wrap: wrap; padding: 12px; transition: var(--transition); }
        .fq-line.filled-correctly { border-color: var(--primary-green); background: #F0FFF4; }
        .fq-pool { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; width: min(550px, 95%); min-height: 60px; }
        .fq-chip { padding: 12px 18px; border-radius: 10px; background: white; border: 2px solid var(--primary-blue); color: var(--primary-blue); font-weight: 700; font-size: 1.05rem; cursor: pointer; transition: all 0.2s ease; box-shadow: 0 2px 0 #2b6cb0; }
        .fq-chip:hover { background: #EBF8FF; transform: translateY(-2px); }
        .fq-chip:active { transform: translateY(0); box-shadow: 0 0 0 #2b6cb0; }
        .fq-chip.used { visibility: hidden; pointer-events: none; opacity: 0; width: 0; padding: 0; margin: 0; border: 0; box-shadow: none; }
        .fq-placed { padding: 10px 16px; background: var(--primary-green); color: white; border-radius: 8px; font-weight: 700; font-size: 1.05rem; animation: popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
        @keyframes popIn { from { transform: scale(0.5); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        @keyframes gentleBounce { 0% { transform: translateX(0); } 20% { transform: translateX(-8px); } 40% { transform: translateX(8px); } 60% { transform: translateX(-4px); } 80% { transform: translateX(4px); } 100% { transform: translateX(0); } }
        .bounce-anim { animation: gentleBounce 0.4s ease-in-out; border-color: #ED8936 !important; background: #FFFAF0 !important; color: #C05621 !important; box-shadow: 0 2px 0 #C05621 !important; }
      </style>

      <div class="fq-wrap">
        <div class="fq-header">
          <span class="fq-icon">${r.icon}</span>
          <span class="fq-title">${STAGE_NAMES[r.stage]} · Round ${levelIndex + 1} / ${gameData.length} · ⭐ <span id="fq-score">${score}</span></span>
        </div>
        <div class="fq-instr">
          <span>${r.instruction}</span>
          <button class="listen-btn" id="fq-listen" title="Listen">🔊</button>
        </div>
        <div class="fq-answer-box">
          <span class="fq-answer-text">${r.answer}</span>
          <button class="listen-btn" id="fq-listen-answer" title="Listen to the answer">🔊</button>
        </div>
        <div class="fq-line" id="fq-line"></div>
        <div class="fq-pool" id="fq-pool"></div>
      </div>
    `;

    const line = document.getElementById('fq-line');
    const pool = document.getElementById('fq-pool');

    document.getElementById('fq-listen').addEventListener('click', () => speak(r.instruction));
    document.getElementById('fq-listen-answer').addEventListener('click', () => speak(r.answer));

    poolWords.forEach(word => {
      const chip = document.createElement('div');
      chip.className = 'fq-chip';
      chip.textContent = word;

      chip.addEventListener('click', e => {
        if (chip.classList.contains('used')) return;

        if (word === r.correct[builtCount]) {
          window.GameHub.playSound('correct');
          window.GameHub.triggerVFX(e.clientX, e.clientY);

          const placed = document.createElement('span');
          placed.className = 'fq-placed';
          placed.textContent = word;
          line.appendChild(placed);

          chip.classList.add('used');
          builtCount++;
          addScore(10);
          if (builtCount === 1) line.classList.add('filled-correctly');

          if (builtCount === r.correct.length) setTimeout(nextRound, 1000);
        } else {
          mistakes[levelIndex]++;
          tracker()?.mistake(levelIndex + 1);
          window.GameHub.playSound('wrong');
          chip.classList.add('bounce-anim');
          setTimeout(() => chip.classList.remove('bounce-anim'), 400);
        }
      });

      pool.appendChild(chip);
    });

    speak(r.instruction);
  }

  renderLevel();
  window.nextRound = nextRound;
};