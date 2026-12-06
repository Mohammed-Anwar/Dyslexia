/**
 * Game: Vowel Accordion & Sound Sort (Short vs Long Vowels)
 * Filename: vowels.js
 * Accordion levels: the child stretches a short-vowel word into its long form (silent E).
 *   No wrong answers exist here, so no mistakes are counted.
 * Sort levels: the child drags the picture into the box whose model word has the same vowel length.
 *   Random feature: the order of the sort rounds is shuffled.
 *   Mistake: dropping a picture on the wrong box (counted per level in `mistakes`).
 *   Tapping a box only plays its model word and is not a mistake.
 */
(function () {
    let levelIndex = 0;
    let isStretched = false;
    let currentStage = null;
    let mistakes = [];
    let timers = [];
    let trackingFinished = false;  // finish() and the completion popup run only once per session
    const tracker = () => (window.GameHub && window.GameHub.tracking) || null;
    const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };
    const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

    const gameData = [
        { type: 'accordion', short: "CAN", long: "CANE", shortSound: "can", longSound: "cane", icon: "🦯", instruction: "Stretch 'A' into a long sound!" },
        {
            type: 'sort', vowel: 'A',
            instruction: "Listen & Sort: Which box has the same vowel sound?",
            shortWords: [
                { word: "Man", icon: "👨" },
                { word: "Dad", icon: "👨‍👧" }
            ],
            longWords: [
                { word: "Lake", icon: "🏞️" },
                { word: "Gate", icon: "🚪" }
            ],
            shortIcon: "🐱", shortLabel: "Cat",
            longIcon: "🎂", longLabel: "Cake"
        },
        { type: 'accordion', short: "KIT", long: "KITE", shortSound: "kit", longSound: "kite", icon: "🪁", instruction: "Make the 'I' say its name!" },
        {
            type: 'sort', vowel: 'I',
            instruction: "Listen & Sort: Which box has the same vowel sound?",
            shortWords: [
                { word: "Pin", icon: "📌" },
                { word: "Win", icon: "🏆" }
            ],
            longWords: [
                { word: "Five", icon: "5️⃣" },
                { word: "Bike", icon: "🚲" }
            ],
            shortIcon: "🐷", shortLabel: "Pig",
            longIcon: "🪁", longLabel: "Kite"
        },
        { type: 'accordion', short: "NOT", long: "NOTE", shortSound: "not", longSound: "note", icon: "📝", instruction: "From 'ah' to 'oh'!" },
        {
            type: 'sort', vowel: 'O',
            instruction: "Listen & Sort: Which box has the same vowel sound?",
            shortWords: [
                { word: "Fox", icon: "🦊" },
                { word: "Box", icon: "📦" },
                { word: "Hot", icon: "🥵" }
            ],
            longWords: [
                { word: "Bone", icon: "🦴" },
                { word: "Rope", icon: "🪢" },
                { word: "Home", icon: "🏠" }
            ],
            shortIcon: "🦊", shortLabel: "Fox",
            longIcon: "🦴", longLabel: "Bone"
        }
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

    function shuffle(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    function inside(rect, x, y) {
        return x > rect.left && x < rect.right && y > rect.top && y < rect.bottom;
    }

    // Pointer-based drag (mouse, touch and pen). A press without movement is a tap.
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

    function sharedStyles() {
        return `
            .game-stage {
                display:flex; align-items:center; justify-content:center;
                min-height:60vh; padding:20px; box-sizing:border-box;
            }
            .status-row {
                display: flex; width: 100%; justify-content: space-between; align-items: center; gap: 10px;
            }
            .level-indicator, .round-indicator {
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
                background: #F7FAFC; padding: 15px 25px; border-radius: 20px;
                border: 2px dashed #CBD5E0; text-align: center; font-size: 1.2rem; color: #4A5568;
            }
            .feedback-text { min-height: 30px; font-size: 1.2rem; font-weight: bold; color: #4A5568; text-align: center; }
            @keyframes shake {
                0%, 100% { transform: translateX(0); }
                25% { transform: translateX(-8px); }
                75% { transform: translateX(8px); }
            }
        `;
    }

    function renderLevel() {
        clearTimers();
        tracker()?.setCurrentRound(levelIndex + 1);
        const level = gameData[levelIndex];
        if (level.type === 'sort') loadSortLevel(level);
        else loadAccordionLevel(level);
    }

    function finishGame() {
        if (trackingFinished) return;
        trackingFinished = true;
        tracker()?.finish();
        if (window.GameHub && window.GameHub.showComplete) {
            window.GameHub.showComplete(
                "Vowel Master!",
                "You've mastered stretching AND sorting long and short vowel sounds!",
                { mistakes: [...mistakes] }
            );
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

    // =================================================================
    // ACCORDION: stretch a short word into its long-vowel form
    // =================================================================
    function loadAccordionLevel(data) {
        isStretched = false;
        currentStage.innerHTML = `
            <style>
                ${sharedStyles()}
                .accordion-container {
                    max-width: 780px; width: 100%; display: flex; flex-direction: column;
                    align-items: center; gap: 20px; padding: 20px;
                    font-family: 'OpenDyslexic', 'Helvetica Neue', Arial, sans-serif; box-sizing: border-box;
                }
                .word-image { font-size: 4rem; line-height: 1; transition: transform 0.4s ease; }
                .stretched .word-image { transform: scale(1.2); }
                .word-row { display: flex; align-items: center; justify-content: center; gap: 18px; }
                .word-display {
                    display: flex; align-items: center; justify-content: center; background: #fff;
                    padding: 40px; border-radius: 30px; box-shadow: 0 10px 25px rgba(0,0,0,0.1);
                    min-width: 300px; cursor: pointer; transition: all 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55);
                    user-select: none;
                }
                .letter { font-size: 5rem; font-weight: 800; color: #2D3748; display: inline-block; transition: all 0.5s ease; }
                .magic-e {
                    color: #ED64A6; opacity: 0; transform: scale(0) rotate(-20deg); width: 0; overflow: hidden;
                }
                .stretched .magic-e { opacity: 1; transform: scale(1) rotate(0deg); width: auto; margin-left: 10px; }
                .stretched .word-display {
                    padding-left: 60px; padding-right: 60px; background: #FFF5F7; border: 3px solid #ED64A6;
                }
                .vowel { color: #4299E1; }
                .stretched .vowel { transform: scaleX(1.3); color: #ED64A6; }
                .wand-btn { font-size: 2.6rem; cursor: pointer; user-select: none; transition: transform 0.2s ease; }
                .wand-btn:hover { transform: rotate(-12deg) scale(1.1); }
                .wand-btn.waving { animation: wandWave 0.5s ease; }
                @keyframes wandWave {
                    0%   { transform: rotate(0deg) scale(1); }
                    30%  { transform: rotate(-30deg) scale(1.25); }
                    60%  { transform: rotate(18deg) scale(1.1); }
                    100% { transform: rotate(0deg) scale(1); }
                }
            </style>
            <div class="game-stage">
              <div class="accordion-container">
                <div class="status-row">
                    <div class="level-indicator">Level ${levelIndex + 1} / ${totalLevels}</div>
                    <button id="listen-btn" class="listen-btn">👂 Listen</button>
                </div>
                <div class="instruction-box">
                    <strong>Level ${levelIndex + 1}:</strong><br>
                    ${data.instruction}
                </div>
                <div class="feedback-text" id="feedback" aria-live="polite"></div>
                <div class="word-image" id="word-image">${data.icon}</div>
                <div class="word-row">
                    <div id="accordion-trigger" class="word-display">
                        <span class="letter">${data.short[0]}</span>
                        <span class="letter vowel">${data.short[1]}</span>
                        <span class="letter">${data.short[2]}</span>
                        <span class="letter magic-e">E</span>
                    </div>
                    <div id="wand-btn" class="wand-btn" title="Wave the magic wand!">🖌</div>
                </div>
                <button id="next-level" class="btn-submit">Correct! Next Word →</button>
              </div>
            </div>
        `;

        const container = currentStage.querySelector('.accordion-container');
        const trigger = document.getElementById('accordion-trigger');
        const wandBtn = document.getElementById('wand-btn');
        const nextBtn = document.getElementById('next-level');
        document.getElementById('listen-btn').onclick = () => speak(data.instruction);

        function toggle() {
            isStretched = !isStretched;
            if (isStretched) {
                container.classList.add('stretched');
                speak(data.longSound);
                nextBtn.classList.add('show');
                if (window.GameHub) window.GameHub.triggerVFX(window.innerWidth / 2, window.innerHeight / 2);
            } else {
                container.classList.remove('stretched');
                speak(data.shortSound);
                nextBtn.classList.remove('show');
            }
        }

        wandBtn.onclick = () => {
            wandBtn.classList.add('waving');
            later(() => wandBtn.classList.remove('waving'), 500);
            toggle();
        };
        trigger.onclick = toggle;
        nextBtn.onclick = nextRound;

        later(() => speak(data.instruction), 500);
    }

    // =================================================================
    // SORT: drag the picture into the box with the same vowel length
    // =================================================================
    function loadSortLevel(level) {
        // Random feature: round order is shuffled
        const rounds = shuffle([
            ...level.shortWords.map(w => ({ ...w, type: 'short' })),
            ...level.longWords.map(w => ({ ...w, type: 'long' }))
        ]);
        let roundIdx = 0;

        function render() {
            const round = rounds[roundIdx];
            let answered = false;

            currentStage.innerHTML = `
                <style>
                    ${sharedStyles()}
                    .sort-container {
                        max-width: 780px; width: 100%; display: flex; flex-direction: column;
                        align-items: center; gap: 22px; padding: 20px;
                        font-family: 'OpenDyslexic', 'Helvetica Neue', Arial, sans-serif; box-sizing: border-box;
                    }
                    .boxes-row { display: flex; gap: 30px; justify-content: center; width: 100%; flex-wrap: wrap; }
                    .sound-box {
                        background: #fff; border: 3px solid #E2E8F0; border-radius: 24px; padding: 24px 30px;
                        min-width: 140px; display: flex; flex-direction: column; align-items: center; gap: 8px;
                        cursor: pointer; transition: all 0.25s ease; box-shadow: 0 6px 16px rgba(0,0,0,0.08);
                    }
                    .sound-box:hover { border-color: #CBD5E0; transform: translateY(-2px); }
                    .sound-box.correct { border-color: #48BB78; background: #F0FFF4; animation: pop 0.4s ease; }
                    .sound-box.wrong { border-color: #F56565; animation: shake 0.4s ease; }
                    .box-icon { font-size: 3rem; }
                    .box-label { font-weight: 700; color: #4A5568; font-size: 1.1rem; }
                    .drag-zone { display: flex; justify-content: center; padding: 10px; }
                    .sound-bubble {
                        background: #fff; border: 3px solid #4299E1; color: #2D3748; font-size: 3rem;
                        width: 110px; height: 110px; border-radius: 50%; display: flex; align-items: center;
                        justify-content: center; cursor: grab; box-shadow: 0 8px 20px rgba(66,153,225,0.3);
                        user-select: none; touch-action: none;
                    }
                    .sound-bubble:active { cursor: grabbing; }
                    @keyframes pop {
                        0% { transform: scale(1); }
                        50% { transform: scale(1.12); }
                        100% { transform: scale(1); }
                    }
                </style>
                <div class="game-stage">
                  <div class="sort-container">
                    <div class="status-row">
                        <div class="level-indicator">Level ${levelIndex + 1} / ${totalLevels}</div>
                        <button id="listen-btn" class="listen-btn">👂 Listen</button>
                        <div class="round-indicator">Round ${roundIdx + 1} / ${rounds.length}</div>
                    </div>
                    <div class="instruction-box">${level.instruction}</div>
                    <div class="boxes-row">
                        <div id="box-short" class="sound-box" data-type="short">
                            <div class="box-icon">${level.shortIcon}</div>
                            <div class="box-label">${level.shortLabel}</div>
                        </div>
                        <div id="box-long" class="sound-box" data-type="long">
                            <div class="box-icon">${level.longIcon}</div>
                            <div class="box-label">${level.longLabel}</div>
                        </div>
                    </div>
                    <div class="drag-zone">
                        <div id="sound-bubble" class="sound-bubble gemoji" title="Tap to hear again">${round.icon}</div>
                    </div>
                    <div class="feedback-text" id="feedback" aria-live="polite"></div>
                  </div>
                </div>
            `;

            const bubble = document.getElementById('sound-bubble');
            const boxShort = document.getElementById('box-short');
            const boxLong = document.getElementById('box-long');
            const feedback = document.getElementById('feedback');
            const boxes = [boxShort, boxLong];

            document.getElementById('listen-btn').onclick = () => speak(level.instruction);

            function playWord() {
                if (!answered && !bubble.dataset.dragged) speak(round.word);
            }
            bubble.onclick = playWord;

            boxes.forEach(box => {
                box.onclick = () => {
                    if (answered) return;
                    speak(box.dataset.type === 'short' ? level.shortLabel : level.longLabel);
                };
            });

            function handleAnswer(chosenType, chosenBox) {
                if (answered) return;
                answered = true;
                if (chosenType === round.type) {
                    chosenBox.classList.add('correct');
                    feedback.innerText = "Correct!";
                    feedback.style.color = "#2F855A";
                    speak("Correct!");
                    if (window.GameHub) {
                        window.GameHub.playSound('correct');
                        window.GameHub.triggerVFX(window.innerWidth / 2, window.innerHeight / 2);
                    }
                    later(() => {
                        if (roundIdx < rounds.length - 1) {
                            roundIdx++;
                            render();
                        } else {
                            nextRound();
                        }
                    }, 1500);
                } else {
                    mistakes[levelIndex]++;
                    tracker()?.mistake(levelIndex + 1);
                    chosenBox.classList.add('wrong');
                    feedback.innerText = "Try again!";
                    feedback.style.color = "#C53030";
                    speak("Try again!");
                    if (window.GameHub) window.GameHub.playSound('wrong');
                    later(() => {
                        chosenBox.classList.remove('wrong');
                        feedback.innerText = "";
                        answered = false;
                        speak(round.word);
                    }, 1500);
                }
            }

            attachDrag(bubble, (x, y) => {
                bubble.style.transform = '';
                const hit = boxes.find(b => inside(b.getBoundingClientRect(), x, y));
                if (hit) handleAnswer(hit.dataset.type, hit);
            });

            // First round: read the instruction. Later rounds: read the new word.
            later(() => {
                if (roundIdx === 0) speak(level.instruction);
                else playWord();
            }, 500);
        }

        render();
    }
})();
