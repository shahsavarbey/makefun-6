// Holds every tuning constant for VOID BLOOM so the other modules never hard-code numbers.
export const FIELD = { width: 960, height: 540 };

export const STEP = 1 / 60;

export const PLAYER = { radius: 11, speed: 265, lives: 3, fireInterval: 0.14, bulletSpeed: 520, bulletRadius: 3 };

export const GARDEN_MAX = 100;

export const BLOOM_MAX = 100;

export const GRAZE_RADIUS = 36;

export const ENEMY_KINDS = {
  drifter: { hp: 1, radius: 13, speed: 62, score: 100, emberInterval: 0 },
  weaver: { hp: 2, radius: 12, speed: 74, score: 150, emberInterval: 0 },
  spitter: { hp: 3, radius: 14, speed: 46, score: 250, emberInterval: 2.2 },
  brute: { hp: 6, radius: 22, speed: 32, score: 400, emberInterval: 0 },
  gloomheart: { hp: 70, radius: 46, speed: 40, score: 5000, emberInterval: 1.1 }
};

export const COLORS = {
  bg: '#070812',
  drone: '#7df9ff',
  droneCore: '#ffffff',
  bullet: '#aefcff',
  ember: '#ff5470',
  shard: '#ffe066',
  garden: '#69f0ae',
  drifter: '#b388ff',
  weaver: '#ff8a65',
  spitter: '#f06292',
  brute: '#ba68c8',
  gloomheart: '#ff1744',
  text: '#e8f6ff',
  dimText: '#8fa3bf',
  accent: '#ffe066'
};
