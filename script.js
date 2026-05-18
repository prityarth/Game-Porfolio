/**
 * Prityarth's Digital World
 * Phase 0 + Phase 1 (foundation): game loop, title screen, player, camera, particles
 * Phase 2 (world map): overworld layout, buildings, collision, interaction zones, minimap
 * Phase 3 (scenes): About Me House interior, transitions, dialogue, achievements, save
 * Phase 4 (scenes): Skills Tech Lab interior, skill cards, hologram, achievements
 * Phase 5+6: Project City, Achievement Hall, Contact Tower (phase5-6.js)
 *
 * Architecture note: kept in one file for beginner-friendly setup.
 * Each section is a self-contained module ready to split into separate files later.
 */

/* ============================================================
   CONFIG — tweak world feel in one place
   ============================================================ */
const CONFIG = {
  world: {
    width: 4000,
    height: 4000,
  },
  player: {
    size: 36,
    maxSpeed: 320,
    acceleration: 1400,
    friction: 1100,
  },
  camera: {
    // Lower = smoother, slower follow (0–1 lerp factor per frame)
    smoothness: 0.06,
  },
  interaction: {
    radius: 90,
  },
  spawn: {
    x: 2000,
    y: 2080,
  },
  particles: {
    count: 160,
  },
  colors: {
    grid: 'rgba(0, 240, 255, 0.06)',
    gridBright: 'rgba(0, 240, 255, 0.14)',
    playerFill: '#00f0ff',
    playerGlow: 'rgba(0, 240, 255, 0.55)',
    particlePalette: ['#00f0ff', '#ff2ea6', '#9d4dff', '#a8f0ff'],
  },
};

/* ============================================================
   DOM REFERENCES
   ============================================================ */
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const overlayLayer = document.getElementById('overlay-layer');
const uiLayer = document.getElementById('ui-layer');
const interactPrompt = document.getElementById('interact-prompt');
const interactPromptText = document.getElementById('interact-prompt-text');
const minimapCanvas = document.getElementById('minimap-canvas');
const minimapCtx = minimapCanvas.getContext('2d');
const transitionOverlay = document.getElementById('transition-overlay');
const dialogueBox = document.getElementById('dialogue-box');
const dialogueTitle = document.getElementById('dialogue-title');
const dialogueText = document.getElementById('dialogue-text');
const dialogueBullets = document.getElementById('dialogue-bullets');
const achievementToast = document.getElementById('achievement-toast');
const achievementTitle = document.getElementById('achievement-title');
const skillCard = document.getElementById('skill-card');
const skillCardTitle = document.getElementById('skill-card-title');
const skillCardList = document.getElementById('skill-card-list');
const projectModal = document.getElementById('project-modal');
const trophyCard = document.getElementById('trophy-card');
const notifyToast = document.getElementById('notify-toast');
const hudLabel = document.querySelector('.hud-label');
const minimapPanel = document.querySelector('.minimap-panel');

// Logical viewport size in CSS pixels (used for camera + rendering math)
const viewport = { width: 0, height: 0 };

/* ============================================================
   GAME STATE — single source of truth for app mode
   ============================================================ */
const GameState = {
  TITLE: 'title',
  PLAYING: 'playing',
  TRANSITIONING: 'transitioning',
  DIALOGUE: 'dialogue',
  SKILL_CARD: 'skill-card',
  PROJECT_MODAL: 'project-modal',
  TROPHY_CARD: 'trophy-card',
};

const SceneId = {
  OVERWORLD: 'overworld',
  ABOUT_HOUSE: 'about-house',
  SKILLS_LAB: 'skills-lab',
  PROJECT_CITY: 'project-city',
  ACHIEVEMENT_HALL: 'achievement-hall',
  CONTACT_TOWER: 'contact-tower',
};

const game = {
  state: GameState.TITLE,
  scene: SceneId.OVERWORLD,
  lastTime: 0,
  worldTime: 0,
  nearbyBuilding: null,
  nearbyInteractable: null,
};

/* ============================================================
   INPUT — tracks held keys for movement
   ============================================================ */
const keys = {
  up: false,
  down: false,
  left: false,
  right: false,
};

const KEY_MAP = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  KeyW: 'up',
  KeyS: 'down',
  KeyA: 'left',
  KeyD: 'right',
};

function bindInput() {
  window.addEventListener('keydown', (e) => {
    // Start game from title screen
    if (game.state === GameState.TITLE && e.code === 'Enter') {
      e.preventDefault();
      startGame();
      return;
    }

    // Close project modal
    if (game.state === GameState.PROJECT_MODAL && (e.code === 'Escape' || e.code === 'Enter')) {
      e.preventDefault();
      ProjectModalSystem.close();
      return;
    }

    // Close trophy card
    if (game.state === GameState.TROPHY_CARD && (e.code === 'Escape' || e.code === 'Enter')) {
      e.preventDefault();
      TrophyCardSystem.close();
      return;
    }

    // Close skill card
    if (game.state === GameState.SKILL_CARD && (e.code === 'Escape' || e.code === 'Enter')) {
      e.preventDefault();
      SkillCardSystem.close();
      return;
    }

    // Close or skip dialogue
    if (game.state === GameState.DIALOGUE && (e.code === 'Escape' || e.code === 'Enter')) {
      e.preventDefault();
      if (!DialogueSystem.typingDone) {
        DialogueSystem.skipToEnd();
      } else {
        DialogueSystem.close();
      }
      return;
    }

    // Interact key
    if (e.code === 'KeyE' && game.state === GameState.PLAYING) {
      e.preventDefault();
      handleInteract();
      return;
    }

    const dir = KEY_MAP[e.code];
    if (dir) {
      e.preventDefault();
      keys[dir] = true;
    }
  });

  window.addEventListener('keyup', (e) => {
    const dir = KEY_MAP[e.code];
    if (dir) keys[dir] = false;
  });

  // Prevent arrow keys from scrolling the page during play
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.code)) {
      e.preventDefault();
    }
  });
}

function startGame() {
  game.state = GameState.PLAYING;
  overlayLayer.classList.add('dismissed');
  overlayLayer.setAttribute('aria-hidden', 'true');
  uiLayer.classList.remove('hidden');
  uiLayer.setAttribute('aria-hidden', 'false');

  // Spawn player at central spawn pad
  player.x = CONFIG.spawn.x;
  player.y = CONFIG.spawn.y;
  player.vx = 0;
  player.vy = 0;

  // Snap camera to player immediately (no drift on first frame)
  camera.x = player.x - viewport.width / 2;
  camera.y = player.y - viewport.height / 2;
}

/* ============================================================
   PLAYER — square placeholder with smooth accel / decel
   ============================================================ */
const player = {
  x: CONFIG.spawn.x,
  y: CONFIG.spawn.y,
  vx: 0,
  vy: 0,
  size: CONFIG.player.size,
};

function updatePlayer(dt) {
  if (game.state !== GameState.PLAYING) return;

  let ax = 0;
  let ay = 0;

  if (keys.up) ay -= 1;
  if (keys.down) ay += 1;
  if (keys.left) ax -= 1;
  if (keys.right) ax += 1;

  // Normalize diagonal input so speed stays consistent
  if (ax !== 0 || ay !== 0) {
    const len = Math.hypot(ax, ay);
    ax /= len;
    ay /= len;
    player.vx += ax * CONFIG.player.acceleration * dt;
    player.vy += ay * CONFIG.player.acceleration * dt;
  } else {
    // Apply friction when no keys are held (smooth deceleration)
    const speed = Math.hypot(player.vx, player.vy);
    if (speed > 0) {
      const decel = Math.min(speed, CONFIG.player.friction * dt);
      player.vx -= (player.vx / speed) * decel;
      player.vy -= (player.vy / speed) * decel;
    }
  }

  // Cap top speed
  const speed = Math.hypot(player.vx, player.vy);
  if (speed > CONFIG.player.maxSpeed) {
    player.vx = (player.vx / speed) * CONFIG.player.maxSpeed;
    player.vy = (player.vy / speed) * CONFIG.player.maxSpeed;
  }

  // Apply movement with axis-separated collision (smooth wall sliding)
  applyPlayerMovement(dt);
}

function drawPlayer() {
  const screenX = player.x - camera.x;
  const screenY = player.y - camera.y;
  const half = player.size / 2;

  // Outer glow
  ctx.shadowColor = CONFIG.colors.playerGlow;
  ctx.shadowBlur = 24;

  ctx.fillStyle = CONFIG.colors.playerFill;
  ctx.fillRect(screenX - half, screenY - half, player.size, player.size);

  // Inner highlight for depth
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.fillRect(screenX - half + 4, screenY - half + 4, player.size - 12, 4);

  // Reset shadow so it doesn't bleed into other draws
  ctx.shadowBlur = 0;
}

/* ============================================================
   WORLD MAP — overworld layout, buildings, districts (Phase 2)
   Ready to migrate → js/world/WorldMap.js
   ============================================================ */
const WORLD_CENTER = { x: 2000, y: 2000 };
const WALL_THICKNESS = 48;

// Each building: position, visual identity, door point, collision box
const BUILDINGS = [
  {
    id: 'about-house',
    label: 'About Me House',
    zone: 'west',
    type: 'house',
    x: 620, y: 1880, w: 200, h: 150,
    doorX: 720, doorY: 2060,
    color: '#ffb347',
    glow: 'rgba(255, 179, 71, 0.55)',
    accent: '#ff6b35',
  },
  {
    id: 'skills-lab',
    label: 'Skills Tech Lab',
    zone: 'east',
    type: 'lab',
    x: 3180, y: 1860, w: 240, h: 170,
    doorX: 3300, doorY: 2060,
    color: '#00f0ff',
    glow: 'rgba(0, 240, 255, 0.55)',
    accent: '#7b2fff',
  },
  {
    id: 'project-city',
    label: 'Project City',
    zone: 'south',
    type: 'city',
    x: 1780, y: 3120, w: 300, h: 200,
    doorX: 1930, doorY: 3350,
    color: '#ff2ea6',
    glow: 'rgba(255, 46, 166, 0.5)',
    accent: '#00f0ff',
  },
  {
    id: 'contact-tower',
    label: 'Contact Tower',
    zone: 'north',
    type: 'tower',
    x: 1920, y: 520, w: 110, h: 260,
    doorX: 1975, doorY: 820,
    color: '#a8f0ff',
    glow: 'rgba(168, 240, 255, 0.5)',
    accent: '#00f0ff',
  },
  {
    id: 'achievement-hall',
    label: 'Achievement Hall',
    zone: 'north-east',
    type: 'hall',
    x: 2980, y: 780, w: 260, h: 150,
    doorX: 3110, doorY: 960,
    color: '#ffd166',
    glow: 'rgba(255, 209, 102, 0.5)',
    accent: '#ff9f43',
  },
  {
    id: 'easter-egg',
    label: '???',
    zone: 'south-east',
    type: 'secret',
    x: 3320, y: 3280, w: 130, h: 110,
    doorX: 3385, doorY: 3420,
    color: '#4a0080',
    glow: 'rgba(123, 47, 255, 0.45)',
    accent: '#ff2ea6',
    hidden: true,
  },
];

