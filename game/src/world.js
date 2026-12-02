// This module is the whole simulation of VOID BLOOM — waves, gloom enemies, grazes, bloom and the garden — with no DOM or audio so any seed replays exactly.

import { FIELD, PLAYER, GARDEN_MAX, BLOOM_MAX, GRAZE_RADIUS, ENEMY_KINDS, COLORS } from './config.js';
import { Rng } from './random.js';

export const EVENT_NONE = 0;
export const EVENT_WAVE = 1;
export const EVENT_BOSS = 2;
export const EVENT_OVER = 4;
export const EVENT_BLAST = 8;

export class World {
  constructor(seed) {
    this.rng = new Rng(seed);
    this.reset();
  }

  reset() {
    this.time = 0;
    this.score = 0;
    this.chain = 0;
    this.multiplier = 1;
    this.bloom = 0;
    this.garden = GARDEN_MAX;
    this.wave = 0;
    this.over = false;
    this.won = false;
    this.flash = 0;
    this.shake = 0;
    this.player = {
      x: FIELD.width / 2,
      y: FIELD.height - 90,
      radius: PLAYER.radius,
      lives: PLAYER.lives,
      invuln: 0,
      fireTimer: 0,
      thrust: false
    };
    this.bullets = [];
    this.embers = [];
    this.enemies = [];
    this.shards = [];
    this.particles = [];
    this.spawnQueue = [];
    this.spawnTimer = 0;
    this.betweenWaves = 1.2;
    this.boss = null;
    this.kills = 0;
    this.waveSpeedScale = 1;

    this.firedFlag = false;
    this.pickupFlag = false;
    this.grazeFlag = false;
    this.boomFlag = false;
    this.boomBig = false;
    this.hurtFlag = false;
  }

  beginWave() {
    this.wave += 1;
    this.spawnQueue = [];
    let events = EVENT_WAVE;

    if (this.wave % 5 === 0) {
      events |= EVENT_BOSS;
      this.spawnQueue.push('gloomheart');
      const escortCount = 4 + Math.floor(this.wave / 5) * 2;
      for (let i = 0; i < escortCount; i++) {
        this.spawnQueue.push(i % 2 === 0 ? 'drifter' : 'weaver');
      }
    } else {
      const count = 6 + this.wave * 2;
      const pool = [];
      pool.push('drifter');
      if (this.wave >= 1) {
        pool.push('weaver');
      }
      if (this.wave >= 2) {
        pool.push('spitter');
        pool.push('spitter');
      }
      if (this.wave >= 3) {
        const bruteWeight = Math.min(6, this.wave - 2);
        for (let b = 0; b < bruteWeight; b++) {
          pool.push('brute');
        }
      }
      // Add extra drifters/weavers to ensure variety
      pool.push('drifter', 'weaver');

      for (let i = 0; i < count; i++) {
        this.spawnQueue.push(this.rng.pick(pool));
      }
    }

    this.spawnTimer = 0;
    this.waveSpeedScale = 1 + (this.wave - 1) * 0.07;
    return events;
  }

  spawnEnemy(kind) {
    const template = ENEMY_KINDS[kind];
    if (!template) return;
    const isBoss = kind === 'gloomheart';
    const enemy = {
      kind,
      x: isBoss ? FIELD.width / 2 : this.rng.range(40, FIELD.width - 40),
      y: isBoss ? -60 : -30,
      radius: template.radius,
      hp: template.hp,
      maxHp: template.hp,
      speed: template.speed * this.waveSpeedScale * this.rng.range(0.85, 1.2),
      seed: this.rng.next(),
      emberTimer: this.rng.range(0.8, template.emberInterval || 0),
      swayPhase: this.rng.range(0, 6.28),
      age: 0,
      scoreValue: template.score,
      grazed: false,
      bossSpawnTimer: 4.0
    };
    if (isBoss) {
      this.boss = enemy;
    }
    this.enemies.push(enemy);
  }

