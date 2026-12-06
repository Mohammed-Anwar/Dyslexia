/**
Game: Sound Train (Sound position: start, middle, end)
File: games/recognition/letter-order.js  (was read_d1_g6.js, Sound Train)
Logic: Tap the picture to hear the word. Then tap the train car where the target sound is.
Mistake: a wrong train-car tap. Only counted until the level is solved.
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

  // pos: 0 = start, 1 = middle, 2 = end
  const gameData = [
    { word: "bus", emoji: "🚌", sound: "b", pos: 0, instruction: "Listen to the word. Where do you hear the sound B: at the start, the middle, or the end?" },
    { word: "dog", emoji: "🐶", sound: "d", pos: 0, instruction: "Listen to the word. Where do you hear the sound D: at the start, the middle, or the end?" },
    { word: "map", emoji: "🗺️", sound: "m", pos: 0, instruction: "Listen to the word. Where do you hear the sound M: at the start, the middle, or the end?" },
    { word: "sun", emoji: "☀️", sound: "s", pos: 0, instruction: "Listen to the word. Where do you hear the sound S: at the start, the middle, or the end?" },
    { word: "bed", emoji: "🛏️", sound: "d", pos: 2, instruction: "Listen to the word. Where do you hear the sound D: at the start, the middle, or the end?" },
    { word: "box", emoji: "📦", sound: "x", pos: 2, instruction: "Listen to the word. Where do you hear the sound X: at the start, the middle, or the end?" },
    { word: "lip", emoji: "👄", sound: "p", pos: 2, instruction: "Listen to the word. Where do you hear the sound P: at the start, the middle, or the end?" },
    { word: "hen", emoji: "🐔", sound: "e", pos: 1, instruction: "Listen to the word. Where do you hear the sound E: at the start, the middle, or the end?" },
    { word: "cup", emoji: "☕", sound: "u", pos: 1, instruction: "Listen to the word. Where do you hear the sound U: at the start, the middle, or the end?" },
    { word: "six", emoji: "6️⃣", sound: "i", pos: 1, instruction: "Listen to the word. Where do you hear the sound I: at the start, the middle, or the end?" },
    { word: "frog", emoji: "🐸", sound: "f", pos: 0, instruction: "Listen to the word. Where do you hear the sound F: at the start, the middle, or the end?" },
    { word: "clock", emoji: "🕒", sound: "c", pos: 0, instruction: "Listen to the word. Where do you hear the sound C: at the start, the middle, or the end?" },
    { word: "snake", emoji: "🐍", sound: "s", pos: 0, instruction: "Listen to the word. Where do you hear the sound S: at the start, the middle, or the end?" },
    { word: "ship", emoji: "🚢", sound: "sh", pos: 0, instruction: "Listen to the word. Where do you hear the sound SH: at the start, the middle, or the end?" },
    { word: "fish", emoji: "🐟", sound: "sh", pos: 2, instruction: "Listen to the word. Where do you hear the sound SH: at the start, the middle, or the end?" }
  ];

  const POS_NAMES = ["Start", "Middle", "End"];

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
      window.GameHub.showComplete("Great Job! 🚂", `You found all the sounds! Score: ${totalScore()}/${totalLevels * POINTS_PER_LEVEL}`);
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
    answered = false;
    const carWrongs = { 0: 0, 1: 0, 2: 0 };

    stage.innerHTML = `
      <style>
        .game-wrapper {
          display: flex; flex-direction: column; align-items: center; gap: 15px;
          width: 100%; max-width: 700px; margin: 0 auto; padding: 20px;
          font-family: 'Nunito', 'Segoe UI', sans-serif; animation: fadeIn 0.5s ease;
        }
        .status-row { display: flex; width: 100%; justify-content: space-between; align-items: center; gap: 10px; }
        .instruction-text { font-size: 1.3rem; color: #2D3748; font-weight: 800; text-align: center; line-height: 1.4; }
        .target-prompt {
          font-size: 1.3rem; color: #4A5568; background: #EBF8FF; padding: 8px 20px;
          border-radius: 10px; border: 2px dashed #4299E1; font-weight: 600;
        }
        .target-sound { color: #E53E3E; font-size: 2rem; font-weight: 900; display: inline-block; text-transform: uppercase; }
        .image-display {
          font-size: 5rem; background: white; width: 130px; height: 130px; display: flex;
          align-items: center; justify-content: center; border-radius: 20px;
          box-shadow: 0 4px 10px rgba(0,0,0,0.1); cursor: pointer;
          transition: transform 0.2s, background-color 0.2s; border: 3px solid #E2E8F0;
        }
        .image-display:hover { background: #F7FAFC; border-color: #4299E1; transform: scale(1.03); }
        .image-display:active { transform: scale(0.95); }
        .word-reveal {
          font-size: 2.5rem; font-weight: 800; letter-spacing: 3px; color: #48BB78;
          opacity: 0; transform: translateY(10px); transition: all 0.5s ease; height: 40px;
        }
        .word-reveal.show { opacity: 1; transform: translateY(0); }
        .train-track {
          display: flex; align-items: center; background: #CBD5E0; padding: 15px;
          border-radius: 15px; box-shadow: inset 0 4px 6px rgba(0,0,0,0.1);
        }
        .locomotive { font-size: 3rem; margin-right: -10px; z-index: 2; }
        .connector { width: 15px; height: 10px; background: #4A5568; z-index: 1; }
        .train-car {
          width: 80px; height: 70px; background: #EDF2F7; border: 4px solid #718096;
          border-radius: 8px; display: flex; align-items: center; justify-content: center;
          cursor: pointer; transition: all 0.3s ease; position: relative; box-shadow: 0 4px 0 #4A5568;
        }
        .train-car::after {
          content: '⚫⚫'; position: absolute; bottom: -15px; font-size: 14px; letter-spacing: 20px; color: #2D3748;
        }
        .train-car:hover { background: #E2E8F0; border-color: #4299E1; }
        .train-car.selected { background: #48BB78; border-color: #276749; }
        .train-car.disabled { opacity: 0.2; pointer-events: none; filter: grayscale(100%); }
        .car-label { font-size: 0.8rem; font-weight: 700; color: #4A5568; text-align: center; margin-top: 18px; }
        .level-indicator { font-size: 14px; font-weight: bold; color: #718096; background: #EDF2F7; padding: 6px 16px; border-radius: 20px; }
        .listen-btn {
          font-size: 14px; font-weight: bold; color: white; background: #4A90E2; border: none;
          padding: 8px 18px; border-radius: 30px; cursor: pointer; box-shadow: 0 3px 0 #2b6cb0;
        }
        .listen-btn:active { transform: translateY(2px); box-shadow: none; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-5px); } 75% { transform: translateX(5px); } }
      </style>
      <div class="game-wrapper">
        <div class="status-row">
          <div class="level-indicator">Level ${levelIndex + 1} / ${totalLevels}</div>
          <button id="listen-btn" class="listen-btn">🔊 Listen</button>
        </div>

        <div class="instruction-text">${data.instruction}</div>
        <div class="target-prompt">
          Find: <span class="target-sound">${data.sound}</span>
        </div>

        <div class="image-display gemoji" id="play-sound-btn" title="Tap to hear">${data.emoji}</div>

        <div class="word-reveal" id="hidden-word">${data.word}</div>

        <div class="train-track">
          <div class="locomotive gemoji">🚂</div>
          <div class="connector"></div>
          <div class="train-car" data-pos="0" title="Start"></div>
          <div class="connector"></div>
          <div class="train-car" data-pos="1" title="Middle"></div>
          <div class="connector"></div>
          <div class="train-car" data-pos="2" title="End"></div>
        </div>
      </div>
    `;

    document.getElementById('listen-btn').onclick = () => { if (lastSpoken) say(lastSpoken); };

    const soundBtn = document.getElementById('play-sound-btn');
    soundBtn.onclick = () => {
      say(data.word);
      soundBtn.style.transform = "scale(0.93)";
      setTimeout(() => soundBtn.style.transform = "scale(1)", 150);
    };

    const cars = stage.querySelectorAll('.train-car');
    cars.forEach(car => {
      car.onclick = (e) => {
        if (answered) return;
        const selectedPos = parseInt(car.dataset.pos, 10);
        if (selectedPos === data.pos) {
          answered = true;
          solved[levelIndex] = true;
          car.classList.add('selected');
          document.getElementById('hidden-word').classList.add('show');
          cars.forEach(c => c.style.pointerEvents = 'none');
          if (window.GameHub) {
            window.GameHub.triggerVFX(e.clientX, e.clientY);
            window.GameHub.playSound('correct');
          }
          setTimeout(() => say(data.word), 400);
          setTimeout(() => nextRound(), 2200);
        } else {
          recordMistake();
          carWrongs[selectedPos]++;
          car.style.animation = "shake 0.4s ease";
          car.style.borderColor = "#F56565";
          car.style.background = "#FFF5F5";
          setTimeout(() => {
            car.style.animation = "";
            if (carWrongs[selectedPos] >= 2) {
              car.classList.add('disabled');
            } else if (!answered) {
              car.style.borderColor = "#718096";
              car.style.background = "#EDF2F7";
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