// Neon paths radiating from spawn to each district
const WORLD_PATHS = [
  { toX: 720, toY: 2060, color: 'rgba(255, 179, 71, 0.25)' },
  { toX: 3300, toY: 2060, color: 'rgba(0, 240, 255, 0.25)' },
  { toX: 1930, toY: 3350, color: 'rgba(255, 46, 166, 0.25)' },
  { toX: 1975, toY: 820, color: 'rgba(168, 240, 255, 0.25)' },
  { toX: 3110, toY: 960, color: 'rgba(255, 209, 102, 0.22)' },
  { toX: 3385, toY: 3420, color: 'rgba(123, 47, 255, 0.18)' },
];

// Soft ambient tint zones (visual only, no collision)
const DISTRICT_ZONES = [
  { x: 720, y: 2000, r: 320, color: 'rgba(255, 179, 71, 0.04)' },
  { x: 3300, y: 2000, r: 320, color: 'rgba(0, 240, 255, 0.04)' },
  { x: 1930, y: 3300, r: 360, color: 'rgba(255, 46, 166, 0.04)' },
  { x: 1975, y: 700, r: 300, color: 'rgba(168, 240, 255, 0.04)' },
  { x: 3110, y: 850, r: 280, color: 'rgba(255, 209, 102, 0.04)' },
  { x: 3385, y: 3385, r: 220, color: 'rgba(123, 47, 255, 0.05)' },
];

let collisionSolids = [];

function initWorld() {
  collisionSolids = buildCollisionSolids();
}

function buildCollisionSolids() {
  const solids = [];
  const W = CONFIG.world.width;
  const H = CONFIG.world.height;
  const T = WALL_THICKNESS;

  // Perimeter walls — map boundary collision
  solids.push(
    { left: 0, top: 0, right: W, bottom: T },
    { left: 0, top: H - T, right: W, bottom: H },
    { left: 0, top: 0, right: T, bottom: H },
    { left: W - T, top: 0, right: W, bottom: H },
  );

  // Building collision boxes
  for (const b of BUILDINGS) {
    solids.push({
      left: b.x,
      top: b.y,
      right: b.x + b.w,
      bottom: b.y + b.h,
    });
  }

  return solids;
}

function drawWorldMap() {
  drawDistrictZones();
  drawWorldPaths();
  drawSpawnArea();
  drawPerimeterWalls();

  for (const building of BUILDINGS) {
    drawBuilding(building);
    drawBuildingLabel(building);
  }
}

function drawDistrictZones() {
  for (const zone of DISTRICT_ZONES) {
    const sx = zone.x - camera.x;
    const sy = zone.y - camera.y;
    if (sx < -zone.r || sx > viewport.width + zone.r) continue;

    const pulse = 0.9 + Math.sin(game.worldTime * 0.8 + zone.x) * 0.1;
    const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, zone.r * pulse);
    grad.addColorStop(0, zone.color.replace('0.04', '0.08').replace('0.05', '0.09'));
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(sx, sy, zone.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWorldPaths() {
  ctx.lineWidth = 28;
  ctx.lineCap = 'round';

  for (const path of WORLD_PATHS) {
    const sx = WORLD_CENTER.x - camera.x;
    const sy = WORLD_CENTER.y - camera.y;
    const ex = path.toX - camera.x;
    const ey = path.toY - camera.y;

    ctx.strokeStyle = path.color;
    ctx.shadowColor = path.color;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();
  }
  ctx.shadowBlur = 0;
}

function drawSpawnArea() {
  const cx = WORLD_CENTER.x - camera.x;
  const cy = WORLD_CENTER.y - camera.y;
  const pulse = 0.85 + Math.sin(game.worldTime * 2) * 0.15;
  const radius = 130 * pulse;

  ctx.strokeStyle = 'rgba(0, 240, 255, 0.35)';
  ctx.lineWidth = 2;
  ctx.shadowColor = 'rgba(0, 240, 255, 0.5)';
  ctx.shadowBlur = 20;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(0, 240, 255, 0.06)';
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.75, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(0, 240, 255, 0.2)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - 40, cy);
  ctx.lineTo(cx + 40, cy);
  ctx.moveTo(cx, cy - 40);
  ctx.lineTo(cx, cy + 40);
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.font = '600 11px Orbitron, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(0, 240, 255, 0.7)';
  ctx.fillText('SPAWN AREA', cx, cy - radius - 14);
}

function drawPerimeterWalls() {
  const T = WALL_THICKNESS;
  const W = CONFIG.world.width;
  const H = CONFIG.world.height;

  ctx.fillStyle = 'rgba(255, 46, 166, 0.08)';
  ctx.strokeStyle = 'rgba(255, 46, 166, 0.45)';
  ctx.lineWidth = 2;
  ctx.shadowColor = 'rgba(255, 46, 166, 0.4)';
  ctx.shadowBlur = 10;

  const walls = [
    { x: 0, y: 0, w: W, h: T },
    { x: 0, y: H - T, w: W, h: T },
    { x: 0, y: 0, w: T, h: H },
    { x: W - T, y: 0, w: T, h: H },
  ];

  for (const wall of walls) {
    const sx = wall.x - camera.x;
    const sy = wall.y - camera.y;
    ctx.fillRect(sx, sy, wall.w, wall.h);
    ctx.strokeRect(sx, sy, wall.w, wall.h);
  }
  ctx.shadowBlur = 0;
}

function drawBuilding(b) {
  const sx = b.x - camera.x;
  const sy = b.y - camera.y;

  if (sx + b.w < -50 || sx > viewport.width + 50 || sy + b.h < -50 || sy > viewport.height + 50) {
    return;
  }

  const pulse = 0.7 + Math.sin(game.worldTime * 1.5 + b.x * 0.01) * 0.3;
  ctx.shadowColor = b.glow;
  ctx.shadowBlur = 18 * pulse;

  switch (b.type) {
    case 'house':  drawHouseShape(b, sx, sy); break;
    case 'lab':    drawLabShape(b, sx, sy); break;
    case 'city':   drawCityShape(b, sx, sy); break;
    case 'tower':  drawTowerShape(b, sx, sy); break;
    case 'hall':   drawHallShape(b, sx, sy); break;
    case 'secret': drawSecretShape(b, sx, sy); break;
  }

  const doorSx = b.doorX - camera.x;
  const doorSy = b.doorY - camera.y;
  ctx.shadowBlur = 8;
  ctx.fillStyle = b.accent;
  ctx.fillRect(doorSx - 14, doorSy - 6, 28, 6);
  ctx.shadowBlur = 0;
}

function drawHouseShape(b, sx, sy) {
  const roofH = 50;
  ctx.fillStyle = 'rgba(20, 14, 30, 0.85)';
  ctx.strokeStyle = b.color;
  ctx.lineWidth = 2;
  ctx.fillRect(sx, sy + roofH, b.w, b.h - roofH);
  ctx.strokeRect(sx, sy + roofH, b.w, b.h - roofH);

  ctx.beginPath();
  ctx.moveTo(sx - 10, sy + roofH);
  ctx.lineTo(sx + b.w / 2, sy);
  ctx.lineTo(sx + b.w + 10, sy + roofH);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 200, 100, 0.35)';
  ctx.fillRect(sx + 30, sy + roofH + 30, 24, 24);
  ctx.fillRect(sx + b.w - 54, sy + roofH + 30, 24, 24);
}

function drawLabShape(b, sx, sy) {
  ctx.fillStyle = 'rgba(8, 20, 35, 0.9)';
  ctx.strokeStyle = b.color;
  ctx.lineWidth = 2;
  ctx.fillRect(sx, sy, b.w, b.h);
  ctx.strokeRect(sx, sy, b.w, b.h);

  ctx.strokeStyle = 'rgba(0, 240, 255, 0.3)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    const lx = sx + (b.w / 4) * i;
    ctx.beginPath();
    ctx.moveTo(lx, sy + 10);
    ctx.lineTo(lx, sy + b.h - 10);
    ctx.stroke();
  }

  ctx.strokeStyle = b.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(sx + b.w / 2, sy);
  ctx.lineTo(sx + b.w / 2, sy - 40);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(sx + b.w / 2, sy - 40, 5, 0, Math.PI * 2);
  ctx.fillStyle = b.accent;
  ctx.fill();
}

function drawCityShape(b, sx, sy) {
  const blocks = [
    { dx: 0, dy: 40, w: 80, h: 160 },
    { dx: 90, dy: 0, w: 70, h: 200 },
    { dx: 170, dy: 25, w: 60, h: 175 },
    { dx: 240, dy: 55, w: 55, h: 145 },
  ];

  for (const block of blocks) {
    ctx.fillStyle = 'rgba(15, 8, 25, 0.9)';
    ctx.strokeStyle = b.color;
    ctx.lineWidth = 2;
    ctx.fillRect(sx + block.dx, sy + block.dy, block.w, block.h);
    ctx.strokeRect(sx + block.dx, sy + block.dy, block.w, block.h);

    ctx.fillStyle = b.accent;
    ctx.globalAlpha = 0.3 + Math.sin(game.worldTime * 3 + block.dx) * 0.15;
    ctx.fillRect(sx + block.dx + 8, sy + block.dy + 15, block.w - 16, 4);
    ctx.globalAlpha = 1;
  }
}

function drawTowerShape(b, sx, sy) {
  ctx.fillStyle = 'rgba(10, 15, 30, 0.92)';
  ctx.strokeStyle = b.color;
  ctx.lineWidth = 2;
  ctx.fillRect(sx, sy, b.w, b.h);
  ctx.strokeRect(sx, sy, b.w, b.h);

  ctx.beginPath();
  ctx.moveTo(sx + b.w / 2 - 15, sy);
  ctx.lineTo(sx + b.w / 2, sy - 35);
  ctx.lineTo(sx + b.w / 2 + 15, sy);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(168, 240, 255, 0.25)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 5; i++) {
    const by = sy + (b.h / 5) * i;
    ctx.beginPath();
    ctx.moveTo(sx + 5, by);
    ctx.lineTo(sx + b.w - 5, by);
    ctx.stroke();
  }
}

