// every sprite in VOID BLOOM is drawn in code — glowing canvas shapes, no image assets.
import { FIELD, COLORS } from './config.js';

export function drawDrone(ctx, p, t) {
  ctx.save();
  if (p.invuln > 0 && Math.floor(t * 14) % 2 === 0) {
    ctx.globalAlpha = 0.35;
  }

  // Soft cyan glow circle
  ctx.save();
  ctx.shadowColor = COLORS.drone;
  ctx.shadowBlur = 12;
  ctx.fillStyle = COLORS.drone;
  ctx.globalAlpha *= 0.25;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.radius * 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Engine flame triangle if thrust is true
  if (p.thrust) {
    ctx.save();
    ctx.fillStyle = COLORS.bullet;
    ctx.shadowColor = COLORS.bullet;
    ctx.shadowBlur = 8;
    const flicker = Math.sin(t * 31) * 4;
    const flameLen = 14 + flicker;
    ctx.beginPath();
    ctx.moveTo(p.x - 5, p.y + p.radius * 0.8);
    ctx.lineTo(p.x + 5, p.y + p.radius * 0.8);
    ctx.lineTo(p.x, p.y + p.radius + flameLen);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Lantern-drone body: circle hull in COLORS.drone
  ctx.save();
  ctx.shadowColor = COLORS.drone;
  ctx.shadowBlur = 8;
  ctx.strokeStyle = COLORS.drone;
  ctx.lineWidth = 2;
  ctx.fillStyle = '#0d1b2a';
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bright white core circle
  ctx.fillStyle = COLORS.droneCore;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
  ctx.fill();

  // Small rotating orbit ring (ellipse stroked, rotated by t * 2)
  ctx.translate(p.x, p.y);
  ctx.rotate(t * 2);
  ctx.strokeStyle = COLORS.drone;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, p.radius * 1.4, p.radius * 0.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

export function drawGloom(ctx, e, t) {
  ctx.save();
  const kindColor = COLORS[e.kind] || COLORS.dimText;
  const bob = Math.sin(t * 3 + (e.seed || 0) * 6.28) * 2;
  const x = e.x;
  const y = e.y + bob;
  const r = e.radius;

  ctx.shadowColor = kindColor;
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#14101f';
  ctx.strokeStyle = kindColor;
  ctx.lineWidth = 2;

  switch (e.kind) {
    case 'drifter': {
      // Wispy blob with 3 trailing wisps
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x - r * 0.6, y + r * 0.5);
      ctx.quadraticCurveTo(x - r * 0.8, y + r * 1.6, x - r * 0.3, y + r * 1.8);
      ctx.moveTo(x, y + r * 0.7);
      ctx.quadraticCurveTo(x, y + r * 1.9, x + r * 0.1, y + r * 1.7);
      ctx.moveTo(x + r * 0.6, y + r * 0.5);
      ctx.quadraticCurveTo(x + r * 0.8, y + r * 1.6, x + r * 0.3, y + r * 1.8);
      ctx.strokeStyle = kindColor;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Two eyes
      ctx.fillStyle = kindColor;
      ctx.beginPath();
      ctx.arc(x - 4, y - 2, 2, 0, Math.PI * 2);
      ctx.arc(x + 4, y - 2, 2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'weaver': {
      // Diamond / rhombus body with side fins
      ctx.beginPath();
      ctx.moveTo(x, y - r);
      ctx.lineTo(x + r * 1.2, y);
      ctx.lineTo(x, y + r);
      ctx.lineTo(x - r * 1.2, y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Side fins
      ctx.beginPath();
      ctx.moveTo(x - r * 1.2, y);
      ctx.lineTo(x - r * 1.8, y - r * 0.5);
      ctx.lineTo(x - r * 1.2, y + r * 0.5);
      ctx.moveTo(x + r * 1.2, y);
      ctx.lineTo(x + r * 1.8, y - r * 0.5);
      ctx.lineTo(x + r * 1.2, y + r * 0.5);
      ctx.fillStyle = '#14101f';
      ctx.fill();
      ctx.stroke();

      // Two eyes
      ctx.fillStyle = kindColor;
      ctx.beginPath();
      ctx.arc(x - 3, y - 1, 2, 0, Math.PI * 2);
      ctx.arc(x + 3, y - 1, 2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'spitter': {
      // Round body with an open mouth at bottom centre and a crown of 3 spikes
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Crown of 3 spikes
      ctx.beginPath();
      ctx.moveTo(x - r * 0.7, y - r * 0.7);
      ctx.lineTo(x - r * 0.9, y - r * 1.4);
      ctx.lineTo(x - r * 0.2, y - r * 0.9);
      ctx.moveTo(x, y - r);
      ctx.lineTo(x, y - r * 1.6);
      ctx.lineTo(x + r * 0.2, y - r * 0.9);
      ctx.moveTo(x + r * 0.7, y - r * 0.7);
      ctx.lineTo(x + r * 0.9, y - r * 1.4);
      ctx.lineTo(x + r * 0.2, y - r * 0.9);
      ctx.strokeStyle = kindColor;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Open mouth (dark circle at bottom centre)
      ctx.fillStyle = '#070812';
      ctx.beginPath();
      ctx.arc(x, y + r * 0.4, 4, 0, Math.PI * 2);
      ctx.fill();

      // Two eyes
      ctx.fillStyle = kindColor;
      ctx.beginPath();
      ctx.arc(x - 4, y - 3, 2, 0, Math.PI * 2);
      ctx.arc(x + 4, y - 3, 2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'brute': {
      // Big hexagon armoured body with a lighter inner plate, three eyes
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI) / 3;
        const px = x + Math.cos(angle) * r;
        const py = y + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Lighter inner plate
      ctx.save();
      ctx.strokeStyle = kindColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI) / 3;
        const px = x + Math.cos(angle) * (r * 0.6);
        const py = y + Math.sin(angle) * (r * 0.6);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = '#221a35';
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Three eyes
      ctx.fillStyle = kindColor;
      ctx.beginPath();
      ctx.arc(x, y - 3, 2.5, 0, Math.PI * 2);
      ctx.arc(x - 7, y + 2, 2, 0, Math.PI * 2);
      ctx.arc(x + 7, y + 2, 2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    default: {
      // Spiky circle, two eyes
      ctx.beginPath();
      const spikes = 8;
      for (let i = 0; i < spikes * 2; i++) {
        const angle = (i * Math.PI) / spikes;
        const dist = i % 2 === 0 ? r : r * 0.7;
        const px = x + Math.cos(angle) * dist;
        const py = y + Math.sin(angle) * dist;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Two eyes
      ctx.fillStyle = kindColor;
      ctx.beginPath();
      ctx.arc(x - 4, y - 2, 2, 0, Math.PI * 2);
      ctx.arc(x + 4, y - 2, 2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }

  // HP bar if e.hp < e.maxHp
  if (e.hp < e.maxHp) {
    const barWidth = r * 2;
    const barHeight = 4;
    const bx = x - r;
    const by = y - r - 9;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(bx, by, barWidth, barHeight);
    const fillWidth = barWidth * Math.max(0, Math.min(1, e.hp / e.maxHp));
    ctx.fillStyle = kindColor;
    ctx.fillRect(bx, by, fillWidth, barHeight);
  }

  ctx.restore();
}

export function drawGloomheart(ctx, e, t) {
  ctx.save();
  const x = e.x;
  const y = e.y;
  const baseR = e.radius;
  const pulse = 1 + Math.sin(t * 2.4) * 0.04;
  const r = baseR * pulse;

  ctx.shadowColor = COLORS.gloomheart;
  ctx.shadowBlur = 18;

  // Rotating outer ring of 8 spikes
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(t * 0.8);
  ctx.strokeStyle = COLORS.gloomheart;
  ctx.lineWidth = 2.5;
  ctx.fillStyle = '#14101f';

  ctx.beginPath();
  const spikeCount = 8;
  for (let i = 0; i < spikeCount * 2; i++) {
    const angle = (i * Math.PI) / spikeCount;
    const dist = i % 2 === 0 ? r * 1.35 : r * 1.05;
    const px = Math.cos(angle) * dist;
    const py = Math.sin(angle) * dist;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Huge dark heart-shaped or round core
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#0d0a14';
  ctx.strokeStyle = COLORS.gloomheart;
  ctx.lineWidth = 3;

  ctx.beginPath();
  ctx.arc(0, 0, baseR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bright inner core whose radius pulses
  const innerPulse = baseR * 0.45 * (1 + Math.sin(t * 5) * 0.1);
  ctx.fillStyle = COLORS.gloomheart;
  ctx.beginPath();
  ctx.arc(0, 0, innerPulse, 0, Math.PI * 2);
  ctx.fill();

  // Three glowing eyes
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, -baseR * 0.35, 4, 0, Math.PI * 2);
  ctx.arc(-baseR * 0.35, baseR * 0.15, 3.5, 0, Math.PI * 2);
  ctx.arc(baseR * 0.35, baseR * 0.15, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Cracks (short lines) when e.hp < e.maxHp / 2
  if (e.maxHp && e.hp < e.maxHp / 2) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, -5);
    ctx.lineTo(-2, 4);
    ctx.lineTo(6, 2);
    ctx.moveTo(8, -12);
    ctx.lineTo(2, -4);
    ctx.lineTo(-4, -10);
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}

export function drawShard(ctx, s, t) {
  ctx.save();
  ctx.shadowColor = COLORS.shard;
  ctx.shadowBlur = 8;
  ctx.fillStyle = COLORS.shard;

  const x = s.x;
  const y = s.y;
  const rot = t * 3 + s.x;
  const scale = 1 + Math.sin(t * 6 + s.x) * 0.15;
  const size = 6 * scale;

  ctx.translate(x, y);
  ctx.rotate(rot);

  // Spinning 4-point star (diamond sparkle)
  ctx.beginPath();
  ctx.moveTo(0, -size * 1.5);
  ctx.lineTo(size * 0.5, 0);
  ctx.lineTo(0, size * 1.5);
  ctx.lineTo(-size * 0.5, 0);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-size * 1.5, 0);
  ctx.lineTo(0, size * 0.5);
  ctx.lineTo(size * 1.5, 0);
  ctx.lineTo(0, -size * 0.5);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

export function drawBullet(ctx, b) {
  ctx.save();
  ctx.shadowColor = COLORS.bullet;
  ctx.shadowBlur = 8;
  ctx.fillStyle = COLORS.bullet;

  // Circle radius 3 plus short vertical trail line
  ctx.beginPath();
  ctx.arc(b.x, b.y, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = COLORS.bullet;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(b.x, b.y + 3);
  ctx.lineTo(b.x, b.y + 10);
  ctx.stroke();

  ctx.restore();
}

export function drawEmber(ctx, b) {
  ctx.save();
  ctx.shadowColor = COLORS.ember;
  ctx.shadowBlur = 10;
  ctx.fillStyle = COLORS.ember;

  // Circle radius 4
  ctx.beginPath();
  ctx.arc(b.x, b.y, 4, 0, Math.PI * 2);
  ctx.fill();

  // Flickering outer ring
  ctx.strokeStyle = COLORS.ember;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(b.x, b.y, 7, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

export function drawGardenRow(ctx, world, t) {
  ctx.save();

  // Glowing ground line at y = 528
  ctx.shadowColor = COLORS.garden;
  ctx.shadowBlur = 10;
  ctx.strokeStyle = COLORS.garden;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 528);
  ctx.lineTo(FIELD.width, 528);
  ctx.stroke();

  const totalFlowers = 24;
  const gardenIntegrity = Math.max(0, Math.min(100, world.garden !== undefined ? world.garden : 100));
  const healthyCount = Math.round((gardenIntegrity / 100) * totalFlowers);
  const spacing = FIELD.width / (totalFlowers + 1);

  // Helper to lerp hex colors
  function lerpColor(c1, c2, factor) {
    const parse = (hex) => [
      parseInt(hex.slice(1, 3), 16),
      parseInt(hex.slice(3, 5), 16),
      parseInt(hex.slice(5, 7), 16)
    ];
    const [r1, g1, b1] = parse(c1);
    const [r2, g2, b2] = parse(c2);
    const r = Math.round(r1 + (r2 - r1) * factor);
    const g = Math.round(g1 + (g2 - g1) * factor);
    const b = Math.round(b1 + (b2 - b1) * factor);
    return `rgb(${r},${g},${b})`;
  }

  for (let i = 0; i < totalFlowers; i++) {
    const fx = spacing * (i + 1);
    const isHealthy = i < healthyCount;
    const sway = Math.sin(t * 1.7 + i) * 3;
    const stemHeight = isHealthy ? 22 : 10;
    const fy = 528 - stemHeight;

    ctx.save();
    if (isHealthy) {
      ctx.shadowColor = COLORS.garden;
      ctx.shadowBlur = 6;
      ctx.strokeStyle = COLORS.garden;
      ctx.fillStyle = COLORS.garden;
    } else {
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#3a4152';
      ctx.fillStyle = '#3a4152';
    }

    // Stem line
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(fx, 528);
    ctx.quadraticCurveTo(fx + sway * 0.5, 528 - stemHeight * 0.5, fx + sway, fy);
    ctx.stroke();

    // Blossom circle
    ctx.beginPath();
    ctx.arc(fx + sway, fy, isHealthy ? 4.5 : 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  ctx.restore();
}
