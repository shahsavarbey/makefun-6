// main.js wires VOID BLOOM together — input, sound, the fixed-step loop and the screens — and renders one staged frame instead when the URL asks for a screenshot (?shot=...).

import { FIELD, STEP } from './config.js';
import { World, EVENT_OVER, EVENT_WAVE, EVENT_BOSS, EVENT_BLAST } from './world.js';
import { Input } from './input.js';
import { SoundFX } from './audio.js';
import { render, SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSE, SCREEN_OVER } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

function announce(msg) {
  if (statusEl) {
    statusEl.textContent = msg;
  }
}

const params = new URLSearchParams(location.search);
if (params.has('shot')) {
  const world = new World(Number(params.get('seed') || 1));
  const staged = stageShot(params.get('shot'), world);
  render(ctx, world, staged.screen, { best: staged.best });
  window.__voidBloomShot = true;
} else {
  initLiveGame();
}

function initLiveGame() {
  let world = new World((Date.now() % 100000) | 0);
  let screen = SCREEN_TITLE;
  let best = 0;
  const input = new Input(canvas);
  const sfx = new SoundFX();

  let lastMouseX = null;
  let lastMouseY = null;
  let prevMouseDown = false;
  let prevPausePressed = false;
  let prevConfirmPressed = false;

  function updateCanvasSize() {
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    const w = FIELD.width * scale;
    const h = FIELD.height * scale;
    canvas.width = FIELD.width;
    canvas.height = FIELD.height;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    canvas.style.left = ((window.innerWidth - w) / 2) + 'px';
    canvas.style.top = ((window.innerHeight - h) / 2) + 'px';
  }

  window.addEventListener('resize', updateCanvasSize);
  updateCanvasSize();

  function startGame() {
    world.reset();
    screen = SCREEN_PLAY;
    sfx.ensure();
    sfx.startMusic();
    announce('Game started');
  }

  let lastTime = performance.now();
  let accumulator = 0;

  function frame(time) {
    requestAnimationFrame(frame);

    const delta = Math.min((time - lastTime) / 1000, 0.1);
    lastTime = time;

    // Check mute toggle
    if (input.pressed.has('KeyM')) {
      input.pressed.delete('KeyM');
      sfx.setMuted(!sfx.muted);
    }

    const confirmPressed = input.confirmPressed();
    const pausePressed = input.pausePressed();
    const mouseNowDown = input.mouse.down;
    const freshMouseClick = mouseNowDown && !prevMouseDown;

    // Screen transitions (checked once per frame)
    if (screen === SCREEN_TITLE) {
      if (confirmPressed || freshMouseClick) {
        startGame();
      }
    } else if (screen === SCREEN_PLAY) {
      if (pausePressed && !prevPausePressed) {
        screen = SCREEN_PAUSE;
        sfx.stopMusic();
        announce('Game paused');
      }
    } else if (screen === SCREEN_PAUSE) {
      if ((pausePressed && !prevPausePressed) || confirmPressed || freshMouseClick) {
        screen = SCREEN_PLAY;
        sfx.startMusic();
        announce('Game resumed');
      }
    } else if (screen === SCREEN_OVER) {
      if (confirmPressed || freshMouseClick) {
        startGame();
      }
    }

    prevMouseDown = mouseNowDown;
    prevPausePressed = pausePressed;
    prevConfirmPressed = confirmPressed;

    // Fixed step accumulation
    if (screen === SCREEN_PLAY) {
      accumulator += delta;
      while (accumulator >= STEP) {
        accumulator -= STEP;

        let mx = 0;
        let my = 0;
        const a = input.axis();
        const firing = input.firing();
        const blast = input.blastPressed();

        if (input.mouse.down) {
          if (lastMouseX !== null && lastMouseY !== null && (input.mouse.x !== lastMouseX || input.mouse.y !== lastMouseY)) {
            // mouse moved or down
          }
          const px = world.player.x;
          const py = world.player.y;
          mx = Math.max(-1, Math.min(1, (input.mouse.x - px) / 30));
          my = Math.max(-1, Math.min(1, (input.mouse.y - py) / 30));
        } else {
          mx = a.mx;
          my = a.my;
        }

        lastMouseX = input.mouse.x;
        lastMouseY = input.mouse.y;

        const ctrl = { mx, my, fire: firing, blast };
        const ev = world.step(STEP, ctrl);

        if (world.firedFlag) sfx.shoot();
        if (world.boomFlag) sfx.boom(world.boomBig);
        if (world.pickupFlag) sfx.pickup();
        if (world.hurtFlag) sfx.hurt();

        if (ev & EVENT_WAVE) sfx.waveHorn();
        if (ev & EVENT_BLAST) sfx.blast();
        if (ev & EVENT_OVER) {
          screen = SCREEN_OVER;
          best = Math.max(best, world.score);
          sfx.stopMusic();
          sfx.boom(true);
          announce('Game over. Final score ' + world.score);
        }
      }
    } else if (screen === SCREEN_TITLE) {
      accumulator += delta;
      while (accumulator >= STEP) {
        accumulator -= STEP;
        const attractCtrl = { mx: 0, my: 0, fire: false, blast: false };
        world.step(STEP, attractCtrl);
      }
    } else {
      // Pause or Over: reset delta accumulator so time doesn't jump
      accumulator = 0;
    }

    render(ctx, world, screen, { best });
    input.endFrame();
  }

  requestAnimationFrame((t) => {
    lastTime = t;
    requestAnimationFrame(frame);
  });
}