function drawHallShape(b, sx, sy) {
  ctx.fillStyle = 'rgba(18, 12, 8, 0.9)';
  ctx.strokeStyle = b.color;
  ctx.lineWidth = 2;
  ctx.fillRect(sx, sy + 30, b.w, b.h - 30);
  ctx.strokeRect(sx, sy + 30, b.w, b.h - 30);

  ctx.fillStyle = 'rgba(255, 209, 102, 0.15)';
  for (let i = 0; i < 4; i++) {
    const colX = sx + 30 + i * 65;
    ctx.fillRect(colX, sy + 30, 18, b.h - 30);
    ctx.strokeRect(colX, sy + 30, 18, b.h - 30);
  }

  ctx.beginPath();
  ctx.moveTo(sx - 15, sy + 30);
  ctx.lineTo(sx + b.w / 2, sy);
  ctx.lineTo(sx + b.w + 15, sy + 30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawSecretShape(b, sx, sy) {
  const flicker = 0.5 + Math.sin(game.worldTime * 4) * 0.3;
  ctx.globalAlpha = flicker;
  ctx.fillStyle = 'rgba(10, 5, 20, 0.95)';
  ctx.strokeStyle = b.accent;
  ctx.lineWidth = 1.5;
  ctx.fillRect(sx, sy, b.w, b.h);
  ctx.strokeRect(sx, sy, b.w, b.h);

  ctx.strokeStyle = b.glow;
  ctx.beginPath();
  ctx.arc(sx + b.w / 2, sy + b.h / 2, 20, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawBuildingLabel(b) {
  const cx = b.x + b.w / 2 - camera.x;
  const cy = b.y - camera.y - 18;

  if (cx < -100 || cx > viewport.width + 100 || cy < -30) return;

  const bob = Math.sin(game.worldTime * 2 + b.x) * 3;
  const label = b.hidden ? '???' : b.label;

  ctx.font = '600 12px Orbitron, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(5, 10, 20, 0.7)';
  const tw = ctx.measureText(label).width;
  ctx.fillRect(cx - tw / 2 - 8, cy + bob - 14, tw + 16, 20);

  ctx.fillStyle = b.color;
  ctx.shadowColor = b.glow;
  ctx.shadowBlur = 10;
  ctx.fillText(label, cx, cy + bob);
  ctx.shadowBlur = 0;
}

/* ============================================================
   SAVE MANAGER — localStorage persistence (Phase 3)
   Ready to migrate → js/core/SaveManager.js
   ============================================================ */
const SaveManager = {
  KEY: 'pdw-save-v1',
  data: {
    enteredAboutHouse: false,
    enteredSkillsLab: false,
    enteredProjectCity: false,
    enteredAchievementHall: false,
    enteredContactTower: false,
    achievements: {
      explorer: false,
      techExplorer: false,
      projectExplorer: false,
      leadershipJourney: false,
      connected: false,
    },
  },

  load() {
    try {
      const raw = localStorage.getItem(this.KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        this.data = {
          ...this.data,
          ...parsed,
          achievements: { ...this.data.achievements, ...(parsed.achievements || {}) },
        };
      }
    } catch (_) { /* ignore corrupt save */ }
  },

  save() {
    try {
      localStorage.setItem(this.KEY, JSON.stringify(this.data));
    } catch (_) { /* storage full / private mode */ }
  },

  unlockAchievement(id) {
    if (this.data.achievements[id]) return false;
    this.data.achievements[id] = true;
    this.save();
    return true;
  },
};

/* ============================================================
   SCENE SYSTEM — transitions + About Me House (Phase 3)
   Ready to migrate → js/scenes/SceneManager.js + AboutScene.js
   ============================================================ */
const ABOUT_HOUSE = {
  width: 1400,
  height: 1000,
  wallThickness: 40,
  spawn: { x: 700, y: 880 },
  exitSpawn: { x: 760, y: 2100 },
  warmGlow: '#ffb347',
};

let aboutHouseCollisionSolids = [];
let aboutHouseParticles = [];

const ABOUT_INTERACTABLES = [
  {
    id: 'bookshelf',
    type: 'bookshelf',
    x: 80, y: 180, w: 140, h: 220,
    interactX: 250, interactY: 410,
    prompt: 'Press E to Read',
    collision: true,
    dialogue: {
      title: 'Bookshelf',
      text: 'Student at Inspiria Knowledge Campus\nBachelor of Computer Applications (BCA)',
    },
  },
  {
    id: 'desk',
    type: 'desk',
    x: 820, y: 420, w: 200, h: 130,
    interactX: 920, interactY: 560,
    prompt: 'Press E to Read',
    collision: true,
    dialogue: {
      title: 'Desk',
      text: "Hi, I'm Prityarth Pradhan — a frontend developer passionate about creating immersive digital experiences.\n\nI enjoy frontend development, UI/UX, problem-solving, and building meaningful projects while continuously learning.",
    },
  },
  {
    id: 'window',
    type: 'window',
    x: 500, y: 50, w: 400, h: 90,
    interactX: 700, interactY: 160,
    prompt: 'Press E to Look',
    collision: false,
    dialogue: {
      title: 'Window',
      text: 'Currently building the future, one commit at a time.',
    },
  },
  {
    id: 'photo',
    type: 'photo',
    x: 1180, y: 320, w: 110, h: 140,
    interactX: 1235, interactY: 470,
    prompt: 'Press E to View',
    collision: true,
    dialogue: {
      title: 'Fun Facts',
      text: '',
      bullets: [
        'Frontend Developer',
        'Tech Enthusiast',
        'NSS Tech Head',
        'Loves building creative experiences',
      ],
    },
  },
  {
    id: 'exit-door',
    type: 'exit',
    x: 610, y: 920, w: 180, h: 60,
    interactX: 700, interactY: 900,
    prompt: 'Press E to Exit',
    isExit: true,
    collision: false,
  },
];

function getSceneBounds() {
  if (game.scene === SceneId.ABOUT_HOUSE) {
    return { width: ABOUT_HOUSE.width, height: ABOUT_HOUSE.height };
  }
  if (game.scene === SceneId.SKILLS_LAB) {
    return { width: SKILLS_LAB.width, height: SKILLS_LAB.height };
  }
  if (game.scene === SceneId.PROJECT_CITY) {
    return { width: PROJECT_CITY.width, height: PROJECT_CITY.height };
  }
  if (game.scene === SceneId.ACHIEVEMENT_HALL) {
    return { width: ACHIEVEMENT_HALL.width, height: ACHIEVEMENT_HALL.height };
  }
  if (game.scene === SceneId.CONTACT_TOWER) {
    return { width: CONTACT_TOWER.width, height: CONTACT_TOWER.height };
  }
  return { width: CONFIG.world.width, height: CONFIG.world.height };
}

function getCollisionSolids() {
  if (game.scene === SceneId.ABOUT_HOUSE) return aboutHouseCollisionSolids;
  if (game.scene === SceneId.SKILLS_LAB) return skillsLabCollisionSolids;
  if (game.scene === SceneId.PROJECT_CITY) return projectCityCollisionSolids;
  if (game.scene === SceneId.ACHIEVEMENT_HALL) return achievementHallCollisionSolids;
  if (game.scene === SceneId.CONTACT_TOWER) return contactTowerCollisionSolids;
  return collisionSolids;
}

function buildAboutHouseCollision() {
  const T = ABOUT_HOUSE.wallThickness;
  const W = ABOUT_HOUSE.width;
  const H = ABOUT_HOUSE.height;
  const solids = [
    { left: 0, top: 0, right: W, bottom: T },
    { left: 0, top: H - T, right: W, bottom: H },
    { left: 0, top: 0, right: T, bottom: H },
    { left: W - T, top: 0, right: W, bottom: H },
  ];

  for (const obj of ABOUT_INTERACTABLES) {
    if (obj.collision) {
      solids.push({
        left: obj.x,
        top: obj.y,
        right: obj.x + obj.w,
        bottom: obj.y + obj.h,
      });
    }
  }

  aboutHouseCollisionSolids = solids;
}

function initAboutHouseParticles() {
  aboutHouseParticles = [];
  for (let i = 0; i < 50; i++) {
    aboutHouseParticles.push({
      x: Math.random() * ABOUT_HOUSE.width,
      y: Math.random() * ABOUT_HOUSE.height,
      size: Math.random() * 2 + 0.5,
      speedY: Math.random() * 15 + 5,
      speedX: (Math.random() - 0.5) * 8,
      opacity: Math.random() * 0.35 + 0.1,
      color: ['#ffb347', '#ff9f43', '#ffd166', '#00f0ff'][Math.floor(Math.random() * 4)],
      pulse: Math.random() * Math.PI * 2,
    });
  }
}

function resetSceneParticles() {
  const bounds = getSceneBounds();
  for (const p of particles) {
    p.x = Math.random() * bounds.width;
    p.y = Math.random() * bounds.height;
  }
}

function runTransition(onMidpoint) {
  game.state = GameState.TRANSITIONING;
  player.vx = 0;
  player.vy = 0;
  transitionOverlay.classList.add('active');

  setTimeout(() => {
    onMidpoint();
    setTimeout(() => {
      transitionOverlay.classList.remove('active');
      game.state = GameState.PLAYING;
    }, 450);
  }, 450);
}

function enterAboutHouse() {
  runTransition(() => {
    game.scene = SceneId.ABOUT_HOUSE;
    buildAboutHouseCollision();
    initAboutHouseParticles();

    player.x = ABOUT_HOUSE.spawn.x;
    player.y = ABOUT_HOUSE.spawn.y;
    player.vx = 0;
    player.vy = 0;

    camera.x = player.x - viewport.width / 2;
    camera.y = player.y - viewport.height / 2;

    hudLabel.textContent = 'ABOUT ME HOUSE';
    minimapPanel.classList.add('hidden');

    const firstVisit = !SaveManager.data.enteredAboutHouse;
    if (firstVisit) {
      SaveManager.data.enteredAboutHouse = true;
      SaveManager.save();
      if (SaveManager.unlockAchievement('explorer')) {
        showAchievementToast('Explorer Unlocked');
      }
    }
  });
}

function exitAboutHouse() {
  runTransition(() => {
    game.scene = SceneId.OVERWORLD;
    player.x = ABOUT_HOUSE.exitSpawn.x;
    player.y = ABOUT_HOUSE.exitSpawn.y;
    player.vx = 0;
    player.vy = 0;

    camera.x = player.x - viewport.width / 2;
    camera.y = player.y - viewport.height / 2;

    hudLabel.textContent = 'DIGITAL WORLD';
    minimapPanel.classList.remove('hidden');
    resetSceneParticles();
  });
}

/* ============================================================
   SKILLS TECH LAB — interior scene (Phase 4)
   Ready to migrate → js/scenes/SkillsScene.js
   ============================================================ */
const SKILLS_LAB = {
  width: 1600,
  height: 1100,
  wallThickness: 40,
  spawn: { x: 800, y: 980 },
  exitSpawn: { x: 3240, y: 2100 },
};

let skillsLabCollisionSolids = [];
let skillsLabParticles = [];
let hologramOrbitParticles = [];

const LEVEL_FILL = {
  Learning: 38,
  Intermediate: 62,
  Advanced: 88,
  Strong: 95,
};

const SKILLS_INTERACTABLES = [
  {
    id: 'frontend-terminal',
    type: 'frontend-terminal',
    x: 90, y: 160, w: 240, h: 200,
    interactX: 210, interactY: 380,
    prompt: 'Press E to Interact',
    collision: true,
    skillCard: {
      title: 'Frontend Terminal',
      accent: '#00f0ff',
      skills: [
        { name: 'HTML', level: 'Advanced' },
        { name: 'CSS', level: 'Advanced' },
        { name: 'JavaScript', level: 'Intermediate' },
        { name: 'React', level: 'Learning' },
        { name: 'Responsive Design', level: 'Intermediate' },
      ],
    },
  },
  {
    id: 'design-station',
    type: 'design-station',
    x: 1270, y: 160, w: 240, h: 200,
    interactX: 1390, interactY: 380,
    prompt: 'Press E to Interact',
    collision: true,
    skillCard: {
      title: 'Design Station',
      accent: '#ff2ea6',
      skills: [
        { name: 'UI/UX', level: 'Intermediate' },
        { name: 'Figma', level: 'Intermediate' },
      ],
    },
  },
  {
    id: 'devtools-station',
    type: 'devtools-station',
    x: 90, y: 620, w: 240, h: 200,
    interactX: 210, interactY: 840,
    prompt: 'Press E to Interact',
    collision: true,
    skillCard: {
      title: 'Dev Tools Station',
      accent: '#7b2fff',
      skills: [
        { name: 'GitHub', level: 'Intermediate' },
        { name: 'VS Code', level: 'Advanced' },
        { name: 'AI Tools', level: 'Learning' },
      ],
    },
  },
  {
    id: 'softskills-hub',
    type: 'softskills-hub',
    x: 1270, y: 620, w: 240, h: 200,
    interactX: 1390, interactY: 840,
    prompt: 'Press E to Interact',
    collision: true,
    skillCard: {
      title: 'Soft Skills Hub',
      accent: '#ffd166',
      skills: [
        { name: 'Leadership', level: 'Strong' },
        { name: 'Teamwork', level: 'Strong' },
        { name: 'Communication', level: 'Strong' },
        { name: 'Problem Solving', level: 'Strong' },
      ],
    },
  },
  {
    id: 'hologram',
    type: 'hologram',
    x: 700, y: 380, w: 200, h: 200,
    interactX: 800, interactY: 600,
    prompt: 'Press E to Interact',
    collision: false,
    dialogue: {
      title: 'Central Hologram',
      text: 'Always learning. Always building.',
    },
  },
  {
    id: 'skills-exit',
    type: 'exit',
    x: 710, y: 1020, w: 180, h: 60,
    interactX: 800, interactY: 1000,
    prompt: 'Press E to Exit',
    isExit: true,
    collision: false,
  },
];

function buildSkillsLabCollision() {
  const T = SKILLS_LAB.wallThickness;
  const W = SKILLS_LAB.width;
  const H = SKILLS_LAB.height;
  const solids = [
    { left: 0, top: 0, right: W, bottom: T },
    { left: 0, top: H - T, right: W, bottom: H },
    { left: 0, top: 0, right: T, bottom: H },
    { left: W - T, top: 0, right: W, bottom: H },
  ];

  for (const obj of SKILLS_INTERACTABLES) {
    if (obj.collision) {
      solids.push({
        left: obj.x,
        top: obj.y,
        right: obj.x + obj.w,
        bottom: obj.y + obj.h,
      });
    }
  }

  skillsLabCollisionSolids = solids;
}

function initSkillsLabParticles() {
  skillsLabParticles = [];
  for (let i = 0; i < 65; i++) {
    skillsLabParticles.push({
      x: Math.random() * SKILLS_LAB.width,
      y: Math.random() * SKILLS_LAB.height,
      size: Math.random() * 2.5 + 0.5,
      speedY: Math.random() * 12 + 4,
      speedX: (Math.random() - 0.5) * 10,
      opacity: Math.random() * 0.4 + 0.1,
      color: ['#00f0ff', '#9d4dff', '#7b2fff', '#a8f0ff'][Math.floor(Math.random() * 4)],
      pulse: Math.random() * Math.PI * 2,
    });
  }

  hologramOrbitParticles = [];
  for (let i = 0; i < 10; i++) {
    hologramOrbitParticles.push({
      angle: (Math.PI * 2 * i) / 10,
      radius: 70 + (i % 3) * 18,
      speed: 0.6 + (i % 4) * 0.15,
      size: 2 + (i % 2),
      color: i % 2 === 0 ? '#00f0ff' : '#9d4dff',
    });
  }
}

function enterSkillsLab() {
  runTransition(() => {
    game.scene = SceneId.SKILLS_LAB;
    buildSkillsLabCollision();
    initSkillsLabParticles();

    player.x = SKILLS_LAB.spawn.x;
    player.y = SKILLS_LAB.spawn.y;
    player.vx = 0;
    player.vy = 0;

    camera.x = player.x - viewport.width / 2;
    camera.y = player.y - viewport.height / 2;

    hudLabel.textContent = 'SKILLS TECH LAB';
    minimapPanel.classList.add('hidden');

    const firstVisit = !SaveManager.data.enteredSkillsLab;
    if (firstVisit) {
      SaveManager.data.enteredSkillsLab = true;
      SaveManager.save();
      if (SaveManager.unlockAchievement('techExplorer')) {
        showAchievementToast('Tech Explorer');
      }
    }
  });
}

function exitSkillsLab() {
  runTransition(() => {
    game.scene = SceneId.OVERWORLD;
    player.x = SKILLS_LAB.exitSpawn.x;
    player.y = SKILLS_LAB.exitSpawn.y;
    player.vx = 0;
    player.vy = 0;

    camera.x = player.x - viewport.width / 2;
    camera.y = player.y - viewport.height / 2;

    hudLabel.textContent = 'DIGITAL WORLD';
    minimapPanel.classList.remove('hidden');
    resetSceneParticles();
  });
}

function updateSkillsLabInteraction() {
  let closest = null;
  let closestDist = Infinity;

  for (const obj of SKILLS_INTERACTABLES) {
    const dx = player.x - obj.interactX;
    const dy = player.y - obj.interactY;
    const dist = Math.hypot(dx, dy);

    if (dist < CONFIG.interaction.radius && dist < closestDist) {
      closestDist = dist;
      closest = obj;
    }
  }

  game.nearbyInteractable = closest;
}

/* ---- Skills Lab rendering ---- */
function drawSkillsLabBackground() {
  const grad = ctx.createRadialGradient(
    viewport.width / 2, viewport.height * 0.35, 0,
    viewport.width / 2, viewport.height * 0.35, viewport.width * 0.85,
  );
  grad.addColorStop(0, '#0a1428');
  grad.addColorStop(0.45, '#060818');
  grad.addColorStop(1, '#030208');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, viewport.width, viewport.height);

  // Floor grid glow
  const gridY = SKILLS_LAB.height - SKILLS_LAB.wallThickness - camera.y;
  ctx.strokeStyle = 'rgba(0, 240, 255, 0.04)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 12; i++) {
    const ly = gridY - i * 40;
    if (ly < 0 || ly > viewport.height) continue;
    ctx.beginPath();
    ctx.moveTo(0, ly);
    ctx.lineTo(viewport.width, ly);
    ctx.stroke();
  }

  // Central ceiling light (hologram area)
  const holoX = 800 - camera.x;
  const holoY = 480 - camera.y;
  const holoGrad = ctx.createRadialGradient(holoX, holoY, 0, holoX, holoY, 320);
  holoGrad.addColorStop(0, 'rgba(0, 240, 255, 0.1)');
  holoGrad.addColorStop(0.4, 'rgba(157, 77, 255, 0.05)');
  holoGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = holoGrad;
  ctx.fillRect(holoX - 320, holoY - 320, 640, 640);
}

function drawSkillsLabInterior() {
  drawSkillsLabWalls();

  for (const obj of SKILLS_INTERACTABLES) {
    if (obj.type === 'exit') drawSkillsExitDoor(obj);
    else if (obj.type === 'hologram') drawSkillsHologram(obj);
    else if (obj.type === 'frontend-terminal') drawFrontendTerminal(obj);
    else if (obj.type === 'design-station') drawDesignStation(obj);
    else if (obj.type === 'devtools-station') drawDevToolsStation(obj);
    else if (obj.type === 'softskills-hub') drawSoftSkillsHub(obj);
  }
}

function drawSkillsLabWalls() {
  const T = SKILLS_LAB.wallThickness;
  const W = SKILLS_LAB.width;
  const H = SKILLS_LAB.height;

  ctx.fillStyle = 'rgba(8, 12, 28, 0.95)';
  ctx.strokeStyle = 'rgba(0, 240, 255, 0.2)';
  ctx.lineWidth = 2;
  ctx.shadowColor = 'rgba(157, 77, 255, 0.25)';
  ctx.shadowBlur = 10;

  const walls = [
    { x: 0, y: 0, w: W, h: T },
    { x: 0, y: H - T, w: W, h: T },
    { x: 0, y: 0, w: T, h: H },
    { x: W - T, y: 0, w: T, h: H },
  ];

  for (const wall of walls) {
    const sx = wall.x - camera.x;
    const sy = wall.y - camera.y;
    ctx.fillRect(sx, sy, wall.w, wall.h);
    ctx.strokeRect(sx, sy, wall.w, wall.h);
  }
  ctx.shadowBlur = 0;
}

function drawStationBase(obj, color, label) {
  const sx = obj.x - camera.x;
  const sy = obj.y - camera.y;
  const pulse = 0.65 + Math.sin(game.worldTime * 1.8 + obj.x) * 0.35;

  ctx.fillStyle = 'rgba(6, 14, 30, 0.92)';
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.shadowColor = color;
  ctx.shadowBlur = 16 * pulse;
  ctx.fillRect(sx, sy, obj.w, obj.h);
  ctx.strokeRect(sx, sy, obj.w, obj.h);
  ctx.shadowBlur = 0;

  drawSkillsLabel(sx + obj.w / 2, sy - 14, label, color);
}

function drawFrontendTerminal(obj) {
  drawStationBase(obj, '#00f0ff', 'Frontend Terminal');

  const sx = obj.x - camera.x;
  const sy = obj.y - camera.y;

  // Screen panels
  for (let i = 0; i < 3; i++) {
    const px = sx + 20 + i * 68;
    ctx.fillStyle = 'rgba(0, 240, 255, 0.08)';
    ctx.fillRect(px, sy + 30, 58, 100);
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.35)';
    ctx.strokeRect(px, sy + 30, 58, 100);
    ctx.fillStyle = `rgba(0, 240, 255, ${0.15 + Math.sin(game.worldTime * 2 + i) * 0.08})`;
    ctx.fillRect(px + 6, sy + 40, 46, 4);
    ctx.fillRect(px + 6, sy + 52, 36, 3);
    ctx.fillRect(px + 6, sy + 62, 42, 3);
  }

  // Code lines on main display
  ctx.fillStyle = 'rgba(0, 240, 255, 0.25)';
  ctx.fillRect(sx + 30, sy + 145, 180, 4);
  ctx.fillRect(sx + 30, sy + 155, 140, 3);
}

function drawDesignStation(obj) {
  drawStationBase(obj, '#ff2ea6', 'Design Station');

  const sx = obj.x - camera.x;
  const sy = obj.y - camera.y;

  // Figma-style artboard
  ctx.strokeStyle = 'rgba(255, 46, 166, 0.4)';
  ctx.fillStyle = 'rgba(255, 46, 166, 0.06)';
  ctx.fillRect(sx + 40, sy + 35, 160, 120);
  ctx.strokeRect(sx + 40, sy + 35, 160, 120);

  ctx.fillStyle = 'rgba(255, 46, 166, 0.2)';
  ctx.fillRect(sx + 55, sy + 55, 60, 40);
  ctx.fillRect(sx + 130, sy + 70, 50, 25);

  // Pen tool icon hint
  ctx.strokeStyle = '#ff2ea6';
  ctx.beginPath();
  ctx.moveTo(sx + 180, sy + 160);
  ctx.lineTo(sx + 200, sy + 140);
  ctx.lineTo(sx + 195, sy + 165);
  ctx.stroke();
}

function drawDevToolsStation(obj) {
  drawStationBase(obj, '#9d4dff', 'Dev Tools Station');

  const sx = obj.x - camera.x;
  const sy = obj.y - camera.y;

  // Terminal window
  ctx.fillStyle = 'rgba(10, 5, 25, 0.95)';
  ctx.strokeStyle = 'rgba(157, 77, 255, 0.5)';
  ctx.fillRect(sx + 25, sy + 30, 190, 130);
  ctx.strokeRect(sx + 25, sy + 30, 190, 130);

  ctx.fillStyle = 'rgba(157, 77, 255, 0.6)';
  ctx.fillRect(sx + 35, sy + 42, 8, 8);
  ctx.fillRect(sx + 48, sy + 42, 8, 8);
  ctx.fillRect(sx + 61, sy + 42, 8, 8);

  const lines = ['> git status', '> code .', '> ai assist'];
  ctx.font = '11px Rajdhani, sans-serif';
  ctx.fillStyle = 'rgba(168, 240, 255, 0.5)';
  lines.forEach((line, i) => {
    ctx.fillText(line, sx + 35, sy + 70 + i * 18);
  });
}

function drawSoftSkillsHub(obj) {
  drawStationBase(obj, '#ffd166', 'Soft Skills Hub');

  const sx = obj.x - camera.x;
  const sy = obj.y - camera.y;

  // Connection nodes
  const nodes = [
    { x: 60, y: 60 }, { x: 180, y: 50 }, { x: 120, y: 130 }, { x: 50, y: 150 }, { x: 190, y: 140 },
  ];

  ctx.strokeStyle = 'rgba(255, 209, 102, 0.25)';
  ctx.lineWidth = 1;
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      ctx.beginPath();
      ctx.moveTo(sx + nodes[i].x, sy + nodes[i].y);
      ctx.lineTo(sx + nodes[j].x, sy + nodes[j].y);
      ctx.stroke();
    }
  }

  for (const n of nodes) {
    const glow = 0.5 + Math.sin(game.worldTime * 2 + n.x) * 0.3;
    ctx.fillStyle = `rgba(255, 209, 102, ${glow})`;
    ctx.beginPath();
    ctx.arc(sx + n.x, sy + n.y, 8, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSkillsHologram(obj) {
  const cx = obj.x + obj.w / 2 - camera.x;
  const cy = obj.y + obj.h / 2 - camera.y;
  const bob = Math.sin(game.worldTime * 1.5) * 10;
  const y = cy + bob;
  const pulse = 0.7 + Math.sin(game.worldTime * 2) * 0.3;

  // Orbit particles
  for (const p of hologramOrbitParticles) {
    p.angle += p.speed * 0.016;
    const ox = cx + Math.cos(p.angle + game.worldTime * p.speed * 0.3) * p.radius;
    const oy = y + Math.sin(p.angle + game.worldTime * p.speed * 0.3) * p.radius * 0.6;
    ctx.fillStyle = p.color;
    ctx.globalAlpha = 0.5 + Math.sin(game.worldTime * 3 + p.angle) * 0.3;
    ctx.beginPath();
    ctx.arc(ox, oy, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Rotating outer ring
  ctx.save();
  ctx.translate(cx, y);
  ctx.rotate(game.worldTime * 0.4);
  ctx.strokeStyle = 'rgba(0, 240, 255, 0.35)';
  ctx.lineWidth = 2;
  ctx.shadowColor = 'rgba(0, 240, 255, 0.5)';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(0, 0, 75, 0, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();

  // Inner rotating ring (opposite direction)
  ctx.save();
  ctx.translate(cx, y);
  ctx.rotate(-game.worldTime * 0.6);
  ctx.strokeStyle = 'rgba(157, 77, 255, 0.4)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 52, Math.PI * 0.25, Math.PI * 1.75);
  ctx.stroke();
  ctx.restore();

  // Core hologram diamond
  ctx.shadowColor = 'rgba(0, 240, 255, 0.6)';
  ctx.shadowBlur = 24 * pulse;
  ctx.fillStyle = 'rgba(0, 240, 255, 0.15)';
  ctx.strokeStyle = '#00f0ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, y - 40);
  ctx.lineTo(cx + 32, y);
  ctx.lineTo(cx, y + 40);
  ctx.lineTo(cx - 32, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner core glow
  ctx.fillStyle = `rgba(157, 77, 255, ${0.2 + pulse * 0.15})`;
  ctx.beginPath();
  ctx.arc(cx, y, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  drawSkillsLabel(cx, y - 95, 'Central Hologram', '#00f0ff');
}

function drawSkillsExitDoor(obj) {
  const sx = obj.x - camera.x;
  const sy = obj.y - camera.y;
  const pulse = 0.65 + Math.sin(game.worldTime * 2) * 0.35;

  ctx.fillStyle = 'rgba(8, 12, 25, 0.92)';
  ctx.strokeStyle = '#00f0ff';
  ctx.lineWidth = 2;
  ctx.shadowColor = 'rgba(0, 240, 255, 0.45)';
  ctx.shadowBlur = 14 * pulse;
  ctx.fillRect(sx, sy, obj.w, obj.h);
  ctx.strokeRect(sx, sy, obj.w, obj.h);

  ctx.fillStyle = 'rgba(0, 240, 255, 0.15)';
  ctx.fillRect(sx + obj.w / 2 - 40, sy + 8, 80, obj.h - 16);
  ctx.strokeRect(sx + obj.w / 2 - 40, sy + 8, 80, obj.h - 16);
  ctx.shadowBlur = 0;

  drawSkillsLabel(sx + obj.w / 2, sy - 14, 'Exit', '#00f0ff');
}

function drawSkillsLabel(cx, cy, text, color) {
  if (cx < -80 || cx > viewport.width + 80) return;
  ctx.font = '600 10px Orbitron, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.8;
  ctx.fillText(text.toUpperCase(), cx, cy);
  ctx.globalAlpha = 1;
}

function updateSkillsLabParticles(dt) {
  for (const p of skillsLabParticles) {
    p.y -= p.speedY * dt;
    p.x += p.speedX * dt;
    p.pulse += dt * 1.5;

    if (p.y < 0) {
      p.y = SKILLS_LAB.height;
      p.x = Math.random() * SKILLS_LAB.width;
    }
  }
}

function drawSkillsLabParticles() {
  for (const p of skillsLabParticles) {
    const sx = p.x - camera.x;
    const sy = p.y - camera.y;
    if (sx < -10 || sx > viewport.width + 10 || sy < -10 || sy > viewport.height + 10) continue;

    const flicker = 0.6 + Math.sin(p.pulse) * 0.4;
    ctx.beginPath();
    ctx.arc(sx, sy, p.size, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = p.opacity * flicker;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/* ============================================================
   SKILL CARD SYSTEM — premium skill UI (Phase 4)
   Ready to migrate → js/ui/SkillCard.js
   ============================================================ */
const SkillCardSystem = {
  isOpen: false,

  open(card) {
    this.isOpen = true;
    skillCardTitle.textContent = card.title;
    skillCardTitle.style.color = card.accent || '#00f0ff';
    skillCardTitle.style.textShadow = `0 0 16px ${card.accent || '#00f0ff'}88`;

    skillCardList.innerHTML = card.skills.map((skill, i) => {
      const levelKey = skill.level.toLowerCase();
      const fill = LEVEL_FILL[skill.level] || 60;
      return `
        <li class="skill-item" data-level="${levelKey}" style="--delay:${i * 0.08}s">
          <div class="skill-item-row">
            <span class="skill-name">${skill.name}</span>
            <span class="skill-level">${skill.level}</span>
          </div>
          <div class="skill-bar">
            <div class="skill-bar-fill" style="--fill:${fill}%; --delay:${i * 0.08}s"></div>
          </div>
        </li>`;
    }).join('');

    skillCard.classList.remove('hidden');
    requestAnimationFrame(() => skillCard.classList.add('visible'));

    game.state = GameState.SKILL_CARD;
    player.vx = 0;
    player.vy = 0;
  },

  close() {
    this.isOpen = false;
    skillCard.classList.remove('visible');
    setTimeout(() => skillCard.classList.add('hidden'), 400);
    game.state = GameState.PLAYING;
  },
};

function handleInteract() {
  if (game.scene === SceneId.OVERWORLD) {
    if (game.nearbyBuilding?.id === 'about-house') enterAboutHouse();
    else if (game.nearbyBuilding?.id === 'skills-lab') enterSkillsLab();
    else if (game.nearbyBuilding?.id === 'project-city') enterProjectCity();
    else if (game.nearbyBuilding?.id === 'achievement-hall') enterAchievementHall();
    else if (game.nearbyBuilding?.id === 'contact-tower') enterContactTower();
    return;
  }

  if (game.scene === SceneId.ABOUT_HOUSE && game.nearbyInteractable) {
    const obj = game.nearbyInteractable;
    if (obj.isExit) exitAboutHouse();
    else if (obj.dialogue) DialogueSystem.open(obj.dialogue);
    return;
  }

  if (game.scene === SceneId.SKILLS_LAB && game.nearbyInteractable) {
    const obj = game.nearbyInteractable;
    if (obj.isExit) exitSkillsLab();
    else if (obj.skillCard) SkillCardSystem.open(obj.skillCard);
    else if (obj.dialogue) DialogueSystem.open(obj.dialogue);
    return;
  }

  handlePhase56Interact();
}

function updateAboutHouseInteraction() {
  let closest = null;
  let closestDist = Infinity;

  for (const obj of ABOUT_INTERACTABLES) {
    const dx = player.x - obj.interactX;
    const dy = player.y - obj.interactY;
    const dist = Math.hypot(dx, dy);

    if (dist < CONFIG.interaction.radius && dist < closestDist) {
      closestDist = dist;
      closest = obj;
    }
  }

  game.nearbyInteractable = closest;
}

/* ---- About House rendering ---- */
function drawAboutHouseBackground() {
  const grad = ctx.createRadialGradient(
    viewport.width / 2, viewport.height * 0.4, 0,
    viewport.width / 2, viewport.height * 0.4, viewport.width * 0.8,
  );
  grad.addColorStop(0, '#1a1028');
  grad.addColorStop(0.5, '#0f0a18');
  grad.addColorStop(1, '#080510');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, viewport.width, viewport.height);

  // Warm floor
  const floorY = ABOUT_HOUSE.height - ABOUT_HOUSE.wallThickness - camera.y;
  const floorGrad = ctx.createLinearGradient(0, floorY - 200, 0, floorY + 50);
  floorGrad.addColorStop(0, 'rgba(255, 179, 71, 0.03)');
  floorGrad.addColorStop(1, 'rgba(255, 140, 50, 0.08)');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, Math.max(0, floorY - 200), viewport.width, 250);

  // Soft ceiling lamp glow
  const lampX = 700 - camera.x;
  const lampY = 120 - camera.y;
  const lampGrad = ctx.createRadialGradient(lampX, lampY, 0, lampX, lampY, 280);
  lampGrad.addColorStop(0, 'rgba(255, 179, 71, 0.12)');
  lampGrad.addColorStop(0.5, 'rgba(255, 140, 50, 0.04)');
  lampGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = lampGrad;
  ctx.fillRect(lampX - 280, lampY - 280, 560, 560);
}

function drawAboutHouseInterior() {
  drawAboutHouseWalls();

  for (const obj of ABOUT_INTERACTABLES) {
    if (obj.type === 'exit') drawAboutExitDoor(obj);
    else if (obj.type === 'bookshelf') drawAboutBookshelf(obj);
    else if (obj.type === 'desk') drawAboutDesk(obj);
    else if (obj.type === 'window') drawAboutWindow(obj);
    else if (obj.type === 'photo') drawAboutPhoto(obj);
  }
}

function drawAboutHouseWalls() {
  const T = ABOUT_HOUSE.wallThickness;
  const W = ABOUT_HOUSE.width;
  const H = ABOUT_HOUSE.height;

  ctx.fillStyle = 'rgba(25, 18, 35, 0.95)';
  ctx.strokeStyle = 'rgba(255, 179, 71, 0.25)';
  ctx.lineWidth = 2;
  ctx.shadowColor = 'rgba(255, 179, 71, 0.2)';
  ctx.shadowBlur = 8;

  const walls = [
    { x: 0, y: 0, w: W, h: T },
    { x: 0, y: H - T, w: W, h: T },
    { x: 0, y: 0, w: T, h: H },
    { x: W - T, y: 0, w: T, h: H },
  ];

  for (const wall of walls) {
    const sx = wall.x - camera.x;
    const sy = wall.y - camera.y;
    ctx.fillRect(sx, sy, wall.w, wall.h);
    ctx.strokeRect(sx, sy, wall.w, wall.h);
  }
  ctx.shadowBlur = 0;
}

function drawAboutBookshelf(obj) {
  const sx = obj.x - camera.x;
  const sy = obj.y - camera.y;
  const pulse = 0.6 + Math.sin(game.worldTime * 1.2) * 0.2;

  ctx.fillStyle = 'rgba(30, 20, 15, 0.9)';
  ctx.strokeStyle = '#ffb347';
  ctx.lineWidth = 2;
  ctx.shadowColor = 'rgba(255, 179, 71, 0.4)';
  ctx.shadowBlur = 12 * pulse;
  ctx.fillRect(sx, sy, obj.w, obj.h);
  ctx.strokeRect(sx, sy, obj.w, obj.h);

  // Shelves + glowing books
  ctx.shadowBlur = 0;
  for (let row = 0; row < 4; row++) {
    const rowY = sy + 30 + row * 48;
    ctx.strokeStyle = 'rgba(255, 179, 71, 0.3)';
    ctx.beginPath();
    ctx.moveTo(sx + 8, rowY);
    ctx.lineTo(sx + obj.w - 8, rowY);
    ctx.stroke();

    for (let col = 0; col < 3; col++) {
      const bx = sx + 18 + col * 38;
      const bookColors = ['#00f0ff', '#ff2ea6', '#9d4dff', '#ffd166'];
      ctx.fillStyle = bookColors[(row + col) % bookColors.length];
      ctx.globalAlpha = 0.5 + Math.sin(game.worldTime * 2 + row + col) * 0.2;
      ctx.fillRect(bx, rowY - 32, 24, 30);
    }
    ctx.globalAlpha = 1;
  }

  drawInteractableLabel(sx + obj.w / 2, sy - 12, 'Bookshelf', '#ffb347');
}

function drawAboutDesk(obj) {
  const sx = obj.x - camera.x;
  const sy = obj.y - camera.y;

  ctx.fillStyle = 'rgba(20, 15, 30, 0.92)';
  ctx.strokeStyle = '#00f0ff';
  ctx.lineWidth = 2;
  ctx.shadowColor = 'rgba(0, 240, 255, 0.35)';
  ctx.shadowBlur = 14;
  ctx.fillRect(sx, sy, obj.w, obj.h);
  ctx.strokeRect(sx, sy, obj.w, obj.h);

  // Monitor glow
  ctx.fillStyle = 'rgba(0, 240, 255, 0.15)';
  ctx.fillRect(sx + 60, sy - 50, 80, 55);
  ctx.strokeStyle = '#00f0ff';
  ctx.strokeRect(sx + 60, sy - 50, 80, 55);
  ctx.fillStyle = `rgba(0, 240, 255, ${0.2 + Math.sin(game.worldTime * 3) * 0.1})`;
  ctx.fillRect(sx + 68, sy - 42, 64, 38);

  ctx.shadowBlur = 0;
  drawInteractableLabel(sx + obj.w / 2, sy - 62, 'Desk', '#00f0ff');
}

function drawAboutWindow(obj) {
  const sx = obj.x - camera.x;
  const sy = obj.y - camera.y;

  ctx.fillStyle = 'rgba(5, 15, 35, 0.85)';
  ctx.strokeStyle = 'rgba(168, 240, 255, 0.5)';
  ctx.lineWidth = 2;
  ctx.shadowColor = 'rgba(168, 240, 255, 0.3)';
  ctx.shadowBlur = 16;
  ctx.fillRect(sx, sy, obj.w, obj.h);
  ctx.strokeRect(sx, sy, obj.w, obj.h);

  // Starfield view
  ctx.shadowBlur = 0;
  for (let i = 0; i < 12; i++) {
    const starX = sx + 30 + (i * 31) % (obj.w - 40);
    const starY = sy + 20 + (i * 17) % (obj.h - 30);
    ctx.fillStyle = `rgba(200, 230, 255, ${0.3 + Math.sin(game.worldTime + i) * 0.2})`;
    ctx.beginPath();
    ctx.arc(starX, starY, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Window cross frame
  ctx.strokeStyle = 'rgba(168, 240, 255, 0.25)';
  ctx.beginPath();
  ctx.moveTo(sx + obj.w / 2, sy + 8);
  ctx.lineTo(sx + obj.w / 2, sy + obj.h - 8);
  ctx.moveTo(sx + 8, sy + obj.h / 2);
  ctx.lineTo(sx + obj.w - 8, sy + obj.h / 2);
  ctx.stroke();

  drawInteractableLabel(sx + obj.w / 2, sy - 12, 'Window', '#a8f0ff');
}

function drawAboutPhoto(obj) {
  const sx = obj.x - camera.x;
  const sy = obj.y - camera.y;

  ctx.fillStyle = 'rgba(40, 30, 20, 0.9)';
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.shadowColor = 'rgba(255, 209, 102, 0.4)';
  ctx.shadowBlur = 12;
  ctx.fillRect(sx - 8, sy - 8, obj.w + 16, obj.h + 16);
  ctx.strokeRect(sx - 8, sy - 8, obj.w + 16, obj.h + 16);

  ctx.fillStyle = 'rgba(15, 10, 25, 0.95)';
  ctx.fillRect(sx, sy, obj.w, obj.h);

  // Profile silhouette
  ctx.fillStyle = 'rgba(255, 209, 102, 0.25)';
  ctx.beginPath();
  ctx.arc(sx + obj.w / 2, sy + 45, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(sx + obj.w / 2 - 35, sy + 70, 70, 55);

  ctx.shadowBlur = 0;
  drawInteractableLabel(sx + obj.w / 2, sy - 20, 'Photo Frame', '#ffd166');
}

function drawAboutExitDoor(obj) {
  const sx = obj.x - camera.x;
  const sy = obj.y - camera.y;
  const pulse = 0.7 + Math.sin(game.worldTime * 2) * 0.3;

  ctx.fillStyle = 'rgba(15, 10, 20, 0.9)';
  ctx.strokeStyle = '#ff2ea6';
  ctx.lineWidth = 2;
  ctx.shadowColor = 'rgba(255, 46, 166, 0.5)';
  ctx.shadowBlur = 14 * pulse;
  ctx.fillRect(sx, sy, obj.w, obj.h);
  ctx.strokeRect(sx, sy, obj.w, obj.h);

  ctx.fillStyle = 'rgba(255, 46, 166, 0.2)';
  ctx.fillRect(sx + obj.w / 2 - 35, sy + 10, 70, obj.h - 20);
  ctx.strokeRect(sx + obj.w / 2 - 35, sy + 10, 70, obj.h - 20);

  ctx.shadowBlur = 0;
  drawInteractableLabel(sx + obj.w / 2, sy - 14, 'Exit', '#ff2ea6');
}

function drawInteractableLabel(cx, cy, text, color) {
  if (cx < -50 || cx > viewport.width + 50) return;
  ctx.font = '600 10px Orbitron, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.75;
  ctx.fillText(text.toUpperCase(), cx, cy);
  ctx.globalAlpha = 1;
}

function updateAboutHouseParticles(dt) {
  for (const p of aboutHouseParticles) {
    p.y -= p.speedY * dt;
    p.x += p.speedX * dt;
    p.pulse += dt * 1.5;

    if (p.y < 0) {
      p.y = ABOUT_HOUSE.height;
      p.x = Math.random() * ABOUT_HOUSE.width;
    }
  }
}

function drawAboutHouseParticles() {
  for (const p of aboutHouseParticles) {
    const sx = p.x - camera.x;
    const sy = p.y - camera.y;
    if (sx < -10 || sx > viewport.width + 10 || sy < -10 || sy > viewport.height + 10) continue;

    const flicker = 0.6 + Math.sin(p.pulse) * 0.4;
    ctx.beginPath();
    ctx.arc(sx, sy, p.size, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = p.opacity * flicker;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/* ============================================================
   DIALOGUE SYSTEM — reusable typewriter popup (Phase 3)
   Ready to migrate → js/systems/DialogueSystem.js
   ============================================================ */
const DialogueSystem = {
  isOpen: false,
  fullText: '',
  charIndex: 0,
  charTimer: 0,
  charDelay: 0.028,
  typingDone: false,
  bullets: null,

  open({ title, text, bullets }) {
    this.isOpen = true;
    this.fullText = text || '';
    this.charIndex = 0;
    this.charTimer = 0;
    this.typingDone = !this.fullText;
    this.bullets = bullets || null;

    dialogueTitle.textContent = title;
    dialogueText.textContent = '';
    dialogueBullets.innerHTML = '';
    dialogueBullets.classList.add('hidden');
    dialogueBox.classList.remove('hidden', 'typing-done');
    dialogueBox.classList.add('visible');

    game.state = GameState.DIALOGUE;
    player.vx = 0;
    player.vy = 0;

    if (this.typingDone) this.showBullets();
  },

  close() {
    this.isOpen = false;
    dialogueBox.classList.remove('visible', 'typing-done');
    dialogueBox.classList.add('hidden');
    game.state = GameState.PLAYING;
  },

  skipToEnd() {
    this.charIndex = this.fullText.length;
    dialogueText.textContent = this.fullText;
    this.typingDone = true;
    dialogueBox.classList.add('typing-done');
    this.showBullets();
  },

  showBullets() {
    if (!this.bullets?.length) return;
    dialogueBullets.classList.remove('hidden');
    dialogueBullets.innerHTML = this.bullets
      .map((b) => `<li>${b}</li>`)
      .join('');
  },

  update(dt) {
    if (!this.isOpen || this.typingDone) return;

    this.charTimer += dt;
    while (this.charTimer >= this.charDelay && this.charIndex < this.fullText.length) {
      this.charTimer -= this.charDelay;
      this.charIndex++;
      dialogueText.textContent = this.fullText.slice(0, this.charIndex);
    }

    if (this.charIndex >= this.fullText.length) {
      this.typingDone = true;
      dialogueBox.classList.add('typing-done');
      this.showBullets();
    }
  },
};

/* ============================================================
   ACHIEVEMENT TOAST (Phase 3)
   Ready to migrate → js/ui/AchievementToast.js
   ============================================================ */
let achievementTimeout = null;

function showAchievementToast(title) {
  achievementTitle.textContent = title;
  achievementToast.classList.remove('hidden');
  achievementToast.classList.add('visible');

  clearTimeout(achievementTimeout);
  achievementTimeout = setTimeout(() => {
    achievementToast.classList.remove('visible');
    setTimeout(() => achievementToast.classList.add('hidden'), 500);
  }, 4000);
}

/* ============================================================
   COLLISION — AABB detection + axis-separated wall sliding
   Ready to migrate → js/world/CollisionMap.js
   ============================================================ */
function getPlayerHitbox(cx, cy) {
  const inset = 6;
  const size = player.size - inset * 2;
  const half = size / 2;
  return {
    left: cx - half,
    right: cx + half,
    top: cy - half,
    bottom: cy + half,
  };
}

function aabbOverlap(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

function collidesAt(cx, cy) {
  const box = getPlayerHitbox(cx, cy);
  for (const solid of getCollisionSolids()) {
    if (aabbOverlap(box, solid)) return true;
  }
  return false;
}

function applyPlayerMovement(dt) {
  const prevX = player.x;
  const prevY = player.y;
  const nextX = prevX + player.vx * dt;
  const nextY = prevY + player.vy * dt;

  // Resolve X first — slide along vertical walls
  if (!collidesAt(nextX, prevY)) {
    player.x = nextX;
  } else {
    player.vx = 0;
  }

  // Resolve Y second — slide along horizontal walls
  if (!collidesAt(player.x, nextY)) {
    player.y = nextY;
  } else {
    player.vy = 0;
  }
}

/* ============================================================
   INTERACTION ZONES — proximity detection + building entry (Phase 3)
   Ready to migrate → js/world/ZoneManager.js
   ============================================================ */
function updateInteractionZones() {
  if (game.state !== GameState.PLAYING) {
    game.nearbyBuilding = null;
    game.nearbyInteractable = null;
    return;
  }

  if (game.scene === SceneId.ABOUT_HOUSE) {
    game.nearbyBuilding = null;
    updateAboutHouseInteraction();
    return;
  }

  if (game.scene === SceneId.SKILLS_LAB) {
    game.nearbyBuilding = null;
    updateSkillsLabInteraction();
    return;
  }

  if (game.scene === SceneId.PROJECT_CITY) {
    game.nearbyBuilding = null;
    updateProjectCityInteraction();
    return;
  }

  if (game.scene === SceneId.ACHIEVEMENT_HALL) {
    game.nearbyBuilding = null;
    updateAchievementHallInteraction();
    return;
  }

  if (game.scene === SceneId.CONTACT_TOWER) {
    game.nearbyBuilding = null;
    updateContactTowerInteraction();
    return;
  }

  game.nearbyInteractable = null;
  let closest = null;
  let closestDist = Infinity;

  for (const building of BUILDINGS) {
    const dx = player.x - building.doorX;
    const dy = player.y - building.doorY;
    const dist = Math.hypot(dx, dy);

    if (dist < CONFIG.interaction.radius && dist < closestDist) {
      closestDist = dist;
      closest = building;
    }
  }

  game.nearbyBuilding = closest;
}

function updateInteractPrompt() {
  if (game.state !== GameState.PLAYING) {
    interactPrompt.classList.add('hidden');
    return;
  }

  let target = null;
  let promptText = 'Press E to Enter';
  let anchorX = 0;
  let anchorY = 0;

  if (game.scene === SceneId.OVERWORLD && game.nearbyBuilding) {
    target = game.nearbyBuilding;
    anchorX = target.doorX - camera.x;
    anchorY = target.doorY - camera.y - 50;
  } else if (game.scene === SceneId.ABOUT_HOUSE && game.nearbyInteractable) {
    target = game.nearbyInteractable;
    promptText = target.prompt || 'Press E to Interact';
    anchorX = target.interactX - camera.x;
    anchorY = target.interactY - camera.y - 50;
  } else if (game.scene === SceneId.SKILLS_LAB && game.nearbyInteractable) {
    target = game.nearbyInteractable;
    promptText = target.prompt || 'Press E to Interact';
    anchorX = target.interactX - camera.x;
    anchorY = target.interactY - camera.y - 50;
  } else if (game.scene === SceneId.PROJECT_CITY && game.nearbyInteractable) {
    target = game.nearbyInteractable;
    promptText = target.prompt || 'Press E to Interact';
    anchorX = target.interactX - camera.x;
    anchorY = target.interactY - camera.y - 50;
  } else if (game.scene === SceneId.ACHIEVEMENT_HALL && game.nearbyInteractable) {
    target = game.nearbyInteractable;
    promptText = target.prompt || 'Press E to Interact';
    anchorX = target.interactX - camera.x;
    anchorY = target.interactY - camera.y - 50;
  } else if (game.scene === SceneId.CONTACT_TOWER && game.nearbyInteractable) {
    target = game.nearbyInteractable;
    promptText = target.prompt || 'Press E to Interact';
    anchorX = target.interactX - camera.x;
    anchorY = target.interactY - camera.y - 50;
  }

  if (!target) {
    interactPrompt.classList.add('hidden');
    return;
  }

  interactPromptText.textContent = promptText;
  interactPrompt.classList.remove('hidden');
  interactPrompt.style.left = `${anchorX}px`;
  interactPrompt.style.top = `${anchorY}px`;
  interactPrompt.style.transform = 'translate(-50%, -100%)';
}

/* ============================================================
   MINIMAP — top-right HUD placeholder
   Ready to migrate → js/ui/HUD.js
   ============================================================ */
function drawMinimap() {
  if (game.state !== GameState.PLAYING || game.scene !== SceneId.OVERWORLD) return;

  const mw = minimapCanvas.width;
  const mh = minimapCanvas.height;
  const scale = mw / CONFIG.world.width;

  minimapCtx.clearRect(0, 0, mw, mh);

  minimapCtx.fillStyle = 'rgba(5, 10, 20, 0.95)';
  minimapCtx.fillRect(0, 0, mw, mh);
  minimapCtx.strokeStyle = 'rgba(0, 240, 255, 0.08)';
  minimapCtx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const p = (mw / 4) * i;
    minimapCtx.beginPath();
    minimapCtx.moveTo(p, 0);
    minimapCtx.lineTo(p, mh);
    minimapCtx.moveTo(0, p);
    minimapCtx.lineTo(mw, p);
    minimapCtx.stroke();
  }

  minimapCtx.fillStyle = 'rgba(0, 240, 255, 0.3)';
  minimapCtx.beginPath();
  minimapCtx.arc(WORLD_CENTER.x * scale, WORLD_CENTER.y * scale, 4, 0, Math.PI * 2);
  minimapCtx.fill();

  for (const b of BUILDINGS) {
    minimapCtx.fillStyle = b.hidden ? 'rgba(123, 47, 255, 0.5)' : b.color;
    minimapCtx.fillRect(b.x * scale, b.y * scale, Math.max(b.w * scale, 3), Math.max(b.h * scale, 3));
  }

  minimapCtx.fillStyle = '#00f0ff';
  minimapCtx.shadowColor = '#00f0ff';
  minimapCtx.shadowBlur = 6;
  minimapCtx.beginPath();
  minimapCtx.arc(player.x * scale, player.y * scale, 3, 0, Math.PI * 2);
  minimapCtx.fill();
  minimapCtx.shadowBlur = 0;

  minimapCtx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  minimapCtx.lineWidth = 1;
  minimapCtx.strokeRect(
    camera.x * scale,
    camera.y * scale,
    viewport.width * scale,
    viewport.height * scale,
  );
}

/* ============================================================
   CAMERA — smooth follow for immersive movement feel
   ============================================================ */
const camera = {
  x: 0,
  y: 0,
};

function updateCamera() {
  if (game.state === GameState.TITLE || game.state === GameState.TRANSITIONING) {
    if (game.scene === SceneId.ABOUT_HOUSE) {
      camera.x = ABOUT_HOUSE.width / 2 - viewport.width / 2;
      camera.y = ABOUT_HOUSE.height / 2 - viewport.height / 2;
    } else if (game.scene === SceneId.SKILLS_LAB) {
      camera.x = SKILLS_LAB.width / 2 - viewport.width / 2;
      camera.y = SKILLS_LAB.height / 2 - viewport.height / 2;
    } else if (game.scene === SceneId.PROJECT_CITY) {
      camera.x = PROJECT_CITY.width / 2 - viewport.width / 2;
      camera.y = PROJECT_CITY.height / 2 - viewport.height / 2;
    } else if (game.scene === SceneId.ACHIEVEMENT_HALL) {
      camera.x = ACHIEVEMENT_HALL.width / 2 - viewport.width / 2;
      camera.y = ACHIEVEMENT_HALL.height / 2 - viewport.height / 2;
    } else if (game.scene === SceneId.CONTACT_TOWER) {
      camera.x = CONTACT_TOWER.width / 2 - viewport.width / 2;
      camera.y = CONTACT_TOWER.height / 2 - viewport.height / 2;
    } else {
      camera.x = CONFIG.world.width / 2 - viewport.width / 2;
      camera.y = CONFIG.world.height / 2 - viewport.height / 2;
    }
    return;
  }

  const bounds = getSceneBounds();
  const targetX = player.x - viewport.width / 2;
  const targetY = player.y - viewport.height / 2;

  camera.x += (targetX - camera.x) * CONFIG.camera.smoothness;
  camera.y += (targetY - camera.y) * CONFIG.camera.smoothness;

  const maxCamX = Math.max(0, bounds.width - viewport.width);
  const maxCamY = Math.max(0, bounds.height - viewport.height);
  camera.x = Math.max(0, Math.min(maxCamX, camera.x));
  camera.y = Math.max(0, Math.min(maxCamY, camera.y));
}

/* ============================================================
   PARTICLES — pure JS ambient neon background
   ============================================================ */
const particles = [];

function createParticle() {
  const bounds = getSceneBounds();
  return {
    x: Math.random() * bounds.width,
    y: Math.random() * bounds.height,
    size: Math.random() * 2.5 + 0.5,
    speedY: Math.random() * 40 + 15,
    speedX: (Math.random() - 0.5) * 20,
    opacity: Math.random() * 0.5 + 0.15,
    color: CONFIG.colors.particlePalette[
      Math.floor(Math.random() * CONFIG.colors.particlePalette.length)
    ],
    pulse: Math.random() * Math.PI * 2,
  };
}

function initParticles() {
  for (let i = 0; i < CONFIG.particles.count; i++) {
    particles.push(createParticle());
  }
}

function updateParticles(dt) {
  for (const p of particles) {
    p.y -= p.speedY * dt;
    p.x += p.speedX * dt;
    p.pulse += dt * 2;

    // Recycle particles that drift off-screen (relative to camera view)
    const screenY = p.y - camera.y;
    const screenX = p.x - camera.x;

    if (
      screenY < -20 ||
      screenX < -20 ||
      screenX > viewport.width + 20
    ) {
      p.x = camera.x + Math.random() * viewport.width;
      p.y = camera.y + viewport.height + Math.random() * 40;
      p.opacity = Math.random() * 0.5 + 0.15;
    }
  }
}

function drawParticles() {
  for (const p of particles) {
    const sx = p.x - camera.x;
    const sy = p.y - camera.y;

    // Skip off-screen particles for performance
    if (sx < -10 || sx > viewport.width + 10 || sy < -10 || sy > viewport.height + 10) continue;

    const flicker = 0.65 + Math.sin(p.pulse) * 0.35;

    ctx.beginPath();
    ctx.arc(sx, sy, p.size, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = p.opacity * flicker;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/* ============================================================
   WORLD RENDER — neon cyberpunk grid background
   ============================================================ */
const GRID_SIZE = 80;

function drawBackground() {
  // Deep gradient base
  const grad = ctx.createRadialGradient(
    viewport.width / 2, viewport.height / 2, 0,
    viewport.width / 2, viewport.height / 2, viewport.width * 0.7
  );
  grad.addColorStop(0, '#0d0820');
  grad.addColorStop(0.5, '#080818');
  grad.addColorStop(1, '#030308');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, viewport.width, viewport.height);

  drawGrid();
}

function drawGrid() {
  const startCol = Math.floor(camera.x / GRID_SIZE) * GRID_SIZE;
  const startRow = Math.floor(camera.y / GRID_SIZE) * GRID_SIZE;

  ctx.lineWidth = 1;

  // Vertical lines
  for (let wx = startCol; wx <= camera.x + viewport.width; wx += GRID_SIZE) {
    const sx = wx - camera.x;
    const isMajor = (wx / GRID_SIZE) % 5 === 0;
    ctx.strokeStyle = isMajor ? CONFIG.colors.gridBright : CONFIG.colors.grid;
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx, viewport.height);
    ctx.stroke();
  }

  // Horizontal lines
  for (let wy = startRow; wy <= camera.y + viewport.height; wy += GRID_SIZE) {
    const sy = wy - camera.y;
    const isMajor = (wy / GRID_SIZE) % 5 === 0;
    ctx.strokeStyle = isMajor ? CONFIG.colors.gridBright : CONFIG.colors.grid;
    ctx.beginPath();
    ctx.moveTo(0, sy);
    ctx.lineTo(viewport.width, sy);
    ctx.stroke();
  }
}

/* ============================================================
   CANVAS SIZING — keep canvas pixel-sharp on resize
   ============================================================ */
function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();

  viewport.width = rect.width;
  viewport.height = rect.height;

  // Buffer at device pixel ratio for crisp rendering on HiDPI screens
  canvas.width = Math.floor(rect.width * dpr);
  canvas.height = Math.floor(rect.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

/* ============================================================
   MAIN LOOP — update then render, driven by requestAnimationFrame
   ============================================================ */
function update(dt) {
  game.worldTime += dt;
  DialogueSystem.update(dt);
  if (game.state === GameState.PLAYING) {
    updatePlayer(dt);
    updateCamera();
    if (game.scene === SceneId.ABOUT_HOUSE) {
      updateAboutHouseParticles(dt);
    } else if (game.scene === SceneId.SKILLS_LAB) {
      updateSkillsLabParticles(dt);
    } else if (game.scene === SceneId.PROJECT_CITY) {
      updateProjectCityParticles(dt);
    } else if (game.scene === SceneId.ACHIEVEMENT_HALL) {
      updateAchievementHallParticles(dt);
    } else if (game.scene === SceneId.CONTACT_TOWER) {
      updateContactTowerParticles(dt);
    } else {
      updateParticles(dt);
    }
    updateInteractionZones();
    updateInteractPrompt();
  } else if (
    game.state === GameState.DIALOGUE ||
    game.state === GameState.SKILL_CARD ||
    game.state === GameState.PROJECT_MODAL ||
    game.state === GameState.TROPHY_CARD
  ) {
    updateCamera();
    updatePhase56AmbientParticles(dt);
    updateInteractionZones();
    updateInteractPrompt();
  }
}

function updatePhase56AmbientParticles(dt) {
  if (game.scene === SceneId.SKILLS_LAB) updateSkillsLabParticles(dt);
  else if (game.scene === SceneId.PROJECT_CITY) updateProjectCityParticles(dt);
  else if (game.scene === SceneId.ACHIEVEMENT_HALL) updateAchievementHallParticles(dt);
  else if (game.scene === SceneId.CONTACT_TOWER) updateContactTowerParticles(dt);
}

function render() {
  if (game.scene === SceneId.ABOUT_HOUSE) {
    drawAboutHouseBackground();
    drawAboutHouseInterior();
    drawAboutHouseParticles();
  } else if (game.scene === SceneId.SKILLS_LAB) {
    drawSkillsLabBackground();
    drawSkillsLabInterior();
    drawSkillsLabParticles();
  } else if (game.scene === SceneId.PROJECT_CITY) {
    drawProjectCityBackground();
    drawProjectCityInterior();
    drawProjectCityParticles();
  } else if (game.scene === SceneId.ACHIEVEMENT_HALL) {
    drawAchievementHallBackground();
    drawAchievementHallInterior();
    drawAchievementHallParticles();
  } else if (game.scene === SceneId.CONTACT_TOWER) {
    drawContactTowerBackground();
    drawContactTowerInterior();
    drawContactTowerParticles();
  } else {
    drawBackground();
    drawWorldMap();
    drawParticles();
  }

  if (
    game.state === GameState.PLAYING ||
    game.state === GameState.DIALOGUE ||
    game.state === GameState.SKILL_CARD ||
    game.state === GameState.PROJECT_MODAL ||
    game.state === GameState.TROPHY_CARD
  ) {
    drawPlayer();
  }

  if (game.state === GameState.PLAYING) {
    drawMinimap();
  }
}

function gameLoop(timestamp) {
  const dt = Math.min((timestamp - game.lastTime) / 1000, 0.05); // cap delta to avoid jumps
  game.lastTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

/* ============================================================
   BOOT — wire everything up on load
   ============================================================ */
function init() {
  SaveManager.load();
  bindInput();
  initWorld();
  buildAboutHouseCollision();
  buildSkillsLabCollision();
  buildProjectCityCollision();
  buildAchievementHallCollision();
  buildContactTowerCollision();
  initAboutHouseParticles();
  initSkillsLabParticles();
  initProjectCityParticles();
  initAchievementHallParticles();
  initContactTowerParticles();
  initParticles();
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Center camera for title screen ambient view
  camera.x = CONFIG.world.width / 2 - viewport.width / 2;
  camera.y = CONFIG.world.height / 2 - viewport.height / 2;

  game.lastTime = performance.now();
  requestAnimationFrame(gameLoop);
}

// init() called from phase5-6.js after scene modules load