  burst(x, y, color, count, speed, size) {
    for (let i = 0; i < count; i++) {
      const angle = this.rng.range(0, 6.28318);
      const spd = this.rng.range(speed * 0.4, speed * 1.4);
      const maxLife = this.rng.range(0.35, 0.75);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        life: maxLife,
        maxLife,
        color,
        size: this.rng.range(size * 0.6, size * 1.4),
        spark: color === COLORS.shard || color === COLORS.bullet || color === COLORS.drone
      });
    }
  }

  killEnemy(e, noScore = false) {
    this.kills += 1;
    if (!noScore) {
      this.score += Math.floor(e.scoreValue * this.multiplier);
    }
    const isBig = e.kind === 'brute' || e.kind === 'gloomheart';
    this.boomFlag = true;
    this.boomBig = isBig;

    if (e.kind === 'gloomheart') {
      this.score += Math.floor(5000 * this.multiplier);
      this.bloom = Math.min(BLOOM_MAX, this.bloom + 35);
      this.boss = null;
      this.shake = 12;
      this.burst(e.x, e.y, COLORS.gloomheart, 40, 180, 4);
    } else {
      this.bloom = Math.min(BLOOM_MAX, this.bloom + (e.kind === 'brute' ? 12 : 6));
      this.shake = isBig ? 8 : 4;
      this.burst(e.x, e.y, COLORS[e.kind] || COLORS.ember, isBig ? 25 : 12, 120, 3);
    }

    if (this.rng.chance(0.35)) {
      this.shards.push({
        x: e.x,
        y: e.y,
        vy: 55,
        seed: this.rng.next()
      });
    }

    const idx = this.enemies.indexOf(e);
    if (idx !== -1) {
      this.enemies.splice(idx, 1);
    }
  }

  hurtPlayer() {
    this.player.lives -= 1;
    this.chain = 0;
    this.multiplier = 1;
    this.player.invuln = 2;
    this.shake = 10;
    this.hurtFlag = true;
    this.burst(this.player.x, this.player.y, COLORS.ember, 22, 140, 3);
    if (this.player.lives <= 0) {
      this.gameOver();
    }
  }

  gameOver() {
    this.over = true;
    this.burst(this.player.x, this.player.y, COLORS.ember, 50, 200, 5);
  }

  step(dt, ctrl) {
    let events = EVENT_NONE;

    if (!this.over) {
      this.firedFlag = false;
      this.pickupFlag = false;
      this.grazeFlag = false;
      this.boomFlag = false;
      this.boomBig = false;
      this.hurtFlag = false;
    }

    // 1. Time, flash, shake, invuln
    this.time += dt;
    this.flash = Math.max(0, this.flash - dt * 2.2);
    this.shake = Math.max(0, this.shake - dt * 26);
    this.player.invuln = Math.max(0, this.player.invuln - dt);

    if (this.over) {
      // Still update particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.spark) {
          p.vy += 60 * dt;
        }
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
        }
      }
      return EVENT_NONE;
    }

    // 2. Wave flow
    if (this.enemies.length === 0 && this.spawnQueue.length === 0 && !this.boss) {
      this.betweenWaves -= dt;
      if (this.betweenWaves <= 0) {
        events |= this.beginWave();
        this.betweenWaves = 2.2;
      }
    } else if (this.spawnQueue.length > 0) {
      this.spawnTimer -= dt;
      const interval = Math.max(0.32, 0.95 - this.wave * 0.05);
      if (this.spawnTimer <= 0) {
        this.spawnEnemy(this.spawnQueue.shift());
        this.spawnTimer = interval * this.rng.range(0.7, 1.3);
      }
    }

    // 3. Player movement
    this.player.x += ctrl.mx * PLAYER.speed * dt;
    this.player.y += ctrl.my * PLAYER.speed * dt;
    const pRadius = this.player.radius;
    this.player.x = Math.max(pRadius, Math.min(FIELD.width - pRadius, this.player.x));
    this.player.y = Math.max(FIELD.height * 0.35, Math.min(FIELD.height - 40, this.player.y));
    this.player.thrust = (ctrl.mx !== 0 || ctrl.my !== 0);

    // 4. Firing
    this.player.fireTimer -= dt;
    if (ctrl.fire && this.player.fireTimer <= 0) {
      this.bullets.push({
        x: this.player.x,
        y: this.player.y - 14,
        vy: -PLAYER.bulletSpeed,
        radius: PLAYER.bulletRadius
      });
      this.player.fireTimer = PLAYER.fireInterval;
      this.firedFlag = true;
    }

    // 5. Bloom Blast
    if (ctrl.blast && this.bloom >= BLOOM_MAX && this.enemies.length > 0) {
      this.bloom = 0;
      this.flash = 1;
      this.shake = 14;
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        this.score += Math.floor((e.scoreValue * this.multiplier) / 2);
        this.burst(e.x, e.y, COLORS[e.kind] || COLORS.ember, 20, 150, 3);
      }
      this.embers = [];
      this.enemies = [];
      this.boss = null;
      events |= EVENT_BLAST;
      this.boomFlag = true;
      this.boomBig = true;
    }

    // 6. Enemies update
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.age += dt;

      if (e.kind === 'drifter') {
        e.y += e.speed * dt;
        e.x += Math.sin(e.age * 1.6 + e.swayPhase) * 14 * dt;
      } else if (e.kind === 'weaver') {
        e.y += e.speed * dt;
        e.x += Math.sin(e.age * 3.1 + e.swayPhase) * 90 * dt;
      } else if (e.kind === 'spitter') {
        if (e.y < 130) {
          e.y += e.speed * dt;
        } else {
          e.y += e.speed * 0.25 * dt;
          e.x += Math.sin(e.age * 1.2 + e.swayPhase) * 20 * dt;
        }
        e.emberTimer -= dt;
        const template = ENEMY_KINDS['spitter'];
        if (e.emberTimer <= 0 && template.emberInterval > 0) {
          const dx = this.player.x - e.x;
          const dy = this.player.y - e.y;
          const dist = Math.hypot(dx, dy) || 1;
          const spd = 175;
          this.embers.push({
            x: e.x,
            y: e.y,
            vx: (dx / dist) * spd,
            vy: (dy / dist) * spd,
            radius: 4,
            grazed: false
          });
          e.emberTimer = template.emberInterval * this.rng.range(0.85, 1.2);
        }
      } else if (e.kind === 'brute') {
        e.y += e.speed * dt;
        if (e.x < this.player.x) {
          e.x = Math.min(this.player.x, e.x + 12 * dt);
        } else if (e.x > this.player.x) {
          e.x = Math.max(this.player.x, e.x - 12 * dt);
        }
      } else if (e.kind === 'gloomheart') {
        if (e.y < 105) {
          e.y += e.speed * dt;
        } else {
          e.x = FIELD.width / 2 + Math.sin(this.time * 0.55) * 250;
        }
        e.emberTimer -= dt;
        if (e.emberTimer <= 0) {
            const pattern = this.rng.int(0, 1);
            if (pattern === 0) {
              // Radial burst of 10 embers
              const count = 10;
              const baseAngle = this.rng.range(0, 6.28);
              for (let c = 0; c < count; c++) {
                const angle = baseAngle + (c * (6.28318 / count));
                const spd = 150;
                this.embers.push({
                  x: e.x,
                  y: e.y,
                  vx: Math.cos(angle) * spd,
                  vy: Math.sin(angle) * spd,
                  radius: 4,
                  grazed: false
                });
              }
            } else {
              // 3 aimed embers spread
              const dx = this.player.x - e.x;
              const dy = this.player.y - e.y;
              const baseAngle = Math.atan2(dy, dx);
              const spreads = [-0.18, 0, 0.18];
              for (const spr of spreads) {
                const angle = baseAngle + spr;
                const spd = 195;
                this.embers.push({
                  x: e.x,
                  y: e.y,
                  vx: Math.cos(angle) * spd,
                  vy: Math.sin(angle) * spd,
                  radius: 4,
                  grazed: false
                });
              }
            }
            e.emberTimer = 1.1 * this.rng.range(0.85, 1.2);
        }

        // Boss spawns drifter escort
        e.bossSpawnTimer -= dt;
        if (e.bossSpawnTimer <= 0 && this.enemies.length < 7) {
          this.spawnEnemy('drifter');
          e.bossSpawnTimer = 4.0;
        }
      }

      // Check garden leak
      if (e.y - e.radius > FIELD.height - 18 && e.kind !== 'gloomheart') {
        const leakDamage = e.kind === 'brute' ? 20 : 8;
        this.garden = Math.max(0, this.garden - leakDamage);
        this.burst(e.x, FIELD.height - 18, COLORS.garden, 10, 80, 2);
        this.enemies.splice(i, 1);
        if (this.garden <= 0) {
          this.gameOver();
          events |= EVENT_OVER;
        }
      }
    }

    // 7. Bullets update & Embers update
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.y += b.vy * dt;
      if (b.y < -10) {
        this.bullets.splice(i, 1);
      }
    }

    for (let i = this.embers.length - 1; i >= 0; i--) {
      const em = this.embers[i];
      em.x += em.vx * dt;
      em.y += em.vy * dt;
      if (em.x < -20 || em.x > FIELD.width + 20 || em.y < -20 || em.y > FIELD.height + 20) {
        this.embers.splice(i, 1);
      }
    }

    // 8. Collisions
    // Bullet vs Enemy
    for (let bi = this.bullets.length - 1; bi >= 0; bi--) {
      const b = this.bullets[bi];
      let bulletRemoved = false;
      for (let ei = this.enemies.length - 1; ei >= 0; ei--) {
        const e = this.enemies[ei];
        const dist = Math.hypot(b.x - e.x, b.y - e.y);
        if (dist < b.radius + e.radius) {
          e.hp -= 1;
          this.burst(b.x, b.y, COLORS.bullet, 3, 90, 2);
          bulletRemoved = true;
          if (e.hp <= 0) {
            this.killEnemy(e);
          }
          break;
        }
      }
      if (bulletRemoved) {
        this.bullets.splice(bi, 1);
      }
    }

    // Enemy vs Player
    if (this.player.invuln <= 0) {
      for (let ei = this.enemies.length - 1; ei >= 0; ei--) {
        const e = this.enemies[ei];
        const dist = Math.hypot(this.player.x - e.x, this.player.y - e.y);
        if (dist < this.player.radius + e.radius) {
          this.killEnemy(e, true);
          this.hurtPlayer();
          break;
        }
      }
    }

    // Ember vs Player
    if (this.player.invuln <= 0) {
      for (let emi = this.embers.length - 1; emi >= 0; emi--) {
        const em = this.embers[emi];
        const dist = Math.hypot(this.player.x - em.x, this.player.y - em.y);
        if (dist < this.player.radius + em.radius) {
          this.embers.splice(emi, 1);
          this.hurtPlayer();
          break;
        }
      }
    }

    // Shard vs Player
    for (let si = this.shards.length - 1; si >= 0; si--) {
      const s = this.shards[si];
      const dist = Math.hypot(this.player.x - s.x, this.player.y - s.y);
      if (dist < this.player.radius + 14) {
        this.bloom = Math.min(BLOOM_MAX, this.bloom + 20);
        this.score += Math.floor(25 * this.multiplier);
        this.shards.splice(si, 1);
        this.pickupFlag = true;
        this.burst(s.x, s.y, COLORS.shard, 8, 100, 2);
      }
    }

    // Graze check (enemies and embers)
    const checkGraze = (obj) => {
      if (obj.grazed) return;
      const dist = Math.hypot(this.player.x - obj.x, this.player.y - obj.y);
      if (dist < GRAZE_RADIUS + obj.radius && dist > this.player.radius + obj.radius) {
        obj.grazed = true;
        this.chain += 1;
        this.grazeFlag = true;
        this.multiplier = Math.min(8, 1 + Math.floor(this.chain / 8));
        this.bloom = Math.min(BLOOM_MAX, this.bloom + 1.5);
        this.burst(obj.x, obj.y, COLORS.drone, 4, 60, 2);
      }
    };

    for (const e of this.enemies) {
      checkGraze(e);
    }
    for (const em of this.embers) {
      checkGraze(em);
    }

    // 12. Shards update
    for (let i = this.shards.length - 1; i >= 0; i--) {
      const s = this.shards[i];
      s.y += s.vy * dt;
      s.x += Math.sin(this.time * 3 + s.seed * 9) * 12 * dt;
      if (s.y > FIELD.height - 20) {
        this.shards.splice(i, 1);
      }
    }

    // 13. Particles update
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.spark) {
        p.vy += 60 * dt;
      }
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    return events;
  }
}
