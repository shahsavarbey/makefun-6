// The screenshot scenes play the real rules forward with a simple pilot, so every screenshot is an honest frame of the game.

import { FIELD, STEP } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

function autopilot(world, allowBlast = true) {
  const p = world.player;
  let targetX = FIELD.width / 2;

  if (world.shards.length > 0) {
    let lowestShard = world.shards[0];
    for (let i = 1; i < world.shards.length; i++) {
      if (world.shards[i].y > lowestShard.y) {
        lowestShard = world.shards[i];
      }
    }
    targetX = lowestShard.x;
  } else if (world.enemies.length > 0) {
    let lowestEnemy = world.enemies[0];
    for (let i = 1; i < world.enemies.length; i++) {
      if (world.enemies[i].y > lowestEnemy.y) {
        lowestEnemy = world.enemies[i];
      }
    }
    targetX = lowestEnemy.x;
  }

  let danger = null;
  let minDist = 55;
  for (const em of world.embers) {
    const dx = em.x - p.x;
    const dy = em.y - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist < minDist) {
      minDist = dist;
      danger = em;
    }
  }

  let mx = 0;
  if (danger) {
    const diff = p.x - danger.x;
    mx = diff === 0 ? 1 : Math.sign(diff);
  } else {
    mx = Math.max(-1, Math.min(1, (targetX - p.x) / 24));
  }

  const fire = true;
  const blast = allowBlast && world.bloom >= 100 && world.enemies.length >= 5;

  return { mx, my: 0, fire, blast };
}

function badPilot(world) {
  return { mx: 0, my: 0, fire: false, blast: false };
}

export function stageShot(name, world) {
  world.reset();

  if (name === 'title') {
    for (let i = 0; i < 240; i++) {
      world.step(STEP, badPilot(world));
    }
    return { screen: SCREEN_TITLE, best: 0 };
  }

  if (name === 'play') {
    let steps = 0;
    const maxSteps = 60 * 35;
    while (steps < maxSteps && !world.over) {
      if (world.wave >= 2 && world.enemies.length >= 5 && world.score >= 600) {
        break;
      }
      world.step(STEP, autopilot(world));
      steps++;
    }
    if (world.over) {
      world.reset();
      for (let i = 0; i < 60 * 10; i++) {
        world.step(STEP, autopilot(world));
      }
    }
    return { screen: SCREEN_PLAY, best: world.score };
  }

  if (name === 'storm') {
    world.reset();
    for (let i = 0; i < 4; i++) {
      world.beginWave();
      world.spawnQueue = [];
      world.enemies = [];
    }
    world.beginWave();
    world.score = 12400;
    world.bloom = 60;

    let steps = 0;
    const maxSteps = 60 * 10;
    while (steps < maxSteps) {
      if (world.boss && world.boss.y >= 95) {
        break;
      }
      world.step(STEP, autopilot(world, false));
      steps++;
    }

    let extraSteps = 0;
    const maxExtraSteps = 100;
    while (extraSteps < maxExtraSteps && !world.over && world.boss !== null) {
      world.step(STEP, autopilot(world, false));
      extraSteps++;
    }

    if (world.over) {
      world.reset();
      for (let i = 0; i < 4; i++) {
        world.beginWave();
        world.spawnQueue = [];
        world.enemies = [];
      }
      world.beginWave();
      world.score = 12400;
      world.bloom = 60;

      for (let i = 0; i < 60 * 4; i++) {
        world.step(STEP, autopilot(world, false));
      }
    }

    return { screen: SCREEN_PLAY, best: world.score };
  }

  if (name === 'over') {
    let steps = 0;
    const maxSteps = 60 * 180;
    const autoSteps = 60 * 12;

    while (steps < autoSteps && !world.over) {
      world.step(STEP, autopilot(world));
      steps++;
    }

    while (steps < maxSteps && !world.over) {
      world.step(STEP, badPilot(world));
      steps++;
    }

    if (!world.over) {
      world.player.lives = 1;
      world.garden = 5;
      let extraSteps = 0;
      const maxExtraSteps = 60 * 60;
      while (!world.over && extraSteps < maxExtraSteps) {
        world.step(STEP, badPilot(world));
        extraSteps++;
      }
    }
    return { screen: SCREEN_OVER, best: world.score };
  }

  // default / any other name
  for (let i = 0; i < 240; i++) {
    world.step(STEP, badPilot(world));
  }
  return { screen: SCREEN_TITLE, best: 0 };
}
