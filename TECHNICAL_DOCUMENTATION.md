# TECHNICAL DOCUMENTATION - EXTREME DRIVE 3D

## Architecture Overview

EXTREME DRIVE 3D is built as a modular, offline-first HTML5 game using vanilla JavaScript ES6+ and Babylon.js for 3D rendering.

## Module Structure

### Core Modules
- **config.js** - Central game data: vehicles, tracks, physics constants, graphics presets, audio config, progression, upgrades, economy
- **engine.js** - Babylon.js engine initialization, render loop, FPS tracking, fullscreen support, resize handling
- **save.js** - LocalStorage-based save/load manager with versioning and default state merging
- **main.js** - Game bootstrap, main game loop, system integration, race state management
- **ui.js** - State machine, screen navigation, HUD updates, settings application, notification system

### Gameplay Modules
- **audio.js** - Procedural Web Audio synthesis (engine sounds, SFX, no external audio files)
- **physics.js** - Driving physics: acceleration, braking, steering, nitro, drift, collision, suspension
- **vehicle.js** - Player vehicle controller, stats, upgrades, nitro, paint
- **vehicleModels.js** - Procedural 3D vehicle builders using Babylon.js primitives
- **world.js** - Procedural world generation: ground, roads, environment objects
- **traffic.js** - AI traffic cars for racing modes
- **camera.js** - Camera system: third-person, close chase, hood, cockpit modes
- **controls.js** - Keyboard and mobile touch controls with multi-touch support
- **weather.js** - Weather system and day/night cycle with lighting
- **graphics.js** - Graphics settings management (Low/Medium/High/Ultra)

### Game Systems
- **economy.js** - TECHIE currency system, rewards, transactions
- **progression.js** - XP, levels, level-up rewards, vehicle unlocking
- **missions.js** - Mission system: objectives, rewards, completion tracking
- **garage.js** - Car showroom, selection, upgrade management
- **career.js** - Career dashboard, level tree, best stats
- **effects.js** - Visual effects and animations (nitro flames, tire smoke, dust, sparks, collision effects, speed lines)
- **ai.js** - AI racing opponents with racing paths, overtaking, collision avoidance
- **gameModes.js** - Game modes system (Career, Quick Race, Time Trial, Championship, Traffic Racing, Free Drive)
- **raceSystem.js** - Race system (countdown, checkpoints, lap tracking, position calculation, finish line, results)
- **achievements.js** - Achievement system with 21 achievements, criteria tracking, rewards

## Data Flow

```
User Input (Keyboard/Touch)
    ↓
controls.js → processes input state
    ↓
main.js game loop → physics.js → vehicle.js
    ↓
camera.js → follows vehicle
    ↓
world.js → environment rendering
    ↓
Engine.render() → Babylon.js scene render
    ↓
ui.js → HUD updates
```

## Save System

All game progress is stored in LocalStorage with the prefix `extremeDrive3D_`. The save state includes:
- Player data (level, XP, coins, stats)
- Vehicle data (unlocked, selected, upgrades, paint, rims, spoilers)
- Settings (graphics, audio, controls)
- Progress (tracks unlocked, missions completed, achievements)

## Graphics Presets

| Preset | Shadows | Reflections | Particles | Anti-aliasing | Resolution Scale |
|--------|---------|-------------|-----------|---------------|------------------|
| Low | No | No | 50 | No | 0.75 |
| Medium | Yes | No | 150 | Yes | 0.85 |
| High | Yes | Yes | 300 | Yes | 1.0 |
| Ultra | Yes | Yes | 500 | Yes | 1.25 |

## Vehicle Classes

1. Falcon GT - Supercar (Level 1, unlocked)
2. Storm X - Futuristic (Level 5)
3. Titan Lux - Luxury (Level 9)
4. Ranger X - SUV (Level 13)
5. Phantom R - Racing (Level 17)

## Track List

1. Dubai City - Urban, Day, Sunny
2. Tokyo Neon - Neon, Night, Clear
3. Mountain Highway - Alpine, Day, Cloudy
4. Coastal Highway - Tropical, Sunset, Sunny
5. Desert Highway - Arid, Day, Hot
6. Snowy Roads - Snow, Day, Snow

## Browser Compatibility

- Desktop Chrome/Edge/Firefox/Safari (WebGL 2.0 required)
- Android Chrome (WebGL 2.0 required)
- iOS Safari (WebGL 2.0 required)
- Offline play supported via Service Worker and PWA

## Dependencies

- Babylon.js (loaded from local vendor: `vendor/babylonjs/babylon.js`, version 6.49.0)
- No npm packages required for core gameplay
- No external APIs
- No external assets required (all procedural)

## File Structure

```
EXTREME-DRIVE-3D-NEW/
├── index.html
├── manifest.json
├── config.js
├── README.md
├── css/
│   ├── style.css
│   ├── menu.css
│   ├── hud.css
│   ├── garage.css
│   ├── settings.css
│   └── controls.css
├── js/
│   ├── engine.js
│   ├── save.js
│   ├── main.js
│   ├── audio.js
│   ├── physics.js
│   ├── vehicle.js
│   ├── vehicleModels.js
│   ├── world.js
│   ├── traffic.js
│   ├── camera.js
│   ├── controls.js
│   ├── weather.js
│   ├── graphics.js
│   ├── economy.js
│   ├── progression.js
│   ├── missions.js
│   ├── garage.js
│   ├── career.js
│   ├── ui.js
│   ├── effects.js
│   ├── ai.js
│   ├── gameModes.js
│   ├── raceSystem.js
│   └── achievements.js
├── assets/
│   ├── models/
│   ├── textures/
│   ├── sounds/
│   ├── environment/
│   ├── fonts/
│   └── icons/
└── [documentation files]
```

## Verification Status

- **Static Code Audit**: COMPLETED (all phases 01-22 audited)
- **JavaScript Syntax Validation**: PASSED (5 files verified)
- **API Compatibility**: RESOLVED (checkTriggeredBonuses added)
- **Runtime Testing**: NOT TESTED (Offline environment)
- **WebGL Rendering Tests**: NOT TESTED