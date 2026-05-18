🎮 PRITYARTH'S DIGITAL WORLD — Complete Architecture Blueprint

1. 📁 FOLDER STRUCTURE
prityarth-portfolio/
│
├── index.html                    # Single entry point (SPA shell)
├── README.md
│
├── assets/
│   ├── sprites/
│   │   ├── character/
│   │   │   ├── idle-down.png     # 4-frame strip
│   │   │   ├── idle-up.png
│   │   │   ├── idle-left.png
│   │   │   ├── idle-right.png
│   │   │   ├── walk-down.png     # 8-frame walk cycle
│   │   │   ├── walk-up.png
│   │   │   ├── walk-left.png
│   │   │   └── walk-right.png
│   │   ├── npcs/
│   │   │   ├── mentor-npc.png
│   │   │   ├── robot-npc.png
│   │   │   └── terminal-npc.png
│   │   └── objects/
│   │       ├── computer.png
│   │       ├── trophy.png
│   │       ├── mailbox.png
│   │       └── door.png
│   │
│   ├── tiles/
│   │   ├── tileset-world.png     # Master tileset (16x16 grid)
│   │   ├── tileset-indoor.png
│   │   └── tileset-lab.png
│   │
│   ├── maps/
│   │   ├── world-map.json        # Tiled-format collision + layer data
│   │   ├── about-house.json
│   │   ├── skills-lab.json
│   │   ├── project-city.json
│   │   ├── achievement-hall.json
│   │   ├── contact-tower.json
│   │   └── easter-egg.json
│   │
│   ├── audio/
│   │   ├── bgm-world.mp3         # Ambient cyberpunk loop
│   │   ├── bgm-indoor.mp3
│   │   ├── sfx-footstep.mp3
│   │   ├── sfx-interact.mp3
│   │   ├── sfx-achievement.mp3
│   │   ├── sfx-transition.mp3
│   │   └── sfx-typewriter.mp3
│   │
│   ├── fonts/
│   │   ├── pixel-font.woff2      # Main UI pixel font
│   │   └── mono-font.woff2       # Dialogue/terminal font
│   │
│   └── ui/
│       ├── dialogue-box.svg
│       ├── hud-frame.svg
│       ├── minimap-bg.svg
│       └── achievement-badge.svg
│
├── css/
│   ├── reset.css                 # Normalize + box-sizing
│   ├── variables.css             # Design tokens (colors, sizes, timing)
│   ├── typography.css            # Font loading + scale
│   ├── layout.css                # Game container, HUD, overlays
│   ├── canvas.css                # Canvas sizing + pixel-rendering
│   ├── dialogue.css              # Dialogue box + typewriter styles
│   ├── hud.css                   # Minimap, controls, status bar
│   ├── achievements.css          # Achievement toast + unlock panel
│   ├── menus.css                 # Title screen, pause, section menus
│   ├── transitions.css           # Scene fade, warp, glitch effects
│   ├── particles.css             # CSS particle layer (non-canvas fx)
│   ├── mobile.css                # Touch controls + responsive rules
│   └── animations.css            # Keyframes library
│
└── js/
    ├── main.js                   # Bootstrap, init order, game loop start
    │
    ├── core/
    │   ├── GameLoop.js           # requestAnimationFrame, delta time, FPS cap
    │   ├── EventBus.js           # Pub/sub event system (decouples modules)
    │   ├── StateMachine.js       # Global game state manager
    │   ├── SaveManager.js        # localStorage read/write/reset
    │   ├── AssetLoader.js        # Image, audio, JSON preloader + cache
    │   └── InputManager.js       # Keyboard, touch, gamepad unification
    │
    ├── world/
    │   ├── Camera.js             # Viewport follow, smooth lerp, bounds
    │   ├── WorldMap.js           # Master overworld renderer
    │   ├── TileRenderer.js       # Tileset drawing engine (Canvas 2D)
    │   ├── CollisionMap.js       # Solid tile grid + AABB detection
    │   └── ZoneManager.js        # Zone entry/exit triggers + transitions
    │
    ├── entities/
    │   ├── Entity.js             # Base class (position, size, update, draw)
    │   ├── Player.js             # Character: movement, animation FSM
    │   ├── NPC.js                # NPC: patrol, idle, interact range
    │   └── InteractObject.js     # Static objects with press-E trigger
    │
    ├── systems/
    │   ├── DialogueSystem.js     # Queue, typewriter, choices, portraits
    │   ├── ParticleSystem.js     # Emitters: sparks, glows, dust, stars
    │   ├── AchievementSystem.js  # Unlock logic, toast, progress persist
    │   ├── AudioSystem.js        # BGM crossfade, SFX pool, mute toggle
    │   └── QuestTracker.js       # Soft quest flags for recruiter journey
    │
    ├── scenes/
    │   ├── SceneManager.js       # Register, load, unload, transition scenes
    │   ├── TitleScene.js         # Animated splash, start prompt
    │   ├── WorldScene.js         # Overworld hub (main exploration map)
    │   ├── AboutScene.js         # About Me House interior
    │   ├── SkillsScene.js        # Tech Lab interior
    │   ├── ProjectsScene.js      # Project City map
    │   ├── AchievementsScene.js  # Achievement Hall interior
    │   ├── ContactScene.js       # Contact Tower interior
    │   └── EasterEggScene.js     # Hidden secret area
    │
    └── ui/
        ├── HUD.js                # Minimap, location label, controls hint
        ├── DialogueBox.js        # Renders dialogue panel over canvas
        ├── AchievementToast.js   # Slide-in unlock notification
        ├── PauseMenu.js          # Settings: audio, controls, credits
        ├── MobileControls.js     # Virtual D-pad + action buttons
        └── LoadingScreen.js      # Asset loading progress bar

