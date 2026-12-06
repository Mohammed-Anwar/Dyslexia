/**
 * Game: Sound Match
 * Filename: unwritten-sounds.js
 * Logic: The child hears a word and taps the option that starts with the same sound.
 * Mistake: every tap on a wrong option card (counted per level in `mistakes`).
 * Dyslexia focus: phonemic awareness through sound-to-sound matching.
 */
(function () {
    let levelIndex = 0;
    let currentStage = null;
    let mistakes = [];
    let timers = [];
    let trackingFinished = false;  // finish() and the completion popup run only once per session
    const tracker = () => (window.GameHub && window.GameHub.tracking) || null;
    const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };
    const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

    const gameData = [
        {
            targetWord: "Unicorn",
            targetImage: "🦄",
            instruction: "Listen closely... Yyy-Unicorn. Which one starts with the same sound?",
            explanation: "Great! 'Yellow' starts with the same 'Y' sound as 'Unicorn'.",
            options: [
                { word: "Yellow", image: "🟨", isCorrect: true },
                { word: "Umbrella", image: "☂️", isCorrect: false }
            ]
        },
        {
            targetWord: "Union",
            targetImage: "🤝",
            instruction: "Listen: Yyy-Union... Which word is its sound brother?",
            explanation: "Awesome! 'Yo-yo' starts with the same sound.",
            options: [
                { word: "Under", image: "⬇️", isCorrect: false },
                { word: "Yo-yo", image: "🪀", isCorrect: true }
            ]
        },
        {
            targetWord: "One",
            targetImage: "1️⃣",
            instruction: "Listen to the word: Www-One. Which one starts with the exact same sound?",
            explanation: "Correct! 'Watermelon' starts with the hidden 'W' sound found in 'One'.",
            options: [
                { word: "Watermelon", image: "🍉", isCorrect: true },
                { word: "Orange", image: "🍊", isCorrect: false }
            ]
        },
        {
            targetWord: "Use",
            targetImage: "🛠️",
            instruction: "Listen: Yyy-Use... Which word has the same starting sound?",
            explanation: "Champion! 'Yogurt' starts with the same sound.",
            options: [
                { word: "Yogurt", image: "🍦", isCorrect: true },
                { word: "Up", image: "⬆️", isCorrect: false }
            ]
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

    function finish() {
        if (trackingFinished) return;
        trackingFinished = true;
        tracker()?.finish();
        if (window.GameHub && window.GameHub.showComplete) {
            window.GameHub.showComplete("Well Done!", "You are a sound matching expert!", { mistakes: [...mistakes] });
        }
    }

    function nextRound() {
        if (levelIndex < totalLevels - 1) {
            tracker()?.flush();
            levelIndex++;
            renderLevel();
        } else {
            finish();
        }
    }
    window.nextRound = nextRound;

    function renderLevel() {
        clearTimers();
        tracker()?.setCurrentRound(levelIndex + 1);
        const data = gameData[levelIndex];

        currentStage.innerHTML = `
            <style>
                .sound-match-container {
                    display: flex; flex-direction: column; align-items: center;
                    gap: 30px; padding: 20px;
                    font-family: 'Comic Sans MS', 'Chalkboard SE', Arial, sans-serif;
                }
                .status-row {
                    display: flex; width: 100%; justify-content: space-between; align-items: center;
                }
                .level-indicator {
                    background: #EDF2F7; padding: 8px 20px; border-radius: 20px;
                    font-weight: bold; color: #4A5568; font-size: 1.1rem;
                }
                .listen-btn {
                    background: #ED8936; color: white; border: none; padding: 10px 20px;
                    border-radius: 20px; font-size: 1.1rem; font-weight: bold; cursor: pointer;
                    box-shadow: 0 4px 0 #C05621;
                }
                .listen-btn:active { transform: translateY(4px); box-shadow: none; }
                .instruction-box {
                    background: #EBF8FF; padding: 20px; border-radius: 20px;
                    border: 3px solid #63B3ED; text-align: center; font-size: 1.0rem;
                    font-weight: bold; color: #2B6CB0; max-width: 600px;
                }
                .target-card {
                    background: #FEFCBF; padding: 30px 60px; border-radius: 20px;
                    box-shadow: 0px 8px 0px #ECC94B; text-align: center; cursor: pointer;
                    transition: transform 0.2s; border: 3px solid #FAF089;
                }
                .target-card:hover { transform: scale(1.05); }
                .target-image { font-size: 4rem; line-height: 1; margin-bottom: 10px; }
                .target-word { font-size: 1.5rem; font-weight: 900; color: #744210; }
                .options-container { display: flex; gap: 30px; justify-content: center; width: 100%; }
                .option-card {
                    display: flex; flex-direction: column; align-items: center; background: white;
                    padding: 20px; border: 4px solid #E2E8F0; border-radius: 20px; cursor: pointer;
                    transition: all 0.2s; min-width: 150px;
                }
                .option-card:hover {
                    transform: translateY(-8px); border-color: #4299E1;
                    box-shadow: 0px 8px 15px rgba(66, 153, 225, 0.2);
                }
                .option-card.correct { background: #C6F6D5; border-color: #48BB78; }
                .option-card.wrong { background: #FED7D7; border-color: #F56565; }
                .option-image { font-size: 3rem; }
                .option-text { font-size: 1.0rem; font-weight: bold; color: #4A5568; margin-top: 10px; }
                .feedback-text { min-height: 30px; font-size: 1.2rem; font-weight: bold; color: #4A5568; text-align: center; }
            </style>

            <div class="sound-match-container">
                <div class="status-row">
                    <div class="level-indicator">Level ${levelIndex + 1} of ${totalLevels}</div>
                    <button id="listen-btn" class="listen-btn">👂 Listen</button>
                </div>
                <div class="instruction-box">${data.instruction}</div>
                <div class="feedback-text" id="feedback" aria-live="polite"></div>
                <div class="target-card" id="target-card">
                    <div class="target-image gemoji">${data.targetImage}</div>
                    <div class="target-word">${data.targetWord}</div>
                </div>
                <div class="options-container" id="options"></div>
            </div>
        `;

        const targetCard = document.getElementById('target-card');
        const optionsContainer = document.getElementById('options');
        const feedback = document.getElementById('feedback');
        let locked = false;

        document.getElementById('listen-btn').onclick = () => speak(data.instruction);
        targetCard.onclick = () => speak(data.targetWord);

        data.options.forEach(opt => {
            const card = document.createElement('div');
            card.className = 'option-card';
            card.innerHTML = `
                <div class="option-image gemoji">${opt.image}</div>
                <div class="option-text">${opt.word}</div>
            `;

            card.onclick = (e) => {
                if (locked || card.classList.contains('wrong')) return;
                speak(opt.word);

                if (opt.isCorrect) {
                    locked = true;
                    card.classList.add('correct');
                    feedback.innerText = data.explanation;
                    feedback.style.color = "#2F855A";
                    if (window.GameHub) {
                        window.GameHub.playSound('correct');
                        window.GameHub.triggerVFX(e.clientX, e.clientY);
                    }
                    later(nextRound, 2000);
                } else {
                    mistakes[levelIndex]++;
                    tracker()?.mistake(levelIndex + 1);
                    card.classList.add('wrong');
                    feedback.innerText = "Try again! The sounds don't match.";
                    feedback.style.color = "#C53030";
                    if (window.GameHub) window.GameHub.playSound('wrong');
                    later(() => {
                        card.classList.remove('wrong');
                        feedback.style.color = "#4A5568";
                    }, 1500);
                }
            };

            optionsContainer.appendChild(card);
        });

        // Read the instruction when the level starts
        later(() => speak(data.instruction), 500);
    }
})();
