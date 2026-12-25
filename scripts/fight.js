(() => {
  'use strict';

  const core = window.FightCore;
  const canvas = document.getElementById('fight-canvas');
  const section = document.getElementById('play');
  const startButton = document.getElementById('fight-start');
  const restartButton = document.getElementById('fight-restart');
  if (!core || !canvas || !startButton || !restartButton) return;

  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;

  const WIDTH = 960;
  const HEIGHT = 420;
  const FLOOR = 330;
  const MIN_X = 82;
  const MAX_X = 878;
  const keys = new Set();
  const particles = [];
  const rain = Array.from({ length: 38 }, (_, index) => ({
    x: (index / 38) * WIDTH,
    y: Math.random() * HEIGHT,
    speed: 55 + Math.random() * 115,
    glyph: Math.random() > 0.5 ? '1' : '0',
    alpha: 0.08 + Math.random() * 0.16
  }));

  const ui = {
    playerBar: document.getElementById('player-health-bar'),
    rivalBar: document.getElementById('rival-health-bar'),
    playerHealth: document.getElementById('player-health-value'),
    rivalHealth: document.getElementById('rival-health-value'),
    playerMeter: document.getElementById('player-meter'),
    playerRounds: document.getElementById('player-rounds'),
    rivalRounds: document.getElementById('rival-rounds'),
    timer: document.getElementById('fight-timer'),
    phase: document.getElementById('fight-phase'),
    status: document.getElementById('fight-status'),
    combo: document.getElementById('fight-combo'),
    comboCount: document.querySelector('#fight-combo strong'),
    announcer: document.getElementById('fight-announcer')
  };

  const state = {
    phase: 'idle',
    phaseTime: 0,
    clock: 60,
    playerRounds: 0,
    rivalRounds: 0,
    playerCombo: 0,
    comboDisplayTime: 0,
    lastPlayerHit: -2000,
    hitStop: 0,
    shake: 0,
    elapsed: 0
  };

  function makeFighter(side) {
    return {
      side: side,
      x: side === 'player' ? 260 : 700,
      y: 0,
      vy: 0,
      vx: 0,
      health: 100,
      meter: side === 'player' ? 20 : 10,
      facing: side === 'player' ? 1 : -1,
      action: 'idle',
      attack: null,
      hitstun: 0,
      comboOpen: 0,
      blocking: false,
      aiClock: 0.35,
      aiGuard: 0,
      blink: 0,
      tint: side === 'player' ? '#91ffd0' : '#b1a0ff'
    };
  }

  let player = makeFighter('player');
  let rival = makeFighter('rival');
  let visible = true;
  let lastFrame = 0;
  let raf = 0;
  let dpr = 1;

  function setStatus(message, phase) {
    if (ui.status) ui.status.textContent = message;
    if (phase) ui.phase.textContent = phase;
    if (ui.announcer) ui.announcer.textContent = message;
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 1.6);
    canvas.width = Math.max(1, Math.round(WIDTH * dpr));
    canvas.height = Math.max(1, Math.round(HEIGHT * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (rect.width) draw();
  }

  function announceStart() {
    keys.clear();
    particles.length = 0;
    state.hitStop = 0;
    state.shake = 0;
    state.phase = 'fight';
    state.clock = 60;
    state.phaseTime = 0;
    state.playerCombo = 0;
    state.comboDisplayTime = 0;
    state.lastPlayerHit = -2000;
    if (ui.combo) ui.combo.hidden = true;
    player = makeFighter('player');
    rival = makeFighter('rival');
    setStatus('ROUND ' + (state.playerRounds + state.rivalRounds + 1) + ' / FIGHT', 'LIVE');
    startButton.textContent = 'MATCH IN PROGRESS';
    startButton.disabled = true;
    updateHud();
  }

  function beginMatch() {
    state.playerRounds = 0;
    state.rivalRounds = 0;
    state.elapsed = 0;
    state.phase = 'fight';
    announceStart();
    startButton.textContent = 'MATCH IN PROGRESS';
    startButton.disabled = true;
    updateHud();
  }

  function updatePips(container, wins) {
    if (!container) return;
    Array.from(container.children).forEach((pip, index) => {
      pip.classList.toggle('is-won', index < wins);
      pip.setAttribute('aria-label', index < wins ? 'Round won' : 'Round remaining');
    });
  }

  function updateHud() {
    if (ui.playerBar) ui.playerBar.style.width = player.health + '%';
    if (ui.rivalBar) ui.rivalBar.style.width = rival.health + '%';
    if (ui.playerHealth) ui.playerHealth.textContent = String(Math.ceil(player.health)).padStart(3, '0');
    if (ui.rivalHealth) ui.rivalHealth.textContent = String(Math.ceil(rival.health)).padStart(3, '0');
    if (ui.playerMeter) ui.playerMeter.style.width = Math.min(100, player.meter) + '%';
    if (ui.timer) ui.timer.textContent = core.formatTimer(state.clock);
    updatePips(ui.playerRounds, state.playerRounds);
    updatePips(ui.rivalRounds, state.rivalRounds);
  }

  function burst(x, y, color, count, force) {
    for (let index = 0; index < count; index += 1) {
      const angle = (Math.PI * 2 * index) / count + Math.random() * 0.7;
      const speed = (force || 90) * (0.35 + Math.random() * 0.85);
      particles.push({
        x: x, y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.24 + Math.random() * 0.28,
        maxLife: 0.52,
        size: 1.5 + Math.random() * 3.2,
        color: color
      });
    }
  }

  function startAttack(fighter, kind) {
    if (state.phase !== 'fight' || fighter.hitstun > 0) return false;
    const attack = core.getAttack(kind);
    if (!attack) return false;
    if (kind === 'special' && !core.canUseSpecial(fighter.meter)) {
      if (fighter.side === 'player') setStatus('SUPER METER NEEDS 55%', 'CHARGE');
      return false;
    }
    if (fighter.attack) {
      const mayChain = fighter.side === 'player' && core.canChainAttack(fighter.attack.hit, fighter.comboOpen);
      if (!mayChain) return false;
      fighter.attack = null;
    }
    if (kind === 'special') {
      fighter.meter -= attack.cost;
      burst(fighter.x + fighter.facing * 26, FLOOR - 100, fighter.tint, 12, 125);
    }
    fighter.blocking = false;
    fighter.attack = Object.assign({ elapsed: 0, hit: false }, attack);
    fighter.comboOpen = 0;
    fighter.action = 'attack';
    return true;
  }

  function connectAttack(attacker, defender) {
    const kind = attacker.attack.name;
    const attack = attacker.attack;
    if (!core.isInRange(attacker.x, defender.x, attacker.facing, attack.range)) return;
    if (Math.abs(attacker.y - defender.y) > 112 && kind !== 'special') return;
    const isGuarded = defender.blocking && defender.facing === -attacker.facing;
    const result = core.resolveDamage(kind, isGuarded);
    defender.health = Math.max(0, defender.health - result.damage);
    attacker.comboOpen = isGuarded ? 0 : 0.46;
    defender.hitstun = result.hitstun;
    defender.vx = attacker.facing * result.knockback;
    defender.action = isGuarded ? 'block' : 'hit';
    defender.blink = 0.12;
    defender.meter = Math.min(100, defender.meter + (isGuarded ? 4 : 7));
    attacker.meter = Math.min(100, attacker.meter + result.meter);

    const sparkX = (attacker.x + defender.x) / 2;
    const sparkY = FLOOR - (kind === 'kick' ? 48 : 112);
    burst(sparkX, sparkY, isGuarded ? '#b5c8ff' : (attacker.side === 'player' ? '#a8ffdc' : '#c6a8ff'), isGuarded ? 9 : 17, isGuarded ? 80 : 175);
    state.shake = isGuarded ? 2 : (kind === 'special' ? 9 : 5);
    state.hitStop = isGuarded ? 0.025 : 0.055;

    if (attacker.side === 'player' && !isGuarded) {
      state.playerCombo = core.nextCombo(state.playerCombo, state.lastPlayerHit, performance.now());
      state.lastPlayerHit = performance.now();
      state.comboDisplayTime = 1.25;
      if (ui.combo) {
        ui.combo.hidden = false;
        if (ui.comboCount) ui.comboCount.textContent = String(state.playerCombo);
      }
    }
    if (isGuarded) setStatus('GUARD / CHIP DAMAGE', 'BLOCK');
    else setStatus(kind === 'special' ? 'SIGNAL OVERDRIVE' : 'CLEAN HIT', 'IMPACT');
    updateHud();
  }

  function updateAttack(fighter, defender, dt) {
    if (!fighter.attack) return;
    const attack = fighter.attack;
    attack.elapsed += dt;
    const activeStart = attack.windup;
    const activeEnd = attack.windup + attack.active;
    if (!attack.hit && attack.elapsed >= activeStart && attack.elapsed <= activeEnd) {
      attack.hit = true;
      connectAttack(fighter, defender);
    }
    if (attack.elapsed >= activeEnd + attack.recovery) {
      fighter.attack = null;
      fighter.action = 'idle';
    }
  }

  function updatePlayer(fighter, dt) {
    const horizontal = (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0);
    fighter.blocking = keys.has('guard') && fighter.y < 2 && !fighter.attack && fighter.hitstun <= 0;
    if (fighter.hitstun > 0) {
      fighter.hitstun -= dt;
      fighter.action = 'hit';
    } else if (fighter.attack) {
      fighter.action = 'attack';
    } else if (fighter.blocking) {
      fighter.action = 'block';
      fighter.vx *= Math.max(0, 1 - dt * 12);
    } else {
      if (keys.has('jump') && fighter.y <= 0.5) {
        fighter.vy = 505;
        fighter.action = 'jump';
        keys.delete('jump');
      }
      fighter.vx = horizontal * 258;
      fighter.action = horizontal ? 'walk' : (fighter.y > 0 ? 'jump' : 'idle');
    }
    if (fighter.y > 0 || fighter.vy > 0) {
      fighter.vy -= 1320 * dt;
      fighter.y += fighter.vy * dt;
      if (fighter.y <= 0) { fighter.y = 0; fighter.vy = 0; }
    }
    fighter.x += fighter.vx * dt;
    fighter.x = core.clampPosition(fighter.x, MIN_X, MAX_X);
    if (!fighter.hitstun && !fighter.attack && !horizontal && !fighter.blocking) fighter.vx *= Math.max(0, 1 - dt * 10);
  }

  function updateRival(fighter, target, dt) {
    fighter.aiClock -= dt;
    const distance = Math.abs(target.x - fighter.x);
    const toward = target.x < fighter.x ? -1 : 1;
    const playerWindup = target.attack && target.attack.elapsed < target.attack.windup + 0.02;
    fighter.blocking = false;

    if (fighter.hitstun > 0) {
      fighter.hitstun -= dt;
      fighter.action = 'hit';
    } else if (fighter.attack) {
      fighter.action = 'attack';
    } else {
      if (fighter.aiGuard > 0) {
        fighter.aiGuard -= dt;
        fighter.blocking = true;
        fighter.action = 'block';
        fighter.vx *= Math.max(0, 1 - dt * 13);
      } else if (playerWindup && distance < 172 && Math.random() < 0.68) {
        fighter.aiGuard = 0.24 + Math.random() * 0.24;
        fighter.blocking = true;
        fighter.action = 'block';
      } else if (distance > 142) {
        fighter.vx = toward * 172;
        fighter.action = 'walk';
      } else if (distance < 82) {
        fighter.vx = -toward * 68;
        fighter.action = 'walk';
      } else {
        fighter.vx *= Math.max(0, 1 - dt * 11);
        fighter.action = 'idle';
      }

      if (fighter.aiClock <= 0 && distance < 185 && !fighter.blocking) {
        const choice = Math.random();
        const kind = core.canUseSpecial(fighter.meter) && choice > 0.94 ? 'special' : (choice > 0.83 ? 'heavy' : (choice > 0.42 ? 'light' : 'kick'));
        startAttack(fighter, kind);
        fighter.aiClock = 0.72 + Math.random() * 0.72;
      } else if (fighter.aiClock <= 0) {
        fighter.aiClock = 0.18 + Math.random() * 0.35;
      }
    }

    fighter.x += fighter.vx * dt;
    fighter.x = core.clampPosition(fighter.x, MIN_X, MAX_X);
  }

  function finishRound() {
    if (state.phase !== 'fight') return;
    state.phase = 'roundover';
    state.phaseTime = 1.65;
    const playerWon = player.health > rival.health;
    if (playerWon) state.playerRounds += 1;
    else state.rivalRounds += 1;
    updatePips(ui.playerRounds, state.playerRounds);
    updatePips(ui.rivalRounds, state.rivalRounds);
    setStatus(playerWon ? 'ROUND WON / KEEP THE ADVANTAGE' : 'ROUND LOST / RESETTING', playerWon ? 'PLAYER' : 'RIVAL');
    if (ui.combo) ui.combo.hidden = true;
  }

  function finishMatch(winner) {
    state.phase = 'matchover';
    state.phaseTime = 0;
    setStatus(winner === 'player' ? 'VICTORY / SYSTEM OVERRIDDEN' : 'DEFEAT / RIVAL CONTROL', winner === 'player' ? 'WINNER' : 'GAME OVER');
    startButton.disabled = false;
    startButton.textContent = 'FIGHT AGAIN';
  }

  function update(dt) {
    state.elapsed += dt;
    state.comboDisplayTime = Math.max(0, state.comboDisplayTime - dt);
    if (state.comboDisplayTime === 0 && ui.combo) ui.combo.hidden = true;
    player.comboOpen = Math.max(0, player.comboOpen - dt);
    rival.comboOpen = Math.max(0, rival.comboOpen - dt);
    if (state.phase === 'idle' || state.phase === 'matchover') return;
    if (state.phase === 'roundover') {
      state.phaseTime -= dt;
      if (state.phaseTime <= 0) {
        const winner = core.getMatchWinner(state.playerRounds, state.rivalRounds);
        if (winner) finishMatch(winner);
        else announceStart();
      }
      return;
    }

    if (state.hitStop > 0) {
      state.hitStop = Math.max(0, state.hitStop - dt);
      return;
    }

    state.clock = Math.max(0, state.clock - dt);
    player.facing = player.x <= rival.x ? 1 : -1;
    rival.facing = -player.facing;

    updatePlayer(player, dt);
    updateRival(rival, player, dt);
    updateAttack(player, rival, dt);
    updateAttack(rival, player, dt);

    if (state.clock <= 0 || player.health <= 0 || rival.health <= 0) finishRound();
    updateHud();
  }

  function line(x1, y1, x2, y2, color, width, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha === undefined ? 1 : alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width || 1;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  function drawBackdrop(dt) {
    const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    sky.addColorStop(0, '#07110f');
    sky.addColorStop(0.55, '#0b1917');
    sky.addColorStop(1, '#07100e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    const halo = ctx.createRadialGradient(480, 170, 10, 480, 170, 370);
    halo.addColorStop(0, 'rgba(69, 167, 132, 0.18)');
    halo.addColorStop(0.55, 'rgba(28, 100, 85, 0.08)');
    halo.addColorStop(1, 'rgba(4, 10, 9, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    for (let index = 0; index < 22; index += 1) {
      const x = index * 47 - 12;
      const height = 36 + ((index * 37) % 108);
      const y = 286 - height;
      ctx.fillStyle = index % 3 === 0 ? '#0c2420' : '#0a1c1a';
      ctx.fillRect(x, y, 37, height);
      line(x, y, x + 37, y, '#4ba88e', 1, 0.17);
      for (let row = 0; row < 4; row += 1) {
        for (let col = 0; col < 2; col += 1) {
          const alpha = 0.09 + ((index + row + col) % 4) * 0.025;
          ctx.fillStyle = 'rgba(107, 234, 184,' + alpha.toFixed(2) + ')';
          ctx.fillRect(x + 7 + col * 15, y + 10 + row * 18, 3, 5);
        }
      }
    }

    ctx.save();
    ctx.strokeStyle = 'rgba(119, 245, 195, 0.13)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(480, 240, 235, 96, 0, 0, Math.PI * 2);
    ctx.ellipse(480, 240, 190, 72, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    rain.forEach((drop) => {
      ctx.fillStyle = 'rgba(123, 255, 193,' + drop.alpha.toFixed(2) + ')';
      ctx.font = '12px monospace';
      ctx.fillText(drop.glyph, drop.x, drop.y);
      drop.y += drop.speed * dt;
      if (drop.y > 290) {
        drop.y = -Math.random() * 180;
        drop.glyph = Math.random() > 0.5 ? '1' : '0';
      }
    });

    const floor = ctx.createLinearGradient(0, 284, 0, HEIGHT);
    floor.addColorStop(0, 'rgba(16, 42, 36, 0.98)');
    floor.addColorStop(1, '#050b0a');
    ctx.fillStyle = floor;
    ctx.fillRect(0, 286, WIDTH, HEIGHT - 286);

    line(0, 286, WIDTH, 286, '#85ffca', 1.5, 0.42);
    const vanishingX = 480;
    for (let index = -9; index <= 9; index += 1) {
      const bottomX = vanishingX + index * 94;
      line(vanishingX, 286, bottomX, HEIGHT, '#63d5b0', 1, 0.15);
    }
    for (let index = 0; index < 8; index += 1) {
      const y = 291 + index * index * 2.35;
      line(0, y, WIDTH, y, '#56a991', 1, 0.13);
    }

    line(28, 28, 110, 28, '#9af8cc', 1, 0.34);
    line(28, 28, 28, 76, '#9af8cc', 1, 0.34);
    line(932, 28, 850, 28, '#a998ff', 1, 0.34);
    line(932, 28, 932, 76, '#a998ff', 1, 0.34);
    ctx.fillStyle = 'rgba(157, 241, 206, .5)';
    ctx.font = '9px monospace';
    ctx.fillText('XSI / NEON SECTOR 07', 42, 47);
    ctx.fillStyle = 'rgba(190, 174, 255, .55)';
    ctx.fillText('LOCAL COMBAT SIMULATION', 782, 47);
  }

  function drawFighter(fighter) {
    const side = fighter.side;
    const accent = side === 'player' ? '#9cffd0' : '#baaaff';
    const dark = side === 'player' ? '#142d29' : '#211d37';
    const bright = side === 'player' ? '#d5ffea' : '#eee6ff';
    const attack = fighter.attack;
    const progress = attack ? Math.min(1, attack.elapsed / (attack.windup + attack.active + attack.recovery)) : 0;
    const active = attack && attack.elapsed >= attack.windup && attack.elapsed < attack.windup + attack.active;
    const pulse = 0.5 + Math.sin(state.elapsed * 4 + (side === 'player' ? 0 : 1.7)) * 0.12;
    const bob = fighter.y > 0 ? 0 : Math.sin(state.elapsed * 7 + (side === 'player' ? 0 : 1)) * (fighter.action === 'idle' ? 2 : 1);
    const lean = active ? 13 : (fighter.action === 'hit' ? -9 : (fighter.action === 'block' ? -5 : 0));
    const extension = active ? (attack.name === 'special' ? 58 : attack.name === 'heavy' ? 42 : 26) : (fighter.action === 'block' ? -8 : 0);

    ctx.save();
    ctx.translate(fighter.x, FLOOR - fighter.y + bob);
    ctx.scale(fighter.facing, 1);

    ctx.save();
    ctx.globalAlpha = 0.32;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(0, 0, 43 - fighter.y * 0.035, 9 - fighter.y * 0.008, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.16 + pulse * 0.07;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 29;
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.ellipse(0, -91, 40, 78, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (side === 'rival') {
      ctx.save();
      ctx.globalAlpha = 0.86;
      ctx.fillStyle = '#17142a';
      ctx.strokeStyle = 'rgba(185, 166, 255, .78)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-15, -139);
      ctx.lineTo(-42, -120);
      ctx.lineTo(-48, -67);
      ctx.lineTo(-62, -7);
      ctx.lineTo(-24, -28);
      ctx.lineTo(-9, -80);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    const armor = ctx.createLinearGradient(-24, -165, 30, -8);
    armor.addColorStop(0, bright);
    armor.addColorStop(0.18, accent);
    armor.addColorStop(0.48, dark);
    armor.addColorStop(1, '#080f11');

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Rear leg and boot.
    ctx.strokeStyle = '#172b2a';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(-10, -73);
    ctx.lineTo(-21, -38);
    ctx.lineTo(-27, -9);
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-21, -38);
    ctx.lineTo(-27, -10);
    ctx.stroke();
    ctx.fillStyle = '#081310';
    ctx.beginPath();
    ctx.moveTo(-37, -10);
    ctx.lineTo(-11, -10);
    ctx.lineTo(-7, -3);
    ctx.lineTo(-40, -3);
    ctx.closePath();
    ctx.fill();

    // Forward leg.
    const frontKnee = active && attack && attack.name === 'kick' ? -7 : 17;
    ctx.strokeStyle = armor;
    ctx.lineWidth = 19;
    ctx.beginPath();
    ctx.moveTo(10, -75);
    ctx.lineTo(frontKnee, -39);
    ctx.lineTo(frontKnee + 5, -9);
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(frontKnee, -39);
    ctx.lineTo(frontKnee + 5, -9);
    ctx.stroke();
    ctx.fillStyle = '#0a1512';
    ctx.beginPath();
    ctx.moveTo(frontKnee - 8, -10);
    ctx.lineTo(frontKnee + 18, -10);
    ctx.lineTo(frontKnee + 28, -3);
    ctx.lineTo(frontKnee - 11, -3);
    ctx.closePath();
    ctx.fill();

    // Back arm.
    ctx.strokeStyle = '#1a3330';
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(-18, -125);
    ctx.lineTo(-33, -99);
    ctx.lineTo(-28, -77);
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-33, -99);
    ctx.lineTo(-28, -77);
    ctx.stroke();
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.arc(-28, -74, 8, 0, Math.PI * 2);
    ctx.fill();

    // Chest and abdomen.
    ctx.fillStyle = armor;
    ctx.beginPath();
    ctx.moveTo(-18, -139);
    ctx.lineTo(13, -139);
    ctx.lineTo(25, -119);
    ctx.lineTo(20, -81);
    ctx.lineTo(0, -69);
    ctx.lineTo(-21, -82);
    ctx.lineTo(-25, -119);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = 'rgba(4, 11, 12, .72)';
    ctx.beginPath();
    ctx.moveTo(-12, -124);
    ctx.lineTo(12, -124);
    ctx.lineTo(8, -91);
    ctx.lineTo(0, -84);
    ctx.lineTo(-8, -91);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-8, -115);
    ctx.lineTo(0, -108);
    ctx.lineTo(8, -115);
    ctx.stroke();
    if (side === 'player') {
      ctx.strokeStyle = 'rgba(208, 255, 231, .92)';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.arc(0, -104, 14 + Math.sin(state.elapsed * 5) * 1.2, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(185, 166, 255, .34)';
      ctx.beginPath();
      ctx.moveTo(-10, -111);
      ctx.lineTo(0, -121);
      ctx.lineTo(10, -111);
      ctx.lineTo(0, -96);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = bright;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 13;
    ctx.fillRect(-2, -105, 4, 8);
    ctx.shadowBlur = 0;

    // Shoulder plates.
    if (side === 'rival') {
      ctx.fillStyle = '#17142a';
      ctx.strokeStyle = 'rgba(185, 166, 255, .9)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-20, -136);
      ctx.lineTo(-31, -149);
      ctx.lineTo(-11, -145);
      ctx.lineTo(0, -151);
      ctx.lineTo(12, -144);
      ctx.lineTo(31, -149);
      ctx.lineTo(19, -132);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = dark;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-21, -135);
    ctx.lineTo(-35, -128);
    ctx.lineTo(-29, -112);
    ctx.lineTo(-15, -119);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(18, -135);
    ctx.lineTo(34, -127);
    ctx.lineTo(29, -111);
    ctx.lineTo(14, -119);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Front arm with a readable punch pose.
    const armAngle = fighter.blocking ? -28 : (active ? -7 : 0);
    const elbowX = 28 + lean * 0.35;
    const wristX = 34 + extension;
    ctx.save();
    ctx.translate(17, -126);
    ctx.rotate(armAngle * Math.PI / 180);
    ctx.strokeStyle = armor;
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(elbowX - 17, 20);
    ctx.lineTo(wristX - 17, 34);
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(elbowX - 17, 20);
    ctx.lineTo(wristX - 17, 34);
    ctx.stroke();
    ctx.fillStyle = '#0d1b19';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(wristX - 17, 35, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Neck and head.
    ctx.fillStyle = '#182b29';
    ctx.fillRect(-7, -151, 14, 16);
    ctx.fillStyle = armor;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-17, -171);
    ctx.lineTo(-11, -185);
    ctx.lineTo(8, -187);
    ctx.lineTo(18, -173);
    ctx.lineTo(16, -151);
    ctx.lineTo(4, -141);
    ctx.lineTo(-13, -148);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Helmet crest and face visor.
    ctx.fillStyle = side === 'player' ? '#c8ffe3' : '#e0d7ff';
    ctx.beginPath();
    if (side === 'player') {
      ctx.moveTo(-17, -174);
      ctx.lineTo(-9, -194);
      ctx.lineTo(10, -190);
      ctx.lineTo(19, -174);
      ctx.lineTo(7, -179);
      ctx.lineTo(-7, -179);
    } else {
      ctx.moveTo(-17, -174);
      ctx.lineTo(-24, -195);
      ctx.lineTo(-5, -187);
      ctx.lineTo(8, -193);
      ctx.lineTo(23, -201);
      ctx.lineTo(18, -174);
      ctx.lineTo(6, -180);
      ctx.lineTo(-7, -179);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#050b0c';
    ctx.beginPath();
    ctx.moveTo(-12, -171);
    ctx.lineTo(12, -171);
    ctx.lineTo(10, -159);
    ctx.lineTo(-9, -159);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = active ? 18 : 10;
    ctx.fillRect(-9, -169, 20, 3);
    ctx.shadowBlur = 0;

    // Signature shoulder stripe.
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.8;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-17, -132);
    ctx.lineTo(14, -117);
    ctx.stroke();

    if (fighter.blink > 0) {
      ctx.globalAlpha = Math.min(0.55, fighter.blink * 3.7);
      ctx.fillStyle = '#fff';
      ctx.fillRect(-40, -195, 80, 194);
    }
    if (active && attack && attack.name === 'special') {
      ctx.globalAlpha = 0.42 + pulse * 0.18;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      ctx.shadowColor = accent;
      ctx.shadowBlur = 22;
      ctx.beginPath();
      ctx.arc(32, -111, 53 + Math.sin(state.elapsed * 24) * 5, -1.15, 1.15);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    ctx.restore();
  }

  function drawParticles() {
    for (let index = particles.length - 1; index >= 0; index -= 1) {
      const particle = particles[index];
      const alpha = Math.max(0, particle.life / particle.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = particle.color;
      ctx.shadowColor = particle.color;
      ctx.shadowBlur = 12;
      ctx.fillRect(particle.x, particle.y, particle.size, particle.size);
      ctx.restore();
    }
  }

  let renderDelta = 1 / 60;

  function draw() {
    if (!ctx) return;
    ctx.save();
    const shakeX = state.shake ? (Math.random() - 0.5) * state.shake : 0;
    const shakeY = state.shake ? (Math.random() - 0.5) * state.shake : 0;
    ctx.translate(shakeX, shakeY);
    drawBackdrop(renderDelta);
    drawFighter(player);
    drawFighter(rival);
    drawParticles();

    if (state.phase === 'idle') {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(218, 255, 237, .94)';
      ctx.font = '600 29px system-ui, sans-serif';
      ctx.fillText('ENTER THE ARENA', 480, 120);
      ctx.fillStyle = 'rgba(155, 247, 199, .62)';
      ctx.font = '11px monospace';
      ctx.letterSpacing = '4px';
      ctx.fillText('TWO FIGHTERS / ONE SIGNAL', 480, 145);
      ctx.restore();
    }
    if (state.phase === 'roundover' || state.phase === 'matchover') {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#e8fff2';
      ctx.shadowColor = '#74f5bd';
      ctx.shadowBlur = 22;
      ctx.font = '700 36px system-ui, sans-serif';
      ctx.fillText(state.phase === 'matchover' ? (state.playerRounds > state.rivalRounds ? 'VICTORY' : 'DEFEAT') : 'ROUND COMPLETE', 480, 134);
      ctx.restore();
    }
    ctx.restore();
  }

  function frame(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = lastFrame ? Math.min(0.033, (now - lastFrame) / 1000) : 0;
    renderDelta = dt || 1 / 60;
    lastFrame = now;
    update(dt);
    particles.forEach((particle) => {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vx *= Math.pow(0.05, dt);
      particle.vy *= Math.pow(0.05, dt);
      particle.life -= dt;
    });
    for (let index = particles.length - 1; index >= 0; index -= 1) {
      if (particles[index].life <= 0) particles.splice(index, 1);
    }
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 24);
    player.blink = Math.max(0, player.blink - dt);
    rival.blink = Math.max(0, rival.blink - dt);
    draw();
    raf = window.requestAnimationFrame(frame);
  }

  function startLoop() {
    if (!raf && visible && !document.hidden) {
      lastFrame = 0;
      raf = window.requestAnimationFrame(frame);
    }
  }
  function stopLoop() {
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
    lastFrame = 0;
  }

  const keyMap = {
    a: 'left', arrowleft: 'left',
    d: 'right', arrowright: 'right',
    w: 'jump', arrowup: 'jump',
    s: 'guard', arrowdown: 'guard'
  };
  const attackKeys = {
    j: 'light', k: 'heavy', l: 'kick', u: 'special'
  };

  window.addEventListener('keydown', (event) => {
    const target = event.target;
    if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
    if (target && target.isContentEditable) return;
    const key = event.key.toLowerCase();
    if (key === 'enter' && state.phase !== 'fight' && state.phase !== 'roundover') {
      beginMatch();
      startLoop();
      return;
    }
    if (keyMap[key]) {
      event.preventDefault();
      keys.add(keyMap[key]);
    }
    if (attackKeys[key] && !event.repeat) {
      event.preventDefault();
      startAttack(player, attackKeys[key]);
    }
  });
  window.addEventListener('keyup', (event) => {
    const key = event.key.toLowerCase();
    if (keyMap[key]) keys.delete(keyMap[key]);
  });
  window.addEventListener('blur', () => keys.clear());

  document.querySelectorAll('[data-fight-control]').forEach((button) => {
    const control = button.dataset.fightControl;
    const isHold = ['left', 'right', 'guard', 'jump'].includes(control);
    const release = (event) => {
      if (event) event.preventDefault();
      if (isHold) keys.delete(control);
      button.classList.remove('is-pressed');
    };
    button.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      if (button.setPointerCapture) button.setPointerCapture(event.pointerId);
      button.classList.add('is-pressed');
      if (isHold) keys.add(control);
      else startAttack(player, control);
    });
    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('lostpointercapture', release);
    button.addEventListener('contextmenu', (event) => event.preventDefault());
  });

  startButton.addEventListener('click', () => {
    if (state.phase === 'fight' || state.phase === 'roundover') return;
    beginMatch();
    startLoop();
  });
  restartButton.addEventListener('click', () => {
    beginMatch();
    startLoop();
  });

  if ('IntersectionObserver' in window && section) {
    const observer = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) startLoop(); else stopLoop();
    }, { threshold: 0.04 });
    observer.observe(section);
  }
  document.addEventListener('visibilitychange', () => document.hidden ? stopLoop() : startLoop());
  window.addEventListener('resize', resize, { passive: true });

  resize();
  updateHud();
  setStatus('AWAITING PLAYER INPUT', 'STANDBY');
  draw();
  startLoop();
})();
