/**
Game: Word Silhouette & Letter Boxes
File: games/recognition/word-shape.js  (was read_d1_g7.js)
Logic: Levels 0-6 show a word silhouette. Levels 7-14 show letter boxes with a baseline.
       Tap the word that fits the shape.
Mistake: a wrong word tap. Only counted until the level is solved.
Score: 10 points per solved level, minus 2 points per mistake on that level.
Note: the correct word is always in a fixed position (alternating left/right) instead of random.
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
    { type: 'silhouette', word: "cat", distractor: "elephant", targetFirst: true, instruction: "This shape has 3 letters. Which word fits it?" },
    { type: 'silhouette', word: "sun", distractor: "butterfly", targetFirst: false, instruction: "This shape has 3 letters. Which word fits it?" },
    { type: 'silhouette', word: "dog", distractor: "mountain", targetFirst: true, instruction: "This shape has 3 letters. Which word fits it?" },
    { type: 'silhouette', word: "ship", distractor: "apple", targetFirst: false, instruction: "This shape has 4 letters. Which word fits it?" },
    { type: 'silhouette', word: "jump", distractor: "bridge", targetFirst: true, instruction: "This shape has 4 letters. Which word fits it?" },
    { type: 'silhouette', word: "boat", distractor: "boot", targetFirst: false, instruction: "This shape has 4 letters. Which word fits it?" },
    { type: 'silhouette', word: "book", distractor: "look", targetFirst: true, instruction: "This shape has 4 letters. Which word fits it?" },
    { type: 'boxes', word: "fish", distractor: "cat", targetFirst: false, instruction: "Look at the letter boxes. This word has 4 letters. Which word fits them?" },
    { type: 'boxes', word: "ball", distractor: "sun", targetFirst: true, instruction: "Look at the letter boxes. This word has 4 letters. Which word fits them?" },
    { type: 'boxes', word: "jump", distractor: "dog", targetFirst: false, instruction: "Look at the letter boxes. This word has 4 letters. Which word fits them?" },
    { type: 'boxes', word: "tall", distractor: "cool", targetFirst: true, instruction: "Look at the letter boxes. This word has 4 letters. Which word fits them?" },
    { type: 'boxes', word: "cold", distractor: "hold", targetFirst: false, instruction: "Look at the letter boxes. This word has 4 letters. Which word fits them?" },
    { type: 'boxes', word: "band", distractor: "bull", targetFirst: true, instruction: "Look at the letter boxes. This word has 4 letters. Which word fits them?" },
    { type: 'boxes', word: "bad", distractor: "bee", targetFirst: false, instruction: "Look at the letter boxes. This word has 3 letters. Which word fits them?" },
    { type: 'boxes', word: "pen", distractor: "ped", targetFirst: true, instruction: "Look at the letter boxes. This word has 3 letters. Which word fits them?" }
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
      window.GameHub.showComplete("Shape Master!", `You mastered silhouettes and letter boxes! Score: ${totalScore()}/${totalLevels * POINTS_PER_LEVEL}`);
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

  function renderSilhouette(word, isRevealed) {
    return `<div class="word-silhouette ${isRevealed ? 'revealed' : 'hidden'}" id="silhouetteTarget">${word}</div>`;
  }

  function renderLetterBoxes(word, isRevealed) {
    const ascenders = ['b', 'd', 'h', 'k', 'l', 't', 'f'];
    const descenders = ['g', 'j', 'p', 'q', 'y'];
    const boxesHtml = word.split('').map(char => {
      let type = 'normal';
      if (ascenders.includes(char)) type = 'ascender';
      else if (descenders.includes(char)) type = 'descender';
      return `
        <div class="letter-box ${type} ${isRevealed ? 'revealed' : ''}">
          <span class="letter-content">${isRevealed ? char : ''}</span>
        </div>
      `;
    }).join('');
    return `
      <div class="letter-boxes-wrapper" id="silhouetteTarget">
        <div class="baseline"></div>
        <div class="letter-boxes-container">${boxesHtml}</div>
      </div>
    `;
  }

  function renderLevel(stage) {
    tracker()?.setCurrentRound(levelIndex + 1);
    const data = gameData[levelIndex];
    answered = false;
    const isBoxMode = data.type === 'boxes';
    const choices = data.targetFirst ? [data.word, data.distractor] : [data.distractor, data.word];

    stage.innerHTML = `
      <style>
        .game-wrapper {
          display: flex; flex-direction: column; align-items: center; gap: 25px;
          width: 100%; max-width: 600px; margin: 0 auto; padding: 20px;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; animation: fadeIn 0.5s ease;
        }
        .status-row { display: flex; width: 100%; justify-content: space-between; align-items: center; gap: 10px; }
        .instruction-text { font-size: 1.4rem; color: #2D3748; font-weight: 700; text-align: center; line-height: 1.4; }
        .silhouette-container {
          padding: 30px; background: #F7FAFC; border-radius: 30px; border: 4px solid #E2E8F0;
          display: flex; justify-content: center; align-items: center; min-height: 180px; width: 100%; position: relative;
        }
        .word-silhouette {
          font-size: 4.5rem; font-weight: 900; letter-spacing: 4px; color: #2D3748;
          text-shadow: 0 0 12px #2D3748, 0 0 12px #2D3748, 0 0 12px #2D3748;
          user-select: none; transition: all 0.5s ease;
        }
        .word-silhouette.revealed {
          color: white; text-shadow: none; background: #48BB78; padding: 5px 25px; border-radius: 15px; font-size: 3.5rem;
        }
        .letter-boxes-wrapper { position: relative; display: flex; justify-content: center; align-items: center; width: 100%; padding: 15px 0; }
        .baseline { position: absolute; width: 85%; height: 0; border-bottom: 3px dashed #CBD5E0; top: 55%; z-index: 1; }
        .letter-boxes-container { display: flex; gap: 10px; justify-content: center; align-items: center; position: relative; z-index: 2; }
        .letter-box {
          width: 45px; height: 45px; border: 4px solid #2D3748; background: #EDF2F7; border-radius: 10px;
          display: flex; justify-content: center; align-items: center; transition: all 0.4s ease;
        }
        .letter-box.ascender { height: 75px; transform: translateY(-12px); }
        .letter-box.descender { height: 75px; transform: translateY(12px); }
        .letter-content { font-size: 2.2rem; font-weight: 900; color: #2D3748; opacity: 0; transition: opacity 0.3s ease; }
        .letter-box.revealed { background: #48BB78; border-color: #2F855A; }
        .letter-box.revealed .letter-content { opacity: 1; color: white; }
        .choices-container { display: flex; gap: 20px; width: 100%; justify-content: center; }
        .word-choice {
          padding: 15px 30px; font-size: 1.8rem; font-weight: 600; background: white; border: 3px solid #E2E8F0;
          border-radius: 15px; cursor: pointer; transition: all 0.2s ease; color: #4A5568; box-shadow: 0 4px 6px rgba(0,0,0,0.05);
        }
        .word-choice:hover { transform: translateY(-3px); border-color: #4A90E2; color: #4A90E2; box-shadow: 0 10px 15px rgba(0,0,0,0.1); }
        .level-indicator { font-size: 14px; font-weight: bold; color: #718096; background: #EDF2F7; padding: 6px 16px; border-radius: 20px; }
        .listen-btn {
          font-size: 14px; font-weight: bold; color: white; background: #4A90E2; border: none;
          padding: 8px 18px; border-radius: 30px; cursor: pointer; box-shadow: 0 3px 0 #2b6cb0;
        }
        .listen-btn:active { transform: translateY(2px); box-shadow: none; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      </style>
      <div class="game-wrapper">
        <div class="status-row">
          <div class="level-indicator">Level ${levelIndex + 1} / ${totalLevels} (${isBoxMode ? 'Letter Boxes' : 'Silhouette'})</div>
          <button id="listen-btn" class="listen-btn">🔊 Listen</button>
        </div>
        <div class="instruction-text">${data.instruction}</div>
        <div class="silhouette-container">
          ${isBoxMode ? renderLetterBoxes(data.word, false) : renderSilhouette(data.word, false)}
        </div>
        <div class="choices-container">
          ${choices.map(choice => `<div class="word-choice" data-word="${choice}">${choice}</div>`).join('')}
        </div>
      </div>
    `;

    document.getElementById('listen-btn').onclick = () => { if (lastSpoken) say(lastSpoken); };

    const targetElement = document.getElementById('silhouetteTarget');
    stage.querySelectorAll('.word-choice').forEach(btn => {
      btn.onclick = (e) => {
        if (answered) return;
        const selected = btn.dataset.word;
        if (selected === data.word) {
          answered = true;
          solved[levelIndex] = true;
          if (isBoxMode) {
            stage.querySelector('.silhouette-container').innerHTML = renderLetterBoxes(data.word, true);
          } else {
            targetElement.classList.remove('hidden');
            targetElement.classList.add('revealed');
          }
          btn.style.background = "#48BB78";
          btn.style.color = "white";
          btn.style.borderColor = "#2F855A";
          if (window.GameHub) {
            window.GameHub.triggerVFX(e.clientX, e.clientY);
            window.GameHub.playSound('correct');
          }
          setTimeout(() => nextRound(), 1200);
        } else {
          recordMistake();
          btn.style.background = "#FFF5F5";
          btn.style.borderColor = "#F56565";
          btn.style.transform = "translateX(5px)";
          setTimeout(() => {
            if (!answered) {
              btn.style.background = "white";
              btn.style.borderColor = "#E2E8F0";
              btn.style.transform = "translateX(0)";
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
