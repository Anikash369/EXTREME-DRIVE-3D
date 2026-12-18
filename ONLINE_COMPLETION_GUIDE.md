# ONLINE COMPLETION GUIDE - EXTREME DRIVE 3D

This guide explains what tasks require internet access and what to do when you connect to the internet.

## Tasks Requiring Internet

### 1. Download Babylon.js Locally
- **Current**: Loaded from vendor/babylonjs/babylon.js (already done)
- **Required for**: Full offline play without CDN dependency
- **Action**: Already completed - local copy verified at vendor/babylonjs/babylon.js

### 2. Download 3D Models
- **Current**: Procedural vehicle models using Babylon.js primitives
- **Required for**: High-quality car models (GLB/GLTF format)
- **Action**: Source or create legally usable 3D car models, place in assets/models/

### 3. Download Textures
- **Current**: Procedural colors only
- **Required for**: Environment textures, car paint textures, road textures
- **Action**: Download or create textures, place in assets/textures/

### 4. Download Audio Files
- **Current**: Web Audio procedural synthesis
- **Required for**: Recorded engine sounds, tire screech, collisions, music
- **Action**: Create or source audio files, place in assets/sounds/

### 5. Download Custom Fonts
- **Current**: System fonts (Segoe UI, Roboto, etc.)
- **Required for**: Custom game typography
- **Action**: Download font files, place in assets/fonts/

### 6. Node.js Dependencies (for Android build)
- **Current**: None required for HTML5
- **Required for**: Capacitor Android project, APK building
- **Action**: Install Node.js, npm, Capacitor, Android Studio

### 7. Deployment
- **Current**: Local development only
- **Required for**: Netlify, GitHub Pages, Vercel deployment
- **Action**: Connect repository, configure deployment

## Libraries Needing Installation

| Library | Purpose | Install Command |
|---------|---------|-----------------|
| Babylon.js | 3D engine | Download from babylonjs.com |
| @capacitor/core | Android bridge | `npm install @capacitor/core` |
| @capacitor/cli | Capacitor CLI | `npm install -g @capacitor/cli` |
| @capacitor/android | Android platform | `npm install @capacitor/android` |
| Node.js | Build tool | https://nodejs.org/ |

## Assets Needing Download

| Asset Type | Format | Location |
|------------|--------|----------|
| Car models | GLB/GLTF | assets/models/ |
| Environment models | GLB/GLTF | assets/models/ |
| Textures | PNG/JPG | assets/textures/ |
| Audio | MP3/WAV/OGG | assets/sounds/ |
| Fonts | TTF/WOFF | assets/fonts/ |
| App icons | PNG | assets/icons/ |

## Features Needing Online Development

When internet access becomes available, the project should be ready for:

1. High-fidelity 3D car models (replacing procedural)
2. Environment detail models (buildings, trees, barriers)
3. Recorded audio (engine, SFX, music)
4. Custom fonts
5. Online leaderboards
6. Multiplayer racing
7. Cloud save sync
8. In-game store / purchases

## What to Do Next

1. Connect to the internet
2. Download Babylon.js locally (already done)
3. Install Node.js and npm
4. Install Capacitor for Android development
5. Source or create 3D models, textures, and audio
6. Continue with Phase 24 (Save System and Economy)
7. Work through remaining phases 24-30

## Note

The project is fully functional offline for all core gameplay. Internet is only required for:
- Initial Babylon.js download (already done)
- High-fidelity asset acquisition
- Android APK building
- Deployment to hosting services