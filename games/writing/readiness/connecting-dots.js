// Writing > Readiness > Connecting dots & Letters
// 15 rounds in 3 levels (stages). Mistakes and score are tracked silently in window.GameResults.
window.initGame = function (stageId) {
  const stage = document.getElementById(stageId);

  // DATABASE: one entry per round
  // stage = level (1-3) | name = shape name | d = SVG path | say = spoken instruction
  const gameData = [
    { stage: 1, name: "Straight", d: "M 80,140 L 400,140", say: "Trace the straight line from the star to the target. Do not lift your finger." },
    { stage: 1, name: "Zigzag", d: "M 80,220 L 160,60 L 240,220 L 320,60 L 400,220", say: "Trace the zigzag line from the star to the target. Do not lift your finger." },
    { stage: 1, name: "Wavy", d: "M 80,140 Q 120,40 160,140 T 240,140 T 320,140 T 400,140", say: "Trace the wavy line from the star to the target." },
    { stage: 1, name: "Steps", d: "M 80,220 L 160,220 L 160,100 L 240,100 L 240,220 L 320,220 L 320,100 L 400,100", say: "Trace the steps from the star to the target. Go up and down without lifting your finger." },
    { stage: 1, name: "Loops", d: "M 80,190 C 140,190 140,70 100,70 C 60,70 140,230 200,230 C 260,230 260,70 220,70 C 180,70 260,230 320,230 C 380,230 380,70 340,70 C 300,70 380,230 420,230", say: "Trace the loops from the star to the target." },
    { stage: 2, name: "Circle", d: "M 240,40 A 100,100 0 1,0 240.01,40", say: "Trace the circle. Start at the star and go all the way around." },
    { stage: 2, name: "Square", d: "M 140,60 L 340,60 L 340,220 L 140,220 Z", say: "Trace the square. Go around all four sides." },
    { stage: 2, name: "Triangle", d: "M 240,60 L 340,220 L 140,220 Z", say: "Trace the triangle. Go around all three sides." },
    { stage: 2, name: "Heart", d: "M 240,100 C 240,100 210,40 140,60 C 70,80 120,180 240,260 C 360,180 410,80 340,60 C 270,40 240,100 240,100", say: "Trace the heart. Start at the star and go all the way around." },
    { stage: 2, name: "Star", d: "M 240,40 L 270,130 L 360,130 L 285,180 L 315,260 L 240,200 L 165,260 L 195,180 L 120,130 L 210,130 Z", say: "Trace the star. Go around all five points." },
    { stage: 3, name: "Letter 'c'", d: "M 300,100 C 300,50 180,50 180,140 C 180,230 300,230 300,180", say: "Trace the letter c. Start at the star and follow the arrows." },
    { stage: 3, name: "Letter 'a'", d: "M 280,90 C 240,50 160,80 160,150 C 160,220 240,240 280,210 L 280,70 L 280,230", say: "Trace the letter a. Start at the star and follow the arrows." },
    { stage: 3, name: "Letter 'd'", d: "M 280,110 C 240,70 160,90 160,160 C 160,230 240,250 280,210 L 280,40 L 280,230", say: "Trace the letter d. Start at the star and follow the arrows." },
    { stage: 3, name: "Letter 'b'", d: "M 200,40 L 200,220 C 200,220 200,130 250,130 C 310,130 310,220 250,220 L 200,220", say: "Trace the letter b. Start at the star and follow the arrows." },
    { stage: 3, name: "Letter 's'", d: "M 320,90 C 320,40 220,30 220,100 C 220,170 320,160 320,230 C 320,280 220,280 220,240", say: "Trace the letter s. Start at the star and follow the arrows." }
  ];

  // One slot per level (stage). Never shown in the UI.
  const mistakes = new Array(gameData.length).fill(0);
  const POINTS_PER_LEVEL = 100, COST_PER_MISTAKE = 10;
  const SVG_NS = "http://www.w3.org/2000/svg";

  let levelIndex = 0;
  let progress = 0, drawing = false, offTrack = false;
  let pathEl = null, totalLength = 0;

  const tracker = () => (window.GameHub && window.GameHub.tracking) || null;
  tracker()?.start({
    gameCode: stage.dataset.gameCode || window.GAME_CONTEXT?.gameCode,
    roundCount: gameData.length,
    gameVersion: Number(stage.dataset.gameVersion || window.GAME_CONTEXT?.gameVersion || 1)
  });

  stage.innerHTML = `
    <style>
      .cd-wrap { display:flex; flex-direction:column; align-items:center; gap:14px; padding:20px; width:100%; height:100%; font-family:sans-serif; user-select:none; -webkit-user-select:none; }
      .cd-header { display:flex; justify-content:space-between; align-items:center; width:min(480px,92%); }
      .cd-progress { font-weight:700; color:#64748b; margin:0; }
      .cd-speak-btn { background:none; border:none; font-size:1.8rem; cursor:pointer; padding:5px; border-radius:50%; transition:.2s; }
      .cd-speak-btn:hover { background:#e2e8f0; }
      .cd-title { font-size:1.2rem; font-weight:700; color:#1e293b; text-align:center; margin:0; }
      .cd-canvas-wrap { position:relative; width:min(480px,92%); }
      .cd-svg { width:100%; display:block; background:#F8FAFC; border-radius:16px; border:3px solid #E2E8F0; touch-action:none; }
      .cd-pen { position:absolute; width:44px; height:44px; border-radius:50%; background:#48BB78; box-shadow:0 3px 0 #2f855a; display:flex; align-items:center; justify-content:center; font-size:22px; pointer-events:none; transform:translate(-50%,-50%); z-index:10; transition:transform .1s; }
      .cd-pen.drawing { transform:translate(-50%,-50%) scale(1.1); }
      .cd-hint { color:#64748b; font-size:.9rem; font-weight:600; text-align:center; }
      .neon-glow { filter: drop-shadow(0 0 10px #48BB78) drop-shadow(0 0 20px #48BB78); stroke:#48BB78 !important; stroke-width:10px !important; transition:all .3s ease; }
    </style>
    <div class="cd-wrap">
      <div class="cd-header">
        <p class="cd-progress">Round <span id="cd-round">1</span> / ${gameData.length}</p>
        <button id="cd-speak-btn" class="cd-speak-btn" title="Listen again">🔊</button>
      </div>
      <p class="cd-title" id="cd-title"></p>
      <div class="cd-canvas-wrap">
        <svg id="cd-svg" class="cd-svg" viewBox="0 0 480 280"></svg>
        <div class="cd-pen" id="cd-pen">✨</div>
      </div>
      <p class="cd-hint">Press and drag without lifting until the end!</p>
    </div>`;

  const svg = document.getElementById("cd-svg");
  const pen = document.getElementById("cd-pen");
  const titleEl = document.getElementById("cd-title");
  const roundEl = document.getElementById("cd-round");

  function say() {
    const r = gameData[levelIndex];
    if (r && window.GameHub) window.GameHub.speak(r.say, 'en-US');
  }
  document.getElementById("cd-speak-btn").onclick = say;

  function mistake() {
    mistakes[gameData[levelIndex].stage - 1]++;
    tracker()?.mistake(levelIndex + 1);
  }

  function finish() {
    const levelScores = mistakes.map(m => Math.max(0, POINTS_PER_LEVEL - m * COST_PER_MISTAKE));
    window.GameResults = { mistakes: [...mistakes], levelScores, score: levelScores.reduce((a, b) => a + b, 0) };
  }

  function nextRound() {
    if (levelIndex >= gameData.length - 1) {
      tracker()?.finish();
      finish();
      window.GameHub.showComplete("Master Tracer!", "You've successfully completed all writing prep levels.");
    } else {
      tracker()?.flush();
      levelIndex++;
      renderLevel();
    }
  }

  function positionPen(svgX, svgY) {
    const rect = svg.getBoundingClientRect();
    pen.style.left = (svgX * rect.width / 480) + "px";
    pen.style.top = (svgY * rect.height / 280) + "px";
  }

  function toSvgCoords(clientX, clientY) {
    const rect = svg.getBoundingClientRect();
    return [((clientX - rect.left) / rect.width) * 480, ((clientY - rect.top) / rect.height) * 280];
  }

  function resetPath() {
    progress = 0;
    const fill = document.getElementById("cd-progress-path");
    fill.style.transition = "stroke-dashoffset .3s ease";
    fill.style.strokeDashoffset = totalLength;
    const p = pathEl.getPointAtLength(0);
    positionPen(p.x, p.y);
    setTimeout(() => { fill.style.transition = ""; }, 300);
  }

  function renderLevel() {
    progress = 0; drawing = false; offTrack = false;
    tracker()?.setCurrentRound(levelIndex + 1);
    const cur = gameData[levelIndex];
    titleEl.innerText = `Trace: ${cur.name}`;
    roundEl.innerText = levelIndex + 1;
    say();

    // Hidden path used only for measuring
    pathEl = document.createElementNS(SVG_NS, "path");
    pathEl.setAttribute("d", cur.d);
    svg.innerHTML = "";
    svg.appendChild(pathEl);
    totalLength = pathEl.getTotalLength();

    let arrowsHTML = "";
    for (let i = 40; i < totalLength - 20; i += 70) {
      const p1 = pathEl.getPointAtLength(i), p2 = pathEl.getPointAtLength(i + 5);
      const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x) * (180 / Math.PI);
      arrowsHTML += `<text x="${p1.x}" y="${p1.y + 6}" font-size="16" fill="#A0AEC0" text-anchor="middle" transform="rotate(${angle}, ${p1.x}, ${p1.y})">▶</text>`;
    }
    const startPt = pathEl.getPointAtLength(0), endPt = pathEl.getPointAtLength(totalLength);

    svg.innerHTML = `
      <path d="${cur.d}" stroke="#CBD5E0" stroke-width="8" stroke-dasharray="0 22" stroke-linecap="round" fill="none"/>
      ${arrowsHTML}
      <path id="cd-progress-path" d="${cur.d}" stroke="#48BB78" stroke-width="8" stroke-linecap="round" fill="none"
        stroke-dasharray="${totalLength}" stroke-dashoffset="${totalLength}"/>
      <text x="${startPt.x}" y="${startPt.y - 15}" font-size="28" text-anchor="middle">⭐</text>
      <text x="${endPt.x}" y="${endPt.y + 10}" font-size="28" text-anchor="middle">🎯</text>`;
    svg.appendChild(pathEl);
    positionPen(startPt.x, startPt.y);
    pen.classList.remove("drawing");
  }

  function handleMove(clientX, clientY, event) {
    if (!drawing) return;
    const [x, y] = toSvgCoords(clientX, clientY);

    // Look only forward along the path, so the child can't jump back or skip ahead
    let bestD = progress, minGap = Infinity;
    for (let d = progress; d <= Math.min(totalLength, progress + 70); d += 5) {
      const pt = pathEl.getPointAtLength(d);
      const dist = Math.hypot(pt.x - x, pt.y - y);
      if (dist < minGap) { minGap = dist; bestD = d; }
    }

    if (minGap >= 55) {
      // Left the path: counted once per excursion
      if (!offTrack) { offTrack = true; mistake(); window.GameHub.playSound("wrong"); }
      return;
    }
    offTrack = false;
    progress = bestD;
    document.getElementById("cd-progress-path").style.strokeDashoffset = totalLength - progress;
    const p = pathEl.getPointAtLength(progress);
    positionPen(p.x, p.y);

    if (progress >= totalLength - 10) {
      drawing = false;
      pen.classList.remove("drawing");
      const fill = document.getElementById("cd-progress-path");
      fill.classList.add("neon-glow");
      window.GameHub.playSound("correct");
      window.GameHub.triggerVFX(clientX, clientY);
      setTimeout(nextRound, 1200);
    }
  }

  function onDown(e) {
    if (!stage.isConnected) return;
    e.preventDefault();
    drawing = true; offTrack = false;
    pen.classList.add("drawing");
    const p = e.touches ? e.touches[0] : e;
    handleMove(p.clientX, p.clientY, e);
  }

  function onMove(e) {
    if (!drawing || !stage.isConnected) return;
    e.preventDefault();
    const p = e.touches ? e.touches[0] : e;
    handleMove(p.clientX, p.clientY, e);
  }

  function onUp() {
    if (!drawing) return;
    drawing = false;
    pen.classList.remove("drawing");
    if (progress < totalLength - 10) {
      mistake();                      // lifted before the end
      window.GameHub.playSound("wrong");
      resetPath();
    }
  }

  svg.addEventListener("mousedown", onDown);
  svg.addEventListener("touchstart", onDown, { passive: false });
  window.addEventListener("mousemove", onMove);
  window.addEventListener("touchmove", onMove, { passive: false });
  window.addEventListener("mouseup", onUp);
  window.addEventListener("touchend", onUp);

  renderLevel();
  window.nextRound = nextRound;
};