# BUILD INSTRUCTIONS - EXTREME DRIVE 3D

## How to Open the Project

1. Create a folder named `EXTREME-DRIVE-3D-NEW` or use the existing folder
2. Copy all project files into the folder (or download from the original source)
3. Open the folder in a code editor (VS Code, WebStorm, etc.)

### Opening in VS Code
1. Install VS Code from https://code.visualstudio.com/
2. Open the folder in VS Code
3. Install the Live Server extension (if not already installed)

### Opening in WebStorm
1. Install WebStorm from https://www.jetbrains.com/webstorm/
2. Open the folder in WebStorm
3. Use the built-in preview server

## How to Install Dependencies

### For HTML5 Development (No Installation Required)

1. Python is recommended (comes pre-installed on most systems)
2. No npm packages required for core gameplay
3. Babylon.js loads from local vendor (`vendor/babylonjs/babylon.js`)

### For Full Offline Development

```bash
1. Install Node.js from https://nodejs.org/
2. Verify: node -v && npm -v
3. Install any needed dependencies:
   npm install
```

### For Android Development

```bash
1. Install Node.js from https://nodejs.org/
2. Install Capacitor globally:
   npm install -g @capacitor/core @capacitor/cli
3. Initialize Capacitor in project folder:
   npx cap init "EXTREME DRIVE 3D" "com.extramed.drive3d"
4. Add Android platform:
   npx cap add android
5. Install Android Studio from https://developer.android.com/studio
6. Open the Android project in Android Studio
7. Build the APK
```

## How to Run Locally

### Option 1: Python HTTP Server (Recommended)

```bash
1. Open terminal/command prompt
2. Navigate to EXTREME-DRIVE-3D-NEW folder:
   cd path/to/EXTREME-DRIVE-3D-NEW
3. Start Python HTTP server:
   Python 3: python -m http.server 8000
   Python 2: python -m SimpleHTTPServer 8000
4. Open Chrome and go to: http://localhost:8000
5. The game will load. Rotate to landscape mode if prompted.
```

### Option 2: Node.js

```bash
1. Install http-server globally:
   npm install -g http-server
2. Navigate to EXTREME-DRIVE-3D-NEW folder:
   cd path/to/EXTREME-DRIVE-3D-NEW
3. Run: http-server
4. Open the URL shown (typically http://127.0.0.1:8080)
```

### Option 3: VS Code Live Server

1. Open EXTREME-DRIVE-3D-NEW folder in VS Code
2. Right-click index.html and select "Open with Live Server"
3. The game opens at http://127.0.0.1:5500

## How to Build HTML5

1. Ensure all JS and CSS files are in place
2. Verify Babylon.js is included (local vendor/babylonjs/babylon.js)
3. Ensure index.html references all scripts correctly
4. Run locally first to confirm everything works
5. For deployment:
   - **Netlify**: Drag the EXTREME-DRIVE-3D-NEW folder onto netlify.app
   - **GitHub Pages**: Push to GitHub repo, go to Settings → Pages
   - **Vercel**: Install Vercel CLI (`npm i -g vercel`), run `vercel`

### Netlify Deployment
1. Go to https://www.netlify.com/
2. Drag the EXTREME-DRIVE-3D-NEW folder onto netlify.app
3. Or connect your GitHub repository for auto-deploys
4. The site will be live at a `.netlify.app` URL

### Vercel Deployment
1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` in your project folder
3. Follow the prompts for deployment

### GitHub Pages Deployment
1. Push your EXTREME-DRIVE-3D-NEW folder to a GitHub repository
2. Go to repository Settings → Pages
3. Source: main branch / /(root) folder
4. Click Save — your site is published at https://<username>.github.io/<repo>/

## How to Prepare Android

1. Install Node.js from https://nodejs.org/
2. Install Capacitor:
   ```bash
   npm install @capacitor/core @capacitor/cli
   ```
3. Initialize Capacitor:
   ```bash
   npx cap init
   ```
4. Add Android platform:
   ```bash
   npx cap add android
   ```
5. Open in Android Studio:
   ```bash
   npx cap open android
   ```
6. Build APK using Android Studio → Build → Build Bundle(s) / APK(s)

## APK Build Instructions

### If Android Studio is Available

1. Open the Android project in Android Studio (opened via Capacitor)
2. Connect an Android device or create an AVD (Android Virtual Device)
3. Select "Build" → "Build APK(s)"
4. Find the generated APK in `app/build/outputs/apk/debug/`

### If Only Command Line Available

```bash
1. npx cap build android
2. Find the APK at: platforms/android/app/build/outputs/apk/debug/app-debug.apk
```

### Alternative: Use Android SDK Build Tools

1. Ensure `ANDROID_HOME` environment variable is set
2. Install build tools: `sdkmanager "build-tools;33.0.0"`
3. Build: `cd android && ./gradlew assembleDebug`

## Offline Caching (Service Worker)

The game includes a Service Worker setup for offline play. When deploying:

1. Ensure the Service Worker can cache all assets
2. For Netlify/Vercel: The service worker may need configuration
3. First-time load requires internet (to cache files)
4. After caching: Fully playable offline from "Add to Home Screen"

## Service Worker Note

The original project had `sw.js` for service worker caching. In this new project:
- Service Worker not yet included in Phase 01-02
- Can be added in Phase 24 (HTML5 Browser Release)
- Required for offline caching and PWA "Add to Home Screen"
- Loads HTML, CSS, JS, and game data from cache after first load

## Deployment Checklist

- [ ] All JS files in js/ folder
- [ ] All CSS files in css/ folder
- [ ] index.html is the entry point
- [ ] manifest.json is present
- [ ] config.js has all game data
- [ ] Babylon.js is included (local vendor/babylonjs/babylon.js)
- [ ] Local HTTP server works before deployment
- [ ] Game plays correctly in browser
- [ ] Mobile browser tested (landscape mode)
- [ ] All controls work (keyboard + touch)

## Key Files for Deployment

| File | Purpose |
|------|---------|
| index.html | Entry point |
| manifest.json | PWA manifest |
| vendor/babylonjs/babylon.js | Babylon.js engine (local) |
| js/main.js | Game bootstrap |
| js/*.js | All game systems |
| css/*.css | All styles |
| assets/ | Game assets (empty - procedural) |

## Troubleshooting

**Game won't start / blank screen:**
- Ensure you're using a local HTTP server (not file:// protocol)
- Check browser console for errors
- Verify Babylon.js loaded correctly

**Controls not responding:**
- Ensure game has focus
- Check browser console for errors
- Touch events require HTTPS or localhost

**Mobile browser issues:**
- Use landscape mode
- Ensure touch-action: none in CSS
- Check viewport meta tag

**Graphics not rendering:**
- Verify WebGL support
- Check Babylon.js loaded (window.BABYLON)
- Try lower graphics preset

**Save system not working:**
- Check localStorage availability
- Verify storage quota not exceeded
- Check browser privacy settings