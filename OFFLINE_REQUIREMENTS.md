# OFFLINE REQUIREMENTS - EXTREME DRIVE 3D

## Offline-First Development Principles

1. No internet access assumed
2. No external APIs or servers
3. No repeated internet requests
4. All assets local or procedurally generated
5. Core gameplay fully playable offline

## Offline Capabilities

| Feature | Offline Status | Notes |
|---------|---------------|-------|
| Core gameplay | ✅ Fully offline | All logic, physics, rendering local |
| Vehicle physics | ✅ Fully offline | Procedural calculations |
| Audio | ✅ Fully offline | Web Audio procedural synthesis |
| Graphics | ✅ Fully offline | Babylon.js rendering, procedural materials |
| Save system | ✅ Fully offline | LocalStorage |
| Menus/UI | ✅ Fully offline | HTML/CSS/JS local |
| Car selection | ✅ Fully offline | All vehicle data in config.js |
| Career progression | ✅ Fully offline | XP, levels, coins stored locally |
| Missions | ✅ Fully offline | Mission definitions in missions.js |
| Graphics settings | ✅ Fully offline | Local presets |
| Controls | ✅ Fully offline | Keyboard + touch local |

## Requirements for Future Online Development

When internet access becomes available, the following can be added:

1. **Babylon.js local copy** - Currently loaded from CDN. For full offline, download babylon.js locally.
2. **3D Models** - Replace procedural vehicles with GLB/GLTF models
3. **Textures** - Add high-quality textures for environments
4. **Audio Files** - Replace procedural sounds with recorded audio
5. **Fonts** - Add custom web fonts
6. **Online Features** - Leaderboards, multiplayer, cloud saves

## Missing Dependencies for Offline

| Dependency | Status | Alternative |
|------------|--------|-------------|
| Babylon.js | ✅ Local copy (vendor) | `vendor/babylonjs/babylon.js` (SHA-256: cde237d73d415597e1dd9a2d7d0d983d1be2eaa194cd26776301caf0b6b4084d) |
| 3D car models | Missing | Procedural placeholders |
| Environment models | Missing | Procedural placeholders |
| Audio files | Missing | Web Audio synthesis |
| Custom fonts | Missing | System fonts |

## Offline Caching

- Service Worker (`sw.js`) from original project can be adapted
- PWA manifest included for "Add to Home Screen"
- All core files are static and cacheable
