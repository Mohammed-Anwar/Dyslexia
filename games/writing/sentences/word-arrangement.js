// Writing > Sentences > Word arrangement (drag & drop)
window.initGame = function (stageId) {
  const stage = document.getElementById(stageId);

  // ===================== DATABASE =====================
  // One object per level (15 levels, 3 phases)
  // instruction : shown on screen AND spoken with TTS
  // words       : the sentence in its CORRECT order (index 0 = first slot)
  const gameData = [
    { instruction: "Drag the words into the boxes to make a sentence.", words: ["I", "like", "apples."] },
    { instruction: "Put the words in the right order. Start with the first box.", words: ["He", "is", "tall."] },
    { instruction: "Start with the name. Then put the words in order.", words: ["Ali", "plays", "tennis."] },
    { instruction: "Put the words in order. Start with the capital letter.", words: ["She", "reads", "books."] },
    { instruction: "Drag each word into the box where it belongs.", words: ["We", "are", "happy."] },

    { instruction: "Put the words in order. Think about who the sentence is about.", words: ["The", "cat", "is", "sleeping."] },
    { instruction: "Put the words in order. Start with the word I.", words: ["I", "have", "big", "eyes."] },
    { instruction: "Put the words in order. Start with the word This.", words: ["This", "is", "my", "bag."] },
    { instruction: "Put the words in order. Start with the word He.", words: ["He", "is", "my", "brother."] },
    { instruction: "Put the words in order. Start with the word I.", words: ["I", "eat", "healthy", "food."] },

    { instruction: "Build the sentence. Think about who she is.", words: ["She", "is", "my", "best", "friend."] },
    { instruction: "Build the question. Remember the question mark at the end.", words: ["What", "is", "your", "favorite", "color?"] },
    { instruction: "Build the sentence. Think about where you live.", words: ["I", "live", "in", "a", "house."] },
    { instruction: "Build the sentence. Think about who does the work.", words: ["Farmers", "grow", "rice", "in", "Egypt."] },
    { instruction: "Build the question. It starts with a helping word.", words: ["Do", "you", "like", "ice", "cream?"] }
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

  let drag = null; // the card currently being dragged

  function speak(text) {
    if (window.GameHub && typeof window.GameHub.speak === 'function') window.GameHub.speak(text, 'en-US');
  }

  function addScore(points) {
    score += points;
    const el = document.getElementById('wa-score');
    if (el) el.textContent = score;
  }

  function nextRound() {
    if (levelIndex >= gameData.length - 1) {
      tracker()?.finish();
      window.GameHub.showComplete("Sentence Builder!", `You arranged every sentence! Score: ${score}`);
    } else {
      tracker()?.flush();
      levelIndex++;
      renderLevel();
    }
  }

  function renderLevel() {
    const r = gameData[levelIndex];
    const poolWords = [...r.words].reverse(); // fixed order, no randomness
    tracker()?.setCurrentRound(levelIndex + 1);

    stage.innerHTML = `
      <style>
        .wa-wrap { display: flex; flex-direction: column; align-items: center; gap: 26px; padding: 30px; width: 100%; user-select: none; -webkit-user-select: none; }
        .wa-header { font-weight: 700; color: var(--text-muted); }
        .wa-instr { display: flex; align-items: center; gap: 10px; font-weight: 700; color: var(--text-dark); font-size: 1.1rem; text-align: center; }
        .listen-btn { background: white; border: 2px solid var(--primary-blue); border-radius: 50%; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 1.1rem; flex-shrink: 0; }
        .listen-btn:hover { background: var(--primary-blue); color: white; }
        .wa-line { width: min(600px, 95%); min-height: 80px; border: 3px dashed var(--primary-blue); border-radius: 16px; background-color: rgba(74, 144, 226, 0.05); display: flex; gap: 12px; align-items: center; justify-content: center; flex-wrap: wrap; padding: 12px; }
        .wa-slot { width: 110px; height: 55px; border: 2px dashed #CBD5E0; border-radius: 12px; background: white; display: flex; align-items: center; justify-content: center; transition: all 0.2s ease; }
        .wa-slot:empty { background: repeating-linear-gradient(45deg, #f8fafc, #f8fafc 10px, #ffffff 10px, #ffffff 20px); }
        .wa-pool { display: flex; gap: 15px; flex-wrap: wrap; justify-content: center; max-width: 600px; min-height: 70px; padding: 15px; background: var(--card-bg); border-radius: 16px; }
        .wa-card { padding: 12px 24px; border-radius: 14px; background: white; border: 3px solid var(--primary-green); color: var(--primary-green); font-weight: 800; font-size: 1.25rem; cursor: grab; touch-action: none; box-shadow: 0 4px 6px rgba(0,0,0,0.05); text-align: center; }
        .wa-card.dragging { cursor: grabbing; box-shadow: 0 8px 15px rgba(0,0,0,0.15); }
        .wa-card.locked { border-color: var(--primary-blue); color: white; background: var(--primary-blue); cursor: default; box-shadow: none; animation: popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
        @keyframes popIn { 0% { transform: scale(0.8); } 100% { transform: scale(1); } }
        @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-8px); } 75% { transform: translateX(8px); } }
        .wa-card.shake { animation: shake 0.4s ease-in-out; border-color: #E53E3E; color: #E53E3E; }
      </style>
      <div class="wa-wrap">
        <div class="wa-header">Round ${levelIndex + 1} / ${gameData.length} · ⭐ <span id="wa-score">${score}</span></div>
        <div class="wa-instr">
          <span>${r.instruction}</span>
          <button class="listen-btn" id="wa-listen" title="Listen">🔊</button>
        </div>
        <div class="wa-line" id="wa-line"></div>
        <div class="wa-pool" id="wa-pool"></div>
      </div>
    `;

    document.getElementById('wa-listen').addEventListener('click', () => speak(r.instruction));

    const line = document.getElementById('wa-line');
    r.words.forEach((_, i) => {
      const slot = document.createElement('div');
      slot.className = 'wa-slot';
      slot.dataset.index = i;
      line.appendChild(slot);
    });

    const pool = document.getElementById('wa-pool');
    poolWords.forEach(word => {
      const card = document.createElement('div');
      card.className = 'wa-card';
      card.textContent = word;
      card.dataset.word = word;
      card.addEventListener('pointerdown', onPointerDown);
      pool.appendChild(card);
    });

    speak(r.instruction);
  }

  // ---------- Drag & drop (pointer events: mouse, touch and pen) ----------
  function onPointerDown(e) {
    const card = e.currentTarget;
    if (drag || card.classList.contains('locked')) return;
    e.preventDefault();

    const rect = card.getBoundingClientRect();
    const home = card.parentElement;
    const next = card.nextSibling;

    // Move to body first, THEN capture the pointer (moving a captured node drops the capture)
    Object.assign(card.style, {
      position: 'fixed', left: rect.left + 'px', top: rect.top + 'px',
      width: rect.width + 'px', zIndex: '1000', margin: '0'
    });
    card.classList.add('dragging');
    document.body.appendChild(card);
    card.setPointerCapture(e.pointerId);

    drag = { card, home, next, id: e.pointerId, dx: e.clientX - rect.left, dy: e.clientY - rect.top };
    card.addEventListener('pointermove', onPointerMove);
    card.addEventListener('pointerup', onPointerUp);
    card.addEventListener('pointercancel', onPointerUp);
  }

  function onPointerMove(e) {
    if (!drag) return;
    drag.card.style.left = (e.clientX - drag.dx) + 'px';
    drag.card.style.top = (e.clientY - drag.dy) + 'px';
  }

  function onPointerUp(e) {
    if (!drag) return;
    const { card, home, next, id } = drag;
    drag = null;

    card.removeEventListener('pointermove', onPointerMove);
    card.removeEventListener('pointerup', onPointerUp);
    card.removeEventListener('pointercancel', onPointerUp);
    try { card.releasePointerCapture(id); } catch (_) { /* already released */ }

    // Look underneath the card (hide it first so it doesn't block the lookup)
    card.style.visibility = 'hidden';
    const below = document.elementFromPoint(e.clientX, e.clientY);
    card.style.visibility = '';
    const slot = below ? below.closest('.wa-slot') : null;

    // Dropped in empty space or on a filled slot: send back, not a mistake
    if (!slot || slot.firstChild) return sendBack(card, home, next, false);

    const slotIndex = Number(slot.dataset.index);
    const expected = gameData[levelIndex].words[slotIndex];

    if (card.dataset.word === expected) {
      window.GameHub.playSound('correct');
      window.GameHub.triggerVFX(e.clientX, e.clientY);
      addScore(10);
      card.style.cssText = '';
      card.classList.remove('dragging');
      card.classList.add('locked');
      slot.appendChild(card);

      const lockedCount = document.querySelectorAll('#wa-line .wa-card.locked').length;
      if (lockedCount === gameData[levelIndex].words.length) setTimeout(nextRound, 800);
    } else {
      mistakes[levelIndex]++;
      tracker()?.mistake(levelIndex + 1);
      window.GameHub.playSound('wrong');
      sendBack(card, home, next, true);
    }
  }

  function sendBack(card, home, next, shake) {
    card.style.cssText = '';
    card.classList.remove('dragging');
    home.insertBefore(card, next && next.parentNode === home ? next : null);
    if (shake) {
      card.classList.add('shake');
      setTimeout(() => card.classList.remove('shake'), 400);
    }
  }

  renderLevel();
  window.nextRound = nextRound;
};