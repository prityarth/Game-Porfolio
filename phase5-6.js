/**
 * Phase 5 + Phase 6 — Project City, Achievement Hall, Contact Tower
 * Loaded after script.js — uses shared globals (game, player, camera, ctx, etc.)
 * Ready to split → js/scenes/ProjectsScene.js, AchievementsScene.js, ContactScene.js
 */

/* ============================================================
   NOTIFY SYSTEM — copy / status feedback
   ============================================================ */
const NotifySystem = {
  timeout: null,

  show(message) {
    notifyToast.textContent = message;
    notifyToast.classList.remove('hidden');
    notifyToast.classList.add('visible');
    clearTimeout(this.timeout);
    this.timeout = setTimeout(() => {
      notifyToast.classList.remove('visible');
      setTimeout(() => notifyToast.classList.add('hidden'), 300);
    }, 2500);
  },

  copyText(text, message) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(() => this.show(message)).catch(() => this.show(message));
    } else {
      this.show(message);
    }
  },
};

/* ============================================================
   PROJECT MODAL SYSTEM (Phase 5)
   ============================================================ */
const projectModalTitle = document.getElementById('project-modal-title');
const projectModalDesc = document.getElementById('project-modal-desc');
const projectModalStack = document.getElementById('project-modal-stack');
const projectModalRole = document.getElementById('project-modal-role');
const projectGithubBtn = document.getElementById('project-github-btn');
const projectDemoBtn = document.getElementById('project-demo-btn');

const ProjectModalSystem = {
  open(project) {
    projectModalTitle.textContent = project.title;
    projectModalDesc.textContent = project.description;
    projectModalStack.innerHTML = project.stack
      .map((tech) => `<span>${tech}</span>`)
      .join('');
    projectModalRole.innerHTML = `<strong>Role:</strong> ${project.role}`;

    projectGithubBtn.onclick = () => NotifySystem.show('GitHub — Coming Soon');
    projectDemoBtn.onclick = () => NotifySystem.show('Live Demo — Coming Soon');

    projectModal.classList.remove('hidden');
    requestAnimationFrame(() => projectModal.classList.add('visible'));

    game.state = GameState.PROJECT_MODAL;
    player.vx = 0;
    player.vy = 0;
  },

  close() {
    projectModal.classList.remove('visible');
    setTimeout(() => projectModal.classList.add('hidden'), 400);
    game.state = GameState.PLAYING;
  },
};

/* ============================================================
   TROPHY CARD SYSTEM (Phase 6)
   ============================================================ */
const trophyCardTitle = document.getElementById('trophy-card-title');
const trophyCardDesc = document.getElementById('trophy-card-desc');

const TrophyCardSystem = {
  open(trophy) {
    trophyCardTitle.textContent = trophy.title;
    trophyCardDesc.textContent = trophy.description;

    trophyCard.classList.remove('hidden');
    requestAnimationFrame(() => trophyCard.classList.add('visible'));

    game.state = GameState.TROPHY_CARD;
    player.vx = 0;
    player.vy = 0;
  },

  close() {
    trophyCard.classList.remove('visible');
    setTimeout(() => trophyCard.classList.add('hidden'), 400);
    game.state = GameState.PLAYING;
  },
};

/* ============================================================
   PROJECT CITY (Phase 5)
   ============================================================ */
const PROJECT_CITY = {
  width: 1800,
  height: 1200,
  wallThickness: 40,
  spawn: { x: 900, y: 1050 },
  exitSpawn: { x: 1930, y: 3380 },
};

let projectCityCollisionSolids = [];
let projectCityParticles = [];