2. 🏗️ FULL GAME ARCHITECTURE
┌─────────────────────────────────────────────────────────────┐
│                        index.html                           │
│  ┌──────────────┐  ┌───────────────┐  ┌───────────────────┐│
│  │  #game-canvas│  │  #ui-layer    │  │  #overlay-layer   ││
│  │  (Canvas 2D) │  │  (HTML/CSS)   │  │  (HTML/CSS)       ││
│  │              │  │               │  │                   ││
│  │ World render │  │ HUD, Minimap  │  │ Dialogue, Menus   ││
│  │ Sprites      │  │ Mobile Ctrls  │  │ Achievements      ││
│  │ Particles    │  │ Quest tracker │  │ Transitions       ││
│  └──────┬───────┘  └───────────────┘  └───────────────────┘│
└─────────┼───────────────────────────────────────────────────┘
          │
┌─────────▼───────────────────────────────────────────────────┐
│                    GAME LOOP (60 FPS)                        │
│    processInput → update(delta) → render → requestAF        │
└─────────┬───────────────────────────────────────────────────┘
          │
┌─────────▼──────────────────────────────────────────────────┐
│                    STATE MACHINE                             │
│   TITLE → LOADING → PLAYING → DIALOGUE → PAUSED → CUTSCENE │
└─────────┬──────────────────────────────────────────────────┘
          │
┌─────────▼──────────────────────────────────────────────────┐
│                    SCENE MANAGER                             │
│   Active Scene owns: map, entities, camera, interactions    │
│   SceneManager handles: load → init → run → teardown        │
└─────────┬──────────────────────────────────────────────────┘
          │
┌─────────▼──────────────────────────────────────────────────┐
│                    EVENT BUS                                 │
│   Decouples all systems. Examples:                          │
│   'zone:enter' → ZoneManager → trigger scene transition     │
│   'interact:e' → DialogueSystem → open NPC dialogue         │
│   'achievement:unlock' → AchievementSystem → toast + save   │
└────────────────────────────────────────────────────────────┘
Layer Architecture (Z-index Stack)
Z-LayerElementTech0World tiles (background)Canvas1World tiles (decorations)Canvas2Entities (NPCs, objects)Canvas3PlayerCanvas4World tiles (foreground)Canvas5Particle effectsCanvas6HUD (minimap, labels)HTML/CSS7Dialogue boxHTML/CSS8Achievement toastsHTML/CSS9Transition overlaysHTML/CSS10Pause/MenusHTML/CSS

