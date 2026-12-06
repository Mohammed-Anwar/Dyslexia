/**
Game: Sound Sort (Similar sounds)
File: games/recognition/similar-sounds.js  (was read_d1_g9.js)
Logic: Press the sound button, then tap the picture that matches the sound you heard.
Mistake: a wrong picture tap. Only counted until the level is solved.
Score: 10 points per solved level, minus 2 points per mistake on that level.
Note: the target picture is always in a fixed position (alternating left/right) instead of random.
*/
(function() {
  const totalLevels = 15;
  const POINTS_PER_LEVEL = 10;
  const MISTAKE_PENALTY = 2;

  let levelIndex = 0;
  let currentStage = null;
  let mistakes = new Array(totalLevels).fill(0);
  let solved = new Array(totalLevels).fill(false);
  let soundPlayed = false;
  let answered = false;
  let lastSpoken = "";
  let trackingFinished = false;  // finish() and the completion popup run only once per session
  const tracker = () => (window.GameHub && window.GameHub.tracking) || null;

  const gameData = [
    { target: { word: "Bear", emoji: "🐻" }, distractor: { word: "Pear", emoji: "🍐" }, targetFirst: true, audio: "Find the Bear", mode: "word", instruction: "Listen to the word, then tap the picture of the bear." },
    { target: { word: "Buy", emoji: "💰" }, distractor: { word: "Pie", emoji: "🥧" }, targetFirst: false, audio: "Select Buy", mode: "word", instruction: "Listen to the word, then tap the picture of the money bag." },
    { target: { word: "Pin", emoji: "📌" }, distractor: { word: "Bin", emoji: "🗑️" }, targetFirst: true, audio: "p, p, p, as in Pin", mode: "phoneme", instruction: "Listen to the sound, then tap the picture that starts with that sound." },
    { target: { word: "Big", emoji: "🐘" }, distractor: { word: "Pig", emoji: "🐷" }, targetFirst: false, audio: "Select Big", mode: "word", instruction: "Listen to the word, then tap the picture of the big elephant." },
    { target: { word: "Town", emoji: "🏘️" }, distractor: { word: "Down", emoji: "⬇️" }, targetFirst: true, audio: "Select Town", mode: "word", instruction: "Listen to the word, then tap the picture of the town." },
    { target: { word: "Dime", emoji: "🪙" }, distractor: { word: "Time", emoji: "⏰" }, targetFirst: false, audio: "d, d, d, as in Dime", mode: "phoneme", instruction: "Listen to the sound, then tap the picture that starts with that sound." },
    { target: { word: "To", emoji: "➡️" }, distractor: { word: "Do", emoji: "✅" }, targetFirst: true, audio: "Find To", mode: "word", instruction: "Listen to the word, then tap the picture of the right arrow." },
    { target: { word: "Tie", emoji: "👔" }, distractor: { word: "Die", emoji: "🎲" }, targetFirst: false, audio: "Find the Tie", mode: "word", instruction: "Listen to the word, then tap the picture of the tie." },
    { target: { word: "Van", emoji: "🚐" }, distractor: { word: "Fan", emoji: "🌬️" }, targetFirst: true, audio: "v, v, v, as in Van", mode: "phoneme", instruction: "Listen to the sound, then tap the picture that starts with that sound." },
    { target: { word: "Fast", emoji: "🏃" }, distractor: { word: "Vast", emoji: "🌌" }, targetFirst: false, audio: "Find Fast", mode: "word", instruction: "Listen to the word, then tap the picture of the running person." },
    { target: { word: "Live", emoji: "📡" }, distractor: { word: "Life", emoji: "❤️" }, targetFirst: true, audio: "Select Live", mode: "word", instruction: "Listen to the word, then tap the picture of the satellite antenna." },
    { target: { word: "Chip", emoji: "🍟" }, distractor: { word: "Ship", emoji: "🚢" }, targetFirst: false, audio: "ch, ch, ch, as in Chip", mode: "phoneme", instruction: "Listen to the sound, then tap the picture that starts with that sound." },
    { target: { word: "Goat", emoji: "🐐" }, distractor: { word: "Coat", emoji: "🧥" }, targetFirst: true, audio: "Find the Goat", mode: "word", instruction: "Listen to the word, then tap the picture of the goat." },
    { target: { word: "Map", emoji: "🗺️" }, distractor: { word: "Nap", emoji: "😴" }, targetFirst: false, audio: "Find the Map", mode: "word", instruction: "Listen to the word, then tap the picture of the map." },
    { target: { word: "Wing", emoji: "🪽" }, distractor: { word: "Ring", emoji: "💍" }, targetFirst: true, audio: "w, w, w, as in Wing", mode: "phoneme", instruction: "Listen to the sound, then tap the picture that starts with that sound." }
  ];

  function say(text) {
    lastSpoken = text;
    if (window.GameHub && typeof window.GameHub.speak === 'function') {
      window.GameHub.speak(text, 'en-US');
    }
  }

  function totalScore() {
    let score = 0;
    for (let i = 0; i < totalLevels; i++) {
      if (solved[i]) score += Math.max(0, POINTS_PER_LEVEL - MISTAKE_PENALTY * mistakes[i]);
    }
    return score;
  }

  function recordMistake() {
    if (!solved[levelIndex]) {
      mistakes[levelIndex]++;
      tracker()?.mistake(levelIndex + 1);
    }
    if (window.GameHub) window.GameHub.playSound('wrong');
  }

  window.getGameResult = () => ({ mistakes: mistakes.slice(), score: totalScore() });

  window.initGame = function(containerId) {
    currentStage = document.getElementById(containerId);
    if (!currentStage) return;
    levelIndex = 0;
    mistakes = new Array(totalLevels).fill(0);
    solved = new Array(totalLevels).fill(false);
    trackingFinished = false;
    tracker()?.start({
      gameCode: currentStage.dataset.gameCode || window.GAME_CONTEXT?.gameCode,
      roundCount: totalLevels,
      gameVersion: Number(currentStage.dataset.gameVersion || window.GAME_CONTEXT?.gameVersion || 1)
    });
    renderLevel(currentStage);
  };

  function finishGame() {
    if (trackingFinished) return;
    trackingFinished = true;
    tracker()?.finish();
    if (window.GameHub?.showComplete) {
      window.GameHub.showComplete("Sound Expert!", `You sorted all the sounds! Score: ${totalScore()}/${totalLevels * POINTS_PER_LEVEL}`);
    }
  }

  function nextRound() {
    if (levelIndex < gameData.length - 1) {
      tracker()?.flush();
      levelIndex++;
      renderLevel(currentStage);
    } else {
      finishGame();
    }
  }

  function previousRound() {
    if (levelIndex > 0) {
      levelIndex--;
      renderLevel(currentStage);
    }
  }

  function playSound(text) {
    say(text);
    soundPlayed = true;
    const buckets = document.getElementById('buckets-container');
    if (buckets) buckets.classList.remove('disabled');
  }

  function renderLevel(stage) {
    tracker()?.setCurrentRound(levelIndex + 1);
    const data = gameData[levelIndex];
    soundPlayed = false;
    answered = false;

    const ordered = data.targetFirst
      ? [{ ...data.target, isTarget: true }, { ...data.distractor, isTarget: false }]
      : [{ ...data.distractor, isTarget: false }, { ...data.target, isTarget: true }];

    stage.innerHTML = `
      <style>
        .sort-wrapper {
          display: flex; flex-direction: column; align-items: center; gap: 30px;
          width: 100%; max-width: 600px; margin: 0 auto; padding: 20px;
          font-family: 'Segoe UI', Tahoma, sans-serif;
        }
        .status-row { display: flex; width: 100%; justify-content: space-between; align-items: center; gap: 10px; }
        .instruction { font-size: 1.3rem; font-weight: 700; color: #2D3748; text-align: center; line-height: 1.4; }
        .sound-trigger {
          width: 120px; height: 120px; background: #667EEA; border-radius: 50%;
          display: flex; align-items: center; justify-content: center; font-size: 4rem;
          color: white; cursor: pointer; box-shadow: 0 10px 20px rgba(102, 126, 234, 0.4);
          transition: all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275); border: 6px solid white;
        }
        .sound-trigger:hover { transform: scale(1.1); background: #5A67D8; }
        .buckets-container {
          display: flex; gap: 30px; width: 100%; justify-content: center; transition: opacity 0.3s ease;
        }
        .buckets-container.disabled { opacity: 0.2; pointer-events: none; filter: grayscale(1); }
        .bucket {
          width: 170px; height: 190px; background: white; border: 4px dashed #CBD5E0;
          border-radius: 24px; display: flex; flex-direction: column; align-items: center;
          justify-content: center; gap: 8px; color: #4A5568; cursor: pointer; transition: all 0.3s ease; padding: 10px;
        }
        .bucket .bucket-emoji { font-size: 4rem; line-height: 1; }
        .bucket .bucket-word { font-size: 1.4rem; font-weight: 800; }
        .bucket:hover { background: #F7FAFC; border-color: #4299E1; transform: translateY(-8px); }
        .level-indicator {
          font-size: 14px; font-weight: bold; color: #4A5568; background: #EDF2F7; padding: 8px 20px; border-radius: 30px;
        }
        .listen-btn {
          font-size: 14px; font-weight: bold; color: white; background: #4A90E2; border: none;
          padding: 8px 18px; border-radius: 30px; cursor: pointer; box-shadow: 0 3px 0 #2b6cb0;
        }
        .listen-btn:active { transform: translateY(2px); box-shadow: none; }
      </style>
      <div class="sort-wrapper">
        <div class="status-row">
          <div class="level-indicator">Level ${levelIndex + 1} / ${totalLevels}</div>
          <button id="listen-btn" class="listen-btn">🔊 Listen</button>
        </div>
        <div class="instruction">${data.instruction}</div>
        <div class="sound-trigger" id="play-sound-btn">🔊</div>
        <div class="buckets-container disabled" id="buckets-container">
          ${ordered.map(opt => `
            <div class="bucket" data-target="${opt.isTarget}">
              <div class="bucket-emoji gemoji">${opt.emoji}</div>
              <div class="bucket-word">${opt.word}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    document.getElementById('play-sound-btn').onclick = () => playSound(data.audio);
    document.getElementById('listen-btn').onclick = () => { if (lastSpoken) say(lastSpoken); };

    stage.querySelectorAll('.bucket').forEach(btn => {
      btn.onclick = (e) => {
        if (!soundPlayed || answered) return;
        if (btn.dataset.target === "true") {
          answered = true;
          solved[levelIndex] = true;
          btn.style.background = "#C6F6D5";
          btn.style.borderColor = "#48BB78";
          if (window.GameHub) {
            window.GameHub.triggerVFX(e.clientX, e.clientY);
            window.GameHub.playSound('correct');
          }
          setTimeout(() => nextRound(), 1000);
        } else {
          recordMistake();
          btn.style.background = "#FFF5F5";
          btn.style.borderColor = "#F56565";
          setTimeout(() => {
            if (!answered) {
              btn.style.background = "white";
              btn.style.borderColor = "#CBD5E0";
            }
          }, 500);
        }
      };
    });

    say(data.instruction);
  }

  window.nextRound = nextRound;
  window.previousRound = previousRound;
})();
