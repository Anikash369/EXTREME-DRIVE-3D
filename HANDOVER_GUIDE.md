# HANDOVER GUIDE - EXTREME DRIVE 3D

This guide explains how to continue development of EXTREME DRIVE 3D on another AI platform, IDE, or computer.

## Project Overview

EXTREME DRIVE 3D is a premium 3D arcade racing game built with HTML5, CSS3, JavaScript ES6+, and Babylon.js. The game is designed to be offline-first, portable, and modular.

## Project Folder Structure

```
EXTREME-DRIVE-3D-NEW/
├── index.html          # Main HTML entry point
├── manifest.json       # PWA manifest for "Add to Home Screen"
├── config.js           # Central game data (vehicles, tracks, physics, etc.)
├── README.md           # Project overview and how to run
├── css/
│   ├── style.css       # Base styles, loading screen
│   ├── menu.css        # Menu screens styling
│   ├── hud.css         # In-game HUD styling
│   ├── garage.css      # Garage screen styling
│   ├── settings.css    # Settings screen styling
│   ├── controls.css    # Controls screen styling
│   ├── career.css      # Career screen styling
│   └── missions23.css  # Missions & Challenges dashboard styling
├── js/
│   ├── engine.js       # Babylon.js engine bootstrap, render loop
│   ├── save.js         # LocalStorage save/load manager
│   ├── main.js         # Game bootstrap, main loop, race state
│   ├── audio.js        # Web Audio procedural synthesis
│   ├── physics.js      # Driving physics
│   ├── vehicle.js      # Player vehicle controller
│   ├── vehicleModels.js# Procedural 3D vehicle builders
│   ├── world.js        # Procedural world generation
│   ├── traffic.js      # AI traffic cars
│   ├── camera.js       # Camera system
│   ├── controls.js     # Keyboard and touch controls
│   ├── weather.js      # Weather and day/night
│   ├── graphics.js     # Graphics settings
│   ├── economy.js      # TECHIE currency system
│   ├── progression.js  # XP, levels, vehicle unlocking
│   ├── missions.js     # Mission system (legacy)
│   ├── missions23.js   # Missions & Challenges system (Phase 23)
│   ├── garage.js       # Garage and car selection
│   ├── career.js       # Career dashboard
│   ├── ui.js           # State machine, screen navigation, notifications
│   ├── effects.js      # Visual effects (nitro, smoke, sparks)
│   ├── ai.js           # AI racing opponents
│   ├── gameModes.js    # Game modes system
│   ├── raceSystem.js   # Race system (countdown, checkpoints, results)
│   ├── achievements.js # Achievement system
│   └── missions23ui.js # Missions & Challenges UI
├── assets/
│   ├── models/         # 3D models (empty - procedural placeholders used)
│   ├── textures/       # Textures (empty - procedural colors used)
│   ├── sounds/         # Audio files (empty - Web Audio synthesis used)
│   ├── environment/    # Environment assets (empty)
│   ├── fonts/          # Font files (empty - system fonts used)
│   └── icons/          # App icons (empty)
└── [documentation files]
```

## Completed Phases

| Phase | Name | Status |
|-------|------|--------|
| 01 | Old Project Analysis | COMPLETED |
| 02 | Core Project Architecture | COMPLETED |
| 03 | Main Menu and Navigation | COMPLETED |
| 04 | 3D Game World Foundation | COMPLETED |
| 05 | Racing Tracks and Environments | COMPLETED |
| 06 | Advanced Environment Details | COMPLETED |
| 07 | 3D Car Collection | COMPLETED |
| 08 | Garage and Car Selection | COMPLETED |
| 09 | Car Customization and Upgrades | COMPLETED |
| 10 | Advanced Driving Physics | COMPLETED |
| 11 | Drifting System | COMPLETED |
| 12 | Nitro System | COMPLETED |
| 13 | Camera System | COMPLETED |
| 14 | Racing HUD | COMPLETED |
| 15 | Mobile and Desktop Controls | COMPLETED |
| 16 | Premium Graphics | COMPLETED |
| 17 | Weather and Day/Night | COMPLETED |
| 18 | Visual Effects and Animations | COMPLETED |
| 19 | AI Racing Opponents | COMPLETED |
| 20 | Racing Game Modes | COMPLETED |
| 21 | Advanced Race System | COMPLETED |
| 22 | Career and Player Progression | COMPLETED |
| 23 | Missions & Challenges | COMPLETED |