3. 🕹️ MOVEMENT SYSTEM
Input Pipeline
InputManager polls every frame:
  Keyboard  → WASD / Arrow keys
  Touch     → Virtual D-pad deltas
  Gamepad   → Left stick (future-proof)
  
  → normalizes into: { dx, dy } unit vector
  → applies diagonal normalization (÷√2)
Player Finite State Machine
States: IDLE | WALKING | INTERACTING | TRANSITIONING

IDLE:     no input → play idle animation for current facing direction
WALKING:  input detected → move at speed (px/sec × delta), play walk cycle
INTERACT: E pressed, facing object in range → freeze movement, open dialogue
TRANSITION: entering zone → play warp animation, block all input
Animation System
Each direction has a sprite strip (8 frames for walk, 4 for idle)
Frame advances every 100ms (walk) / 400ms (idle)
Facing direction (last non-zero dx/dy) controls which strip plays
Canvas drawImage slices the correct frame from the strip
Speed Design
BASE_SPEED = 120 px/sec
Diagonal  = BASE_SPEED / √2 ≈ 85 px/sec (normalized)
Camera follows with lerp factor 0.08 (smooth lag behind player)

4. 🧱 COLLISION SYSTEM PLAN
Tilemap-Based Solid Grid
Each map JSON has a "collision" layer:
  0 = walkable
  1 = solid (walls, objects, water)
  
CollisionMap.js builds a flat Uint8Array from this layer.
Grid cell size = 16px (1 tile)
AABB (Axis-Aligned Bounding Box) Resolution
Player hitbox: 12×12px (slightly smaller than sprite for feel)
Centered on sprite bottom-half (feet level)

Each frame before moving:
  1. Compute new position (x + dx*delta, y + dy*delta)
  2. Get 4 corners of player AABB at new position
  3. Convert each corner to tile coordinates (floor(px / TILE_SIZE))
  4. Check CollisionMap at each corner tile
  5. If collision:
     a. Try X-only movement (slide along wall)
     b. Try Y-only movement (slide along wall)
     c. If both blocked → stop
  This gives smooth wall-sliding, not stiff stopping.
Zone Trigger Areas
Separate "triggers" layer in map JSON:
  Each trigger = { id, x, y, w, h, type, target }
  Types: ZONE_ENTER | INTERACT_ZONE | CUTSCENE_TRIGGER | SECRET

ZoneManager checks AABB overlap with player each frame.
On overlap → emit EventBus event with trigger data.
Interaction Range Check
When player presses E:
  Compute "interact point" = player center + 20px in facing direction
  Check all InteractObjects in current scene:
    if distance(interactPoint, object.center) < INTERACT_RADIUS (28px):
      trigger nearest object's onInteract()
  Also checks NPC proximity sphere (radius 32px)

5. 🖥️ UI ARCHITECTURE
Three-Panel Strategy
┌─────────────────────────────────────────┐
│  CANVAS LAYER (game world)              │
│  - Everything rendered in game space    │
│  - Scales with CSS transform: scale()   │
└─────────────────────────────────────────┘
┌─────────────────────────────────────────┐
│  HUD LAYER (always-on, screen space)    │
│  - Minimap (top-right)                  │
│  - Location label (top-center)          │
│  - Controls hint (bottom-right)         │
│  - Quest/progress dots (top-left)       │
│  - Audio toggle (bottom-left)           │
└─────────────────────────────────────────┘
┌─────────────────────────────────────────┐
│  OVERLAY LAYER (context-sensitive)      │
│  - Dialogue box (bottom 30%)            │
│  - Achievement toast (top-right)        │
│  - Pause menu (center modal)            │
│  - Scene transition (full screen)       │
│  - Mobile D-pad (bottom fixed)          │
└─────────────────────────────────────────┘
Design Tokens (variables.css)
css--color-bg:          #050a14   /* Deep space black */
--color-primary:     #00f5ff   /* Cyan neon (main glow) */
--color-secondary:   #7b2fff   /* Purple neon (accent) */
--color-warm:        #ff6b35   /* Amber (achievements) */
--color-text:        #c8d8e8   /* Cool white */
--color-panel:       #0a1628cc /* Translucent dark blue */

