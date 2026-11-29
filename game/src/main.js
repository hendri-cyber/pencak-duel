// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. The game moves
// between title, play, paused and how-to screens; the match itself (intro,
// fight, round end, match end) lives in the world.
//
// ?seed=N fixes the autopilot's stream. ?shot=cover|clash|special|ko (with
// &seed=N) stages that scene instead of running the loop, paints it twice and
// sets window.__shotReady for a screenshot. ?selftest=1 runs the playtest
// suite in-page and writes its report into #selftest.

import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, resetMatch, stepWorld, EVENT_BLOCK, EVENT_HIT, EVENT_KO, EVENT_MATCH_END, EVENT_ROUND_END } from './world.js';
import { createInput, MENU_CONFIRM, MENU_MUTE, MENU_PAUSE, MENU_RESTART } from './input.js';
import { createPilot, pilotAction } from './ai.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_HOWTO, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, titleButtons } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const selftest = params.get('selftest') === '1';
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 7;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();
const pageErrors = [];
window.addEventListener('error', (event) => {
  pageErrors.push(String(event.message || event.error || 'page error'));
});

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw({ world, screen: scene.screen, mode: '2p', muted: false });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  const pilot = createPilot(world.rng);
  let screen = SCREEN_TITLE;
  let mode = '2p';
  let muted = false;
  let accumulator = 0;
  let last = performance.now();
  let prevScreen = SCREEN_TITLE;

  function announce(message) {
    status.textContent = message;
  }

  function startMatch(nextMode) {
    mode = nextMode;
    resetMatch(world);
    screen = SCREEN_PLAY;
    audio.unlock();
    audio.play('bell');
    announce(mode === 'cpu' ? 'Fight Bima, driven by the computer.' : 'Two players. Rangga versus Bima.');
  }

  function handleMenu() {
    const menu = input.takeMenu();
    const click = input.takeClick();
    if (menu & MENU_MUTE) {
      muted = audio.toggleMute();
    }
    if (screen === SCREEN_TITLE) {
      if (click) {
        for (const b of titleButtons()) {
          if (click.x >= b.x && click.x <= b.x + b.w && click.y >= b.y && click.y <= b.y + b.h) {
            audio.unlock();
            if (b.id === '2p') startMatch('2p');
            else if (b.id === 'cpu') startMatch('cpu');
            else if (b.id === 'howto') { prevScreen = SCREEN_TITLE; screen = SCREEN_HOWTO; }
            return;
          }
        }
      }
      if (menu & MENU_CONFIRM) startMatch('2p');
      return;
    }
    if (screen === SCREEN_HOWTO) {
      if (menu & MENU_CONFIRM) screen = prevScreen;
      else if (click) screen = prevScreen;
      return;
    }
    if (screen === SCREEN_PLAY) {
      if (menu & MENU_PAUSE) {
        screen = SCREEN_PAUSED;
        announce('Paused.');
      } else if (menu & MENU_RESTART) {
        startMatch(mode);
      }
      return;
    }
    if (screen === SCREEN_PAUSED) {
      if (menu & MENU_PAUSE) {
        screen = SCREEN_PLAY;
        announce('Playing.');
      } else if (menu & MENU_RESTART) {
        startMatch(mode);
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleMenu();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP) {
        const [a1, a2] = input.takePlayers();
        const cpu = mode === 'cpu' ? pilotAction(pilot, world.p2, world.p1, STEP) : a2;
        const events = stepWorld(world, a1, cpu);
        if (events & EVENT_HIT) audio.play(world.p1.attack === 'special' || world.p2.attack === 'special' ? 'special' : 'kick');
        if (events & EVENT_BLOCK) audio.play('block');
        if (events & EVENT_KO) audio.play('gong');
        if (events & (EVENT_ROUND_END | EVENT_MATCH_END)) audio.play('bell');
        accumulator -= STEP;
        if (world.phase === 'matchEnd') break;
      }
    } else {
      accumulator = 0;
      // The title screen's fighters idle on the world's clock.
      world.tick += 1;
    }
    renderer.draw({ world, screen, mode, muted });
  }

  // Leaving the tab pauses a running game rather than letting the clock run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Pencak Duel. Press Enter or click to start.');
  requestAnimationFrame(frame);
}

