/**
 * Game 2: Finding Similar Images (Spatial & Shadow Logic)
 * Filename: games/read_d1_g2.js
 * 10 fixed levels: 1-3 theme match, 4-6 shape match, 7-10 shadow & direction match
 * MISTAKE: any wrong card tap (tracked in `mistakes`, not shown).
 * SCORE: 10 points per level, minus 2 per mistake on that level (never below 0).
 */
(function () {
    'use strict';

    const totalRounds = 10;
    const POINTS_PER_LEVEL = 10;
    const POINTS_LOST_PER_MISTAKE = 2;

    let levelIndex = 0;
    let score = 0;
    let token = 0;
    let solved = false;
    let mistakes = [];
    let stage = null;
    let speechText = '';
    const tracker = () => (window.GameHub && window.GameHub.tracking) || null;

    // Fixed level design (0-based index = level - 1)
    const ROUNDS = [
        // Theme match
        { type: 'theme', target: '🦁', set: ['🦁', '🐯', '🐱', '🐶', '🦊'], text: 'Find the image that matches the target!' },
        { type: 'theme', target: '🚗', set: ['🚗', '🚕', '🚙', '🚌', '🏎️'], text: 'Find the image that matches the target!' },
        { type: 'theme', target: '🍏', set: ['🍏', '🍐', '🥝', '🥦', '🎾'], text: 'Find the image that matches the target!' },
        // Shape match (ignore colour)
        { type: 'shape', target: '🔴', distractor: '🔺', text: 'Match the shape (and ignore the color)!' },
        { type: 'shape', target: '🟡', distractor: '⭐', text: 'Match the shape (and ignore the color)!' },
        { type: 'shape', target: '🟦', distractor: '💎', text: 'Match the shape (and ignore the color)!' },
        // Shadow & direction
        { type: 'shadow', target: '📞', others: ['🚗', '🐦'], text: 'Match the shadow to the real image (pay attention to the correct direction)!' },
        { type: 'shadow', target: '🐟', others: ['👟', '🎺'], text: 'Match the shadow to the real image (pay attention to the correct direction)!' },
        { type: 'shadow', target: '🐕', others: ['🔫', '🐎'], text: 'Match the shadow to the real image (pay attention to the correct direction)!' },
        { type: 'shadow', target: '🦈', others: ['🐦', '🚗'], text: 'Match the shadow to the real image (pay attention to the correct direction)!' }
    ];

    window.initGame = function (containerId) {
        stage = document.getElementById(containerId);
        if (!stage) return;
        levelIndex = 0;
        score = 0;
        mistakes = Array(totalRounds).fill(0);
        tracker()?.start({
            gameCode: stage.dataset.gameCode || window.GAME_CONTEXT?.gameCode,
            roundCount: totalRounds,
            gameVersion: Number(stage.dataset.gameVersion || window.GAME_CONTEXT?.gameVersion || 1)
        });

        stage.innerHTML = '';
        const wrapper = document.createElement('div');
        wrapper.style.cssText = `
            display: flex; flex-direction: column; align-items: center;
            width: 100%; max-width: 100%; animation: fadeIn 0.5s ease; user-select: none;
            padding: 10px; box-sizing: border-box; justify-content: flex-start;
            direction: ltr; font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
        `;

        const header = document.createElement('div');
        header.style.cssText = "display: flex; justify-content: center; align-items: center; width: 100%; max-width: 350px; margin-bottom: 10px;";
        const stats = document.createElement('div');
        stats.id = "game-stats";
        stats.style.cssText = "font-weight: bold; color: #718096; font-size: 1rem; background: #EDF2F7; padding: 6px 14px; border-radius: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.05);";
        header.appendChild(stats);

        const instruction = document.createElement('h2');
        instruction.id = "game-instruction";
        instruction.style.cssText = "margin-bottom: 10px; color: #2D3748; text-align: center; font-size: 1.4rem; width: 100%;";

        const targetContainer = document.createElement('div');
        targetContainer.style.cssText = `
            background: #F7FAFC; padding: 15px; border-radius: 20px;
            border: 3px dashed #CBD5E0; margin-bottom: 15px;
            display: flex; flex-direction: column; align-items: center; width: 140px;
        `;
        const targetLabel = document.createElement('p');
        targetLabel.innerText = "Target";
        targetLabel.style.cssText = "font-size: 0.9rem; font-weight: bold; color: #A0AEC0; margin: 0 0 5px 0; letter-spacing: 1px;";
        const targetIcon = document.createElement('div');
        targetIcon.id = "target-icon";
        targetIcon.style.cssText = "font-size: 60px; display: inline-block;";
        targetContainer.appendChild(targetLabel);
        targetContainer.appendChild(targetIcon);

        const grid = document.createElement('div');
        grid.id = "game-grid";
        grid.style.cssText = "display: grid; gap: 10px; margin-bottom: 20px; min-height: 220px; align-items: center; justify-content: center; width: 100%;";

        wrapper.appendChild(header);
        wrapper.appendChild(instruction);
        wrapper.appendChild(targetContainer);
        wrapper.appendChild(grid);
        stage.appendChild(wrapper);

        if (window.GameHub && typeof window.GameHub.addTool === 'function') {
            window.GameHub.addTool('🔊 Listen', () => speakAgain());
        }

        renderLevel();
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

    function renderLevel() {
        token++;
        solved = false;
        const my = token;
        tracker()?.setCurrentRound(levelIndex + 1);

        const grid = document.getElementById('game-grid');
        const instruction = document.getElementById('game-instruction');
        const targetIcon = document.getElementById('target-icon');
        if (!grid || !instruction || !targetIcon) return;

        const r = ROUNDS[levelIndex];
        grid.innerHTML = '';
        grid.style.gridTemplateColumns = "repeat(3, 100px)";
        targetIcon.style.filter = "none";
        targetIcon.style.transform = "scale(1)";
        targetIcon.innerText = r.target;
        if (r.type === 'shadow') targetIcon.style.filter = "brightness(0)";

        instruction.innerText = r.text;
        speechText = r.text;
        updateStats();
        speakAgain();

        renderOptions(grid, buildOptions(r), my);
    }

    function buildOptions(r) {
        if (r.type === 'theme') {
            return [
                { symbol: r.target, transform: "scaleX(1)", isCorrect: true },
                ...r.set.filter(i => i !== r.target).map(s => ({ symbol: s, transform: "scaleX(1)", isCorrect: false }))
            ];
        }
        if (r.type === 'shape') {
            const opts = [{ symbol: r.target, transform: "scaleX(1)", isCorrect: true }];
            for (let i = 0; i < 5; i++) opts.push({ symbol: r.distractor, transform: "scaleX(1)", isCorrect: false });
            return opts;
        }
        // shadow: correct target, reversed target as strong distractors, and two other items
        return [
            { symbol: r.target, transform: "scaleX(1)", isCorrect: true },
            { symbol: r.target, transform: "scaleX(-1)", isCorrect: false },
            { symbol: r.target, transform: "scaleY(-1)", isCorrect: false },
            { symbol: r.others[0], transform: "scaleX(1)", isCorrect: false },
            { symbol: r.others[0], transform: "scaleX(-1)", isCorrect: false },
            { symbol: r.others[1], transform: "scaleX(1)", isCorrect: false }
        ];
    }

    function renderOptions(grid, options, my) {
        // Shuffle only the on-screen positions
        options.sort(() => 0.5 - Math.random());
        options.forEach(opt => {
            const card = createCard(opt.symbol, opt.transform);
            card.onclick = (e) => {
                if (my !== token || solved) return;
                if (opt.isCorrect) onCorrect(e, card, grid, my);
                else onWrong(card);
            };
            grid.appendChild(card);
        });
    }

    function createCard(symbol, transformValue) {
        const card = document.createElement('button');
        card.innerHTML = `<span style="display:inline-block; pointer-events:none; transform:${transformValue};">${symbol}</span>`;
        card.className = 'gemoji';
        card.style.cssText = `
            font-size: 40px; width: 90px; height: 90px;
            border: 3px solid #E2E8F0; border-radius: 20px;
            background: white; cursor: pointer; transition: all 0.2s;
            display: flex; align-items: center; justify-content: center;
            box-shadow: 0 4px 6px rgba(0,0,0,0.05); outline: none; margin: auto;
        `;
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
        grid.querySelectorAll('button').forEach(b => b.style.pointerEvents = 'none');
        setTimeout(() => { if (my === token) nextRound(); }, 800);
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
            renderLevel();
        } else {
            token++;
            tracker()?.finish();
            if (window.GameHub && window.GameHub.showComplete) {
                window.GameHub.showComplete(
                    "Observation Champion!",
                    `You completed all the challenges! Score: ${score} / ${totalRounds * POINTS_PER_LEVEL}`
                );
            }
        }
    }

    function previousRound() {
        if (levelIndex > 0) {
            levelIndex--;
            renderLevel();
        }
    }

    if (!document.getElementById('game-vfx-styles')) {
        const style = document.createElement('style');
        style.id = 'game-vfx-styles';
        style.innerHTML = `
            @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-8px); } 75% { transform: translateX(8px); } }
            @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        `;
        document.head.appendChild(style);
    }

    window.nextRound = nextRound;
    window.previousRound = previousRound;
})();