--glow-cyan:  0 0 8px #00f5ff, 0 0 24px #00f5ff44
--glow-purple: 0 0 8px #7b2fff, 0 0 24px #7b2fff44

--font-pixel: 'PixelFont', monospace
--font-mono:  'JetBrains Mono', monospace

--tile-size:    16px
--scale-factor: 3         /* World renders at 3× for sharpness */
--ui-radius:    8px
--transition-speed: 0.3s
Dialogue Box UI
┌──────────────────────────────────────────────────────┐
│ [NPC Portrait]  NPC NAME                    [X] skip │
│─────────────────────────────────────────────────────│
│  Dialogue text types out character by character...   │
│  with blinking cursor ▌                              │
│                                              [NEXT ▶] │
└──────────────────────────────────────────────────────┘
CSS: glassmorphism panel, cyan border glow, pixel font
JS:  typewriter with variable speed, skip-to-end on click

6. 🗺️ SECTION INTERACTION LOGIC
Zone Map Design
OVERWORLD (WorldScene)
├── SPAWN POINT (center) — Intro animation plays once
│
├── NORTH: Contact Tower    — Tall glowing building
├── SOUTH: Project City     — Dense neon city district  
├── EAST:  Tech Skills Lab  — Futuristic glass building
├── WEST:  About Me House   — Cozy lit cottage
├── NE:    Achievement Hall — Trophy-lit grand hall
└── HIDDEN: Easter Egg Area — Discoverable dark corner
Per-Zone Interaction Design
① Intro Area

First-time: unskippable intro cutscene plays (can be skipped after 1st)
NPC "Guide Bot" gives WASD/E tutorial
Achievement unlocked: "First Boot"
Typewriter welcome message from Prityarth

② About Me House (AboutScene)

Interior map with bookshelf, desk, framed photo
Bookshelf → E → "BCA @ Inspiria Knowledge Campus, Batch 2024"
Desk → E → Bio dialogue + timeline cards
Window → E → "Currently: Building the future, one commit at a time"
Photo Frame → E → Fun facts dialogue

③ Skills Tech Lab (SkillsScene)

Workstations arranged as skill categories:

Frontend Terminal: HTML, CSS, JS, React
Backend Terminal: Node.js, SQL
Design Station: Figma, UI/UX
Tools Rack: Git, GitHub, VS Code


Each terminal: E → animated skill bars render with neon glow
Central hologram: full-stack visualization orbit

④ Project City (ProjectsScene)

6 buildings, one per project
Each building has a glowing sign with project name
Enter building → E → Project card expands:

Title + description
Tech stack chips
Live link button (opens new tab)
GitHub link button


Special FX: Portfolio building has fireworks particle effect

⑤ Achievement Hall (AchievementsScene)

Trophy cases for each achievement
Walk up to trophy → E → Achievement details dialogue

Tech Head (NSS): leadership narrative
Asst. Software Engineer (iNhub): internship story
PR Head (Literary Club): creative side
YUVA Member: civic engagement


Central podium: full achievement timeline

⑥ Contact Tower (ContactScene)

Terminal computers for each contact method
Email terminal → E → Opens mailto link + copies to clipboard
GitHub terminal → E → Opens github.com/prityarth in new tab
Phone terminal → E → Shows phone number with copy button
Hire Me terminal → E → Download resume (PDF link)
Rooftop: ambient star particle field, "Let's Build Something Together"

⑦ Easter Egg Area

