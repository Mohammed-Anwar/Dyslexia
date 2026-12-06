/**
Game: Sound Tap (Pronunciation)
File: games/recognition/pronunciation.js  (was read_d1_g8.js)
Logic: Tap the letter to hear its sound, then tap the picture that starts with that sound.
Mistake: a wrong picture tap. Only counted until the level is solved.
Score: 10 points per solved level, minus 2 points per mistake on that level.
*/
(function() {
  const totalLevels = 15;
  const POINTS_PER_LEVEL = 10;
  const MISTAKE_PENALTY = 2;

  let levelIndex = 0;
  let currentStage = null;
  let mistakes = new Array(totalLevels).fill(0);   // mistakes[level] = wrong taps on that level
  let solved = new Array(totalLevels).fill(false);
  let soundPlayed = false;
  let answered = false;
  let lastSpoken = "";
  let trackingFinished = false;  // finish() and the completion popup run only once per session
  const tracker = () => (window.GameHub && window.GameHub.tracking) || null;

  const gameData = [
    { letter: "S", phoneme: "sssss as in snake", instruction: "Tap the letter S to hear its sound, then tap the picture that starts with that sound.", options: [{ icon: "🐍", correct: true }, { icon: "🍎", correct: false }] },
    { letter: "A", phoneme: "ah as in apple", instruction: "Tap the letter A to hear its sound, then tap the picture that starts with that sound.", options: [{ icon: "🚗", correct: false }, { icon: "🍎", correct: true }] },
    { letter: "T", phoneme: "ttt as in tiger", instruction: "Tap the letter T to hear its sound, then tap the picture that starts with that sound.", options: [{ icon: "🐯", correct: true }, { icon: "🍦", correct: false }] },
    { letter: "P", phoneme: "ppp as in pizza", instruction: "Tap the letter P to hear its sound, then tap the picture that starts with that sound.", options: [{ icon: "🎈", correct: false }, { icon: "🍕", correct: true }] },
    { letter: "M", phoneme: "mmm as in monkey", instruction: "Tap the letter M to hear its sound, then tap the picture that starts with that sound.", options: [{ icon: "🐒", correct: true }, { icon: "🌙", correct: false }] },
    { letter: "D", phoneme: "d. d. d. duh", instruction: "Tap the letter D to hear its sound, then tap the picture that starts with that sound.", options: [{ icon: "🍭", correct: false }, { icon: "🐕", correct: true }] },
    { letter: "G", phoneme: "goh goh goh goh", instruction: "Tap the letter G to hear its sound, then tap the picture that starts with that sound.", options: [{ icon: "🐐", correct: true }, { icon: "🍇", correct: false }] },
    { letter: "B", phoneme: "b. b. b. buh", instruction: "Tap the letter B to hear its sound, then tap the picture that starts with that sound.", options: [{ icon: "🍌", correct: false }, { icon: "⚽", correct: true }] },
    { letter: "R", phoneme: "rrrr", instruction: "Tap the letter R to hear its sound, then tap the picture that starts with that sound.", options: [{ icon: "🐇", correct: true }, { icon: "🚀", correct: false }] },
    { letter: "H", phoneme: "huh, huh", instruction: "Tap the letter H to hear its sound, then tap the picture that starts with that sound.", options: [{ icon: "🚗", correct: false }, { icon: "👒", correct: true }] },
    { letter: "O", phoneme: "Oh", instruction: "Tap the letter O to hear its sound, then tap the picture that starts with that sound.", options: [{ icon: "🐙", correct: true }, { icon: "🐱", correct: false }] },
    { letter: "C", phoneme: "ka", instruction: "Tap the letter C to hear its sound, then tap the picture that starts with that sound.", options: [{ icon: "🐕", correct: false }, { icon: "🐱", correct: true }] },
    { letter: "K", phoneme: "Kay", instruction: "Tap the letter K to hear its sound, then tap the picture that starts with that sound.", options: [{ icon: "🪁", correct: true }, { icon: "🍎", correct: false }] },
    { letter: "E", phoneme: "Ee", instruction: "Tap the letter E to hear its sound, then tap the picture that starts with that sound.", options: [{ icon: "🎈", correct: false }, { icon: "🥚", correct: true }] },
    { letter: "U", phoneme: "Ah", instruction: "Tap the letter U to hear its sound, then tap the picture that starts with that sound.", options: [{ icon: "☂️", correct: true }, { icon: "🐟", correct: false }] }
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
      window.GameHub.showComplete("Phonics Pro!", `Great job! Score: ${totalScore()}/${totalLevels * POINTS_PER_LEVEL}`);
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

  function playPhoneme(text) {
    say(text);
    soundPlayed = true;
    const grid = document.getElementById('options-grid');
    const card = document.getElementById('letter-card');
    if (grid) grid.classList.remove('disabled');
    if (card) card.classList.add('heard');
  }

  function renderLevel(stage) {
    tracker()?.setCurrentRound(levelIndex + 1);
    const data = gameData[levelIndex];
    soundPlayed = false;
    answered = false;

    stage.innerHTML = `
      <style>
        .game-wrapper {
          display: flex; flex-direction: column; align-items: center; gap: 20px;
          width: 100%; max-width: 500px; margin: 0 auto; padding: 20px;
          font-family: system-ui, -apple-system, sans-serif;
        }
        .status-row { display: flex; width: 100%; justify-content: space-between; align-items: center; gap: 10px; }
        .instruction { font-size: 1.2rem; font-weight: 700; color: #2D3748; text-align: center; line-height: 1.4; }
        .letter-card {
          width: 140px; height: 140px; background: #4A90E2; color: white; font-size: 5rem;
          font-weight: 900; display: flex; align-items: center; justify-content: center;
          border-radius: 24px; cursor: pointer; box-shadow: 0 10px 20px rgba(74, 144, 226, 0.3);
          transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); border: 5px solid white;
        }
        .letter-card:active { transform: scale(0.95); }
        .letter-card.heard { background: #48BB78; box-shadow: 0 10px 20px rgba(72, 187, 120, 0.3); }
        .options-grid { display: flex; gap: 25px; transition: all 0.4s ease; }
        .options-grid.disabled { opacity: 0.2; pointer-events: none; filter: grayscale(1); transform: translateY(10px); }
        .option-item {
          width: 150px; height: 150px; background: white; border: 4px solid #E2E8F0; border-radius: 28px;
          display: flex; align-items: center; justify-content: center; font-size: 4.5rem; cursor: pointer;
          transition: all 0.2s ease; box-shadow: 0 4px 6px rgba(0,0,0,0.05);
        }
        .option-item:hover { border-color: #4A90E2; transform: translateY(-8px); box-shadow: 0 12px 20px rgba(0,0,0,0.1); }
        .level-indicator {
          font-size: 14px; font-weight: bold; color: #4A5568; background: #EDF2F7; padding: 8px 20px; border-radius: 30px;
        }
        .listen-btn {
          font-size: 14px; font-weight: bold; color: white; background: #4A90E2; border: none;
          padding: 8px 18px; border-radius: 30px; cursor: pointer; box-shadow: 0 3px 0 #2b6cb0;
        }
        .listen-btn:active { transform: translateY(2px); box-shadow: none; }
      </style>
      <div class="game-wrapper">
        <div class="status-row">
          <div class="level-indicator">Level ${levelIndex + 1} / ${totalLevels}</div>
          <button id="listen-btn" class="listen-btn">🔊 Listen</button>
        </div>
        <div class="instruction">${data.instruction}</div>
        <div id="letter-card" class="letter-card"><div>${data.letter}</div></div>
        <div id="options-grid" class="options-grid disabled">
          ${data.options.map(opt => `<div class="option-item gemoji" data-correct="${opt.correct}">${opt.icon}</div>`).join('')}
        </div>
      </div>
    `;

    document.getElementById('letter-card').onclick = () => playPhoneme(data.phoneme);
    document.getElementById('listen-btn').onclick = () => { if (lastSpoken) say(lastSpoken); };

    stage.querySelectorAll('.option-item').forEach(item => {
      item.onclick = (e) => {
        if (!soundPlayed || answered) return;
        if (item.dataset.correct === "true") {
          answered = true;
          solved[levelIndex] = true;
          item.style.background = "#C6F6D5";
          item.style.borderColor = "#48BB78";
          if (window.GameHub) {
            window.GameHub.triggerVFX(e.clientX, e.clientY);
            window.GameHub.playSound('correct');
          }
          setTimeout(() => nextRound(), 1000);
        } else {
          recordMistake();
          item.style.background = "#FFF5F5";
          item.style.borderColor = "#F56565";
          item.animate([
            { transform: 'translateX(-5px)' },
            { transform: 'translateX(5px)' },
            { transform: 'translateX(0)' }
          ], { duration: 200, iterations: 2 });
          setTimeout(() => {
            if (!answered) {
              item.style.background = "white";
              item.style.borderColor = "#E2E8F0";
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
