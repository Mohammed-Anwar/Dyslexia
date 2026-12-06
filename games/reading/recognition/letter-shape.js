/**
Game: Spotlight (Letter shape in a word)
File: games/recognition/letter-shape.js  (was read_d1_g6.js, Spotlight)
Logic: Find every instance of the target letter in the word and tap it.
Mistake: a wrong letter tap. Only counted until the level is solved.
Score: 10 points per solved level, minus 2 points per mistake on that level.
*/
(function() {
  const totalLevels = 15;
  const POINTS_PER_LEVEL = 10;
  const MISTAKE_PENALTY = 2;

  let levelIndex = 0;
  let currentStage = null;
  let mistakes = new Array(totalLevels).fill(0);
  let solved = new Array(totalLevels).fill(false);
  let answered = false;
  let lastSpoken = "";
  let trackingFinished = false;  // finish() and the completion popup run only once per session
  const tracker = () => (window.GameHub && window.GameHub.tracking) || null;

  const gameData = [
    { word: "BREAD", target: "R", instruction: "Find every R in the word BREAD." },
    { word: "PLANT", target: "A", instruction: "Find every A in the word PLANT." },
    { word: "CLOCK", target: "O", instruction: "Find every O in the word CLOCK." },
    { word: "LEMON", target: "M", instruction: "Find every M in the word LEMON." },
    { word: "JUMP", target: "U", instruction: "Find every U in the word JUMP." },
    { word: "banana", target: "b", instruction: "Find every small b in the word banana." },
    { word: "pepper", target: "r", instruction: "Find every small r in the word pepper." },
    { word: "queue", target: "q", instruction: "Find every small q in the word queue." },
    { word: "assess", target: "a", instruction: "Find every small a in the word assess." },
    { word: "scissors", target: "o", instruction: "Find every small o in the word scissors." },
    { word: "minimum", target: "n", instruction: "Find every small n in the word minimum." },
    { word: "bedbound", target: "d", instruction: "Find every small d in the word bedbound." },
    { word: "pipsqueak", target: "q", instruction: "Find every small q in the word pipsqueak." },
    { word: "assassins", target: "n", instruction: "Find every small n in the word assassins." },
    { word: "illuminate", target: "u", instruction: "Find every small u in the word illuminate." }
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
      window.GameHub.showComplete("Letter Detective!", `You found all the letters! Score: ${totalScore()}/${totalLevels * POINTS_PER_LEVEL}`);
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

  function renderLevel(stage) {
    tracker()?.setCurrentRound(levelIndex + 1);
    const data = gameData[levelIndex];
    const wordArr = data.word.split('');
    answered = false;

    stage.innerHTML = `
      <style>
        .game-wrapper {
          display: flex; flex-direction: column; align-items: center; gap: 30px;
          width: 100%; max-width: 600px; margin: 0 auto; padding: 20px;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; animation: fadeIn 0.5s ease;
        }
        .status-row { display: flex; width: 100%; justify-content: space-between; align-items: center; gap: 10px; }
        .instruction-text { font-size: 1.5rem; color: #2D3748; font-weight: 700; text-align: center; line-height: 1.4; }
        .target-display {
          background: #FFF5F5; border: 3px solid #F56565; color: #C53030; font-size: 3rem;
          font-weight: 900; width: 80px; height: 80px; display: flex; align-items: center;
          justify-content: center; border-radius: 15px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        }
        .word-container { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
        .letter-box {
          font-size: 2.5rem; font-weight: 700; color: #4A5568; background: #EDF2F7;
          width: 65px; height: 80px; display: flex; align-items: center; justify-content: center;
          border-radius: 10px; cursor: pointer; transition: all 0.2s ease; user-select: none; border: 2px solid transparent;
        }
        .letter-box:hover { background: #E2E8F0; transform: translateY(-2px); }
        .level-indicator {
          font-size: 14px; font-weight: bold; color: #718096; background: #EDF2F7; padding: 6px 16px; border-radius: 20px;
        }
        .listen-btn {
          font-size: 14px; font-weight: bold; color: white; background: #4A90E2; border: none;
          padding: 8px 18px; border-radius: 30px; cursor: pointer; box-shadow: 0 3px 0 #2b6cb0;
        }
        .listen-btn:active { transform: translateY(2px); box-shadow: none; }
        .spotlight-active {
          background: #F56565 !important; color: white !important; border-color: #C53030 !important;
          box-shadow: 0 0 15px rgba(245, 101, 101, 0.6);
        }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      </style>
      <div class="game-wrapper">
        <div class="status-row">
          <div class="level-indicator">Level ${levelIndex + 1} / ${totalLevels}</div>
          <button id="listen-btn" class="listen-btn">🔊 Listen</button>
        </div>
        <div class="instruction-text">${data.instruction}</div>
        <div class="target-display">${data.target}</div>
        <div class="word-container" id="word-container">
          ${wordArr.map((char, index) => `
            <div class="letter-box" data-char="${char}" data-index="${index}">${char}</div>
          `).join('')}
        </div>
      </div>
    `;

    document.getElementById('listen-btn').onclick = () => { if (lastSpoken) say(lastSpoken); };

    const letterBoxes = stage.querySelectorAll('.letter-box');
    let foundCount = 0;
    const totalTargets = wordArr.filter(c => c === data.target).length;

    letterBoxes.forEach(box => {
      box.onclick = (e) => {
        if (answered || box.classList.contains('spotlight-active')) return;
        if (box.dataset.char === data.target) {
          box.classList.add('spotlight-active');
          foundCount++;
          if (window.GameHub) {
            window.GameHub.triggerVFX(e.clientX, e.clientY);
            window.GameHub.playSound('correct');
          }
          if (foundCount === totalTargets) {
            answered = true;
            solved[levelIndex] = true;
            setTimeout(() => nextRound(), 1000);
          }
        } else {
          recordMistake();
          box.style.background = "#FFF5F5";
          box.style.borderColor = "#F56565";
          setTimeout(() => {
            if (!box.classList.contains('spotlight-active')) {
              box.style.background = "#EDF2F7";
              box.style.borderColor = "transparent";
            }
          }, 400);
        }
      };
    });

    say(data.instruction);
  }

  window.nextRound = nextRound;
  window.previousRound = previousRound;
})();