// ---- in-page playtest (?selftest=1) ----
// Drives the real world and the real input module with synthetic key events,
// then writes PASS/FAIL lines into #selftest and sets window.__shotReady.
function runSelfTest() {
  const lines = [];
  const check = (name, ok, detail) => lines.push(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
  try {
    const idle = { move: 0, jump: false, block: false, attack: null };
    const stepN = (w, n, a1, a2) => {
      let events = 0;
      for (let i = 0; i < n; i += 1) events |= stepWorld(w, a1 || idle, a2 || idle);
      return events;
    };
    // Skip the intro banner: tests drive the fight itself.
    const startFight = (w) => {
      w.phase = 'fight';
      w.phaseT = 0;
      w.banner = '';
      w.subBanner = '';
    };

    // 1. Title starts, Enter begins a match.
    const input = createInput(canvas);
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter' }));
    check('1 start: Enter registers as confirm', input.takeMenu() & MENU_CONFIRM ? true : false);

    // 2. Movement: P1 walks right and left.
    const w = createWorld(createRandom(7));
    resetMatch(w);
    startFight(w);
    const x0 = w.p1.x;
    stepN(w, 30, { ...idle, move: 1 }, idle);
    check('2 move: P1 walks right', w.p1.x > x0 + 100, `x ${x0.toFixed(0)} -> ${w.p1.x.toFixed(0)}`);
    stepN(w, 30, { ...idle, move: -1 }, idle);
    check('2b move: P1 walks left', w.p1.x < x0 + 120, `x ${w.p1.x.toFixed(0)}`);

    // 3. Jump leaves the ground and lands again.
    stepN(w, 1, { ...idle, jump: true }, idle);
    check('3 jump: P1 leaves the ground', w.p1.airborne && w.p1.y < 618, `y ${w.p1.y.toFixed(0)}`);
    stepN(w, 90, idle, idle);
    check('3b jump: P1 lands', !w.p1.airborne && w.p1.y === 618);

    // 4. Jab connects and lowers health.
    w.p1.x = 560; w.p2.x = 660; w.p1.facing = 1; w.p2.facing = -1;
    const hpBefore = w.p2.health;
    stepN(w, 1, { ...idle, attack: 'jab' }, idle);
    stepN(w, 30, idle, idle);
    check('4 jab: P2 health drops', w.p2.health < hpBefore, `${hpBefore} -> ${w.p2.health}`);

    // 5. Kick connects, harder.
    const hp2 = w.p2.health;
    stepN(w, 1, { ...idle, attack: 'kick' }, idle);
    stepN(w, 40, idle, idle);
    check('5 kick: P2 health drops more', w.p2.health <= hp2 - 10, `${hp2} -> ${w.p2.health}`);

    // 6. Special connects on a full meter.
    w.p1.meter = 100;
    const hp3 = w.p2.health;
    stepN(w, 1, { ...idle, attack: 'special' }, idle);
    stepN(w, 60, idle, idle);
    check('6 special: P2 health drops by 18', w.p2.health <= hp3 - 18, `${hp3} -> ${w.p2.health}`);

    // 7. Block cuts a kick to 1 damage.
    w.p2.health = 100;
    const hp4 = w.p2.health;
    stepN(w, 1, { ...idle, attack: 'kick' }, { ...idle, block: true });
    stepN(w, 40, idle, { ...idle, block: true });
    check('7 block: kick chips 1 only', w.p2.health === hp4 - 1, `${hp4} -> ${w.p2.health}`);

    // 8. KO ends the round with a winner.
    w.p2.health = 6;
    stepN(w, 1, { ...idle, attack: 'kick' }, idle);
    stepN(w, 60, idle, idle);
    check('8 KO: round ends, Rangga wins it', w.phase === 'roundEnd' && w.winner === w.p1, `phase ${w.phase}`);

    // 9. Timeout ends a round.
    const w2 = createWorld(createRandom(11));
    resetMatch(w2);
    startFight(w2);
    w2.timer = 0.3;
    stepN(w2, 40, idle, idle);
    check('9 timeout: round ends on the clock', w2.phase === 'roundEnd' && w2.banner === 'TIME!', `phase ${w2.phase}, banner ${w2.banner}`);

    // 10. Rematch resets the match after a win.
    const w3 = createWorld(createRandom(13));
    resetMatch(w3);
    w3.p1.wins = 1; w3.p2.wins = 1;
    w3.phase = 'roundEnd'; w3.phaseT = 0.01;
    w3.p1.health = 0; w3.winner = w3.p2; w3.p2.wins = 2;
    stepN(w3, 5, idle, idle);
    check('10 match end: Bima takes the match', w3.phase === 'matchEnd' && w3.matchWinner === w3.p2, `phase ${w3.phase}`);
    resetMatch(w3);
    check('10b rematch: fresh match, round 1', w3.phase === 'intro' && w3.round === 1 && w3.p1.wins === 0, `round ${w3.round}`);

    // 11. CPU pilot moves and attacks on its own.
    const w4 = createWorld(createRandom(21));
    resetMatch(w4);
    startFight(w4);
    const pilot = createPilot(w4.rng);
    let acted = false;
    let moved = false;
    const px0 = w4.p2.x;
    for (let i = 0; i < 600; i += 1) {
      const a2 = pilotAction(pilot, w4.p2, w4.p1, STEP);
      if (a2.attack) acted = true;
      if (a2.move !== 0) moved = true;
      stepWorld(w4, idle, a2);
      if (w4.phase !== 'fight') break;
    }
    check('11 CPU: pilot moves and attacks', moved && acted, `moved ${moved}, attacked ${acted}, p2x ${px0.toFixed(0)} -> ${w4.p2.x.toFixed(0)}`);

    // 12. Every shot stages without throwing, and draws.
    for (const name of ['cover', 'clash', 'special', 'ko']) {
      const ws = createWorld(createRandom(7));
      const scene = stageShot(name, ws);
      renderer.draw({ world: ws, screen: scene.screen, mode: '2p', muted: false });
      check(`12 shot ${name}: stages and draws`, true, `phase ${ws.phase}, banner "${ws.banner}"`);
    }
    renderer.draw({ world, screen: SCREEN_TITLE, mode: '2p', muted: false });
    check('12b title: draws', true);
  } catch (err) {
    lines.push(`FAIL exception — ${err.message}`);
  }
  check('0 page errors', pageErrors.length === 0, pageErrors.join(' | ') || 'none');
  const pre = document.createElement('pre');
  pre.id = 'selftest';
  pre.textContent = lines.join('\n');
  document.body.appendChild(pre);
  document.title = lines.some((l) => l.startsWith('FAIL')) ? 'SELFTEST FAIL' : 'SELFTEST PASS';
  window.__shotReady = true;
}

if (selftest) runSelfTest();
else if (shot) runShot(shot);
else runGame();