## Current Development Status

The project is in Phase 23 (Missions & Challenges) — COMPLETED.

The next phase is Phase 24 — Save System and Economy (awaiting CONTINUE authorization).

## How to Continue Using Another AI Platform

### Option 1: Continue with Another AI Coding Assistant

1. Copy the entire `EXTREME-DRIVE-3D-NEW` folder to your new development environment
2. Share the folder contents with the new AI assistant
3. Reference the following files for context:
   - DEVELOPMENT_ROADMAP.md - 30-phase plan
   - PHASES_AND_TASKS.md - Detailed task checklist
   - TECHNICAL_DOCUMENTATION.md - Architecture reference
   - config.js - Central game data
4. Tell the assistant: "Continue from Phase 24 — Save System and Economy"
5. The assistant should follow the same modular coding conventions

### Option 2: Continue Manually in an IDE

1. Open the folder in VS Code, WebStorm, or any code editor
2. Start a local HTTP server: `python -m http.server 8000`
3. Open `http://localhost:8000` in your browser
4. Follow DEVELOPMENT_ROADMAP.md for the next phases
5. Update PROGRESS_TRACKER.md after completing each phase

### Option 3: Continue with a Human Developer

1. Provide the developer with the full project folder
2. Share the documentation files (especially TECHNICAL_DOCUMENTATION.md and DEVELOPMENT_ROADMAP.md)
3. The developer can continue implementing phases 24-30
4. All code is vanilla JavaScript — no framework lock-in

## Important Technical Information

### Coding Conventions
- Variables: camelCase
- Functions: camelCase
- Constants: UPPER_CASE
- All modules use IIFE pattern: `const Module = (function() { ... })();`
- LocalStorage keys: prefixed with `extremeDrive3D_`
- Babylon.js objects created with `new BABYLON.*`
- Comments: `//` for single-line, `/* */` for blocks
- All modules are self-contained IIFE patterns

### Dependencies
- **Babylon.js**: Local copy at `vendor/babylonjs/babylon.js` (version 6.49.0, SHA-256: cde237d73d415597e1dd9a2d7d0d983d1be2eaa194cd26776301caf0b6b4084d)
- **No npm packages required** for core gameplay
- **No external APIs**
- **No external assets required** (all procedural)

### Running Locally
```bash
# Python
python -m http.server 8000

# Node.js
npx http-server

# Then open http://localhost:8000 in browser
```

### Building for Production
- HTML5: Deploy to any static host (Netlify, GitHub Pages, Vercel)
- Android: Use Capacitor (`npm install @capacitor/core @capacitor/cli`)

### Offline Play
- All core gameplay works offline
- Babylon.js loaded from local vendor
- LocalStorage for save data
- PWA manifest for "Add to Home Screen"

## Files to Preserve

Do not delete or modify these files without understanding their purpose:
- config.js — All game data is defined here
- save.js — Save system logic
- main.js — Game bootstrap and loop
- All js/ files — Core game systems
- All css/ files — Styling
- index.html — Entry point
- manifest.json — PWA configuration

## Where to Get Help

- Check DEVELOPMENT_ROADMAP.md for phase requirements
- Check TECHNICAL_DOCUMENTATION.md for architecture details
- Check PENDING_TASKS.md for remaining work
- Check MISSING_ASSETS.md for assets that need to be acquired

## Final Notes

The project has been designed for seamless continuation. All code is vanilla JavaScript with no framework dependencies. The Babylon.js engine is the only external dependency, and a verified local copy is included in the vendor directory. The project structure follows standard web development practices and should be immediately familiar to any JavaScript developer.

Phase 23 (Missions & Challenges) is complete. The project is ready for Phase 24 (Save System and Economy) when authorized.