const PROJECT_CITY_INTERACTABLES = [
  {
    id: 'project-portfolio',
    type: 'project-building',
    x: 180, y: 180, w: 190, h: 150,
    interactX: 275, interactY: 340,
    prompt: 'Press E to Explore',
    collision: true,
    color: '#00f0ff',
    sign: 'Portfolio',
    project: {
      title: 'Portfolio Website',
      description: 'Interactive portfolio with immersive UI and frontend focus.',
      stack: ['HTML', 'CSS', 'JavaScript', 'React'],
      role: 'Frontend Developer',
    },
  },
  {
    id: 'project-travel',
    type: 'project-building',
    x: 750, y: 100, w: 190, h: 150,
    interactX: 845, interactY: 260,
    prompt: 'Press E to Explore',
    collision: true,
    color: '#ff2ea6',
    sign: 'Travel Planner',
    project: {
      title: 'Travel Planner',
      description: 'Travel planning system with smart organization.',
      stack: ['React', 'JavaScript', 'CSS', 'API Integration'],
      role: 'Frontend Developer',
    },
  },
  {
    id: 'project-inhub',
    type: 'project-building',
    x: 1320, y: 180, w: 190, h: 150,
    interactX: 1415, interactY: 340,
    prompt: 'Press E to Explore',
    collision: true,
    color: '#9d4dff',
    sign: 'iNhub Dashboard',
    project: {
      title: 'iNhub Live Dashboard',
      description: 'Real-time dashboard for inhub ecosystem and management.',
      stack: ['React', 'JavaScript', 'Firebase', 'Real-time Data'],
      role: 'Assistant Software Engineer',
    },
  },
  {
    id: 'project-safety',
    type: 'project-building',
    x: 180, y: 720, w: 190, h: 150,
    interactX: 275, interactY: 880,
    prompt: 'Press E to Explore',
    collision: true,
    color: '#ff9f43',
    sign: 'Safety Nav',
    project: {
      title: 'Safety Navigation UI/UX',
      description: 'Design-o-thon project focused on navigation safety experience.',
      stack: ['Figma', 'UI/UX', 'Prototyping', 'User Research'],
      role: 'UI/UX Designer',
    },
  },
  {
    id: 'project-chatbot',
    type: 'project-building',
    x: 750, y: 780, w: 190, h: 150,
    interactX: 845, interactY: 940,
    prompt: 'Press E to Explore',
    collision: true,
    color: '#00ffaa',
    sign: 'Chatbot',
    project: {
      title: 'Chatbot',
      description: 'Interactive chatbot system for user assistance.',
      stack: ['JavaScript', 'NLP', 'HTML', 'CSS'],
      role: 'Developer',
    },
  },
  {
    id: 'project-sih',
    type: 'project-building',
    x: 1320, y: 720, w: 190, h: 150,
    interactX: 1415, interactY: 880,
    prompt: 'Press E to Explore',
    collision: true,
    color: '#ffd166',
    sign: 'SIH Hackathon',
    project: {
      title: 'SIH Hackathon Project',
      description: 'Innovation-focused hackathon experience and collaborative problem-solving.',
      stack: ['Team Leadership', 'Problem Solving', 'Rapid Prototyping'],
      role: 'Team Member',
    },
  },
  {
    id: 'city-hub',
    type: 'city-hub',
    x: 780, y: 480, w: 240, h: 160,
    interactX: 900, interactY: 640,
    prompt: 'Press E to Interact',
    collision: false,
    dialogue: {
      title: 'City Hub',
      text: 'Building ideas into experiences.',
    },
  },
  {
    id: 'city-exit',
    type: 'exit',
    x: 810, y: 1120, w: 180, h: 60,
    interactX: 900, interactY: 1100,
    prompt: 'Press E to Exit',
    isExit: true,
    collision: false,
  },
];

function buildProjectCityCollision() {
  projectCityCollisionSolids = buildInteriorWalls(PROJECT_CITY, PROJECT_CITY_INTERACTABLES);
}

function initProjectCityParticles() {
  projectCityParticles = createSceneParticles(PROJECT_CITY, 70, ['#00f0ff', '#ff2ea6', '#9d4dff', '#ffd166']);
}

function enterProjectCity() {
  runTransition(() => {
    game.scene = SceneId.PROJECT_CITY;
    buildProjectCityCollision();
    initProjectCityParticles();
    placePlayerAt(PROJECT_CITY.spawn);
    hudLabel.textContent = 'PROJECT CITY';
    minimapPanel.classList.add('hidden');
    handleFirstVisit('enteredProjectCity', 'projectExplorer', 'Project Explorer');
  });
}

function exitProjectCity() {
  runTransition(() => {
    exitToOverworld(PROJECT_CITY.exitSpawn);
  });
}

function updateProjectCityInteraction() {
  game.nearbyInteractable = findNearestInteractable(PROJECT_CITY_INTERACTABLES);
}

