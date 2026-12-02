// render.js paints one frame of VOID BLOOM — field, garden, gloom, HUD and screens — and changes nothing.
import { FIELD, BLOOM_MAX, COLORS } from './config.js';
import { drawDrone, drawGloom, drawGloomheart, drawShard, drawBullet, drawEmber, drawGardenRow } from './sprites.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSE = 2;
export const SCREEN_OVER = 3;

export function render(ctx, world, screen, ui) {
  ctx.save();
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);

  // 1. Background
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  // Subtle vertical gradient to '#0d1026' at the bottom
  const bgGrad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  bgGrad.addColorStop(0, 'rgba(7, 8, 18, 0)');
  bgGrad.addColorStop(1, '#0d1026');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  // Starfield of ~70 deterministic pseudo-random dots
  for (let i = 0; i < 70; i++) {
    const x = (i * 173.3) % FIELD.width;
    const y = (i * 291.7) % FIELD.height;
    const twinkle = 0.3 + 0.3 * Math.sin(world.time * 2 + i * 1.5);
    ctx.fillStyle = `rgba(232, 246, 255, ${twinkle})`;
    const size = (i % 3 === 0) ? 1.5 : 1;
    ctx.fillRect(x, y, size, size);
  }

  // Faint distant nebula: two large soft radial gradients (deep purple and teal) at fixed positions
  const nebula1 = ctx.createRadialGradient(240, 160, 20, 240, 160, 280);
  nebula1.addColorStop(0, 'rgba(105, 59, 140, 0.12)');
  nebula1.addColorStop(1, 'rgba(7, 8, 18, 0)');
  ctx.fillStyle = nebula1;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  const nebula2 = ctx.createRadialGradient(720, 380, 30, 720, 380, 320);
  nebula2.addColorStop(0, 'rgba(38, 166, 154, 0.10)');
  nebula2.addColorStop(1, 'rgba(7, 8, 18, 0)');
  ctx.fillStyle = nebula2;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  // World layer with shake
  ctx.save();
  if (world.shake > 0) {
    const offsetX = (Math.sin(world.time * 45) * 6) * world.shake;
    const offsetY = (Math.cos(world.time * 53) * 6) * world.shake;
    ctx.translate(offsetX, offsetY);
  }

  // 2. The garden
  drawGardenRow(ctx, world, world.time);

  // 3. Shards, enemies, embers, bullets, particles, player
  if (world.shards) {
    for (const s of world.shards) {
      drawShard(ctx, s, world.time);
    }
  }

  if (world.enemies) {
    for (const e of world.enemies) {
      if (e === world.boss || e.kind === 'gloomheart') {
        drawGloomheart(ctx, e, world.time);
      } else {
        drawGloom(ctx, e, world.time);
      }
    }
  }

  if (world.embers) {
    for (const b of world.embers) {
      drawEmber(ctx, b);
    }
  }

  if (world.bullets) {
    for (const b of world.bullets) {
      drawBullet(ctx, b);
    }
  }

  if (world.particles) {
    for (const p of world.particles) {
      ctx.save();
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color || COLORS.text;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size || 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Player (if not over)
  if (!world.over && world.player) {
    drawDrone(ctx, world.player, world.time);
  }

  // Boss hp bar
  if (world.boss) {
    const barWidth = 420;
    const barHeight = 8;
    const barX = (FIELD.width - barWidth) / 2;
    const barY = 34;

    ctx.save();
    ctx.fillStyle = 'rgba(7, 8, 18, 0.8)';
    ctx.fillRect(barX - 2, barY - 16, barWidth + 4, barHeight + 32);

    ctx.fillStyle = 'rgba(255, 23, 68, 0.2)';
    ctx.fillRect(barX, barY, barWidth, barHeight);

    const hpFrac = Math.max(0, Math.min(1, world.boss.hp / world.boss.maxHp));
    ctx.fillStyle = COLORS.gloomheart;
    ctx.shadowColor = COLORS.gloomheart;
    ctx.shadowBlur = 8;
    ctx.fillRect(barX, barY, barWidth * hpFrac, barHeight);

    ctx.fillStyle = COLORS.text;
    ctx.font = '700 10px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('GLOOMHEART', barX, barY - 5);
    ctx.restore();
  }

  ctx.restore(); // restore world shake layer

  // 4. Bloom flash
  if (world.flash > 0) {
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = world.flash * 0.55;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.restore();
  }

  // 5. HUD
  ctx.save();
  // Score top centre
  ctx.fillStyle = COLORS.text;
  ctx.font = '700 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const scoreStr = String(Math.floor(world.score || 0)).padStart(6, '0');
  ctx.fillText(scoreStr, FIELD.width / 2, 38);

  // Multiplier & graze chain below score
  let subY = 56;
  if (world.multiplier && world.multiplier > 1) {
    ctx.fillStyle = COLORS.accent;
    ctx.font = '700 15px system-ui, sans-serif';
    ctx.fillText('x' + world.multiplier, FIELD.width / 2, subY);
    subY += 16;
  }
  if (world.chain && world.chain > 0) {
    ctx.fillStyle = COLORS.dimText;
    ctx.font = '700 15px system-ui, sans-serif';
    ctx.fillText('GRAZE CHAIN ' + world.chain, FIELD.width / 2, subY);
  }

  // Wave top right
  ctx.fillStyle = COLORS.text;
  ctx.font = '700 18px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('WAVE ' + Math.max(1, world.wave || 1), FIELD.width - 24, 38);

  // Lives top left (Lanterns)
  ctx.fillStyle = COLORS.dimText;
  ctx.font = '700 10px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('LANTERNS', 24, 20);

  const livesCount = world.player && world.player.lives !== undefined ? world.player.lives : 3;
  for (let i = 0; i < livesCount; i++) {
    const lx = 24 + i * 22 + 7;
    const ly = 32;
    ctx.save();
    ctx.shadowColor = COLORS.drone;
    ctx.shadowBlur = 6;
    ctx.fillStyle = '#0d1b2a';
    ctx.strokeStyle = COLORS.drone;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(lx, ly, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = COLORS.droneCore;
    ctx.beginPath();
    ctx.arc(lx, ly, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Bottom left: BLOOM meter (150x10)
  const bloomX = 24;
  const bloomY = FIELD.height - 34;
  const bloomW = 150;
  const bloomH = 10;
  const bloomVal = world.bloom !== undefined ? world.bloom : 0;
  const bloomFull = bloomVal >= BLOOM_MAX;

  ctx.fillStyle = 'rgba(5, 7, 14, 0.8)';
  ctx.fillRect(bloomX - 6, bloomY - 20, bloomW + 12, 44);

  ctx.fillStyle = COLORS.dimText;
  ctx.font = '700 10px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(bloomFull ? 'BLOOM READY!' : 'BLOOM — ' + Math.floor(bloomVal) + ' / SHIFT WHEN FULL', bloomX, bloomY - 6);

  ctx.strokeStyle = COLORS.dimText;
  ctx.lineWidth = 1;
  ctx.strokeRect(bloomX, bloomY, bloomW, bloomH);
  ctx.fillStyle = 'rgba(13, 27, 42, 0.8)';
  ctx.fillRect(bloomX, bloomY, bloomW, bloomH);

  const bloomFrac = Math.max(0, Math.min(1, bloomVal / BLOOM_MAX));
  if (bloomFrac > 0) {
    ctx.save();
    if (bloomFull) {
      const alphaPulse = 0.6 + 0.4 * Math.sin(world.time * 12);
      ctx.globalAlpha = alphaPulse;
    }
    ctx.fillStyle = COLORS.shard;
    ctx.shadowColor = COLORS.shard;
    ctx.shadowBlur = bloomFull ? 8 : 0;
    ctx.fillRect(bloomX, bloomY, bloomW * bloomFrac, bloomH);
    ctx.restore();
  }

  // Bottom right: GARDEN meter (150x10)
  const gardenW = 150;
  const gardenH = 10;
  const gardenX = FIELD.width - 24 - gardenW;
  const gardenY = FIELD.height - 34;
  const gardenVal = world.garden !== undefined ? world.garden : 100;

  ctx.fillStyle = 'rgba(5, 7, 14, 0.8)';
  ctx.fillRect(gardenX - 6, gardenY - 20, gardenW + 12, 44);

  ctx.fillStyle = COLORS.dimText;
  ctx.font = '700 10px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('GARDEN', gardenX, gardenY - 6);

  ctx.strokeStyle = COLORS.dimText;
  ctx.lineWidth = 1;
  ctx.strokeRect(gardenX, gardenY, gardenW, gardenH);
  ctx.fillStyle = 'rgba(13, 27, 42, 0.8)';
  ctx.fillRect(gardenX, gardenY, gardenW, gardenH);

  const gardenFrac = Math.max(0, Math.min(1, gardenVal / 100));
  if (gardenFrac > 0) {
    ctx.fillStyle = gardenVal < 30 ? COLORS.ember : COLORS.garden;
    ctx.fillRect(gardenX, gardenY, gardenW * gardenFrac, gardenH);
  }

  ctx.restore(); // restore HUD

  // 6. Screen overlays
  if (screen === SCREEN_TITLE) {
    ctx.save();
    ctx.fillStyle = 'rgba(4, 6, 16, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    ctx.textAlign = 'center';
    ctx.shadowColor = COLORS.drone;
    ctx.shadowBlur = 24;
    ctx.fillStyle = COLORS.drone;
    ctx.font = '700 64px system-ui, sans-serif';
    ctx.fillText('VOID BLOOM', FIELD.width / 2, 190);

    ctx.shadowBlur = 0;
    ctx.fillStyle = COLORS.text;
    ctx.font = '700 16px system-ui, sans-serif';
    ctx.fillText('THE LAST LIGHT-GARDEN NEEDS ITS KEEPER', FIELD.width / 2, 228);

    ctx.fillStyle = COLORS.dimText;
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.fillText('MOVE — ARROWS / WASD / MOUSE', FIELD.width / 2, 300);
    ctx.fillText('FIRE — SPACE / Z / HOLD MOUSE', FIELD.width / 2, 326);
    ctx.fillText('BLOOM BLAST — X OR SHIFT WHEN THE METER IS FULL', FIELD.width / 2, 352);

    if (Math.floor(world.time * 1.6) % 2 === 0) {
      ctx.fillStyle = COLORS.accent;
      ctx.font = '700 18px system-ui, sans-serif';
      ctx.shadowColor = COLORS.accent;
      ctx.shadowBlur = 10;
      ctx.fillText('PRESS ENTER OR CLICK TO PLAY', FIELD.width / 2, 420);
    }

    // Hovering drone at center y 470
    drawDrone(ctx, { x: 480, y: 460, radius: 11, invuln: 0, thrust: true }, world.time);

    ctx.restore();
  } else if (screen === SCREEN_PAUSE) {
    ctx.save();
    ctx.fillStyle = 'rgba(4, 6, 16, 0.5)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    ctx.textAlign = 'center';
    ctx.shadowColor = COLORS.text;
    ctx.shadowBlur = 16;
    ctx.fillStyle = COLORS.text;
    ctx.font = '700 40px system-ui, sans-serif';
    ctx.fillText('PAUSED', FIELD.width / 2, FIELD.height / 2 - 15);

    ctx.shadowBlur = 0;
    ctx.fillStyle = COLORS.dimText;
    ctx.font = '700 16px system-ui, sans-serif';
    ctx.fillText('PRESS P TO RESUME', FIELD.width / 2, FIELD.height / 2 + 25);
    ctx.restore();
  } else if (screen === SCREEN_OVER) {
    ctx.save();
    ctx.fillStyle = 'rgba(10, 2, 8, 0.62)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    ctx.textAlign = 'center';
    ctx.shadowColor = COLORS.ember;
    ctx.shadowBlur = 20;
    ctx.fillStyle = COLORS.ember;
    ctx.font = '700 42px system-ui, sans-serif';
    ctx.fillText('THE GARDEN FALLS DARK', FIELD.width / 2, 200);

    ctx.shadowBlur = 0;
    ctx.fillStyle = COLORS.text;
    ctx.font = '700 30px system-ui, sans-serif';
    ctx.fillText('FINAL SCORE ' + Math.floor(world.score || 0), FIELD.width / 2, 258);

    ctx.fillStyle = COLORS.dimText;
    ctx.font = '700 18px system-ui, sans-serif';
    ctx.fillText('BEST ' + Math.floor(ui && ui.best !== undefined ? ui.best : (world.score || 0)), FIELD.width / 2, 292);
    ctx.fillText('WAVES SURVIVED ' + (world.wave || 0), FIELD.width / 2, 320);

    ctx.fillStyle = COLORS.accent;
    ctx.font = '700 17px system-ui, sans-serif';
    ctx.shadowColor = COLORS.accent;
    ctx.shadowBlur = 10;
    ctx.fillText('PRESS ENTER TO GROW AGAIN', FIELD.width / 2, 400);
    ctx.restore();
  } else if (screen === SCREEN_PLAY) {
    if (world.enemies && world.enemies.length === 0 && !world.over) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = COLORS.text;
      ctx.font = '700 26px system-ui, sans-serif';
      ctx.shadowColor = COLORS.text;
      ctx.shadowBlur = 12;
      ctx.fillText('WAVE ' + ((world.wave || 0) + 1) + ' INCOMING', FIELD.width / 2, 240);
      ctx.restore();
    }
  }

  ctx.restore();
}
