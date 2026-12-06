window.initGame = function (stageId) {
  const stage = document.getElementById(stageId);

  // ===================== DATABASE =====================
  // One object per level (15 levels, 3 stages)
  // stage       : 1 = 3 sentences with linking words
  //               2 = 4 sentences with linking words
  //               3 = 4 sentences, no linking words
  // icon        : emoji shown in the header
  // instruction : shown on screen AND spoken with TTS (Listen button repeats it)
  // labels      : one label per slot ("" = no linking word, slot is numbered instead)
  // sentences   : the paragraph in its CORRECT order
  const gameData = [
    { stage: 1, icon: "🧼", instruction: "Put the hand-washing steps in the right order.",
      labels: ["First,", "Then,", "Finally,"],
      sentences: ["I turn on the water.", "I wash my hands.", "I dry my hands."] },
    { stage: 1, icon: "🥪", instruction: "Put the sandwich steps in the right order.",
      labels: ["First,", "Then,", "Finally,"],
      sentences: ["I get some bread.", "I put cheese.", "I eat it."] },
    { stage: 1, icon: "🛏️", instruction: "Put the bedtime steps in the right order.",
      labels: ["First,", "Then,", "Finally,"],
      sentences: ["I put on my pajamas.", "I brush my teeth.", "I go to sleep."] },
    { stage: 1, icon: "🎨", instruction: "Put the drawing steps in the right order.",
      labels: ["First,", "Then,", "Finally,"],
      sentences: ["I get a paper.", "I draw a cat.", "I color it."] },
    { stage: 1, icon: "☀️", instruction: "Put the morning steps in the right order.",
      labels: ["First,", "Then,", "Finally,"],
      sentences: ["I wake up.", "I wash my face.", "I go to school."] },

    { stage: 2, icon: "🌱", instruction: "Put the plant-growing steps in the right order.",
      labels: ["First,", "Next,", "After that,", "Finally,"],
      sentences: ["we dig a hole.", "we put the seed.", "we water it.", "a plant grows."] },
    { stage: 2, icon: "🎂", instruction: "Put the cake-making steps in the right order.",
      labels: ["First,", "Next,", "After that,", "Finally,"],
      sentences: ["we get flour and eggs.", "we mix them.", "we bake it.", "we eat the cake."] },
    { stage: 2, icon: "🐦", instruction: "Put the bird's day in the right order.",
      labels: ["First,", "Next,", "After that,", "Finally,"],
      sentences: ["the bird wakes up.", "it looks for food.", "it finds a worm.", "it feeds its babies."] },
    { stage: 2, icon: "🌊", instruction: "Put the beach-day steps in the right order.",
      labels: ["First,", "Next,", "After that,", "Finally,"],
      sentences: ["we pack our bags.", "we drive to the beach.", "we swim in the sea.", "we build a sandcastle."] },
    { stage: 2, icon: "🚗", instruction: "Put the car-buying steps in the right order.",
      labels: ["First,", "Next,", "After that,", "Finally,"],
      sentences: ["I save my money.", "I go to the shop.", "I choose a car.", "I play with it."] },

    { stage: 3, icon: "🐈", instruction: "Put the cat sentences in an order that makes sense.",
      labels: ["", "", "", ""],
      sentences: ["I have a small cat.", "It is black and white.", "It likes to play.", "It sleeps on my bed."] },
    { stage: 3, icon: "☀️", instruction: "Put the sun sentences in an order that makes sense.",
      labels: ["", "", "", ""],
      sentences: ["The sun is a big star.", "It is very hot.", "It gives us light.", "It helps plants grow."] },
    { stage: 3, icon: "👫", instruction: "Put the friendship sentences in an order that makes sense.",
      labels: ["", "", "", ""],
      sentences: ["Ali is my best friend.", "He is ten years old.", "We play football together.", "We are very happy."] },
    { stage: 3, icon: "🐘", instruction: "Put the elephant sentences in an order that makes sense.",
      labels: ["", "", "", ""],
      sentences: ["The elephant is very big.", "It has a long nose.", "It uses it to drink.", "It likes water."] },
    { stage: 3, icon: "🌧️", instruction: "Put the rain sentences in an order that makes sense.",
      labels: ["", "", "", ""],
      sentences: ["The sky is dark.", "It starts to rain.", "I open my umbrella.", "I jump in the water."] }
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

  function speak(text) {
    if (window.GameHub && typeof window.GameHub.speak === 'function') window.GameHub.speak(text, 'en-US');
  }

  function addScore(points) {
    score += points;
    const el = document.getElementById('pg-score');
    if (el) el.textContent = score;
  }

  function nextRound() {
    if (levelIndex >= gameData.length - 1) {
      tracker()?.finish();
      window.GameHub.showComplete("Paragraph Master!", `You sequenced all the paragraphs! Score: ${score}`);
    } else {
      tracker()?.flush();
      levelIndex++;
      renderLevel();
    }
  }

  function renderLevel() {
    const r = gameData[levelIndex];
    const n = r.sentences.length;
    let builtCount = 0;
    tracker()?.setCurrentRound(levelIndex + 1);

    // Fixed pool order (no randomness): sentences listed backwards
    const poolOrder = r.sentences.map((_, i) => n - 1 - i);

    let slotsHTML = "";
    r.labels.forEach((label, i) => {
      const labelHTML = label
        ? `<span class="pg-label">${label}</span>`
        : `<span class="pg-label pg-label-empty">${i + 1}.</span>`;
      slotsHTML += `<div class="pg-slot" data-index="${i}">${labelHTML}<div class="pg-slot-content" id="slot-content-${i}"></div></div>`;
    });

    stage.innerHTML = `
      <style>
        .pg-wrap { display: flex; flex-direction: column; align-items: center; gap: 20px; padding: 24px; width: 100%; user-select: none; -webkit-user-select: none; }
        .pg-header { display: flex; align-items: center; gap: 12px; }
        .pg-icon { font-size: 2.5rem; }
        .pg-title { font-weight: 700; color: var(--text-dark); font-size: 1.1rem; }
        .pg-instr { display: flex; align-items: center; gap: 10px; font-weight: 700; color: var(--text-muted); font-size: 1.05rem; text-align: center; }
        .listen-btn { background: white; border: 2px solid var(--primary-blue); border-radius: 50%; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 1.1rem; flex-shrink: 0; transition: var(--transition); }
        .listen-btn:hover { background: var(--primary-blue); color: white; }
        .pg-paragraph { width: min(550px, 95%); background: #F8FAFC; border: 2px solid #E2E8F0; border-radius: 16px; padding: 20px; display: flex; flex-direction: column; gap: 12px; }
        .pg-slot { display: flex; align-items: center; gap: 12px; background: white; border: 2px dashed #CBD5E0; border-radius: 12px; padding: 12px; min-height: 56px; transition: all 0.3s ease; }
        .pg-slot.filled { border-style: solid; border-color: var(--primary-green); background: #F0FFF4; }
        .pg-label { font-weight: 800; color: var(--primary-blue); min-width: 90px; text-align: right; font-size: 1rem; }
        .pg-label-empty { color: var(--text-muted); min-width: 30px; }
        .pg-slot-content { flex: 1; font-weight: 600; color: var(--text-dark); }
        .pg-placed { display: flex; justify-content: space-between; align-items: center; width: 100%; gap: 10px; }
        .pg-pool { display: flex; flex-direction: column; gap: 12px; width: min(550px, 95%); }
        .pg-card { display: flex; justify-content: space-between; align-items: center; padding: 14px 16px; border-radius: 12px; background: white; border: 2px solid var(--primary-blue); color: var(--text-dark); font-weight: 600; cursor: pointer; text-align: left; transition: all 0.2s ease; }
        .pg-card:hover { background: #EBF8FF; transform: translateY(-2px); box-shadow: 0 4px 12px rgba(74, 144, 226, 0.15); }
        .pg-card-text { flex: 1; padding-right: 10px; }
        .pg-card.used { visibility: hidden; pointer-events: none; opacity: 0; height: 0; padding: 0; margin: 0; border: 0; }
        .speak-btn { background: var(--card-bg); border: 1px solid #CBD5E0; border-radius: 50%; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 1.1rem; flex-shrink: 0; transition: all 0.2s; }
        .speak-btn:hover { background: var(--primary-blue); color: white; border-color: var(--primary-blue); }
        .speak-btn:active { transform: scale(0.9); }
        .speak-btn.small { width: 32px; height: 32px; font-size: 0.9rem; }
        @keyframes gentleBounce { 0% { transform: translateX(0); } 20% { transform: translateX(-8px); } 40% { transform: translateX(8px); } 60% { transform: translateX(-4px); } 80% { transform: translateX(4px); } 100% { transform: translateX(0); } }
        .bounce-anim { animation: gentleBounce 0.4s ease-in-out; border-color: #ED8936 !important; background: #FFFAF0 !important; }
      </style>

      <div class="pg-wrap">
        <div class="pg-header">
          <span class="pg-icon">${r.icon}</span>
          <span class="pg-title">Round ${levelIndex + 1} / ${gameData.length} · ⭐ <span id="pg-score">${score}</span></span>
        </div>
        <div class="pg-instr">
          <span>${r.instruction}</span>
          <button class="listen-btn" id="pg-listen" title="Listen">🔊</button>
        </div>
        <div class="pg-paragraph">${slotsHTML}</div>
        <div class="pg-pool" id="pg-pool"></div>
      </div>
    `;

    document.getElementById('pg-listen').addEventListener('click', () => speak(r.instruction));
    const pool = document.getElementById('pg-pool');

    poolOrder.forEach(idx => {
      const text = r.sentences[idx];
      const card = document.createElement('div');
      card.className = 'pg-card';
      card.innerHTML = `<span class="pg-card-text">${text}</span><button class="speak-btn" title="Listen">🔊</button>`;

      // Listen button: speaks only, does not place the card
      card.querySelector('.speak-btn').addEventListener('click', e => {
        e.stopPropagation();
        speak(text);
      });

      card.addEventListener('click', e => {
        if (card.classList.contains('used')) return;

        if (idx === builtCount) {
          // Correct: place the sentence in the next slot
          window.GameHub.playSound('correct');
          window.GameHub.triggerVFX(e.clientX, e.clientY);

          const slot = document.getElementById(`slot-content-${builtCount}`);
          const placed = document.createElement('div');
          placed.className = 'pg-placed';
          placed.innerHTML = `<span>${text}</span><button class="speak-btn small" title="Listen">🔊</button>`;
          placed.querySelector('.speak-btn').addEventListener('click', ev => {
            ev.stopPropagation();
            speak(text);
          });
          slot.appendChild(placed);
          slot.parentElement.classList.add('filled');

          card.classList.add('used');
          builtCount++;
          addScore(10);

          if (builtCount === n) setTimeout(nextRound, 1000);
        } else {
          // Wrong sentence: a mistake, gentle bounce back
          mistakes[levelIndex]++;
          tracker()?.mistake(levelIndex + 1);
          window.GameHub.playSound('wrong');
          card.classList.add('bounce-anim');
          setTimeout(() => card.classList.remove('bounce-anim'), 400);
        }
      });

      pool.appendChild(card);
    });

    speak(r.instruction);
  }

  renderLevel();
  window.nextRound = nextRound;
};