Hidden passage: walk into specific wall in overworld (dark corner SE)
Contains: secret message, dev process lore, a mini "thanks for finding this"
Achievement: "Digital Explorer" unlocked
Retro-style secret room aesthetic


7. ✨ ANIMATION STRATEGY
Two-Track System
Track A — Canvas Animations (game world)
  • Sprite sheet frame stepping (requestAnimationFrame)
  • Particle system updates (physics sim per frame)
  • Camera shake (sinusoidal offset on traumatic events)
  • Tile shimmer (water, neon signs — palette cycling sim)
  • NPC patrol movement + idle bob

Track B — CSS Animations (UI layer)
  • Dialogue box slide-up (cubic-bezier spring)
  • Achievement toast slide-in → hold → slide-out
  • Scene transition: fade + scanline + glitch
  • Glow pulse on interactive objects (CSS box-shadow keyframe)
  • Typewriter text (JS-driven character appending)
  • Minimap ping animation
  • Button hover: glow intensify + slight scale
Scene Transition Sequence
1. Player enters zone trigger
2. CSS overlay fades in (dark + scanline effect, 300ms)
3. Canvas teardown: unload current scene
4. Canvas setup: load next scene map + entities
5. Player positioned at entry point
6. CSS overlay fades out + warp distortion (400ms)
7. Location label slides in from top (200ms)
8. BGM crossfades (1000ms)
Particle Emitter Types
Type          | Used In                    | Behavior
─────────────────────────────────────────────────────
Ambient Stars | All outdoor scenes         | Drift upward, fade
Neon Sparks   | Interactive objects, NPCs  | Burst on interact
Dust Motes    | Overworld ground           | Float lazy circles
Code Rain     | Skills Lab background      | Matrix-style fall
Achievement   | Achievement unlock moment  | Confetti burst
Glow Trails   | Player footsteps           | Fade color streaks
City Lights   | Project City background    | Blink, flicker

8. 📱 MOBILE ADAPTATION PLAN
Viewport Strategy
<meta name="viewport" content="width=device-width, initial-scale=1, 
      maximum-scale=1, user-scalable=no">

Canvas resolution = fixed logical 320×180 (16:9 NES-style)
CSS transform: scale() to fill viewport
Pixel-art rendering: image-rendering: pixelated
Touch Control Layout
┌────────────────────────────────────────┐
│                                   [≡]  │  ← Pause
│                                        │
│         [GAME CANVAS]                  │
│                                        │
│  ┌───────────┐         ┌──────────┐    │
│  │  D-PAD    │         │  [E]     │    │
│  │  ↑        │         │ INTERACT │    │
│  │ ← · →     │         └──────────┘    │
│  │  ↓        │                         │
│  └───────────┘                         │
└────────────────────────────────────────┘
Touch Implementation
javascript// Virtual D-Pad approach:
// Joystick-style: track touchstart origin, 
// compute delta from current touch position
// Convert to normalized dx/dy vector
// Dead zone: 8px radius before registering movement

// Interaction button: 
// Large tap target (60×60px minimum, per WCAG)
// Haptic feedback: navigator.vibrate(50) on interact
Responsive Breakpoints
≥ 1024px: Full desktop layout, keyboard controls primary
768–1023px: Tablet — canvas scaled, touch + keyboard
< 768px: Mobile — virtual controls shown, canvas fills screen
< 480px: Compact mobile — minimap hidden by default (toggle)

9. ⚡ PERFORMANCE OPTIMIZATION STRATEGY
Rendering Optimizations
1. DIRTY RECT RENDERING
   Only redraw tiles in the camera viewport + 1 tile buffer
   Camera culling: skip entities outside viewport AABB
   
2. SPRITE CACHING
   Pre-render static tile combinations to offscreen canvas
   Cache each indoor room as a static bitmap (rarely changes)
   
3. OBJECT POOLING
   Particle pool: pre-allocate 200 particle objects
   Reuse dead particles instead of garbage-collecting
   
