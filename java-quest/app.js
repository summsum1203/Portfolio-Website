/**
 * JavaQuest Application Controller, Multi-Mode Canvas Renderer & Audio Synth
 */
(function () {
  'use strict';

  const { TIERS, LEVELS, SANDBOX_LEVEL } = window.JavaCurriculum;
  const STORAGE_KEY = 'javaquest_progress_v1';

  // DOM Elements
  const elEditor = document.getElementById('code-editor');
  const elHighlight = document.getElementById('code-highlight-inner');
  const elHighlightPre = document.getElementById('code-highlight');
  const elLineNums = document.getElementById('line-numbers');
  const elStatus = document.getElementById('engine-status');
  const elSpeed = document.getElementById('speed-select');
  const btnRun = document.getElementById('btn-run');
  const btnReset = document.getElementById('btn-reset');
  const btnHint = document.getElementById('btn-hint');
  const btnSolution = document.getElementById('btn-solution');
  const btnSound = document.getElementById('btn-sound');
  const soundIcon = document.getElementById('sound-icon');
  const btnSandbox = document.getElementById('btn-sandbox');
  const btnLevelMap = document.getElementById('btn-level-map');
  const btnCloseModal = document.getElementById('btn-close-modal');
  const levelModal = document.getElementById('level-modal');
  const levelMapGrid = document.getElementById('level-map-grid');
  const victoryModal = document.getElementById('victory-modal');
  const btnReplayLevel = document.getElementById('btn-replay-level');
  const btnNextLevel = document.getElementById('btn-next-level');

  const elCanvas = document.getElementById('arena-canvas');
  const ctx = elCanvas.getContext('2d');
  const elConsole = document.getElementById('console-output');
  const elConsoleBadge = document.getElementById('console-badge');
  const elMemory = document.getElementById('memory-grid');
  const elDocs = document.getElementById('docs-content');

  // State
  let progress = loadProgress();
  let currentLevel = LEVELS[Math.min(progress.currentIdx || 0, LEVELS.length - 1)];
  let isSandbox = false;
  let hintIdx = 0;
  let soundEnabled = true;
  let isRunning = false;
  let animTimer = null;
  let audioCtx = null;

  // ==================== AUDIO SYNTH ====================
  function playTone(freq, duration = 0.09, type = 'sine', vol = 0.08) {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(vol, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch { /* ignore audio block */ }
  }

  const sfx = {
    step: () => playTone(320, 0.06, 'triangle', 0.05),
    gem: () => { playTone(660, 0.08, 'sine', 0.08); setTimeout(() => playTone(880, 0.12, 'sine', 0.08), 60); },
    laser: () => playTone(520, 0.1, 'sawtooth', 0.05),
    hit: () => playTone(160, 0.14, 'square', 0.07),
    shield: () => playTone(440, 0.1, 'triangle', 0.07),
    error: () => { playTone(180, 0.15, 'sawtooth', 0.08); setTimeout(() => playTone(140, 0.2, 'sawtooth', 0.08), 110); },
    win: () => {
      [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => playTone(f, 0.16, 'sine', 0.09), i * 85));
    }
  };

  // ==================== PROGRESS & RANK ====================
  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch { /* ignore */ }
    return { xp: 0, completed: [], currentIdx: 0 };
  }

  function saveProgress() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch { /* ignore */ }
  }

  function getRankForXp(xp) {
    let current = TIERS[0];
    for (const t of TIERS) {
      if (xp >= t.minXp) current = t;
    }
    return current;
  }

  function updateHud() {
    const rank = getRankForXp(progress.xp);
    const nextTier = TIERS.find((t) => t.id === rank.id + 1);
    const pct = nextTier
      ? Math.min(100, Math.round(((progress.xp - rank.minXp) / (nextTier.minXp - rank.minXp)) * 100))
      : 100;

    document.getElementById('player-rank').textContent = rank.name;
    document.getElementById('player-xp-text').textContent = `${progress.xp} XP`;
    document.getElementById('xp-fill').style.width = `${pct}%`;
    document.getElementById('xp-progressbar').setAttribute('aria-valuenow', String(pct));

    const lvlTier = TIERS.find((t) => t.id === currentLevel.tier) || TIERS[0];
    document.getElementById('hud-tier-dot').style.background = lvlTier.color;
    document.getElementById('hud-level-label').textContent = isSandbox
      ? 'Free Java Sandbox'
      : `Level ${currentLevel.id} / ${LEVELS.length}: ${currentLevel.title.replace(/^\d+\.\s*/, '')}`;
  }

  // ==================== SYNTAX HIGHLIGHTING ====================
  function highlightJava(code) {
    const esc = code
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    const tokens = [];
    const save = (cls, text) => {
      const idx = tokens.length;
      tokens.push(`<span class="${cls}">${text}</span>`);
      return `\u0000${idx}\u0001`;
    };

    let out = esc
      .replace(/(\/\/[^\n]*|\/\*[\s\S]*?\*\/)/g, (m) => save('tok-com', m))
      .replace(/(&quot;(?:\\.|[^&])*?&quot;|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/g, (m) => save('tok-str', m))
      .replace(/\b(public|private|protected|static|final|class|extends|new|return|if|else|for|while|do|switch|case|break|continue|try|catch|finally|throw|this|super|import|package)\b/g, (m) => save('tok-kw', m))
      .replace(/\b(int|double|float|long|boolean|char|String|void|var|ArrayList|List|HashMap|Map|Integer|System|Math|Arrays)\b/g, (m) => save('tok-type', m))
      .replace(/\b(\d+(?:\.\d+)?)\b/g, (m) => save('tok-num', m))
      .replace(/\b([a-zA-Z_]\w*)(?=\s*\()/g, (m) => save('tok-fn', m));

    out = out.replace(/\u0000(\d+)\u0001/g, (_, idx) => tokens[Number(idx)]);
    return out + '\n';
  }

  function syncEditor() {
    const val = elEditor.value;
    elHighlight.innerHTML = highlightJava(val);
    const lines = val.split('\n').length;
    let nums = '';
    for (let i = 1; i <= lines; i++) nums += i + '\n';
    elLineNums.textContent = nums;
  }

  elEditor.addEventListener('input', syncEditor);
  elEditor.addEventListener('scroll', () => {
    elHighlightPre.scrollTop = elEditor.scrollTop;
    elHighlightPre.scrollLeft = elEditor.scrollLeft;
    elLineNums.scrollTop = elEditor.scrollTop;
  });

  elEditor.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = elEditor.selectionStart;
      const end = elEditor.selectionEnd;
      elEditor.value = elEditor.value.slice(0, start) + '  ' + elEditor.value.slice(end);
      elEditor.selectionStart = elEditor.selectionEnd = start + 2;
      syncEditor();
    } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      runCurrentCode();
    }
  });

  // ==================== LEVEL LOADING ====================
  function loadLevel(lvl, sandbox = false) {
    if (animTimer) { clearTimeout(animTimer); animTimer = null; }
    isRunning = false;
    btnRun.disabled = false;
    currentLevel = lvl;
    isSandbox = sandbox;
    hintIdx = 0;

    const tier = TIERS.find((t) => t.id === lvl.tier) || TIERS[0];
    document.getElementById('level-tier-badge').textContent = sandbox ? 'Sandbox' : tier.label;
    document.getElementById('level-mode-badge').textContent = lvl.modeLabel;
    document.getElementById('level-title').textContent = lvl.title;
    document.getElementById('level-desc').innerHTML = lvl.desc;
    document.getElementById('level-concept').textContent = lvl.concept;
    document.getElementById('stage-title').textContent = lvl.modeLabel;

    document.getElementById('hint-banner').classList.add('hidden');
    document.getElementById('hint-count').textContent = `0/${(lvl.hints || []).length}`;

    elEditor.value = lvl.starter;
    syncEditor();
    clearConsole();
    renderMemory({});
    renderDocsForMode(lvl.mode);
    setStatus('Ready', '#00f0ff');
    updateHud();

    // Draw initial arena state
    drawInitialStage(lvl);
  }

  function setStatus(text, color = '#00f0ff') {
    elStatus.textContent = text;
    elStatus.style.color = color;
  }

  function clearConsole() {
    elConsole.innerHTML = '<div class="console-line console-muted">// Ready. Press Run Code (Ctrl+Enter) to execute!</div>';
    elConsoleBadge.classList.add('hidden');
  }

  function logConsole(text, cls = 'console-out') {
    const div = document.createElement('div');
    div.className = `console-line ${cls}`;
    div.textContent = text;
    elConsole.appendChild(div);
    elConsole.scrollTop = elConsole.scrollHeight;
  }

  function renderMemory(vars) {
    const keys = Object.keys(vars);
    if (keys.length === 0) {
      elMemory.innerHTML = '<div class="console-muted">// Variables declared in your code appear here.</div>';
      return;
    }
    elMemory.innerHTML = keys.map((k) => `
      <div class="mem-card">
        <div><span class="mem-name">${escapeHtml(k)}</span><span class="mem-type">${escapeHtml(vars[k].type)}</span></div>
        <div class="mem-val">${escapeHtml(vars[k].value)}</div>
      </div>
    `).join('');
  }

  function renderDocsForMode(mode) {
    const snippets = {
      grid: `<h4>CyberBot API</h4>
<pre>hero.moveForward();   // Move 1 tile forward
hero.turnLeft();      // Rotate 90° left
hero.turnRight();     // Rotate 90° right
hero.collect();       // Pick up Data Gem on current tile
hero.attack();        // Blast Bug enemy ahead
hero.scanAhead();     // Returns "wall", "gem", "enemy", "goal", or "empty"
hero.atGoal();        // true if standing on the Portal</pre>`,
      reactor: `<h4>Turret API</h4>
<pre>turret.fire("Fizz");  // Fire a String at the next incoming orb
turret.fire("" + n);  // Convert int n to String & fire</pre>`,
      conveyor: `<h4>Conveyor Belt API</h4>
<pre>int[] cells = belt.getCells(); // Get array of power cells
belt.loadMax(val);             // Load strongest cell
belt.unlockPair(a, b);         // Unlock Two-Sum vault
belt.ship(list);               // Ship a Java List/Stream result</pre>`,
      boss: `<h4>Boss Arena API</h4>
<pre>arena.attackBoss(dmg); // Deal dmg HP to the Boss</pre>`,
      shield: `<h4>CyberShield API</h4>
<pre>shield.absorb(intVal); // Absorb valid parsed integer
shield.deflect();      // Deflect corrupted packet in catch block</pre>`
    };
    elDocs.innerHTML = (snippets[mode] || '') + `
      <h4>Core Java</h4>
      <pre>System.out.println(x);
for (int i = 0; i &lt; n; i++) { ... }
for (int x : arr) { ... }
if (a.equals(b)) { ... }
HashMap&lt;Integer, Integer&gt; map = new HashMap&lt;&gt;();
list.stream().filter(x -&gt; x &gt; 10).map(x -&gt; x * 2).toList();</pre>`;
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  // ==================== GAME WORLDS & ANIMATION ====================
  function createGridState(lvl) {
    const rows = lvl.grid.length;
    const cols = lvl.grid[0].length;
    let hx = 1, hy = 1, gx = -1, gy = -1;
    const gems = new Set();
    const enemies = new Set();
    const walls = new Set();

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const ch = lvl.grid[y][x];
        const key = `${x},${y}`;
        if (ch === '#') walls.add(key);
        else if (ch === 'S') { hx = x; hy = y; }
        else if (ch === 'G') gems.add(key);
        else if (ch === 'E') enemies.add(key);
        else if (ch === 'P') { gx = x; gy = y; }
      }
    }
    return {
      rows, cols, hx, hy, dir: lvl.startDir || 0,
      gx, gy, gems, enemies, walls,
      totalGems: gems.size, collected: 0, steps: 0,
      laser: null, hitWall: false
    };
  }

  const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // R, D, L, U

  function drawInitialStage(lvl) {
    document.getElementById('metric-steps').textContent = 'Steps: 0';
    if (lvl.mode === 'grid') {
      const st = createGridState(lvl);
      document.getElementById('metric-gems').textContent = `Gems: 0/${st.totalGems}`;
      renderGrid(st);
    } else if (lvl.mode === 'reactor') {
      document.getElementById('metric-gems').textContent = `Orbs: 0/${lvl.orbs.length}`;
      renderReactor(lvl, []);
    } else if (lvl.mode === 'conveyor') {
      document.getElementById('metric-gems').textContent = `Cells: ${lvl.cells.length}`;
      renderConveyor(lvl, { highlightIdx: -1, resultText: 'Waiting for code...' });
    } else if (lvl.mode === 'boss') {
      document.getElementById('metric-gems').textContent = `Boss HP: ${lvl.bossHp}/${lvl.bossHp}`;
      renderBoss(lvl, { hp: lvl.bossHp, blast: null, msg: 'Boss Ready!' });
    } else if (lvl.mode === 'shield') {
      document.getElementById('metric-gems').textContent = `Packets: 0/${lvl.packets.length}`;
      renderShield(lvl, []);
    }
  }

  // ---- MODE 1: GRID RENDERER ----
  function renderGrid(st) {
    const W = elCanvas.width, H = elCanvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#070a12';
    ctx.fillRect(0, 0, W, H);

    const pad = 20;
    const cell = Math.min((W - pad * 2) / st.cols, (H - pad * 2) / st.rows);
    const ox = (W - cell * st.cols) / 2;
    const oy = (H - cell * st.rows) / 2;

    for (let y = 0; y < st.rows; y++) {
      for (let x = 0; x < st.cols; x++) {
        const key = `${x},${y}`;
        const px = ox + x * cell;
        const py = oy + y * cell;

        if (st.walls.has(key)) {
          ctx.fillStyle = '#182036';
          ctx.fillRect(px + 2, py + 2, cell - 4, cell - 4);
          ctx.strokeStyle = '#2d3b5e';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(px + 2, py + 2, cell - 4, cell - 4);
        } else {
          ctx.fillStyle = '#0d1324';
          ctx.fillRect(px + 1, py + 1, cell - 2, cell - 2);
          ctx.strokeStyle = 'rgba(0, 240, 255, 0.08)';
          ctx.strokeRect(px + 1, py + 1, cell - 2, cell - 2);
        }

        // Portal
        if (x === st.gx && y === st.gy) {
          ctx.save();
          ctx.fillStyle = 'rgba(16, 185, 129, 0.22)';
          ctx.beginPath();
          ctx.arc(px + cell / 2, py + cell / 2, cell * 0.36, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.fillStyle = '#34d399';
          ctx.font = `bold ${Math.round(cell * 0.28)}px JetBrains Mono`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('EXIT', px + cell / 2, py + cell / 2);
          ctx.restore();
        }

        // Gem
        if (st.gems.has(key)) {
          ctx.save();
          ctx.translate(px + cell / 2, py + cell / 2);
          ctx.rotate(Math.PI / 4);
          const s = cell * 0.26;
          ctx.fillStyle = '#facc15';
          ctx.shadowColor = '#facc15';
          ctx.shadowBlur = 10;
          ctx.fillRect(-s, -s, s * 2, s * 2);
          ctx.restore();
        }

        // Bug Enemy
        if (st.enemies.has(key)) {
          ctx.save();
          ctx.fillStyle = '#ef4444';
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(px + cell / 2, py + cell / 2, cell * 0.28, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.font = `bold ${Math.round(cell * 0.28)}px Inter`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('BUG', px + cell / 2, py + cell / 2);
          ctx.restore();
        }
      }
    }

    // Laser shot
    if (st.laser) {
      ctx.save();
      ctx.strokeStyle = '#ff2a85';
      ctx.lineWidth = 4;
      ctx.shadowColor = '#ff2a85';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(ox + (st.laser.x1 + 0.5) * cell, oy + (st.laser.y1 + 0.5) * cell);
      ctx.lineTo(ox + (st.laser.x2 + 0.5) * cell, oy + (st.laser.y2 + 0.5) * cell);
      ctx.stroke();
      ctx.restore();
    }

    // CyberBot Hero
    const cx = ox + (st.hx + 0.5) * cell;
    const cy = oy + (st.hy + 0.5) * cell;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(st.dir * (Math.PI / 2));
    ctx.fillStyle = st.hitWall ? '#ef4444' : '#00f0ff';
    ctx.shadowColor = st.hitWall ? '#ef4444' : '#00f0ff';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(cell * 0.34, 0);
    ctx.lineTo(-cell * 0.26, -cell * 0.26);
    ctx.lineTo(-cell * 0.14, 0);
    ctx.lineTo(-cell * 0.26, cell * 0.26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // ---- MODE 2: REACTOR (FIZZBUZZ / CIPHER) ----
  function renderReactor(lvl, shots) {
    const W = elCanvas.width, H = elCanvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#070a12';
    ctx.fillRect(0, 0, W, H);

    const items = lvl.orbs;
    const cols = Math.min(5, items.length);
    const cellW = (W - 60) / cols;
    const rows = Math.ceil(items.length / cols);

    items.forEach((item, idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const x = 30 + c * cellW + cellW / 2;
      const y = 52 + r * (rows > 1 ? 80 : 120);
      const shot = shots[idx];

      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, 26, 0, Math.PI * 2);
      if (shot) {
        ctx.fillStyle = shot.ok ? 'rgba(16, 185, 129, 0.25)' : 'rgba(239, 68, 68, 0.25)';
        ctx.strokeStyle = shot.ok ? '#10b981' : '#ef4444';
      } else {
        ctx.fillStyle = 'rgba(0, 240, 255, 0.12)';
        ctx.strokeStyle = '#00f0ff';
      }
      ctx.lineWidth = 2.5;
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 12px JetBrains Mono';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(item).trim().slice(0, 8), x, y);

      if (shot) {
        ctx.fillStyle = shot.ok ? '#34d399' : '#f87171';
        ctx.font = 'bold 11px JetBrains Mono';
        ctx.fillText(shot.val, x, y + 36);
      }
      ctx.restore();
    });

    // Turret at bottom
    ctx.save();
    ctx.fillStyle = '#ff2a85';
    ctx.shadowColor = '#ff2a85';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(W / 2, H - 26, 18, Math.PI, 0);
    ctx.fill();
    if (shots.length > 0) {
      const lastIdx = shots.length - 1;
      const r = Math.floor(lastIdx / cols);
      const c = lastIdx % cols;
      const tx = 30 + c * cellW + cellW / 2;
      const ty = 52 + r * (rows > 1 ? 80 : 120);
      ctx.strokeStyle = shots[lastIdx].ok ? '#00f0ff' : '#ef4444';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(W / 2, H - 36);
      ctx.lineTo(tx, ty + 26);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---- MODE 3: CONVEYOR (ARRAYS / HASHMAP / STREAMS) ----
  function renderConveyor(lvl, state) {
    const W = elCanvas.width, H = elCanvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#070a12';
    ctx.fillRect(0, 0, W, H);

    // Belt track
    ctx.fillStyle = '#141a2b';
    ctx.fillRect(30, 115, W - 60, 74);
    ctx.strokeStyle = '#2d3b5e';
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 115, W - 60, 74);

    const cells = lvl.cells;
    const stepW = (W - 90) / cells.length;
    cells.forEach((val, idx) => {
      const bx = 48 + idx * stepW;
      const by = 128;
      const active = state.highlightIdx === idx || (state.matched && state.matched.includes(val));
      ctx.save();
      ctx.fillStyle = active ? 'rgba(0, 240, 255, 0.25)' : '#1e293b';
      ctx.strokeStyle = active ? '#00f0ff' : '#475569';
      ctx.lineWidth = 2;
      ctx.fillRect(bx, by, stepW - 14, 48);
      ctx.strokeRect(bx, by, stepW - 14, 48);

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 16px JetBrains Mono';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(val), bx + (stepW - 14) / 2, by + 24);
      ctx.restore();
    });

    // Output Bay
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(60, 235, W - 120, 76);
    ctx.strokeStyle = state.ok === true ? '#10b981' : state.ok === false ? '#ef4444' : '#334155';
    ctx.lineWidth = 2;
    ctx.strokeRect(60, 235, W - 120, 76);

    ctx.fillStyle = state.ok === true ? '#34d399' : state.ok === false ? '#f87171' : '#94a3b8';
    ctx.font = 'bold 15px JetBrains Mono';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.resultText || 'Cargo Bay Ready', W / 2, 273);
  }

  // ---- MODE 4: BOSS BATTLE (OOP / RECURSION) ----
  function renderBoss(lvl, state) {
    const W = elCanvas.width, H = elCanvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#070a12';
    ctx.fillRect(0, 0, W, H);

    // Hero Bot (Left)
    ctx.save();
    ctx.fillStyle = '#00f0ff';
    ctx.shadowColor = '#00f0ff';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(120, 200, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#070a12';
    ctx.font = 'bold 13px JetBrains Mono';
    ctx.textAlign = 'center';
    ctx.fillText('BOT', 120, 205);
    ctx.restore();

    // Boss (Right)
    const alive = state.hp > 0;
    ctx.save();
    ctx.fillStyle = alive ? '#ff2a85' : '#334155';
    ctx.shadowColor = alive ? '#ff2a85' : 'transparent';
    ctx.shadowBlur = alive ? 22 : 0;
    ctx.beginPath();
    ctx.arc(420, 195, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px JetBrains Mono';
    ctx.textAlign = 'center';
    ctx.fillText(alive ? 'BOSS' : 'DEFEATED', 420, 200);
    ctx.restore();

    // Boss HP Bar
    const barW = 220;
    const pct = Math.max(0, state.hp / lvl.bossHp);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(310, 105, barW, 18);
    ctx.fillStyle = pct > 0.4 ? '#ff2a85' : '#f59e0b';
    ctx.fillRect(310, 105, barW * pct, 18);
    ctx.strokeStyle = '#475569';
    ctx.strokeRect(310, 105, barW, 18);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 12px JetBrains Mono';
    ctx.textAlign = 'center';
    ctx.fillText(`${lvl.bossName}: ${Math.max(0, state.hp)} / ${lvl.bossHp} HP`, 420, 92);

    // Blast beam
    if (state.blast) {
      ctx.save();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 6;
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.moveTo(158, 200);
      ctx.lineTo(366, 195);
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 18px JetBrains Mono';
      ctx.fillText(`-${state.blast} HP!`, 265, 175);
      ctx.restore();
    }

    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px Inter';
    ctx.textAlign = 'center';
    ctx.fillText(state.msg || '', W / 2, 315);
  }

  // ---- MODE 5: EXCEPTION SHIELD ----
  function renderShield(lvl, events) {
    const W = elCanvas.width, H = elCanvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#070a12';
    ctx.fillRect(0, 0, W, H);

    // CyberShield Dome
    ctx.save();
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 4;
    ctx.shadowColor = '#00f0ff';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(W / 2, H - 30, 130, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 13px JetBrains Mono';
    ctx.textAlign = 'center';
    ctx.fillText('CYBER SHIELD', W / 2, H - 65);
    ctx.restore();

    const stepW = (W - 60) / lvl.packets.length;
    lvl.packets.forEach((pkt, idx) => {
      const px = 30 + idx * stepW + stepW / 2;
      const ev = events[idx];
      const py = ev ? (ev.deflected ? 105 : 225) : 70;
      ctx.save();
      ctx.fillStyle = ev ? (ev.ok ? 'rgba(16,185,129,0.22)' : 'rgba(239,68,68,0.22)') : '#1e293b';
      ctx.strokeStyle = ev ? (ev.ok ? '#10b981' : '#ef4444') : '#64748b';
      ctx.lineWidth = 2;
      ctx.fillRect(px - 36, py - 18, 72, 36);
      ctx.strokeRect(px - 36, py - 18, 72, 36);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 13px JetBrains Mono';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pkt, px, py);
      if (ev) {
        ctx.fillStyle = ev.ok ? '#34d399' : '#f87171';
        ctx.font = 'bold 11px JetBrains Mono';
        ctx.fillText(ev.label, px, py + 28);
      }
      ctx.restore();
    });
  }

  // ==================== EXECUTION & ANIMATION RUNNER ====================
  function runCurrentCode() {
    if (isRunning) return;
    const code = elEditor.value;
    clearConsole();
    setStatus('Compiling...', '#facc15');

    const frames = [];
    let won = false;
    let failReason = '';

    // Build mode-specific Java world API
    const globals = {};
    if (currentLevel.mode === 'grid') {
      const sim = createGridState(currentLevel);
      const snap = (sound) => frames.push({
        type: 'grid',
        sound,
        state: {
          ...sim,
          gems: new Set(sim.gems),
          enemies: new Set(sim.enemies),
          walls: new Set(sim.walls),
          laser: sim.laser ? { ...sim.laser } : null
        }
      });

      globals.hero = {
        moveForward() {
          const [dx, dy] = DIRS[sim.dir];
          const nx = sim.hx + dx, ny = sim.hy + dy;
          const key = `${nx},${ny}`;
          sim.steps++;
          if (sim.walls.has(key) || sim.enemies.has(key)) {
            sim.hitWall = true;
            snap('error');
            throw new Error(sim.enemies.has(key)
              ? 'CyberBot collided with a Bug! Call hero.attack() first.'
              : 'CyberBot bumped into a wall!');
          }
          sim.hx = nx; sim.hy = ny;
          sim.laser = null;
          snap('step');
        },
        turnLeft() { sim.dir = (sim.dir + 3) % 4; sim.steps++; sim.laser = null; snap('step'); },
        turnRight() { sim.dir = (sim.dir + 1) % 4; sim.steps++; sim.laser = null; snap('step'); },
        collect() {
          const key = `${sim.hx},${sim.hy}`;
          if (sim.gems.has(key)) {
            sim.gems.delete(key);
            sim.collected++;
            snap('gem');
          }
        },
        attack() {
          const [dx, dy] = DIRS[sim.dir];
          const tx = sim.hx + dx, ty = sim.hy + dy;
          const key = `${tx},${ty}`;
          sim.laser = { x1: sim.hx, y1: sim.hy, x2: tx, y2: ty };
          if (sim.enemies.has(key)) sim.enemies.delete(key);
          snap('laser');
          sim.laser = null;
        },
        scanAhead() {
          const [dx, dy] = DIRS[sim.dir];
          const key = `${sim.hx + dx},${sim.hy + dy}`;
          if (sim.walls.has(key)) return 'wall';
          if (sim.enemies.has(key)) return 'enemy';
          if (sim.gems.has(key)) return 'gem';
          if (sim.hx + dx === sim.gx && sim.hy + dy === sim.gy) return 'goal';
          return 'empty';
        },
        atGoal() { return sim.hx === sim.gx && sim.hy === sim.gy; }
      };

      const res = window.JavaEngine.run(code, { globals });
      finishExecution(res, frames, () => {
        if (isSandbox) return { ok: true, msg: 'Sandbox executed!' };
        const atPortal = sim.hx === sim.gx && sim.hy === sim.gy;
        const gemsOk = !currentLevel.requireAllGems || sim.gems.size === 0;
        const printOk = !currentLevel.requirePrint || res.logs.length > 0;
        if (!atPortal) return { ok: false, msg: 'CyberBot did not reach the green Portal!' };
        if (!gemsOk) return { ok: false, msg: 'Collect all Data Gems before exiting!' };
        if (!printOk) return { ok: false, msg: 'Print a boot message with System.out.println(...)!' };
        return { ok: true };
      });
      return;
    }

    if (currentLevel.mode === 'reactor') {
      const shots = [];
      globals.turret = {
        fire(val) {
          const idx = shots.length;
          if (idx >= currentLevel.orbs.length) return;
          const expected = currentLevel.expected(currentLevel.orbs[idx]);
          const ok = String(val) === expected;
          shots.push({ val: String(val), ok });
          frames.push({ type: 'reactor', sound: ok ? 'laser' : 'error', shots: [...shots] });
        }
      };
      const res = window.JavaEngine.run(code, { globals });
      finishExecution(res, frames, () => {
        if (shots.length < currentLevel.orbs.length) {
          return { ok: false, msg: `Zapped ${shots.length}/${currentLevel.orbs.length} orbs. Zap them all!` };
        }
        const allOk = shots.every((s) => s.ok);
        return allOk ? { ok: true } : { ok: false, msg: 'Some orbs were hit with the wrong value!' };
      });
      return;
    }

    if (currentLevel.mode === 'conveyor') {
      let state = { highlightIdx: -1, resultText: 'Processing...', ok: null, matched: [] };
      globals.belt = {
        getCells: () => [...currentLevel.cells],
        loadMax(val) {
          const ok = val === currentLevel.expectedMax;
          state = { highlightIdx: currentLevel.cells.indexOf(val), resultText: `Loaded Max: ${val}`, ok };
          frames.push({ type: 'conveyor', sound: ok ? 'gem' : 'error', state: { ...state } });
        },
        unlockPair(a, b) {
          const ok = (a + b === currentLevel.targetSum) && currentLevel.cells.includes(a) && currentLevel.cells.includes(b);
          state = { highlightIdx: -1, matched: [a, b], resultText: `Pair: ${a} + ${b} = ${a + b}`, ok };
          frames.push({ type: 'conveyor', sound: ok ? 'gem' : 'error', state: { ...state } });
        },
        ship(list) {
          const arr = Array.from(list || []);
          const exp = currentLevel.expectedList;
          const ok = arr.length === exp.length && arr.every((v, i) => v === exp[i]);
          state = { highlightIdx: -1, resultText: `Shipped: [${arr.join(', ')}]`, ok };
          frames.push({ type: 'conveyor', sound: ok ? 'gem' : 'error', state: { ...state } });
        }
      };
      const res = window.JavaEngine.run(code, { globals });
      finishExecution(res, frames, () => state.ok ? { ok: true } : { ok: false, msg: 'Cargo Bay check did not match expected output!' });
      return;
    }

    if (currentLevel.mode === 'boss') {
      let hp = currentLevel.bossHp;
      globals.arena = {
        attackBoss(dmg) {
          const d = Number(dmg) || 0;
          hp -= d;
          frames.push({
            type: 'boss',
            sound: 'hit',
            state: { hp, blast: d, msg: `${currentLevel.bossName} took ${d} damage!` }
          });
        }
      };
      const res = window.JavaEngine.run(code, { globals });
      finishExecution(res, frames, () => {
        if (hp <= 0) return { ok: true };
        return { ok: false, msg: `${currentLevel.bossName} still has ${hp} HP left!` };
      });
      return;
    }

    if (currentLevel.mode === 'shield') {
      const events = [];
      globals.shield = {
        absorb(val) {
          const idx = events.length;
          const expected = Number(currentLevel.packets[idx]);
          const ok = !Number.isNaN(expected) && val === expected;
          events.push({ ok, deflected: false, label: ok ? 'ABSORBED' : 'WRONG' });
          frames.push({ type: 'shield', sound: ok ? 'shield' : 'error', events: [...events] });
        },
        deflect() {
          const idx = events.length;
          const isBad = Number.isNaN(Number(currentLevel.packets[idx]));
          events.push({ ok: isBad, deflected: true, label: isBad ? 'DEFLECTED' : 'MISSED' });
          frames.push({ type: 'shield', sound: 'laser', events: [...events] });
        }
      };
      const res = window.JavaEngine.run(code, { globals });
      finishExecution(res, frames, () => {
        if (events.length < currentLevel.packets.length) {
          return { ok: false, msg: `Handled ${events.length}/${currentLevel.packets.length} packets.` };
        }
        return events.every((e) => e.ok) ? { ok: true } : { ok: false, msg: 'Shield let a corrupted packet through!' };
      });
    }
  }

  function finishExecution(res, frames, checkWin) {
    renderMemory(res.vars);
    res.logs.forEach((l) => logConsole(l.text, 'console-out'));
    if (res.logs.length > 0) {
      elConsoleBadge.textContent = String(res.logs.length);
      elConsoleBadge.classList.remove('hidden');
    }

    if (!res.ok) {
      res.errors.forEach((e) => logConsole(e, 'console-err'));
      setStatus('Error', '#ef4444');
      sfx.error();
    }

    const delay = Number(elSpeed.value);
    isRunning = true;
    btnRun.disabled = true;

    let idx = 0;
    function playNext() {
      if (idx < frames.length) {
        const f = frames[idx++];
        if (f.sound && sfx[f.sound]) sfx[f.sound]();
        if (f.type === 'grid') {
          document.getElementById('metric-steps').textContent = `Steps: ${f.state.steps}`;
          document.getElementById('metric-gems').textContent = `Gems: ${f.state.collected}/${f.state.totalGems}`;
          renderGrid(f.state);
        } else if (f.type === 'reactor') {
          document.getElementById('metric-gems').textContent = `Orbs: ${f.shots.length}/${currentLevel.orbs.length}`;
          renderReactor(currentLevel, f.shots);
        } else if (f.type === 'conveyor') {
          renderConveyor(currentLevel, f.state);
        } else if (f.type === 'boss') {
          document.getElementById('metric-gems').textContent = `Boss HP: ${Math.max(0, f.state.hp)}/${currentLevel.bossHp}`;
          renderBoss(currentLevel, f.state);
        } else if (f.type === 'shield') {
          document.getElementById('metric-gems').textContent = `Packets: ${f.events.length}/${currentLevel.packets.length}`;
          renderShield(currentLevel, f.events);
        }

        if (delay === 0) {
          playNext();
        } else {
          animTimer = setTimeout(playNext, delay);
        }
      } else {
        isRunning = false;
        btnRun.disabled = false;
        if (!res.ok) return;

        const verdict = checkWin();
        if (verdict.ok) {
          setStatus('Passed!', '#10b981');
          logConsole('✓ Mission Complete!', 'console-ok');
          if (!isSandbox) onLevelComplete();
        } else {
          setStatus('Try Again', '#f59e0b');
          logConsole('! ' + verdict.msg, 'console-warn');
          sfx.error();
        }
      }
    }
    playNext();
  }

  function onLevelComplete() {
    sfx.win();
    let earned = 0;
    if (!progress.completed.includes(currentLevel.id)) {
      progress.completed.push(currentLevel.id);
      earned = currentLevel.xp;
      progress.xp += earned;
    }
    saveProgress();
    updateHud();

    const rank = getRankForXp(progress.xp);
    document.getElementById('victory-title').textContent = `${currentLevel.title} Cleared!`;
    document.getElementById('victory-subtitle').textContent =
      currentLevel.id === LEVELS.length
        ? 'You conquered the entire JavaQuest curriculum!'
        : 'Ready for the next Java challenge.';
    document.getElementById('victory-xp').textContent = earned > 0 ? `+${earned} XP` : 'Already Cleared';
    document.getElementById('victory-rank').textContent = rank.name;
    btnNextLevel.style.display = currentLevel.id < LEVELS.length ? 'inline-flex' : 'none';
    victoryModal.classList.remove('hidden');
  }

  // ==================== LEVEL MAP & UI EVENTS ====================
  function renderLevelMap() {
    levelMapGrid.innerHTML = TIERS.map((tier) => {
      const tierLevels = LEVELS.filter((l) => l.tier === tier.id);
      const cards = tierLevels.map((l) => {
        const done = progress.completed.includes(l.id);
        const cur = !isSandbox && currentLevel.id === l.id;
        return `
          <button class="level-card ${done ? 'completed' : ''} ${cur ? 'current' : ''}" data-level-id="${l.id}">
            <div class="lc-top">
              <span>${l.modeLabel}</span>
              <span class="lc-status">${done ? '✓ Cleared' : `+${l.xp} XP`}</span>
            </div>
            <div class="lc-title">${l.title}</div>
          </button>
        `;
      }).join('');
      return `
        <div class="tier-section">
          <h3 class="tier-heading" style="color:${tier.color}">${tier.label} — ${tier.name}</h3>
          <div class="level-grid">${cards}</div>
        </div>
      `;
    }).join('');

    levelMapGrid.querySelectorAll('.level-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.levelId);
        const idx = LEVELS.findIndex((l) => l.id === id);
        if (idx >= 0) {
          progress.currentIdx = idx;
          saveProgress();
          loadLevel(LEVELS[idx], false);
          levelModal.classList.add('hidden');
        }
      });
    });
  }

  // Button wiring
  btnRun.addEventListener('click', runCurrentCode);
  btnReset.addEventListener('click', () => {
    elEditor.value = currentLevel.starter;
    syncEditor();
    drawInitialStage(currentLevel);
    clearConsole();
  });

  btnHint.addEventListener('click', () => {
    const hints = currentLevel.hints || [];
    if (hints.length === 0) return;
    const text = hints[Math.min(hintIdx, hints.length - 1)];
    if (hintIdx < hints.length) hintIdx++;
    document.getElementById('hint-count').textContent = `${hintIdx}/${hints.length}`;
    document.getElementById('hint-text').textContent = text;
    document.getElementById('hint-banner').classList.remove('hidden');
  });

  btnSolution.addEventListener('click', () => {
    if (!currentLevel.solution) return;
    elEditor.value = currentLevel.solution;
    syncEditor();
  });

  btnSound.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    btnSound.setAttribute('aria-pressed', String(soundEnabled));
    soundIcon.innerHTML = soundEnabled ? '&#128266;' : '&#128263;';
  });

  btnSandbox.addEventListener('click', () => {
    if (isSandbox) {
      loadLevel(LEVELS[progress.currentIdx || 0], false);
      btnSandbox.classList.remove('active');
    } else {
      loadLevel(SANDBOX_LEVEL, true);
      btnSandbox.classList.add('active');
    }
  });

  btnLevelMap.addEventListener('click', () => {
    renderLevelMap();
    levelModal.classList.remove('hidden');
  });
  btnCloseModal.addEventListener('click', () => levelModal.classList.add('hidden'));
  levelModal.addEventListener('click', (e) => { if (e.target === levelModal) levelModal.classList.add('hidden'); });

  btnReplayLevel.addEventListener('click', () => {
    victoryModal.classList.add('hidden');
    drawInitialStage(currentLevel);
  });
  btnNextLevel.addEventListener('click', () => {
    victoryModal.classList.add('hidden');
    const nextIdx = LEVELS.findIndex((l) => l.id === currentLevel.id + 1);
    if (nextIdx >= 0) {
      progress.currentIdx = nextIdx;
      saveProgress();
      loadLevel(LEVELS[nextIdx], false);
    }
  });

  // Inspector Tabs
  document.querySelectorAll('.tab-btn').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      document.querySelectorAll('.tab-pane').forEach((p) => p.classList.remove('active'));
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      document.getElementById(`pane-${tab.dataset.tab}`).classList.add('active');
    });
  });

  // Boot!
  loadLevel(currentLevel, false);
})();