function drawProjectCityBackground() {
  const grad = ctx.createRadialGradient(
    viewport.width / 2, viewport.height * 0.35, 0,
    viewport.width / 2, viewport.height * 0.35, viewport.width * 0.9,
  );
  grad.addColorStop(0, '#120820');
  grad.addColorStop(0.5, '#080412');
  grad.addColorStop(1, '#030108');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, viewport.width, viewport.height);

  // City horizon glow
  const horizonY = 600 - camera.y;
  const hGrad = ctx.createLinearGradient(0, horizonY - 100, 0, horizonY + 200);
  hGrad.addColorStop(0, 'transparent');
  hGrad.addColorStop(0.5, 'rgba(255, 46, 166, 0.06)');
  hGrad.addColorStop(1, 'rgba(0, 240, 255, 0.04)');
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, Math.max(0, horizonY - 100), viewport.width, 300);
}

function drawProjectCityInterior() {
  drawInteriorWalls(PROJECT_CITY, 'rgba(255, 46, 166, 0.2)', '#ff2ea6');

  for (const obj of PROJECT_CITY_INTERACTABLES) {
    if (obj.type === 'exit') drawCityExitPortal(obj);
    else if (obj.type === 'city-hub') drawCityHub(obj);
    else if (obj.type === 'project-building') drawProjectBuilding(obj);
  }
}

