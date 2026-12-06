/**
 * Game: Ghost Letters (Silent Letters)
 * Filename: silent-letters.js
 * Logic: Silent letters are shown as ghosts. Tapping a ghost makes it vanish.
 * Mistake: tapping a letter that is NOT a ghost (counted per level in `mistakes`).
 * Dyslexia focus: visualizing and memorizing irregular spelling patterns.
 */
(function () {
    let levelIndex = 0;
    let ghostsFound = [];
    let mistakes = [];
    let currentStage = null;
    let timers = [];
    let levelSolved = false;       // true once every ghost of the current word is found
    let trackingFinished = false;  // finish() and the completion popup run only once per session
    const tracker = () => (window.GameHub && window.GameHub.tracking) || null;
    const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };
    const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

    let audioCtx = null;
    // Short "woo-ooo" ghost sound
    function playSpookySound() {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!audioCtx) audioCtx = new AC();
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(300, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(500, audioCtx.currentTime + 0.4);
        osc.frequency.exponentialRampToValueAtTime(200, audioCtx.currentTime + 1.2);
        gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.3, audioCtx.currentTime + 0.2);
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 1.2);
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 1.2);
    }

    const gameData = [
        { word: "KNIGHT", silentIndices: [0, 3, 4], display: "KNIGHT", instruction: "Find the 3 silent ghosts in KNIGHT!" },
        { word: "WRIST", silentIndices: [0], display: "WRIST", instruction: "Which letter is silent in WRIST?" },
        { word: "LAMB", silentIndices: [3], display: "LAMB", instruction: "The B is a ghost! Tap it." },
        { word: "GHOST", silentIndices: [1], display: "GHOST", instruction: "Find the silent H!" },
        { word: "KNEE", silentIndices: [0], display: "KNEE", instruction: "Tap the silent K." },
        { word: "COMB", silentIndices: [3], display: "COMB", instruction: "Tap the silent B." },
        { word: "WRITE", silentIndices: [0], display: "WRITE", instruction: "Find the ghost at the start!" },
        { word: "GNOME", silentIndices: [0, 4], display: "GNOME", instruction: "Two ghosts here! G and E." },
        { word: "WALK", silentIndices: [2], display: "WALK", instruction: "The L is silent. Tap it!" },
        { word: "CASTLE", silentIndices: [3], display: "CASTLE", instruction: "Find the silent T in the middle." }
    ];

    const totalLevels = gameData.length;

    window.initGame = function (containerId) {
        currentStage = document.getElementById(containerId);
        if (!currentStage) return;
        levelIndex = 0;
        mistakes = gameData.map(() => 0);
        trackingFinished = false;
        tracker()?.start({
            gameCode: currentStage.dataset.gameCode || window.GAME_CONTEXT?.gameCode,
            roundCount: totalLevels,
            gameVersion: Number(currentStage.dataset.gameVersion || window.GAME_CONTEXT?.gameVersion || 1)
        });
        renderLevel();
    };

    function speak(text) {
        if (window.GameHub && typeof window.GameHub.speak === 'function') {
            window.GameHub.speak(text, 'en-US');
        }
    }

    function finishGame() {
        if (trackingFinished) return;
        trackingFinished = true;
        tracker()?.finish();
        if (window.GameHub && window.GameHub.showComplete) {
            window.GameHub.showComplete("Ghost Hunter!", "You found all the silent letters!", { mistakes: [...mistakes] });
        }
    }

    function nextRound() {
        if (levelIndex < totalLevels - 1) {
            tracker()?.flush();
            levelIndex++;
            renderLevel();
        } else {
            finishGame();
        }
    }
    window.nextRound = nextRound;

    function renderLevel() {
        clearTimers();
        tracker()?.setCurrentRound(levelIndex + 1);
        const data = gameData[levelIndex];
        ghostsFound = [];
        levelSolved = false;

        currentStage.innerHTML = `
            <style>
                .game-stage {
                    display: flex; align-items: center; justify-content: center;
                    min-height: 60vh; padding: 20px; box-sizing: border-box;
                }
                .ghost-container {
                    max-width: 820px; width: 100%; display: flex; flex-direction: column;
                    align-items: center; gap: 28px; padding: 24px;
                    font-family: 'OpenDyslexic', 'Helvetica Neue', Arial, sans-serif; box-sizing: border-box;
                }
                .status-row {
                    display: flex; width: 100%; justify-content: space-between; align-items: center; gap: 10px;
                }
                .level-indicator {
                    background: #EDF2F7; padding: 6px 14px; border-radius: 20px;
                    font-weight: bold; color: #4A5568;
                }
                .listen-btn {
                    background: #ED8936; color: white; border: none; padding: 8px 16px;
                    border-radius: 20px; font-size: 1rem; font-weight: bold; cursor: pointer;
                    box-shadow: 0 4px 0 #C05621;
                }
                .listen-btn:active { transform: translateY(4px); box-shadow: none; }
                .instruction-box {
                    background: #EBF4FF; padding: 16px 22px; border-radius: 16px;
                    border: 2px solid #63B3ED; text-align: center; font-size: 1.1rem;
                    color: #2B6CB0; width: 100%;
                }
                .word-display {
                    display: flex; align-items: center; justify-content: center; background: #F7FAFC;
                    padding: 30px 40px; border-radius: 18px; box-shadow: 0 6px 18px rgba(0,0,0,0.08);
                    gap: 8px; width: 100%;
                }
                .letter-box {
                    font-size: 3.6rem; font-weight: 900; color: #2D3748; position: relative;
                    transition: all 0.3s ease; padding: 6px 8px;
                }
                .is-ghost { opacity: 0.45; cursor: pointer; color: #718096; }
                .is-ghost:hover { opacity: 0.75; transform: scale(1.08); }
                .ghost-vanished {
                    opacity: 0 !important; transform: translateY(-30px) scale(0.6) !important;
                    width: 0; margin: 0; pointer-events: none; transition: all 0.4s ease;
                }
                .letter-box.wrong-tap { animation: shake 0.4s ease; color: #C53030; }
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-8px); }
                    75% { transform: translateX(8px); }
                }
                .btn-next {
                    padding: 12px 34px; font-size: 1.05rem; background: #ED64A6; color: white;
                    border: none; border-radius: 40px; cursor: pointer; opacity: 0;
                    pointer-events: none; transform: translateY(6px); transition: all 0.25s ease;
                }
                .btn-next.show { opacity: 1; pointer-events: auto; transform: translateY(0); }
            </style>
            <div class="game-stage">
              <div class="ghost-container">
                <div class="status-row">
                    <div class="level-indicator">Level ${levelIndex + 1} / ${totalLevels}</div>
                    <button id="listen-btn" class="listen-btn">👂 Listen</button>
                </div>
                <div class="instruction-box">
                    <strong>Level ${levelIndex + 1}:</strong><br>
                    ${data.instruction}
                </div>
                <div class="feedback-text" id="feedback" aria-live="polite"></div>
                <div class="word-display" id="word-display"></div>
                <button id="next-btn" class="btn-next">Spooky! Next Word →</button>
              </div>
            </div>
        `;

        const display = document.getElementById('word-display');
        const nextBtn = document.getElementById('next-btn');
        document.getElementById('listen-btn').onclick = () => speak(data.instruction);

        data.display.split('').forEach((char, index) => {
            const span = document.createElement('span');
            span.className = 'letter-box';
            span.innerText = char;

            if (data.silentIndices.includes(index)) {
                span.classList.add('is-ghost');
                span.onclick = (e) => {
                    if (ghostsFound.includes(index)) return;
                    ghostsFound.push(index);
                    span.classList.add('ghost-vanished');
                    playSpookySound();
                    if (window.GameHub) window.GameHub.triggerVFX(e.clientX, e.clientY);
                    if (ghostsFound.length === data.silentIndices.length) {
                        levelSolved = true;
                        later(() => {
                            speak(data.word);
                            nextBtn.classList.add('show');
                        }, 600);
                    }
                };
            } else {
                // Normal letter: tapping it is a mistake (not counted once the word is solved)
                span.onclick = () => {
                    if (!levelSolved) {
                        mistakes[levelIndex]++;
                        tracker()?.mistake(levelIndex + 1);
                    }
                    span.classList.remove('wrong-tap');
                    void span.offsetWidth; // restart the shake animation
                    span.classList.add('wrong-tap');
                    later(() => span.classList.remove('wrong-tap'), 450);
                };
            }
            display.appendChild(span);
        });

        nextBtn.onclick = nextRound;

        // Read the instruction when the level starts
        later(() => speak(data.instruction), 500);
    }
})();
