# DEPENDENCY LIST - EXTREME DRIVE 3D

This document lists all libraries, frameworks, and dependencies used in the project.

## Required Libraries

| Library | Version | Purpose | Status | Source |
|---------|---------|---------|--------|--------|
| Babylon.js | 6.49.0 | 3D game engine, WebGL rendering | ✅ Local copy (vendor) | `vendor/babylonjs/babylon.js` |

## Installed Libraries

None installed via npm. All code is vanilla JavaScript ES6+.

## Missing Libraries (for Future Development)

| Library | Version | Purpose | Installation | Notes |
|---------|---------|---------|-------------|-------|
| Babylon.js | Local copy | Offline 3D engine | Download from babylonjs.com | Currently CDN-only |
| @capacitor/core | Latest | Android bridge | `npm install @capacitor/core` | For Android APK |
| @capacitor/cli | Latest | Capacitor CLI | `npm install -g @capacitor/cli` | For Android project |
| @capacitor/android | Latest | Android platform | `npm install @capacitor/android` | For Android build |
| Node.js | LTS | Build tool | https://nodejs.org/ | Required for Capacitor |
| npm | Bundled with Node | Package manager | Included with Node | Required for dependency management |

## Version Requirements

- **Babylon.js**: 6.49.0 (verified in node_modules/babylonjs/package.json)
- **Node.js**: 18.x LTS or higher (for Android build)
- **npm**: 9.x or higher (bundled with Node.js)
- **Capacitor**: 6.x or higher (for Android)
- **Android Studio**: Latest (for APK building)

## Installation Instructions

### For HTML5 Development (No Installation Required)

1. Open the project folder in any code editor
2. Start a local HTTP server: `python -m http.server 8000`
3. Open `http://localhost:8000` in your browser
4. Babylon.js loads automatically from local vendor

### For Full Offline Development

1. Download Babylon.js from https://www.babylonjs.com/download/
2. Place `babylon.js` or `babylon.max.js` in the project root
3. Update `index.html` to reference the local file:
   ```html
   <script src="babylon.js"></script>
   ```

### For Android Development

1. Install Node.js from https://nodejs.org/
2. Install Capacitor globally:
   ```bash
   npm install -g @capacitor/core @capacitor/cli
   ```
3. Initialize Capacitor in the project folder:
   ```bash
   npx cap init
   ```
4. Add Android platform:
   ```bash
   npx cap add android
   ```
4. Install Android Studio from https://developer.android.com/studio
5. Build APK using Android Studio or Capacitor commands

## No External Dependencies for Core Gameplay

The following are NOT required for core gameplay:
- No npm packages
- No external APIs
- No external servers
- No external assets (all procedural)
- No build tools (for HTML5)

## Dependency Manifest

A package.json file is not included because no npm packages are required for the HTML5 version. If Android development is pursued, a package.json will be generated during Capacitor initialization.