function drawProjectBuilding(obj) {
  const sx = obj.x - camera.x;
  const sy = obj.y - camera.y;
  const pulse = 0.65 + Math.sin(game.worldTime * 2 + obj.x * 0.01) * 0.35;
  const bob = Math.sin(game.worldTime * 2.5 + obj.x) * 4;

  ctx.fillStyle = 'rgba(10, 6, 20, 0.92)';
  ctx.strokeStyle = obj.color;
  ctx.lineWidth = 2;
  ctx.shadowColor = obj.color;
  ctx.shadowBlur = 18 * pulse;
  ctx.fillRect(sx, sy, obj.w, obj.h);
  ctx.strokeRect(sx, sy, obj.w, obj.h);

  // Neon sign
  ctx.shadowBlur = 10;
  ctx.fillStyle = obj.color;
  ctx.globalAlpha = 0.25 + Math.sin(game.worldTime * 3 + obj.x) * 0.15;
  ctx.fillRect(sx + 15, sy + 20, obj.w - 30, 28);
  ctx.globalAlpha = 1;

  ctx.font = '600 10px Orbitron, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = obj.color;
  ctx.fillText(obj.sign.toUpperCase(), sx + obj.w / 2, sy + 38);

  // Window lights
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.1 + Math.sin(game.worldTime * 4 + i + obj.x) * 0.08})`;
    ctx.fillRect(sx + 25 + i * 50, sy + 70, 30, 40);
  }

  ctx.shadowBlur = 0;
  drawFloatingLabel(sx + obj.w / 2, sy - 18 + bob, obj.sign, obj.color);
}

function drawCityHub(obj) {
  const cx = obj.x + obj.w / 2 - camera.x;
  const cy = obj.y + obj.h / 2 - camera.y;
  const pulse = 0.7 + Math.sin(game.worldTime * 1.8) * 0.3;
  const bob = Math.sin(game.worldTime * 1.2) * 6;

  const grad = ctx.createRadialGradient(cx, cy + bob, 0, cx, cy + bob, 100 * pulse);
  grad.addColorStop(0, 'rgba(255, 46, 166, 0.25)');
  grad.addColorStop(0.5, 'rgba(0, 240, 255, 0.12)');
  grad.addColorStop(1, 'transparent');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy + bob, 100 * pulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#ff2ea6';
  ctx.lineWidth = 2;
  ctx.shadowColor = '#ff2ea6';
  ctx.shadowBlur = 20;
  ctx.beginPath();
  ctx.arc(cx, cy + bob, 55, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 46, 166, 0.2)';
  ctx.beginPath();
  ctx.arc(cx, cy + bob, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  drawFloatingLabel(cx, cy - 80 + bob, 'City Hub', '#ff2ea6');
}

function drawCityExitPortal(obj) {
  const sx = obj.x - camera.x;
  const sy = obj.y - camera.y;
  const pulse = 0.6 + Math.sin(game.worldTime * 2.5) * 0.4;

  ctx.fillStyle = 'rgba(8, 4, 18, 0.9)';
  ctx.strokeStyle = '#ff2ea6';
  ctx.lineWidth = 2;
  ctx.shadowColor = 'rgba(255, 46, 166, 0.5)';
  ctx.shadowBlur = 16 * pulse;
  ctx.fillRect(sx, sy, obj.w, obj.h);
  ctx.strokeRect(sx, sy, obj.w, obj.h);

  ctx.fillStyle = `rgba(255, 46, 166, ${0.15 + pulse * 0.15})`;
  ctx.fillRect(sx + 20, sy + 8, obj.w - 40, obj.h - 16);
  ctx.shadowBlur = 0;
  drawFloatingLabel(sx + obj.w / 2, sy - 14, 'Exit Portal', '#ff2ea6');
}

function updateProjectCityParticles(dt) {
  updateSceneParticles(projectCityParticles, PROJECT_CITY, dt);
}

function drawProjectCityParticles() {
  drawSceneParticles(projectCityParticles);
}

/* ============================================================
   ACHIEVEMENT HALL (Phase 6)
   ============================================================ */
const ACHIEVEMENT_HALL = {
  width: 1600,
  height: 900,
  wallThickness: 40,
  spawn: { x: 800, y: 780 },
  exitSpawn: { x: 3110, y: 980 },
};

let achievementHallCollisionSolids = [];
let achievementHallParticles = [];

const ACHIEVEMENT_HALL_INTERACTABLES = [
  {
    id: 'trophy-nss',
    type: 'trophy',
    x: 140, y: 280, w: 160, h: 200,
    interactX: 220, interactY: 500,
    prompt: 'Press E to View',
    collision: true,
    color: '#ffd166',
    trophy: {
      title: 'Tech Head (NSS)',
      description: 'Led technical coordination and supported digital initiatives.',
    },
  },
  {
    id: 'trophy-inhub',
    type: 'trophy',
    x: 460, y: 280, w: 160, h: 200,
    interactX: 540, interactY: 500,
    prompt: 'Press E to View',
    collision: true,
    color: '#00f0ff',
    trophy: {
      title: 'Assistant Software Engineer (iNhub)',
      description: 'Contributed to live dashboard development and ecosystem tools.',
    },
  },
  {
    id: 'trophy-literary',
    type: 'trophy',
    x: 780, y: 280, w: 160, h: 200,
    interactX: 860, interactY: 500,
    prompt: 'Press E to View',
    collision: true,
    color: '#ff2ea6',
    trophy: {
      title: 'PR Head (Literary Club)',
      description: 'Led creative communication and event publicity initiatives.',
    },
  },
  {
    id: 'trophy-yuva',
    type: 'trophy',
    x: 1100, y: 280, w: 160, h: 200,
    interactX: 1180, interactY: 500,
    prompt: 'Press E to View',
    collision: true,
    color: '#9d4dff',
    trophy: {
      title: 'YUVA Member',
      description: 'Engaged in civic activities and community-driven initiatives.',
    },
  },
  {
    id: 'hall-exit',
    type: 'exit',
    x: 710, y: 820, w: 180, h: 60,
    interactX: 800, interactY: 800,
    prompt: 'Press E to Exit',
    isExit: true,
    collision: false,
  },
];

function buildAchievementHallCollision() {
  achievementHallCollisionSolids = buildInteriorWalls(ACHIEVEMENT_HALL, ACHIEVEMENT_HALL_INTERACTABLES);
}

function initAchievementHallParticles() {
  achievementHallParticles = createSceneParticles(ACHIEVEMENT_HALL, 45, ['#ffd166', '#ff9f43', '#ffffff']);
}

function enterAchievementHall() {
  runTransition(() => {
    game.scene = SceneId.ACHIEVEMENT_HALL;
    buildAchievementHallCollision();
    initAchievementHallParticles();
    placePlayerAt(ACHIEVEMENT_HALL.spawn);
    hudLabel.textContent = 'ACHIEVEMENT HALL';
    minimapPanel.classList.add('hidden');
    handleFirstVisit('enteredAchievementHall', 'leadershipJourney', 'Leadership Journey');
  });
}

function exitAchievementHall() {
  runTransition(() => {
    exitToOverworld(ACHIEVEMENT_HALL.exitSpawn);
  });
}

function updateAchievementHallInteraction() {
  game.nearbyInteractable = findNearestInteractable(ACHIEVEMENT_HALL_INTERACTABLES);
}

function drawAchievementHallBackground() {
  const grad = ctx.createRadialGradient(
    viewport.width / 2, viewport.height * 0.3, 0,
    viewport.width / 2, viewport.height * 0.3, viewport.width * 0.85,
  );
  grad.addColorStop(0, '#1a1408');
  grad.addColorStop(0.5, '#0f0a06');
  grad.addColorStop(1, '#060408');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, viewport.width, viewport.height);

  // Cinematic spotlight
  const spotX = 800 - camera.x;
  const spotY = 350 - camera.y;
  const spotGrad = ctx.createRadialGradient(spotX, spotY, 0, spotX, spotY, 400);
  spotGrad.addColorStop(0, 'rgba(255, 209, 102, 0.12)');
  spotGrad.addColorStop(0.6, 'rgba(255, 159, 67, 0.04)');
  spotGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = spotGrad;
  ctx.fillRect(spotX - 400, spotY - 400, 800, 800);
}

function drawAchievementHallInterior() {
  drawInteriorWalls(ACHIEVEMENT_HALL, 'rgba(255, 209, 102, 0.2)', '#ffd166');

  // Grand floor line
  const floorY = 680 - camera.y;
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.15)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(100 - camera.x, floorY);
  ctx.lineTo(1500 - camera.x, floorY);
  ctx.stroke();

  for (const obj of ACHIEVEMENT_HALL_INTERACTABLES) {
    if (obj.type === 'exit') drawHallExit(obj);
    else if (obj.type === 'trophy') drawTrophyStation(obj);
  }
}

function drawTrophyStation(obj) {
  const sx = obj.x - camera.x;
  const sy = obj.y - camera.y;
  const pulse = 0.6 + Math.sin(game.worldTime * 1.5 + obj.x * 0.01) * 0.4;
  const bob = Math.sin(game.worldTime * 2 + obj.x) * 5;

  // Pedestal
  ctx.fillStyle = 'rgba(20, 15, 8, 0.9)';
  ctx.strokeStyle = obj.color;
  ctx.lineWidth = 2;
  ctx.shadowColor = obj.color;
  ctx.shadowBlur = 16 * pulse;
  ctx.fillRect(sx, sy + 80, obj.w, obj.h - 80);
  ctx.strokeRect(sx, sy + 80, obj.w, obj.h - 80);

  // Trophy cup
  const tcx = sx + obj.w / 2;
  const tcY = sy + 55 + bob;
  ctx.fillStyle = obj.color;
  ctx.globalAlpha = 0.3 + pulse * 0.2;
  ctx.beginPath();
  ctx.moveTo(tcx - 25, tcY + 20);
  ctx.lineTo(tcx - 18, tcY - 15);
  ctx.lineTo(tcx + 18, tcY - 15);
  ctx.lineTo(tcx + 25, tcY + 20);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = obj.color;
  ctx.stroke();

  // Handles
  ctx.beginPath();
  ctx.arc(tcx - 28, tcY, 8, 0, Math.PI * 2);
  ctx.arc(tcx + 28, tcY, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;

  drawFloatingLabel(tcx, sy - 10 + bob, obj.trophy.title.split('(')[0].trim(), obj.color);
}

function drawHallExit(obj) {
  const sx = obj.x - camera.x;
  const sy = obj.y - camera.y;
  ctx.fillStyle = 'rgba(15, 10, 5, 0.9)';
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  ctx.shadowColor = 'rgba(255, 209, 102, 0.4)';
  ctx.shadowBlur = 12;
  ctx.fillRect(sx, sy, obj.w, obj.h);
  ctx.strokeRect(sx, sy, obj.w, obj.h);
  ctx.shadowBlur = 0;
  drawFloatingLabel(sx + obj.w / 2, sy - 14, 'Exit', '#ffd166');
}

function updateAchievementHallParticles(dt) {
  updateSceneParticles(achievementHallParticles, ACHIEVEMENT_HALL, dt);
}

function drawAchievementHallParticles() {
  drawSceneParticles(achievementHallParticles);
}

/* ============================================================
   CONTACT TOWER (Basic)
   ============================================================ */
const CONTACT_TOWER = {
  width: 1400,
  height: 1100,
  wallThickness: 40,
  spawn: { x: 700, y: 950 },
  exitSpawn: { x: 1975, y: 850 },
};

let contactTowerCollisionSolids = [];
let contactTowerParticles = [];

const CONTACT_TOWER_INTERACTABLES = [
  {
    id: 'terminal-email',
    type: 'terminal',
    x: 80, y: 350, w: 200, h: 180,
    interactX: 180, interactY: 540,
    prompt: 'Press E to Interact',
    collision: true,
    color: '#00f0ff',
    label: 'Email',
    action: 'copy',
    value: 'prityarth.p.0224@inspiria.edu.in',
    notify: 'Email copied',
  },
  {
    id: 'terminal-github',
    type: 'terminal',
    x: 300, y: 350, w: 200, h: 180,
    interactX: 400, interactY: 540,
    prompt: 'Press E to Interact',
    collision: true,
    color: '#9d4dff',
    label: 'GitHub',
    action: 'link',
    value: 'https://github.com/prityarth',
  },
  {
    id: 'terminal-phone',
    type: 'terminal',
    x: 520, y: 350, w: 200, h: 180,
    interactX: 620, interactY: 540,
    prompt: 'Press E to Interact',
    collision: true,
    color: '#a8f0ff',
    label: 'Phone',
    action: 'copy',
    value: '8293040873',
    notify: 'Phone copied',
  },
  {
    id: 'terminal-linkedin',
    type: 'terminal',
    x: 740, y: 350, w: 200, h: 180,
    interactX: 840, interactY: 540,
    prompt: 'Press E to Interact',
    collision: true,
    color: '#0077b5',
    label: 'LinkedIn',
    action: 'placeholder',
    message: 'Coming Soon',
  },
  {
    id: 'terminal-resume',
    type: 'terminal',
    x: 960, y: 350, w: 200, h: 180,
    interactX: 1060, interactY: 540,
    prompt: 'Press E to Interact',
    collision: true,
    color: '#ffd166',
    label: 'Resume',
    action: 'placeholder',
    message: 'Resume Coming Soon',
  },
  {
    id: 'tower-exit',
    type: 'exit',
    x: 610, y: 1020, w: 180, h: 60,
    interactX: 700, interactY: 1000,
    prompt: 'Press E to Exit',
    isExit: true,
    collision: false,
  },
];

function buildContactTowerCollision() {
  contactTowerCollisionSolids = buildInteriorWalls(CONTACT_TOWER, CONTACT_TOWER_INTERACTABLES);
}

function initContactTowerParticles() {
  contactTowerParticles = createSceneParticles(CONTACT_TOWER, 55, ['#00f0ff', '#a8f0ff', '#9d4dff']);
}

function enterContactTower() {
  runTransition(() => {
    game.scene = SceneId.CONTACT_TOWER;
    buildContactTowerCollision();
    initContactTowerParticles();
    placePlayerAt(CONTACT_TOWER.spawn);
    hudLabel.textContent = 'CONTACT TOWER';
    minimapPanel.classList.add('hidden');
    handleFirstVisit('enteredContactTower', 'connected', 'Connected');
  });
}

function exitContactTower() {
  runTransition(() => {
    exitToOverworld(CONTACT_TOWER.exitSpawn);
  });
}

function updateContactTowerInteraction() {
  game.nearbyInteractable = findNearestInteractable(CONTACT_TOWER_INTERACTABLES);
}

function handleContactTerminal(obj) {
  switch (obj.action) {
    case 'copy':
      NotifySystem.copyText(obj.value, obj.notify);
      break;
    case 'link':
      window.open(obj.value, '_blank', 'noopener');
      break;
    case 'placeholder':
      NotifySystem.show(obj.message);
      break;
  }
}

function drawContactTowerBackground() {
  const grad = ctx.createRadialGradient(
    viewport.width / 2, viewport.height * 0.25, 0,
    viewport.width / 2, viewport.height * 0.25, viewport.width * 0.85,
  );
  grad.addColorStop(0, '#0a1020');
  grad.addColorStop(0.5, '#060818');
  grad.addColorStop(1, '#030208');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, viewport.width, viewport.height);

  // Tower vertical beam
  const beamX = 700 - camera.x;
  const beamGrad = ctx.createLinearGradient(beamX - 60, 0, beamX + 60, viewport.height);
  beamGrad.addColorStop(0, 'rgba(168, 240, 255, 0.08)');
  beamGrad.addColorStop(0.5, 'rgba(0, 240, 255, 0.04)');
  beamGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = beamGrad;
  ctx.fillRect(beamX - 60, 0, 120, viewport.height);
}

function drawContactTowerInterior() {
  drawInteriorWalls(CONTACT_TOWER, 'rgba(168, 240, 255, 0.2)', '#a8f0ff');

  for (const obj of CONTACT_TOWER_INTERACTABLES) {
    if (obj.type === 'exit') drawTowerExit(obj);
    else if (obj.type === 'terminal') drawContactTerminal(obj);
  }
}

function drawContactTerminal(obj) {
  const sx = obj.x - camera.x;
  const sy = obj.y - camera.y;
  const pulse = 0.65 + Math.sin(game.worldTime * 2 + obj.x * 0.01) * 0.35;

  ctx.fillStyle = 'rgba(6, 12, 28, 0.92)';
  ctx.strokeStyle = obj.color;
  ctx.lineWidth = 2;
  ctx.shadowColor = obj.color;
  ctx.shadowBlur = 14 * pulse;
  ctx.fillRect(sx, sy, obj.w, obj.h);
  ctx.strokeRect(sx, sy, obj.w, obj.h);

  // Screen
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillRect(sx + 20, sy + 25, obj.w - 40, 100);
  ctx.strokeStyle = obj.color;
  ctx.strokeRect(sx + 20, sy + 25, obj.w - 40, 100);

  ctx.fillStyle = obj.color;
  ctx.globalAlpha = 0.2 + Math.sin(game.worldTime * 3) * 0.1;
  ctx.fillRect(sx + 30, sy + 40, obj.w - 60, 4);
  ctx.fillRect(sx + 30, sy + 55, obj.w - 80, 3);
  ctx.globalAlpha = 1;

  ctx.font = '600 10px Orbitron, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = obj.color;
  ctx.fillText(obj.label.toUpperCase(), sx + obj.w / 2, sy + obj.h - 20);
  ctx.shadowBlur = 0;
}

function drawTowerExit(obj) {
  const sx = obj.x - camera.x;
  const sy = obj.y - camera.y;
  ctx.fillStyle = 'rgba(6, 10, 22, 0.9)';
  ctx.strokeStyle = '#a8f0ff';
  ctx.lineWidth = 2;
  ctx.shadowColor = 'rgba(168, 240, 255, 0.4)';
  ctx.shadowBlur = 12;
  ctx.fillRect(sx, sy, obj.w, obj.h);
  ctx.strokeRect(sx, sy, obj.w, obj.h);
  ctx.shadowBlur = 0;
  drawFloatingLabel(sx + obj.w / 2, sy - 14, 'Exit', '#a8f0ff');
}

function updateContactTowerParticles(dt) {
  updateSceneParticles(contactTowerParticles, CONTACT_TOWER, dt);
}

function drawContactTowerParticles() {
  drawSceneParticles(contactTowerParticles);
}

/* ============================================================
   SHARED INTERIOR HELPERS
   ============================================================ */
function buildInteriorWalls(config, interactables) {
  const T = config.wallThickness;
  const W = config.width;
  const H = config.height;
  const solids = [
    { left: 0, top: 0, right: W, bottom: T },
    { left: 0, top: H - T, right: W, bottom: H },
    { left: 0, top: 0, right: T, bottom: H },
    { left: W - T, top: 0, right: W, bottom: H },
  ];
  for (const obj of interactables) {
    if (obj.collision) {
      solids.push({ left: obj.x, top: obj.y, right: obj.x + obj.w, bottom: obj.y + obj.h });
    }
  }
  return solids;
}

function drawInteriorWalls(config, fillStyle, strokeColor) {
  const T = config.wallThickness;
  const W = config.width;
  const H = config.height;
  ctx.fillStyle = fillStyle.replace('0.2', '0.08');
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2;
  ctx.shadowColor = strokeColor;
  ctx.shadowBlur = 8;

  for (const wall of [
    { x: 0, y: 0, w: W, h: T },
    { x: 0, y: H - T, w: W, h: T },
    { x: 0, y: 0, w: T, h: H },
    { x: W - T, y: 0, w: T, h: H },
  ]) {
    const sx = wall.x - camera.x;
    const sy = wall.y - camera.y;
    ctx.fillRect(sx, sy, wall.w, wall.h);
    ctx.strokeRect(sx, sy, wall.w, wall.h);
  }
  ctx.shadowBlur = 0;
}

function findNearestInteractable(interactables) {
  let closest = null;
  let closestDist = Infinity;
  for (const obj of interactables) {
    const dx = player.x - obj.interactX;
    const dy = player.y - obj.interactY;
    const dist = Math.hypot(dx, dy);
    if (dist < CONFIG.interaction.radius && dist < closestDist) {
      closestDist = dist;
      closest = obj;
    }
  }
  return closest;
}

function createSceneParticles(config, count, colors) {
  const list = [];
  for (let i = 0; i < count; i++) {
    list.push({
      x: Math.random() * config.width,
      y: Math.random() * config.height,
      size: Math.random() * 2.5 + 0.5,
      speedY: Math.random() * 12 + 4,
      speedX: (Math.random() - 0.5) * 10,
      opacity: Math.random() * 0.35 + 0.1,
      color: colors[Math.floor(Math.random() * colors.length)],
      pulse: Math.random() * Math.PI * 2,
    });
  }
  return list;
}

function updateSceneParticles(list, config, dt) {
  for (const p of list) {
    p.y -= p.speedY * dt;
    p.x += p.speedX * dt;
    p.pulse += dt * 1.5;
    if (p.y < 0) {
      p.y = config.height;
      p.x = Math.random() * config.width;
    }
  }
}

function drawSceneParticles(list) {
  for (const p of list) {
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

function drawFloatingLabel(cx, cy, text, color) {
  if (cx < -120 || cx > viewport.width + 120) return;
  ctx.font = '600 10px Orbitron, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.85;
  ctx.fillText(text.toUpperCase(), cx, cy);
  ctx.globalAlpha = 1;
}

function placePlayerAt(spawn) {
  player.x = spawn.x;
  player.y = spawn.y;
  player.vx = 0;
  player.vy = 0;
  camera.x = player.x - viewport.width / 2;
  camera.y = player.y - viewport.height / 2;
}

function exitToOverworld(spawn) {
  game.scene = SceneId.OVERWORLD;
  placePlayerAt(spawn);
  hudLabel.textContent = 'DIGITAL WORLD';
  minimapPanel.classList.remove('hidden');
  resetSceneParticles();
}

function handleFirstVisit(flag, achievementId, toastTitle) {
  if (!SaveManager.data[flag]) {
    SaveManager.data[flag] = true;
    SaveManager.save();
    if (SaveManager.unlockAchievement(achievementId)) {
      showAchievementToast(toastTitle);
    }
  }
}

/* ============================================================
   PHASE 5+6 INTERACTION HANDLER (called from script.js)
   ============================================================ */
function handlePhase56Interact() {
  if (game.scene === SceneId.PROJECT_CITY && game.nearbyInteractable) {
    const obj = game.nearbyInteractable;
    if (obj.isExit) exitProjectCity();
    else if (obj.project) ProjectModalSystem.open(obj.project);
    else if (obj.dialogue) DialogueSystem.open(obj.dialogue);
    return;
  }

  if (game.scene === SceneId.ACHIEVEMENT_HALL && game.nearbyInteractable) {
    const obj = game.nearbyInteractable;
    if (obj.isExit) exitAchievementHall();
    else if (obj.trophy) TrophyCardSystem.open(obj.trophy);
    return;
  }

  if (game.scene === SceneId.CONTACT_TOWER && game.nearbyInteractable) {
    const obj = game.nearbyInteractable;
    if (obj.isExit) exitContactTower();
    else if (obj.action) handleContactTerminal(obj);
  }
}

/* ============================================================
   BOOT — start game loop after all modules loaded
   ============================================================ */
init();