4. DELTA-TIME CAPPING
   Cap delta at 50ms (handles tab-switch lag spikes)
   Prevents physics tunneling on frame drops
   
5. LAYER COMPOSITING
   Static background layer: draw once, cache to ImageBitmap
   Only redraw entity + particle layer every frame
Asset Loading
1. PRELOADING PHASES
   Phase 0 (critical): Player sprites, first map, UI fonts
   Phase 1 (background): All other maps while title screen shows
   Phase 2 (lazy): Audio loads on first user interaction
   (Audio needs user gesture to unlock AudioContext)

2. IMAGE OPTIMIZATION
   All sprites: PNG with indexed color palette (cyberpunk 32-color)
   Tileset: Single atlas per scene (fewer draw calls)
   Audio: MP3 at 128kbps for BGM, 64kbps for SFX

3. CODE OPTIMIZATION
   ES Modules with native import (no bundler needed)
   No external dependencies (vanilla only)
   Classes with private fields (#) for encapsulation
Memory Management
Scene teardown: explicitly null all entity references
Audio: AudioContext.suspend() when tab is hidden
(document.visibilitychange event)
Save to localStorage only on scene change (not every frame)

10. 📋 FILE RESPONSIBILITIES
FileOwnsDepends Onmain.jsBootstrap, init order, first renderAll core modulesGameLoop.jsRAF loop, delta time, FPS counterNothingEventBus.jsGlobal pub/sub registryNothingStateMachine.jsGame state transitionsEventBusSaveManager.jslocalStorage CRUD, migrationStateMachineAssetLoader.jsImage/audio/JSON cacheNothingInputManager.jsUnified input pollingEventBusCamera.jsViewport transform, lerpPlayer positionWorldMap.jsCurrent map data, tile queriesTileRenderer, CollisionMapTileRenderer.jsCanvas tile drawingAssetLoader, CameraCollisionMap.jsSolid grid, AABB checksWorldMapZoneManager.jsTrigger detection, zone eventsCollisionMap, EventBusPlayer.jsMovement, animation FSMInputManager, CollisionMapNPC.jsPatrol AI, interactionEventBus, DialogueSystemDialogueSystem.jsQueue, typewriter, choicesEventBus, AudioSystemParticleSystem.jsEmitters, physics poolCameraAchievementSystem.jsUnlock logic, persistenceSaveManager, EventBusAudioSystem.jsBGM crossfade, SFX poolAssetLoaderSceneManager.jsLoad/unload scenesEventBus, AssetLoaderEach *Scene.jsScene-specific entities + logicAll systemsHUD.jsMinimap, labels, hintsPlayer, WorldMapDialogueBox.jsHTML dialogue renderingDialogueSystemMobileControls.jsVirtual D-pad touch eventsInputManager

🗺️ IMPLEMENTATION ROADMAP
PHASE 0 — Foundation (Days 1–2)
✦ Set up folder structure
✦ index.html shell (canvas + UI divs)
✦ variables.css (all design tokens)
✦ GameLoop.js (RAF + delta time)
✦ EventBus.js (pub/sub)
✦ StateMachine.js (states: TITLE, PLAYING, DIALOGUE, PAUSED)
✦ AssetLoader.js (image + audio + JSON)
✦ InputManager.js (keyboard only first)

CHECKPOINT: Blank canvas running at 60fps, input logging to console
PHASE 1 — World Rendering (Days 3–5)
✦ Design world tileset (16×16 tiles, cyberpunk palette)
✦ CollisionMap.js (grid + AABB detection)
✦ TileRenderer.js (draw tileset to canvas)
✦ Camera.js (lerp follow)
✦ Build overworld map JSON (all 7 zones marked)
✦ WorldScene.js (render overworld)

CHECKPOINT: Scrollable world map rendered, collision grid visible
PHASE 2 — Player & Movement (Days 6–8)
✦ Design player sprite sheet (4 directions × 8 walk frames)
✦ Player.js (movement, collision, animation FSM)
✦ Wall sliding collision resolution
✦ Facing direction logic
✦ Camera tracks player
✦ ZoneManager.js (trigger detection)

CHECKPOINT: Player walks around world, collides with walls, slides
PHASE 3 — Scene System (Days 9–12)
✦ SceneManager.js (register, load, unload)
✦ Scene transition animations (CSS glitch + fade)
✦ Build all 7 scene maps (indoor + outdoor)
✦ Zone triggers warp player between scenes
✦ BGM per scene (crossfade)
✦ Location label HUD

CHECKPOINT: Walk into buildings, transition to interior maps
PHASE 4 — Dialogue & Interaction (Days 13–16)
✦ DialogueSystem.js (queue, typewriter engine)
✦ DialogueBox.js (HTML/CSS panel)
✦ NPC.js (idle animation, interaction radius)
✦ InteractObject.js (press E detection)
✦ Add NPCs to all scenes with full dialogue scripts
✦ AudioSystem SFX (interact, typewriter clicks)

CHECKPOINT: Press E near NPC, full typewriter dialogue plays
PHASE 5 — Content Population (Days 17–20)
✦ About Me House: all interactables + dialogue
✦ Skills Lab: all terminals + skill bar animations
✦ Project City: all 6 project buildings + cards
✦ Achievement Hall: all 4 trophy interactions
✦ Contact Tower: all terminals + copy/link logic
✦ Easter Egg area: hidden trigger + secret room

CHECKPOINT: Full portfolio content accessible through gameplay
PHASE 6 — Systems Polish (Days 21–24)
✦ ParticleSystem.js (all emitter types)
✦ AchievementSystem.js (unlock logic + SaveManager)
✦ SaveManager.js (save explored zones, achievements, settings)
✦ QuestTracker.js (soft guide for recruiters)
✦ HUD.js (minimap, progress indicators)
✦ TitleScene.js (animated splash, character select)

CHECKPOINT: Achievements unlock, progress saves on refresh
PHASE 7 — Mobile & Accessibility (Days 25–27)
✦ MobileControls.js (virtual D-pad)
✦ Touch event integration in InputManager
✦ Responsive CSS across all breakpoints
✦ Haptic feedback on interact
✦ AudioContext unlock on first tap
✦ Portrait mode warning overlay

CHECKPOINT: Fully playable on iPhone/Android browser
PHASE 8 — Performance & QA (Days 28–30)
✦ Dirty rect rendering optimization
✦ Object pooling for particles
✦ Static layer caching (offscreen canvas)
✦ Tab visibility handling (pause on hide)
✦ Cross-browser testing (Chrome, Firefox, Safari, Edge)
✦ Lighthouse audit (target: 90+ performance)
✦ Fix all collision edge cases

CHECKPOINT: Smooth 60fps on mid-range mobile
PHASE 9 — Final Polish & Launch (Days 31–33)
✦ Intro cutscene (first-boot animation)
✦ Pause menu + audio settings
✦ Credits screen
✦ Keyboard shortcuts reference
✦ Meta tags (OG image, description for sharing)
✦ GitHub Pages / Netlify deploy
✦ Custom domain (optional)

CHECKPOINT: 🚀 LIVE — Share link with recruiters

🎯 SENIOR ENGINEER'S NOTES

On scope: The Event Bus is your most important architectural decision. It's what prevents this from becoming 3000 lines of spaghetti. Every system talks through events, not direct references.


On feel: The game feels good before it looks good. Nail the wall-sliding collision and camera lerp in Phase 2 before touching any content. Bad movement kills immersion instantly.


On recruiter UX: Add a "Skip to Portfolio" button in the title screen. Some recruiters will want to explore, others won't. Respect both. The game rewards explorers; the button serves time-pressed viewers.


On performance: A single 256×256 spritesheet PNG will outperform 50 individual files. Plan your asset consolidation early, not late.


On mobile: Test on a real device in Phase 4, not Phase 7. Mobile canvas quirks on Safari will surprise you late if discovered early.