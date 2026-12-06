/**
 * Game: The Sound Builder (Arranging Letters by Sound)
 * Filename: sound-arrangement.js
 * Logic: The child drags letter tiles into slots in the exact order of the sounds heard.
 *        Random feature: tiles are shuffled every level.
 * Mistake: a tile dropped on a slot that is not the next expected one, or holding the wrong tile
 *          (counted per level in `mistakes`). Dropping outside the slots is not a mistake.
 * Dyslexia focus: phoneme sequencing, working memory, and digraphs (two letters, one sound).
 */
(function () {
    let levelIndex = 0;
    let placedCount = 0;
    let mistakes = [];
    let currentStage = null;
    let timers = [];
    let trackingFinished = false;  // finish() and the completion popup run only once per session
    const tracker = () => (window.GameHub && window.GameHub.tracking) || null;
    const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };
    const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

    const gameData = [
        { word: "CAT", letters: ["C", "A", "T"], instruction: "Listen to CAT. Drag the sounds in order." },
        { word: "DOG", letters: ["D", "O", "G"], instruction: "Build the word DOG, sound by sound." },
        { word: "FROG", letters: ["F", "R", "O", "G"], instruction: "Four sounds! F-R-O-G." },
        { word: "SHIP", letters: ["SH", "I", "P"], instruction: "Advanced: Listen to SH-I-P. Sometimes two letters make one sound!" },
        { word: "FISH", letters: ["F", "I", "SH"], instruction: "Advanced: F-I-SH. Look for the letters that make the 'SH' sound together." },
        { word: "CHOP", letters: ["CH", "O", "P"], instruction: "Advanced: CH-O-P. Find the two letters that make the 'CH' sound!" },
        { word: "MATH", letters: ["M", "A", "TH"], instruction: "Advanced: M-A-TH. Find the 'TH' sound at the end!" },
        { word: "DUCK", letters: ["D", "U", "CK"], instruction: "Advanced: D-U-CK. 'C' and 'K' team up to make one sound here." }
    ];

    const totalLevels = gameData.length;

    function shuffle(arr) {
        const a = [...arr];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    // Shuffle, but never leave the tiles already in the answer order
    function shuffleTiles(letters) {
        let out;
        do { out = shuffle(letters); } while (out.join('|') === letters.join('|'));
        return out;
    }

    function inside(rect, x, y) {
        return x > rect.left && x < rect.right && y > rect.top && y < rect.bottom;
    }

    // Pointer-based drag (works with mouse, touch and pen).
    // A short press without movement is a tap and is left to onclick.
    function attachDrag(el, onDrop) {
        let startX = 0, startY = 0, dragging = false, moved = false;
        el.style.touchAction = 'none';
        el.addEventListener('pointerdown', (e) => {
            dragging = true; moved = false;
            startX = e.clientX; startY = e.clientY;
            el.setPointerCapture(e.pointerId);
            el.style.transition = 'none';
            el.style.zIndex = '1000';
        });
        el.addEventListener('pointermove', (e) => {
            if (!dragging) return;
            const dx = e.clientX - startX, dy = e.clientY - startY;
            if (Math.hypot(dx, dy) > 4) moved = true;
            el.style.transform = `translate(${dx}px, ${dy}px)`;
        });
        const end = (e) => {
            if (!dragging) return;
            dragging = false;
            el.style.transition = '';
            el.style.zIndex = '';
            if (moved) {
                // Stop the click that follows a drag from counting as a tap
                el.dataset.dragged = '1';
                setTimeout(() => delete el.dataset.dragged, 300);
                onDrop(e.clientX, e.clientY);
            } else {
                el.style.transform = '';
            }
        };
        el.addEventListener('pointerup', end);
        el.addEventListener('pointercancel', () => {
            dragging = false;
            el.style.transition = '';
            el.style.zIndex = '';
            el.style.transform = '';
        });
    }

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
            window.GameHub.showComplete("Master Builder!", "You can sequence sounds and digraphs perfectly!", { mistakes: [...mistakes] });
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
        placedCount = 0;
        const tiles = shuffleTiles(data.letters);

        currentStage.innerHTML = `
            <style>
                .builder-container {
                    display: flex; flex-direction: column; align-items: center; gap: 30px;
                    padding: 20px; font-family: 'Comic Sans MS', 'Chalkboard SE', sans-serif;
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
                    background: #FFFBEB; padding: 15px 25px; border-radius: 20px;
                    border: 2px solid #F6E05E; text-align: center; font-size: 1.2rem;
                    color: #744210; font-weight: bold; max-width: 600px;
                }
                .target-slots { display: flex; gap: 15px; margin-top: 10px; }
                .slot {
                    width: 80px; height: 100px; border: 3px dashed #CBD5E0; border-radius: 15px;
                    background: #F7FAFC; display: flex; align-items: center; justify-content: center;
                    font-size: 2.2rem; font-weight: bold; color: #2D3748; transition: all 0.3s;
                }
                .slot.filled {
                    border-style: solid; border-color: #4299E1; background: white;
                    animation: popIn 0.3s ease-out;
                }
                .slot.wrong { border-color: #F56565; animation: shake 0.4s ease; }
                .choices-area {
                    display: flex; gap: 20px; margin-top: 30px; padding: 20px; background: #EDF2F7;
                    border-radius: 20px; min-height: 120px; align-items: center; flex-wrap: wrap;
                    justify-content: center;
                }
                .letter-tile {
                    width: 70px; height: 70px; background: white; border: 2px solid #E2E8F0;
                    border-radius: 12px; display: flex; align-items: center; justify-content: center;
                    font-size: 2rem; font-weight: bold; cursor: grab; box-shadow: 0 4px 6px rgba(0,0,0,0.05);
                    touch-action: none; user-select: none; transition: transform 0.25s ease;
                }
                .letter-tile:active { cursor: grabbing; }
                @keyframes popIn {
                    0% { transform: scale(0.8); opacity: 0; }
                    100% { transform: scale(1); opacity: 1; }
                }
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-8px); }
                    75% { transform: translateX(8px); }
                }
                .btn-next {
                    margin-top: 20px; padding: 12px 30px; background: #48BB78; color: white;
                    border: none; border-radius: 50px; font-size: 1.1rem; font-weight: bold;
                    cursor: pointer; opacity: 0; pointer-events: none; transition: opacity 0.3s;
                }
                .btn-next.show { opacity: 1; pointer-events: auto; }
            </style>
            <div class="game-stage">
              <div class="builder-container">
                <div class="status-row">
                    <div class="level-indicator">Level ${levelIndex + 1} / ${totalLevels}</div>
                    <button id="listen-btn" class="listen-btn">👂 Listen</button>
                </div>
                <div class="instruction-box">${data.instruction}</div>
                <div class="target-slots" id="slots-container"></div>
                <div class="choices-area" id="choices-container"></div>
                <button id="next-btn" class="btn-next">Well Done! Next →</button>
              </div>
            </div>
        `;

        const slotsContainer = document.getElementById('slots-container');
        const choicesContainer = document.getElementById('choices-container');
        const nextBtn = document.getElementById('next-btn');
        document.getElementById('listen-btn').onclick = () => speak(data.instruction);
        nextBtn.onclick = nextRound;

        data.letters.forEach(() => {
            const slot = document.createElement('div');
            slot.className = 'slot';
            slotsContainer.appendChild(slot);
        });

        function handleDrop(tile, x, y) {
            const slots = [...slotsContainer.children];
            const idx = slots.findIndex(s => inside(s.getBoundingClientRect(), x, y));
            tile.style.transform = '';

            // Dropped outside the slots, or on a slot already filled: just return the tile
            if (idx === -1 || idx < placedCount) return;

            const correct = idx === placedCount && tile.dataset.letter === data.letters[placedCount];
            if (correct) {
                slots[idx].innerText = tile.dataset.letter;
                slots[idx].classList.add('filled');
                tile.style.display = 'none';
                placedCount++;
                if (window.GameHub) {
                    window.GameHub.playSound('correct');
                    window.GameHub.triggerVFX(x, y);
                }
                if (placedCount === data.letters.length) {
                    speak(data.word);
                    nextBtn.classList.add('show');
                }
            } else {
                mistakes[levelIndex]++;
                tracker()?.mistake(levelIndex + 1);
                if (window.GameHub) window.GameHub.playSound('wrong');
                const slot = slots[idx];
                slot.classList.remove('wrong');
                void slot.offsetWidth;
                slot.classList.add('wrong');
                later(() => slot.classList.remove('wrong'), 450);
            }
        }

        // Random feature: tiles are shuffled every level
        tiles.forEach((letter) => {
            const tile = document.createElement('div');
            tile.className = 'letter-tile';
            tile.innerText = letter;
            tile.dataset.letter = letter;
            choicesContainer.appendChild(tile);
            attachDrag(tile, (x, y) => handleDrop(tile, x, y));
        });

        // Read the instruction when the level loads
        later(() => speak(data.instruction), 500);
    }
})();
