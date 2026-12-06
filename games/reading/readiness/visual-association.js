/**
Game 3: Visual & Logical Association
Filename: games/read_d1_g3.js
15 fixed levels: 1-5 tools, 6-10 context, 11-15 advanced logic
MISTAKE: any wrong option tap (tracked in `mistakes`, not shown).
SCORE: 10 points per level, minus 2 per mistake on that level (never below 0).
*/
(function () {
    'use strict';

    const totalRounds = 15;
    const POINTS_PER_LEVEL = 10;
    const POINTS_LOST_PER_MISTAKE = 2;

    let score = 0;
    let levelIndex = 0;
    let token = 0;
    let solved = false;
    let mistakes = [];
    let stage = null;
    let speechText = '';
    const tracker = () => (window.GameHub && window.GameHub.tracking) || null;

    const toolPairs = [
        { prompt: '🔒', match: '🗝️', others: ['🔨', '📱', '🚗'], label: "Find the right tool to open this!" },
        { prompt: '🖌️', match: '🎨', others: ['📓', '🛒', '🧵'], label: "What else do we need to paint?" },
        { prompt: '✉️', match: '📮', others: ['🗑️', '📦', '🗄️'], label: "Where do we put this letter?" },
        { prompt: '🔌', match: '💡', others: ['🕯️', '🥽', '🚰'], label: "What completes this?" },
        { prompt: '🩺', match: '👂', others: ['👁️', '🦷', '🦶'], label: "What do we use this tool for?" }
    ];
    const contextPairs = [
        { prompt: '🌧️', match: '☂️', others: ['☀️', '🕶️', '🧢'], label: "Rainy cloud! What do we need?" },
        { prompt: '🐟', match: '🌊', others: ['🎪', '🕸️', '🌲'], label: "Where does this fish live?" },
        { prompt: '🐦', match: '🌲', others: ['🌊', '🕸️', '🚗'], label: "Where does this bird live?" },
        { prompt: '🐄', match: '🥛', others: ['🍯', '🥚', '🍞'], label: "What does this animal give us?" },
        { prompt: '🐝', match: '🍯', others: ['🥛', '🥩', '🍟'], label: "What does this bee make for us?" }
    ];
    const advancedPairs = [
        { prompt: '🏸', match: '[SHUTTLECOCK]', others: ['⚽', '🏀', '⚾'], label: "Choose the right ball for this racket!" },
        { prompt: '🐇', match: '🥕', others: ['⚪', '🧀', '🦴'], label: "What does the rabbit eat?" },
        { prompt: '🐭', match: '🧀', others: ['🥨', '🥕', '🐟'], label: "What does the mouse eat?" },
        { prompt: '🐶', match: '🦴', others: ['🍡', '🥕', '🧀'], label: "What is the dog's favorite food?" },
        { prompt: '🐒', match: '🍌', others: ['🌙', '🦴', '🥩'], label: "What does the monkey eat?" }
    ];

    window.initGame = function (containerId) {
        stage = document.getElementById(containerId);
        if (!stage) return;
        stage.innerHTML = '';
        levelIndex = 0;
        score = 0;
        mistakes = Array(totalRounds).fill(0);
        tracker()?.start({
            gameCode: stage.dataset.gameCode || window.GAME_CONTEXT?.gameCode,
            roundCount: totalRounds,
            gameVersion: Number(stage.dataset.gameVersion || window.GAME_CONTEXT?.gameVersion || 1)
        });

        const wrapper = document.createElement('div');
        wrapper.style.cssText = `display: flex; flex-direction: column; align-items: center; width: 100%; max-width: 100%; animation: fadeIn 0.5s ease; user-select: none; padding: 10px; box-sizing: border-box; justify-content: flex-start; font-family: 'Segoe UI', sans-serif, Arial;`;

        const header = document.createElement('div');
        header.style.cssText = "display: flex; justify-content: center; align-items: center; width: 100%; max-width: 350px; margin-bottom: 10px;";
        const stats = document.createElement('div');
        stats.id = "game-stats";
        stats.style.cssText = `font-weight: bold; color: #718096; font-size: 1rem; background: #EDF2F7; padding: 6px 14px; border-radius: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.05);`;
        header.appendChild(stats);

        const instruction = document.createElement('h2');
        instruction.id = "game-instruction";
        instruction.style.cssText = "margin-bottom: 15px; color: #2D3748; text-align: center; font-size: 1.3rem; width: 100%; min-height: 40px;";

        const promptContainer = document.createElement('div');
        promptContainer.id = "prompt-container";
        promptContainer.style.cssText = `background: #F7FAFC; padding: 20px; border-radius: 50%; border: 5px solid #4A90E2; margin-bottom: 20px; width: 120px; height: 120px; display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 15px rgba(0, 0, 0, 0.05);`;
        const promptIcon = document.createElement('div');
        promptIcon.id = "prompt-icon";
        promptIcon.style.fontSize = "70px";
        promptContainer.appendChild(promptIcon);

        const grid = document.createElement('div');
        grid.id = "game-grid";
        grid.style.cssText = `display: grid; gap: 15px; margin-bottom: 20px; min-height: 220px; align-items: center; justify-content: center; width: 100%; grid-template-columns: repeat(2, 120px);`;

        wrapper.appendChild(header);
        wrapper.appendChild(instruction);
        wrapper.appendChild(promptContainer);
        wrapper.appendChild(grid);
        stage.appendChild(wrapper);

        if (window.GameHub && typeof window.GameHub.addTool === 'function') {
            window.GameHub.addTool('🔊 Listen', () => speakAgain());
        }

        renderRound();
    };

    window.GameStats = {
        mistakes: () => mistakes.slice(),
        score: () => score
    };

    function speakAgain() {
        if (window.GameHub && speechText) window.GameHub.speak(speechText);
    }

    function updateStats() {
        const stats = document.getElementById('game-stats');
        if (stats) stats.innerText = `Level: ${levelIndex + 1} / ${totalRounds} | Score: ${score}`;
    }

    function renderRound() {
        token++;
        solved = false;
        const my = token;
        tracker()?.setCurrentRound(levelIndex + 1);

        const grid = document.getElementById('game-grid');
        const instruction = document.getElementById('game-instruction');
        const promptIcon = document.getElementById('prompt-icon');
        if (!grid) return;

        grid.innerHTML = '';
        updateStats();

        let currentPair;
        if (levelIndex < 5) currentPair = toolPairs[levelIndex];
        else if (levelIndex < 10) currentPair = contextPairs[levelIndex - 5];
        else currentPair = advancedPairs[levelIndex - 10];

        instruction.innerText = currentPair.label;
        speechText = currentPair.label;
        speakAgain();

        promptIcon.innerText = currentPair.prompt;
        promptIcon.style.animation = 'none';
        promptIcon.offsetHeight;
        promptIcon.style.animation = "bounceIn 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55)";

        let options = [
            { text: currentPair.match, isCorrect: true },
            ...currentPair.others.slice(0, 3).map(o => ({ text: o, isCorrect: false }))
        ];
        options = options.sort(() => 0.5 - Math.random());

        options.forEach(opt => {
            const card = createCard(opt.text);
            card.onclick = (e) => {
                if (my !== token || solved) return;
                if (opt.isCorrect) onCorrect(e, card, grid, my);
                else onWrong(card);
            };
            grid.appendChild(card);
        });
    }

    function createCard(symbol) {
        const card = document.createElement('button');
        if (symbol === '[SHUTTLECOCK]') {
            card.innerHTML = `<img src="Static/Icons/shuttlecock.png" alt="shuttlecock" style="width: 50px; height: 50px; object-fit: contain; display: inline-block; vertical-align: middle;">`;
        } else {
            card.innerText = symbol;
        }
        card.className = 'gemoji';
        card.style.cssText = `font-size: 45px; width: 110px; height: 110px; border: 3px solid #E2E8F0; border-radius: 24px; background: white; cursor: pointer; transition: all 0.2s; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 6px rgba(0,0,0,0.05); outline: none; margin: auto;`;
        card.onmouseenter = () => card.style.transform = "scale(1.05)";
        card.onmouseleave = () => card.style.transform = "scale(1)";
        return card;
    }

    function onCorrect(e, card, grid, my) {
        solved = true;
        score += Math.max(0, POINTS_PER_LEVEL - POINTS_LOST_PER_MISTAKE * mistakes[levelIndex]);
        updateStats();
        if (window.GameHub) {
            window.GameHub.triggerVFX(e.clientX, e.clientY);
            window.GameHub.playSound('correct');
        }
        card.style.background = "#C6F6D5";
        card.style.borderColor = "#48BB78";
        card.style.transform = "scale(1.1)";
        grid.querySelectorAll('button').forEach(b => b.style.pointerEvents = 'none');
        setTimeout(() => { if (my === token) nextRound(); }, 1000);
    }

    function onWrong(card) {
        tracker()?.mistake(levelIndex + 1);
        mistakes[levelIndex]++;
        if (window.GameHub) window.GameHub.playSound('wrong');
        card.style.animation = "shake 0.4s";
        card.style.background = "#FFF5F5";
        card.style.borderColor = "#F56565";
        setTimeout(() => {
            card.style.animation = "";
            card.style.background = "white";
            card.style.borderColor = "#E2E8F0";
        }, 400);
    }

    function nextRound() {
        if (levelIndex < totalRounds - 1) {
            tracker()?.flush();
            levelIndex++;
            renderRound();
        } else {
            token++;
            tracker()?.finish();
            if (window.GameHub && window.GameHub.showComplete) {
                window.GameHub.showComplete(
                    "Logic Master!",
                    `You completed all the levels! Score: ${score} / ${totalRounds * POINTS_PER_LEVEL}`
                );
            }
        }
    }

    function previousRound() {
        if (levelIndex > 0) {
            levelIndex--;
            renderRound();
        }
    }

    if (!document.getElementById('game-vfx-styles')) {
        const style = document.createElement('style');
        style.id = 'game-vfx-styles';
        style.innerHTML = `
            @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-8px); } 75% { transform: translateX(8px); } }
            @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
            @keyframes bounceIn { 0% { transform: scale(0.3); opacity: 0; } 50% { transform: scale(1.05); opacity: 1; } 70% { transform: scale(0.9); } 100% { transform: scale(1); } }
        `;
        document.head.appendChild(style);
    }

    window.nextRound = nextRound;
    window.previousRound = previousRound;
})();