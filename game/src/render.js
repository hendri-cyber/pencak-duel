// Everything the eye sees: the dusk village stage, the two vector fighters in
// their poses, the health bars and timer, the banners, and the title screen.
// The stage is bright on purpose — warm dusk light, pale ground — so the red
// and blue fighters read at a glance in a still frame. All drawing is local
// canvas vector art; no image or font is fetched.

import { FIELD, PALETTE, FONT, FONT_DISPLAY } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_HOWTO = 'howto';

/** Title-screen buttons, in canvas pixels; main.js hit-tests clicks against these. */
export function titleButtons() {
  return [
    { id: '2p', label: '2 PLAYERS', sub: 'Rangga vs Bima, same keyboard', x: 290, y: 470, w: 300, h: 64 },
    { id: 'cpu', label: 'VS CPU', sub: 'Fight Bima, driven by the computer', x: 690, y: 470, w: 300, h: 64 },
    { id: 'howto', label: 'HOW TO PLAY', sub: 'Controls and rules', x: 490, y: 552, w: 300, h: 52 },
  ];
}

export function createRenderer(canvas) {
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  const ctx = canvas.getContext('2d');
  let ghost1 = 1;
  let ghost2 = 1;

  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }

  function limb(x1, y1, x2, y2, width, colour) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function drawStage(tick) {
    const sky = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(0.55, PALETTE.skyMid);
    sky.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.groundY + 2);

    // Low sun, half-sunk behind the far hill.
    ctx.fillStyle = PALETTE.sun;
    ctx.beginPath();
    ctx.arc(1010, 470, 64, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
    ctx.beginPath();
    ctx.arc(1010, 470, 96, 0, Math.PI * 2);
    ctx.fill();

    // Far hills.
    ctx.fillStyle = PALETTE.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, 560);
    ctx.quadraticCurveTo(320, 420, 700, 540);
    ctx.quadraticCurveTo(1000, 620, 1280, 500);
    ctx.lineTo(1280, FIELD.groundY);
    ctx.lineTo(0, FIELD.groundY);
    ctx.closePath();
    ctx.fill();

    // Village houses with lit windows.
    drawHouse(90, 470, 150, 130);
    drawHouse(300, 500, 120, 100);
    drawHouse(1060, 480, 150, 120);
    drawHouse(880, 520, 110, 88);

    // Palm trees, clear of the houses: trunks lean, fronds droop down and out.
    drawPalm(480, 545, 1);
    drawPalm(800, 535, -1);

    // Ground: pale sand so the fighters pop against it.
    const gnd = ctx.createLinearGradient(0, FIELD.groundY, 0, FIELD.height);
    gnd.addColorStop(0, PALETTE.ground);
    gnd.addColorStop(1, PALETTE.groundDark);
    ctx.fillStyle = gnd;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.fillStyle = PALETTE.groundLine;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, 5);
    // Woven-mat ring where the duel happens.
    ctx.strokeStyle = 'rgba(255, 235, 190, 0.5)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(640, 668, 430, 26, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Torches at both edges, flames flickering on the tick clock.
    drawTorch(96, tick);
    drawTorch(1184, tick);
  }

  function drawHouse(x, baseY, w, h) {
    ctx.fillStyle = PALETTE.house;
    ctx.fillRect(x, baseY - h, w, h);
    ctx.fillStyle = PALETTE.houseRoof;
    ctx.beginPath();
    ctx.moveTo(x - 14, baseY - h);
    ctx.lineTo(x + w / 2, baseY - h - 52);
    ctx.lineTo(x + w + 14, baseY - h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd97a';
    ctx.fillRect(x + w * 0.2, baseY - h * 0.62, 18, 22);
    ctx.fillRect(x + w * 0.62, baseY - h * 0.62, 18, 22);
  }

  function drawPalm(x, baseY, lean) {
    ctx.strokeStyle = '#4a3550';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + lean * 22, baseY - 80, x + lean * 38, baseY - 132);
    ctx.stroke();
    const topX = x + lean * 38;
    const topY = baseY - 132;
    ctx.lineWidth = 4;
    // Five fronds, all drooping below the crown so the tree reads as a palm.
    for (let i = 0; i < 5; i += 1) {
      const a = (Math.PI / 8) + (i * Math.PI) / 6;
      const dir = i < 3 ? 1 : -1;
      ctx.beginPath();
      ctx.moveTo(topX, topY);
      ctx.quadraticCurveTo(
        topX + dir * Math.cos(a) * 46, topY + Math.sin(a) * 26,
        topX + dir * Math.cos(a) * 82, topY + Math.sin(a) * 62,
      );
      ctx.stroke();
    }
  }

  function drawTorch(x, tick) {
    ctx.fillStyle = '#3a2416';
    ctx.fillRect(x - 4, FIELD.groundY - 74, 8, 74);
    const flick = Math.sin(tick * 0.35 + x) * 3 + Math.sin(tick * 0.9 + x * 2) * 2;
    const glow = ctx.createRadialGradient(x, FIELD.groundY - 84, 4, x, FIELD.groundY - 84, 70);
    glow.addColorStop(0, PALETTE.torchGlow);
    glow.addColorStop(1, 'rgba(255, 180, 60, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, FIELD.groundY - 84, 70, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.torchFlame;
    ctx.beginPath();
    ctx.ellipse(x, FIELD.groundY - 88 + flick * 0.4, 9, 18 + flick, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff8a2a';
    ctx.beginPath();
    ctx.ellipse(x, FIELD.groundY - 82, 5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  /** One fighter, drawn facing right in local space; the caller mirrors it. */
  function drawFighter(f, tick) {
    const def = f.def;
    const h = def.height;
    const hipY = -h * 0.52;
    const shoulderY = -h * 0.82;
    const headY = -h * 0.92;
    const bob = f.state === 'idle' ? Math.sin(tick * 0.07 + f.x) * 2 : 0;
    const lean = f.state === 'hit' ? -0.22 : f.state === 'block' ? -0.08 : f.state === 'attack' && f.attack === 'kick' ? 0.1 : 0;

    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.facing, 1);
    ctx.rotate(lean);

    // Ground shadow, pinned to the arena floor even mid-jump.
    ctx.fillStyle = 'rgba(40, 16, 10, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, FIELD.groundY - f.y + 4, 46, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    if (f.state === 'ko') {
      drawFallen(def);
      ctx.restore();
      return;
    }

    const legSwing = f.state === 'walk' ? Math.sin(f.walkCycle * Math.PI * 2) * 14 : 0;
    const crouch = f.state === 'block' ? 8 : 0;
    const lift = f.airborne ? 16 : 0;

    // Legs.
    if (f.state === 'attack' && f.attack === 'kick' && f.attackPhase !== 'startup') {
      // Standing leg straight, striking leg extended forward at hip height.
      limb(-6, hipY + crouch, -10, -lift, 15, def.giDark);
      limb(4, hipY + crouch, 62, hipY - 18, 15, def.gi);
      ctx.fillStyle = def.skin;
      ctx.beginPath();
      ctx.arc(66, hipY - 18, 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (f.state === 'attack' && f.attack === 'special' && f.attackPhase !== 'startup') {
      // Spinning kick: legs split wide, one high.
      limb(-4, hipY + crouch, -34, -lift, 15, def.giDark);
      limb(4, hipY + crouch, 56, hipY - 34, 15, def.gi);
      ctx.fillStyle = def.skin;
      ctx.beginPath();
      ctx.arc(60, hipY - 34, 8, 0, Math.PI * 2);
      ctx.fill();
      // Swoosh arc of the spin.
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, hipY - 10, 66, -1.1, 0.9);
      ctx.stroke();
    } else {
      limb(-8, hipY + crouch, -16 - legSwing, -lift, 15, def.giDark);
      limb(8, hipY + crouch, 16 + legSwing, -lift, 15, def.gi);
      // Feet.
      ctx.fillStyle = def.skin;
      ctx.beginPath();
      ctx.ellipse(-16 - legSwing, -lift + 2, 10, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(16 + legSwing, -lift + 2, 10, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Torso: gi top with belt sash.
    ctx.fillStyle = def.gi;
    rr(-24, shoulderY + bob * 0.3, 48, hipY - shoulderY + 6, 12);
    ctx.fillStyle = def.sash;
    ctx.fillRect(-24, hipY - 8, 48, 9);
    // Chest wrap line.
    ctx.strokeStyle = def.giDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-20, shoulderY + 12);
    ctx.lineTo(20, shoulderY + 26);
    ctx.stroke();

    // Arms.
    if (f.state === 'attack' && f.attack === 'jab' && f.attackPhase !== 'startup') {
      // Front fist extended, rear fist guarding the chin.
      limb(10, shoulderY + 10, 62, shoulderY + 2, 13, def.gi);
      ctx.fillStyle = def.skin;
      ctx.beginPath();
      ctx.arc(66, shoulderY + 2, 9, 0, Math.PI * 2);
      ctx.fill();
      limb(-6, shoulderY + 12, 12, headY + 12, 12, def.giDark);
    } else if (f.state === 'block') {
      // Both forearms up in front of the face.
      limb(8, shoulderY + 12, 34, headY + 2, 13, def.gi);
      limb(-4, shoulderY + 14, 22, headY + 8, 13, def.giDark);
      ctx.fillStyle = def.skin;
      ctx.beginPath();
      ctx.arc(36, headY, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(24, headY + 6, 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (f.state === 'attack' && f.attack === 'special' && f.attackPhase !== 'startup') {
      limb(10, shoulderY + 10, 52, shoulderY - 22, 12, def.gi);
      limb(-6, shoulderY + 12, -44, shoulderY - 14, 12, def.giDark);
    } else if (f.state === 'hit') {
      limb(10, shoulderY + 10, 34, shoulderY - 26, 12, def.gi);
      limb(-6, shoulderY + 12, -30, shoulderY - 20, 12, def.giDark);
    } else {
      // Guard: fists up by the chin, elbows in.
      limb(10, shoulderY + 12, 26, headY + 14, 12, def.gi);
      limb(-6, shoulderY + 14, 16, headY + 18, 12, def.giDark);
      ctx.fillStyle = def.skin;
      ctx.beginPath();
      ctx.arc(28, headY + 12, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(18, headY + 16, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Head with headband and knotted tails.
    ctx.fillStyle = def.skin;
    ctx.beginPath();
    ctx.arc(6, headY, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = def.hair;
    ctx.beginPath();
    ctx.arc(2, headY - 5, 16, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = def.band;
    ctx.fillRect(-11, headY - 10, 36, 7);
    ctx.beginPath();
    ctx.moveTo(-11, headY - 6);
    ctx.lineTo(-30, headY + 2 + Math.sin(tick * 0.12) * 3);
    ctx.lineTo(-26, headY + 10);
    ctx.lineTo(-10, headY - 2);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function drawFallen(def) {
    // Lying on the back: head at the left, body stretched out, one arm over the face.
    ctx.fillStyle = 'rgba(40, 16, 10, 0.28)';
    ctx.beginPath();
    ctx.ellipse(10, 4, 70, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = def.gi;
    rr(-58, -26, 104, 26, 12);
    ctx.fillStyle = def.sash;
    ctx.fillRect(-6, -26, 10, 26);
    ctx.fillStyle = def.skin;
    ctx.beginPath();
    ctx.arc(-66, -14, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = def.band;
    ctx.fillRect(-82, -24, 32, 6);
    limb(30, -14, 62, -4, 13, def.giDark);
    limb(36, -14, 66, -26, 13, def.gi);
    // Dizzy stars.
    ctx.fillStyle = PALETTE.spark;
    for (let i = 0; i < 3; i += 1) {
      const a = -Math.PI / 2 + i * 0.9;
      ctx.beginPath();
      ctx.arc(-66 + Math.cos(a) * 26, -34 + Math.sin(a) * 10, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawSparks(world) {
    for (const s of world.sparks) {
      const p = 1 - s.t / s.life;
      const alpha = Math.max(0, p);
      const x = s.x;
      const y = s.y;
      const colour = s.kind === 'block' ? PALETTE.sparkBlue : PALETTE.spark;
      ctx.save();
      ctx.globalAlpha = alpha;
      // Soft glow first, then the starburst, then a bright core: the hit must
      // read from across the frame.
      ctx.fillStyle = colour;
      ctx.beginPath();
      ctx.arc(x, y, 20 + (1 - p) * 14, 0, Math.PI * 2);
      ctx.globalAlpha = alpha * 0.35;
      ctx.fill();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = colour;
      ctx.lineWidth = 5;
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2 + s.seed * 6;
        const r1 = 10 + (1 - p) * 36;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(a) * 6, y + Math.sin(a) * 6);
        ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1);
        ctx.stroke();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, 10 * p + 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function healthBar(x, y, w, frac, ghost, colour, flip) {
    ctx.fillStyle = PALETTE.healthBack;
    rr(x, y, w, 26, 6);
    const gw = w * Math.max(0, Math.min(1, ghost));
    const fw = w * Math.max(0, Math.min(1, frac));
    ctx.fillStyle = PALETTE.healthGhost;
    if (flip) rr(x + w - gw, y + 3, gw, 20, 4);
    else rr(x, y + 3, gw, 20, 4);
    ctx.fillStyle = colour;
    if (flip) rr(x + w - fw, y + 3, fw, 20, 4);
    else rr(x, y + 3, fw, 20, 4);
    ctx.strokeStyle = 'rgba(255, 240, 200, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, 26, 6);
    ctx.stroke();
  }

  function drawHud(world, mode, muted) {
    const { p1, p2 } = world;
    ghost1 += ((p1.health / p1.maxHealth) - ghost1) * 0.12;
    ghost2 += ((p2.health / p2.maxHealth) - ghost2) * 0.12;

    // Names and round pips.
    ctx.font = `bold 22px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.text;
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 4;
    ctx.fillText(p1.def.name.toUpperCase(), 42, 24);
    ctx.textAlign = 'right';
    ctx.fillText(p2.def.name.toUpperCase(), 1238, 24);
    ctx.shadowBlur = 0;
    for (let i = 0; i < 2; i += 1) {
      ctx.fillStyle = i < p1.wins ? '#ffd23e' : 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(52 + i * 26, 108, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(40, 16, 10, 0.7)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = i < p2.wins ? '#ffd23e' : 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(1228 - i * 26, 108, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(40, 16, 10, 0.7)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    healthBar(40, 30, 520, p1.health / p1.maxHealth, ghost1, PALETTE.healthP1, false);
    healthBar(720, 30, 520, p2.health / p2.maxHealth, ghost2, PALETTE.healthP2, true);

    // Special meters.
    meterBar(40, 62, 520, p1.meter / 100, p1.meter >= 100);
    meterBar(720, 62, 520, p2.meter / 100, p2.meter >= 100);
    ctx.font = `bold 12px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillStyle = p1.meter >= 100 ? '#7a4a00' : '#4a2438';
    ctx.fillText(p1.meter >= 100 ? 'SPECIAL READY — H' : 'SPECIAL', 42, 88);
    ctx.textAlign = 'right';
    ctx.fillStyle = p2.meter >= 100 ? '#7a4a00' : '#4a2438';
    ctx.fillText(p2.meter >= 100 ? 'SPECIAL READY — ;' : 'SPECIAL', 1238, 88);

    // Centre timer.
    ctx.fillStyle = PALETTE.timerBox;
    rr(592, 18, 96, 72, 10);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(592, 18, 96, 72, 10);
    ctx.stroke();
    ctx.font = `bold 44px ${FONT_DISPLAY}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = world.timerShown <= 10 ? '#ff5b4e' : PALETTE.text;
    ctx.fillText(String(world.timerShown), 640, 66);
    // Round label on a dark pill: pale text on the pale sky would vanish.
    ctx.fillStyle = 'rgba(20, 12, 28, 0.6)';
    rr(552, 94, 176, 22, 11);
    ctx.font = `bold 12px ${FONT}`;
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(`ROUND ${world.round}  •  BEST OF 3`, 640, 109);

    // Mode + mute, bottom corners.
    ctx.font = `13px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255, 247, 232, 0.85)';
    ctx.fillText(mode === 'cpu' ? 'VS CPU  •  P pause  •  R rematch  •  M sound' : '2 PLAYERS  •  P pause  •  R rematch  •  M sound', 16, 706);
    ctx.textAlign = 'right';
    ctx.fillText(muted ? 'SOUND OFF (M)' : 'SOUND ON (M)', 1264, 706);
  }

  function meterBar(x, y, w, frac, ready) {
    ctx.fillStyle = 'rgba(20, 12, 28, 0.8)';
    rr(x, y, w, 10, 5);
    if (frac > 0) {
      ctx.fillStyle = ready ? '#ffe45c' : PALETTE.meter;
      rr(x + 2, y + 2, Math.max(6, (w - 4) * frac), 6, 3);
    }
  }

  function drawBanner(world) {
    if (!world.banner) return;
    const big = world.phase === 'matchEnd' || world.banner === 'K.O.!';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 14;
    ctx.font = `bold ${big ? 92 : 64}px ${FONT_DISPLAY}`;
    ctx.fillStyle = world.banner === 'K.O.!' ? PALETTE.bannerRed : PALETTE.banner;
    ctx.fillText(world.banner, 640, 300);
    ctx.shadowBlur = 0;
    if (world.subBanner) {
      ctx.font = `bold 30px ${FONT}`;
      ctx.fillStyle = PALETTE.text;
      ctx.shadowColor = 'rgba(0,0,0,0.6)';
      ctx.shadowBlur = 8;
      ctx.fillText(world.subBanner, 640, 352);
      ctx.shadowBlur = 0;
    }
  }

  function drawTitle(world, mode) {
    // The fighters square up behind the title, mid-idle.
    ctx.fillStyle = 'rgba(30, 10, 30, 0.35)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 16;
    ctx.font = `bold 96px ${FONT_DISPLAY}`;
    ctx.fillStyle = PALETTE.banner;
    ctx.fillText('PENCAK DUEL', 640, 170);
    ctx.shadowBlur = 0;
    ctx.font = `bold 26px ${FONT}`;
    ctx.fillStyle = PALETTE.text;
    ctx.fillText('Two silat fighters. One village arena. Best of three rounds.', 640, 214);
    ctx.font = `20px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('An original fighting game — no borrowed heroes, no borrowed moves.', 640, 246);

    // Fighter cards.
    fighterCard(240, 300, world.p1, 'P1 — A/D move · W jump · S block · F jab · G kick · H special');
    fighterCard(760, 300, world.p2, 'P2 — Arrows move · K jab · L kick · ; special');

    for (const b of titleButtons()) {
      ctx.fillStyle = '#241428';
      rr(b.x, b.y, b.w, b.h, 12);
      ctx.strokeStyle = PALETTE.panelEdge;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(b.x, b.y, b.w, b.h, 12);
      ctx.stroke();
      ctx.font = `bold 26px ${FONT}`;
      ctx.fillStyle = PALETTE.text;
      ctx.fillText(b.label, b.x + b.w / 2, b.y + 30);
      ctx.font = `13px ${FONT}`;
      ctx.fillStyle = PALETTE.muted;
      ctx.fillText(b.sub, b.x + b.w / 2, b.y + 50);
    }
    ctx.font = `15px ${FONT}`;
    ctx.fillStyle = 'rgba(255, 247, 232, 0.8)';
    ctx.fillText('Click a button or press Enter to start  •  P pauses  •  R restarts  •  M mutes', 640, 640);
  }

  function fighterCard(x, y, f, controls) {
    ctx.fillStyle = PALETTE.panel;
    rr(x, y, 280, 140, 12);
    ctx.strokeStyle = f.def.gi;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x, y, 280, 140, 12);
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.font = `bold 30px ${FONT_DISPLAY}`;
    ctx.fillStyle = f.def.gi === '#d21f3c' ? '#ff5b6e' : '#6ea8ff';
    ctx.fillText(f.def.name.toUpperCase(), x + 18, y + 42);
    ctx.font = `16px ${FONT}`;
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(f.def.title, x + 18, y + 68);
    ctx.font = `15px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    const stats = f.def.id === 'rangga'
      ? 'Health 100 · Fast · Sapuan sweep'
      : 'Health 120 · Strong · Spinning kick';
    ctx.fillText(stats, x + 18, y + 92);
    ctx.font = `12px ${FONT}`;
    ctx.fillText(controls, x + 18, y + 116);
  }

  function drawHowTo() {
    ctx.fillStyle = 'rgba(20, 10, 24, 0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.font = `bold 52px ${FONT_DISPLAY}`;
    ctx.fillStyle = PALETTE.banner;
    ctx.fillText('HOW TO PLAY', 640, 110);
    const rows = [
      ['Move', 'A / D', 'Arrow Left / Right'],
      ['Jump', 'W', 'Arrow Up'],
      ['Block (hold)', 'S', 'Arrow Down'],
      ['Jab — fast, short', 'F', 'K'],
      ['Kick — longer, harder', 'G', 'L'],
      ['Special — needs a full meter', 'H', ';  (or /)'],
    ];
    ctx.font = `bold 20px ${FONT}`;
    ctx.fillStyle = PALETTE.text;
    ctx.fillText('PLAYER 1 — RANGGA (red)', 400, 168);
    ctx.fillText('PLAYER 2 — BIMA (blue)', 880, 168);
    ctx.font = `19px ${FONT}`;
    rows.forEach((row, i) => {
      const y = 210 + i * 44;
      ctx.textAlign = 'left';
      ctx.fillStyle = PALETTE.text;
      ctx.fillText(row[0], 180, y);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd23e';
      ctx.fillText(row[1], 400, y);
      ctx.fillText(row[2], 880, y);
    });
    ctx.textAlign = 'center';
    ctx.font = `19px ${FONT}`;
    ctx.fillStyle = PALETTE.text;
    ctx.fillText('Best of 3 rounds · 60 seconds a round · KO or higher health wins the round.', 640, 500);
    ctx.fillText('Blocking cuts a hit to 1 damage. Landing hits fills the special meter.', 640, 532);
    ctx.fillText('P pauses · R restarts the match · M mutes · Click BACK or press Enter to return.', 640, 564);
    ctx.font = `bold 22px ${FONT}`;
    ctx.fillStyle = PALETTE.banner;
    ctx.fillText('— BACK —', 640, 622);
  }

  function draw(state) {
    const { world, screen, mode, muted } = state;
    ctx.save();
    if (world.shake > 0.5 && screen === SCREEN_PLAY) {
      const m = world.shake;
      ctx.translate(Math.sin(world.tick * 1.7) * m * 0.4, Math.cos(world.tick * 2.3) * m * 0.3);
    }
    drawStage(world.tick);
    if (screen === SCREEN_TITLE || screen === SCREEN_HOWTO) {
      // On the title screens the fighters flank the cards, clear of them,
      // instead of standing behind the text.
      const x1 = world.p1.x;
      const x2 = world.p2.x;
      world.p1.x = 170;
      world.p2.x = 1110;
      world.p1.facing = 1;
      world.p2.facing = -1;
      drawFighter(world.p1, world.tick);
      drawFighter(world.p2, world.tick);
      world.p1.x = x1;
      world.p2.x = x2;
    } else {
      drawFighter(world.p1, world.tick);
      drawFighter(world.p2, world.tick);
      drawSparks(world);
      drawHud(world, mode, muted);
      drawBanner(world);
    }
    ctx.restore();
    if (screen === SCREEN_TITLE) drawTitle(world, mode);
    if (screen === SCREEN_HOWTO) drawHowTo();
    if (screen === SCREEN_PAUSED) {
      ctx.fillStyle = 'rgba(20, 10, 24, 0.6)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.textAlign = 'center';
      ctx.font = `bold 72px ${FONT_DISPLAY}`;
      ctx.fillStyle = PALETTE.text;
      ctx.fillText('PAUSED', 640, 340);
      ctx.font = `22px ${FONT}`;
      ctx.fillText('Press P to resume · R to restart the match', 640, 392);
    }
  }

  return { draw };
}
