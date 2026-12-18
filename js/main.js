// ============================================================================
// EXTREME DRIVE 3D - MAIN
// Game bootstrap, main loop, and system integration
// Coordinates all subsystems: physics, vehicle, camera, controls, UI, audio
// ============================================================================

const Main = (function() {

  // State
  let isInitialized = false;
  let isGameRunning = false;
  let isPaused = false;
  let currentScreen = 'main-menu';
  let gameMode = null; // 'quick-race', 'career', 'time-trial', 'free-drive'
  let selectedVehicleId = null;
  let selectedTrackId = null;

  // Systems
  let vehicle = null;
  let world = null;
  let camera = null;
  let controls = null;
  let physics = null;
  let audio = null;
  let traffic = null;
  let weather = null;
  let ui = null;
  let effects = null;
  let ai = null;
  let gameModes = null;
  let raceSystem = null;

  // Phase 25: Performance optimization systems
  let objectPool = null;
  let memoryManager = null;
  let lodSystem = null;

  // Game timing
  let raceStartTime = 0;
  let raceElapsed = 0;
  let raceFinished = false;
  let racePosition = 1;
  let currentLap = 1;
  let totalLaps = 3;
  let trackBounds = { minX: -15, maxX: 15, length: 2000 };

  // Initialize the game
  function init() {
    if (isInitialized) return;

    console.log("[Main] Initializing EXTREME DRIVE 3D...");

    // Get canvas element
    const canvas = document.getElementById('game-canvas');
    if (!canvas) {
      console.error("[Main] Game canvas not found");
      return;
    }

    // Initialize engine
    if (!Engine.init(canvas, {
      antialias: true,
      clearColor: [0.1, 0.15, 0.2, 1.0]
    })) {
      console.error("[Main] Engine initialization failed");
      return;
    }

    // Initialize subsystems in dependency order
    audio = Audio || null;
    physics = Physics || null;
    world = World || null;
    vehicle = Vehicle || null;
    camera = Camera || null;
    controls = Controls || null;
    traffic = Traffic || null;
    weather = Weather || null;
    ui = UI || null;

    // Initialize UI system
    if (ui && typeof ui.init === 'function') {
      ui.init();
    }

    // Initialize audio
    if (audio && typeof audio.init === 'function') {
      audio.init();
    }

    // Initialize effects
    if (Effects && typeof Effects.init === 'function') {
      effects = Effects;
      effects.init(Engine.getScene());
    }

    // Initialize AI racing
    if (AIRacing && typeof AIRacing.init === 'function') {
      ai = AIRacing;
      // AI will be initialized when race starts with track config
    }

    // Initialize game modes
    if (GameModes && typeof GameModes.init === 'function') {
      gameModes = GameModes;
      gameModes.init();
    }

    // Initialize race system
    if (RaceSystem && typeof RaceSystem.init === 'function') {
      raceSystem = RaceSystem;
    }

    // Initialize missions23
    if (Missions23 && typeof Missions23.init === 'function') {
      Missions23.init();
    }

    // Initialize missions23 UI
    if (Missions23UI && typeof Missions23UI.init === 'function') {
      Missions23UI.init();
    }

    // Phase 25: Initialize performance optimization systems
    objectPool = ObjectPool || null;
    memoryManager = MemoryManager || null;
    lodSystem = LODSystem || null;

    if (objectPool && typeof objectPool.init === 'function') {
      objectPool.init();
    }
    if (memoryManager && typeof memoryManager.init === 'function') {
      memoryManager.init();
    }
    if (lodSystem && typeof lodSystem.init === 'function') {
      lodSystem.init(Engine.getScene(), function() {
        return vehicle && vehicle.position ? vehicle.position : null;
      });
    }

    // Phase 25: Apply graphics settings from SaveManager (Phase 24 persistence)
    if (Graphics && typeof Graphics.init === 'function') {
      Graphics.init();
    }

    // Set up render callback
    Engine.setRenderCallback(gameLoop);

    isInitialized = true;
    console.log("[Main] Initialization complete");
  }

  // Main game loop
  function gameLoop(deltaTime) {
    if (!isInitialized) return;

    // Update UI if active
    if (ui && typeof ui.update === 'function') {
      ui.update(deltaTime);
    }

    // Phase 25: Update LOD system each frame
    if (lodSystem && typeof lodSystem.update === 'function') {
      lodSystem.update();
    }

    // Only update game world when playing
    if (isGameRunning && !isPaused) {
      updateGame(deltaTime);
    }

    // Phase 25: FPS tracking for adaptive quality
    if (Engine && typeof Engine.getFPS === 'function' && memoryManager &&
        typeof memoryManager.recordFPS === 'function') {
      memoryManager.recordFPS(Engine.getFPS());
    }
  }

  // Update game logic
  function updateGame(deltaTime) {
    // Update controls input
    if (controls && typeof controls.update === 'function') {
      controls.update(deltaTime);
    }

    // Update physics
    if (physics && typeof physics.update === 'function' && vehicle) {
      physics.update(vehicle, controls, deltaTime);
    }

    // Update vehicle
    if (vehicle && typeof vehicle.update === 'function') {
      vehicle.update(deltaTime);
    }

    // Update camera
    if (camera && typeof camera.update === 'function' && vehicle) {
      camera.update(vehicle, deltaTime);
    }

    // Update world/traffic
    if (world && typeof world.update === 'function') {
      world.update(deltaTime);
    }
    if (traffic && typeof traffic.update === 'function') {
      traffic.update(deltaTime);
    }

    // Update effects
    if (effects && typeof effects.update === 'function') {
      effects.update(deltaTime);
    }

    // Update AI opponents
    if (ai && typeof ai.update === 'function') {
      ai.update(deltaTime);
    }

    // Update race system
    if (raceSystem && typeof raceSystem.update === 'function') {
      raceSystem.update(deltaTime, vehicle, ai ? ai.getAllOpponents() : []);
    }

    // Update missions23 with gameplay data
    if (Missions23 && typeof Missions23.updateMissionProgress === 'function') {
      // Update drift missions
      if (vehicle && vehicle.isDrifting) {
        Missions23.updateMissionProgress('driftStarted', 1, { driftsCompleted: 1 });
        Missions23.updateMissionProgress('driftsCompleted', 1, { driftsCompleted: 1 });
      }

      // Update nitro missions
      if (vehicle && vehicle.isNitroActive) {
        Missions23.updateMissionProgress('nitroUsed', 1, { nitroUsed: 1 });
      }

      // Update speed missions
      if (vehicle) {
        const maxSpeed = Math.floor(vehicle.getSpeed ? vehicle.getSpeed() : 0);
        if (maxSpeed >= 150) {
          Missions23.updateMissionProgress('speed_reached', 150, { maxSpeed });
        }
        if (maxSpeed >= 250) {
          Missions23.updateMissionProgress('speed_reached', 250, { maxSpeed });
        }
        // Sustained speed
        if (maxSpeed >= 200) {
          Missions23.updateMissionProgress('speed_sustained', 10, { sustainedSpeedTime: 10 });
        }
      }

      // Update distance driven
      if (vehicle && vehicle.position && vehicle.prevPosition) {
        const distance = Math.sqrt(
          Math.pow(vehicle.position.x - vehicle.prevPosition.x, 2) +
          Math.pow(vehicle.position.z - vehicle.prevPosition.z, 2)
        );
        if (distance > 0) {
          Missions23.updateMissionProgress('distance_driven', distance, { distanceDriven: distance });
          Missions23.updateMissionProgress('distance_driven', distance, { distanceDriven: distance });
        }
      }

      // Update drift distance
      if (vehicle && vehicle.isDrifting) {
        Missions23.updateMissionProgress('distance_drifted', 1, { distanceDrifted: 1 });
        Missions23.updateMissionProgress('driftsCompleted', 1, { driftsCompleted: 1 });
      }
    }

    // Check drift achievements
    if (vehicle && vehicle.isDrifting && Achievements && typeof Achievements.checkAchievement === 'function') {
      const driftAchievement = Achievements.checkAchievement("driftStarted", 1, { driftsCompleted: 1 });
      if (driftAchievement) {
        console.log("[Achievements] Drift achievement earned:", driftAchievement.name);
      }
      const driftFiveAchievement = Achievements.checkAchievement("driftsCompleted", 5, { driftsCompleted: 5 });
      if (driftFiveAchievement) {
        console.log("[Achievements] Drift 5 achievement earned:", driftFiveAchievement.name);
      }
      const driftFiftyAchievement = Achievements.checkAchievement("driftsCompleted", 50, { driftsCompleted: 50 });
      if (driftFiftyAchievement) {
        console.log("[Achievements] Drift 50 achievement earned:", driftFiftyAchievement.name);
      }
    }

    // Check nitro achievements during gameplay
    if (vehicle && vehicle.isNitroActive && Achievements && typeof Achievements.checkAchievement === 'function') {
      const nitroAchievement = Achievements.checkAchievement("nitroUsed", 5, { nitroUsed: 1 });
      if (nitroAchievement) {
        console.log("[Achievements] Nitro 5 achievement earned:", nitroAchievement.name);
      }
      const nitroHundredAchievement = Achievements.checkAchievement("nitroUsed", 100, { nitroUsed: 1 });
      if (nitroHundredAchievement) {
        console.log("[Achievements] Nitro 100 achievement earned:", nitroHundredAchievement.name);
      }
    }

    // Check speed achievements
    if (vehicle && Achievements && typeof Achievements.checkAchievement === 'function') {
      const maxSpeed = Math.floor(vehicle.getSpeed ? vehicle.getSpeed() : 0);
      if (maxSpeed >= 50) {
        const speedFiftyAchievement = Achievements.checkAchievement("speedAchieved", 50, { maxSpeed });
        if (speedFiftyAchievement) {
          console.log("[Achievements] Speed 50 achievement earned:", speedFiftyAchievement.name);
        }
      }
      if (maxSpeed >= 100) {
        const speedHundredAchievement = Achievements.checkAchievement("speedAchieved", 100, { maxSpeed });
        if (speedHundredAchievement) {
          console.log("[Achievements] Speed 100 achievement earned:", speedHundredAchievement.name);
        }
      }
    }

    // Calculate player race position
    updateRacePosition(deltaTime);

    // Update HUD
    updateHUD(deltaTime);
  }

  // Calculate player race position relative to AI opponents
  function updateRacePosition(deltaTime) {
    if (!ai || !vehicle) return;

    const playerZ = vehicle.position?.z || 0;
    const playerLap = currentLap || 1;
    const trackLength = trackBounds?.length || 2000;

    const playerProgress = (playerLap - 1) * trackLength + playerZ;

    let position = 1;
    if (typeof ai.getAllOpponents === 'function') {
      const opponents = ai.getAllOpponents();
      opponents.forEach(opp => {
        if (opp && opp.position && opp.lap) {
          const oppProgress = (opp.lap - 1) * trackLength + opp.position.z;
          if (oppProgress > playerProgress) {
            position++;
          }
        }
      });
    }

    racePosition = position;
  }

  // Update HUD display
  function updateHUD(deltaTime) {
    const speedEl = document.getElementById('hud-speed');
    const gearEl = document.getElementById('hud-gear');
    const nitroEl = document.getElementById('hud-nitro-bar');
    const positionEl = document.getElementById('hud-position');
    const lapEl = document.getElementById('hud-lap');
    const timerEl = document.getElementById('hud-timer');
    const minimapEl = document.getElementById('hud-minimap');

    if (vehicle && speedEl) {
      const speed = vehicle.getSpeed ? vehicle.getSpeed() : 0;
      speedEl.textContent = Math.floor(speed);
    }
    if (gearEl) {
      gearEl.textContent = vehicle && vehicle.getGear ? vehicle.getGear() : 'N';
    }
    if (vehicle && nitroEl && vehicle.getNitro) {
      const nitroPct = Math.floor((vehicle.getNitro() / EXTREME_DRIVE_CONFIG.nitro.maxCapacity) * 100);
      nitroEl.style.width = nitroPct + '%';

      // Add low nitro warning
      if (nitroPct < 20) {
        nitroEl.classList.add('low');
      } else {
        nitroEl.classList.remove('low');
      }
    }
    if (positionEl) {
      positionEl.textContent = racePosition + (racePosition === 1 ? 'st' : racePosition === 2 ? 'nd' : racePosition === 3 ? 'rd' : 'th');
    }
    if (lapEl) {
      // Get lap info from race system
      if (raceSystem && typeof raceSystem.getLapInfo === 'function') {
        const lapInfo = raceSystem.getLapInfo();
        currentLap = lapInfo.currentLap;
        totalLaps = lapInfo.totalLaps;

        if (gameMode === 'time-trial') {
          lapEl.textContent = `LAP ${currentLap}/3`;
        } else {
          lapEl.textContent = `LAP ${currentLap}/${totalLaps}`;
        }

        // Show lap progress bar (could be added to HUD)
        lapEl.title = `Progress: ${Math.floor(lapInfo.lapProgress * 100)}%`;
      } else {
        // Fallback
        if (gameMode === 'time-trial') {
          lapEl.textContent = `LAP ${currentLap}/3`;
        } else {
          lapEl.textContent = `LAP ${currentLap}/${totalLaps}`;
        }
      }
    }
    if (timerEl) {
      // Show countdown during countdown phase
      if (raceSystem && typeof raceSystem.getCountdown === 'function') {
        const countdown = raceSystem.getCountdown();
        if (countdown !== null) {
          timerEl.textContent = countdown === 0 ? 'GO!' : countdown.toString();
          timerEl.style.fontSize = '48px';
          timerEl.style.color = countdown === 0 ? '#00ff00' : '#ffcc00';
          return; // Skip normal timer during countdown
        } else {
          timerEl.style.fontSize = '24px';
          timerEl.style.color = '#00d2ff';
        }
      }

      // Normal race timer
      if (raceStartTime > 0) {
        const elapsed = Date.now() - raceStartTime;
        const minutes = Math.floor(elapsed / 60000);
        const seconds = Math.floor((elapsed % 60000) / 1000);
        const ms = Math.floor((elapsed % 1000) / 10);
        timerEl.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;

        // Time trial: show best time
        if (gameMode === 'time-trial' && gameModes && typeof gameModes.getModeData === 'function') {
          const modeData = gameModes.getModeData();
          if (modeData.timeTrial && modeData.timeTrial.bestTime) {
            const best = modeData.timeTrial.bestTime;
            const bestMinutes = Math.floor(best / 60000);
            const bestSeconds = Math.floor((best % 60000) / 1000);
            const bestMs = Math.floor((best % 1000) / 10);
            timerEl.title = `Best: ${bestMinutes}:${bestSeconds.toString().padStart(2, '0')}.${bestMs.toString().padStart(2, '0')}`;
          }
        }
      } else if (raceSystem && raceSystem.getRaceState && raceSystem.getRaceState().phase === 'countdown') {
        // Race hasn't started yet, show ready
        timerEl.textContent = 'READY';
      }
    }

    // Update minimap (basic position indicator)
    if (minimapEl && vehicle) {
      // Simple position dot on minimap
      const posX = (vehicle.position.x / 200) + 80; // Scale to minimap
      const posY = (vehicle.position.z / 200) + 80;
      minimapEl.style.background = 'rgba(0,0,0,0.6)';
      minimapEl.innerHTML = `<div style="position:absolute; left:${posX}px; top:${posY}px; width:10px; height:10px; background:#00d2ff; border-radius:50%; transform:translate(-50%,-50%);"></div>`;

      // Add AI opponent dots
      if (ai && typeof ai.getAllOpponents === 'function') {
        const opponents = ai.getAllOpponents();
        opponents.forEach(opp => {
          if (opp.mesh && opp.position) {
            const oppX = (opp.position.x / 200) + 80;
            const oppY = (opp.position.z / 200) + 80;
            minimapEl.innerHTML += `<div style="position:absolute; left:${oppX}px; top:${oppY}px; width:8px; height:8px; background:#e74c3c; border-radius:50%; transform:translate(-50%,-50%);"></div>`;
          }
        });
      }
    }

    // Update position text (player position among all racers)
    if (positionEl) {
      positionEl.textContent = racePosition + (racePosition === 1 ? 'st' : racePosition === 2 ? 'nd' : racePosition === 3 ? 'rd' : 'th');
    }
  }

  // Start a race/game session
  function startRace(mode, vehicleId, trackId) {
    if (!isInitialized) {
      console.warn("[Main] Engine not initialized");
      return false;
    }

    // Provide defaults if not specified
    if (!vehicleId) {
      vehicleId = SaveManager.load().vehicles.selected || 'falcon-gt';
    }
    if (!trackId) {
      // Default to first unlocked track
      trackId = EXTREME_DRIVE_CONFIG.tracks[0]?.id || 'dubai-city';
    }

    // Validate mode
    if (!gameModes || !gameModes.isModeUnlocked(mode)) {
      console.warn("[Main] Game mode not unlocked:", mode);
      return false;
    }

    gameMode = mode;
    selectedVehicleId = vehicleId;
    selectedTrackId = trackId;

    // Start the game mode
    gameModes.startMode(mode, { trackId, vehicleId });

    const modeConfig = gameModes.getModeConfig(mode);

    // Get track config
    const track = EXTREME_DRIVE_CONFIG.tracks.find(t => t.id === trackId);
    if (track) {
      totalLaps = modeConfig.laps === 'track_default' ? track.laps : (modeConfig.laps || 3);
      trackBounds = {
        minX: -15,
        maxX: 15,
        length: track.length || 2000
      };
    } else {
      totalLaps = modeConfig.laps || 3;
      trackBounds = { minX: -15, maxX: 15, length: 2000 };
    }

    // Initialize world
    if (world && typeof world.init === 'function') {
      world.init(trackId);
    }

    // Initialize vehicle
    if (vehicle && typeof vehicle.init === 'function') {
      vehicle.init(vehicleId);
    }

    // Initialize camera
    if (camera && typeof camera.init === 'function') {
      camera.init();
    }

    // Initialize controls
    if (controls && typeof controls.init === 'function') {
      controls.init();
    }

    // Initialize traffic (if traffic racing mode)
    if (traffic && typeof traffic.init === 'function') {
      traffic.init(world);
      if (mode === 'traffic-racing') {
        traffic.setDensity('high');
      }
    }

    // Initialize weather
    if (weather && typeof weather.init === 'function') {
      weather.init(track ? track.weather : 'sunny');
    }

    // Initialize AI racing opponents
    if (ai && typeof ai.init === 'function') {
      ai.init(Engine.getScene(), {
        minX: -15,
        maxX: 15,
        length: track ? track.length : 2000
      });

      // Spawn AI opponents based on game mode
      const aiCount = modeConfig.requiresOpponents ? (modeConfig.maxOpponents || 5) : 0;
      if (aiCount > 0) {
        ai.spawnOpponents(aiCount, trackId);
      }
    }

    // Initialize race system
    if (raceSystem && typeof raceSystem.init === 'function') {
      raceSystem.init(track ? track.length : 2000, totalLaps);
    }

    // Race timing - start countdown
    raceStartTime = 0; // Will be set when countdown finishes
    raceElapsed = 0;
    raceFinished = false;
    // racePosition will be calculated from AI positions
    currentLap = 1;

    // Show HUD, hide menus
    const hud = document.getElementById('hud');
    const canvas = document.getElementById('game-canvas');
    if (hud) hud.style.display = 'block';
    if (canvas) canvas.style.display = 'block';

    // Hide all UI screens
    hideAllScreens();

    // Start race countdown
    if (raceSystem && typeof raceSystem.startCountdown === 'function') {
      raceSystem.startCountdown();
    }

    isGameRunning = true;
    isPaused = false;

    console.log("[Main] Race started:", mode, vehicleId, trackId);
    return true;
  }

  // Pause the game
  function pauseGame() {
    if (!isGameRunning || isPaused) return;
    isPaused = true;
    const pauseMenu = document.getElementById('pause-menu');
    if (pauseMenu) pauseMenu.style.display = 'block';
  }

  // Resume the game
  function resumeGame() {
    if (!isPaused) return;
    isPaused = false;
    const pauseMenu = document.getElementById('pause-menu');
    if (pauseMenu) pauseMenu.style.display = 'none';
  }

  // Exit game and return to menu
  function exitGame() {
    isGameRunning = false;
    isPaused = false;

    // End current game mode
    if (gameModes && typeof gameModes.endMode === 'function') {
      gameModes.endMode();
    }

    const hud = document.getElementById('hud');
    const canvas = document.getElementById('game-canvas');
    const pauseMenu = document.getElementById('pause-menu');
    const results = document.getElementById('race-results');

    if (hud) hud.style.display = 'none';
    if (canvas) canvas.style.display = 'none';
    if (pauseMenu) pauseMenu.style.display = 'none';
    if (results) results.style.display = 'none';

    // Dispose AI opponents
    if (ai && typeof ai.dispose === 'function') {
      ai.dispose();
    }

    // Dispose effects
    if (effects && typeof effects.dispose === 'function') {
      effects.dispose();
    }

    // Show main menu
    showScreen('main-menu');

    console.log("[Main] Game exited to menu");
  }

  // Restart the current race
  function restartRace() {
    if (gameMode && selectedVehicleId && selectedTrackId) {
      startRace(gameMode, selectedVehicleId, selectedTrackId);
    }
  }

  // Finish the race
  function finishRace(position, time) {
    if (raceFinished) return;
    raceFinished = true;

    isPaused = true;

    // Get race results from race system
    let raceResults = { totalTime: time, bestLapTime: null };
    if (raceSystem && typeof raceSystem.getResults === 'function') {
      const sysResults = raceSystem.getResults();
      if (sysResults) {
        raceResults = { ...raceResults, ...sysResults };
      }
    }

    // Calculate rewards
    const rewards = EXTREME_DRIVE_CONFIG.economy.raceRewards;
    const coinReward = rewards[position] || 50;
    const xpReward = EXTREME_DRIVE_CONFIG.economy.xpPerRace;

    // Update player data
    const state = SaveManager.load();
    state.player.coins += coinReward;
    state.player.xp += xpReward;
    state.player.racesEntered++;
    if (position === 1) state.player.racesWon++;

    // Check achievements for race completion
    if (Achievements && typeof Achievements.checkAchievement === 'function') {
      const gameplayData = {
        racesCompleted: state.player.racesWon,
        driftsCompleted: state.player.driftDistance > 0 ? 1 : 0,
        distanceDriven: state.player.distanceDriven || 0,
        nitroUsed: state.player.nitroUsed || 0,
        maxSpeed: state.player.maxSpeed || 0
      };

      // Check race completion achievements
      const raceAchievement = Achievements.checkAchievement("raceCompleted", 1, gameplayData);
      if (raceAchievement) {
        console.log("[Achievements] Race completion achievement earned:", raceAchievement.name);
      }

      // Check total races completed achievements
      const racesCompletedAchievement = Achievements.checkAchievement("racesCompleted", 5, gameplayData);
      if (racesCompletedAchievement) {
        console.log("[Achievements] 5 races completed achievement earned:", racesCompletedAchievement.name);
      }
      const tenRacesAchievement = Achievements.checkAchievement("racesCompleted", 10, gameplayData);
      if (tenRacesAchievement) {
        console.log("[Achievements] 10 races completed achievement earned:", tenRacesAchievement.name);
      }
      const hundredRacesAchievement = Achievements.checkAchievement("racesCompleted", 100, gameplayData);
      if (hundredRacesAchievement) {
        console.log("[Achievements] 100 races completed achievement earned:", hundredRacesAchievement.name);
      }

      // Check speed achievements
      const maxSpeed = Math.floor(vehicle.getSpeed ? vehicle.getSpeed() : 0);
      if (maxSpeed >= 50) {
        const speedFiftyAchievement = Achievements.checkAchievement("speedAchieved", 50, { maxSpeed });
        if (speedFiftyAchievement) {
          console.log("[Achievements] Speed 50 achievement earned:", speedFiftyAchievement.name);
        }
      }
      if (maxSpeed >= 100) {
        const speedHundredAchievement = Achievements.checkAchievement("speedAchieved", 100, { maxSpeed });
        if (speedHundredAchievement) {
          console.log("[Achievements] Speed 100 achievement earned:", speedHundredAchievement.name);
        }
      }

      // Check nitro usage achievements
      const nitroAchievement = Achievements.checkAchievement("nitroUsed", 5, { nitroUsed: state.player.nitroUsed > 0 ? 1 : 0 });
      if (nitroAchievement) {
        console.log("[Achievements] Nitro 5 achievement earned:", nitroAchievement.name);
      }
      const nitroHundredAchievement = Achievements.checkAchievement("nitroUsed", 100, { nitroUsed: state.player.nitroUsed > 0 ? 1 : 0 });
      if (nitroHundredAchievement) {
        console.log("[Achievements] Nitro 100 achievement earned:", nitroHundredAchievement.name);
      }
    }

    // Check level up
    const currentLevel = state.player.level;
    let newLevel = currentLevel;
    while (newLevel < EXTREME_DRIVE_CONFIG.progression.maxLevel &&
           state.player.xp >= EXTREME_DRIVE_CONFIG.progression.xpTable[newLevel]) {
      newLevel++;
    }

    let unlockedVehicle = null;
    if (newLevel > currentLevel) {
      state.player.level = newLevel;
      // Check vehicle unlocks
      EXTREME_DRIVE_CONFIG.vehicles.forEach(v => {
        if (v.levelRequired === newLevel && !state.vehicles.unlocked.includes(v.id)) {
          state.vehicles.unlocked.push(v.id);
          unlockedVehicle = v.name;
        }
      });
      // Milestone reward
      if (EXTREME_DRIVE_CONFIG.progression.milestoneRewards[newLevel]) {
        state.player.coins += EXTREME_DRIVE_CONFIG.progression.milestoneRewards[newLevel];
      }
    }

    SaveManager.save(state);

    // Show level-up notification
    if (newLevel > currentLevel && UI && typeof UI.showLevelUpNotification === 'function') {
      UI.showLevelUpNotification(newLevel, unlockedVehicle);
    }

    // Show achievement notifications
    if (Achievements && typeof Achievements.getEarnedAchievements === 'function') {
      const earned = Achievements.getEarnedAchievements();
      earned.forEach(ach => {
        if (UI && typeof UI.showAchievementNotification === 'function') {
          UI.showAchievementNotification(ach);
        }
      });
    }

    // Show vehicle unlock notification
    if (unlockedVehicle && UI && typeof UI.showVehicleUnlockNotification === 'function') {
      UI.showVehicleUnlockNotification(unlockedVehicle);
    }

    // Show results
    const results = document.getElementById('race-results');
    const resultsTitle = document.getElementById('results-title');
    const resultsPosition = document.getElementById('results-position');
    const resultsTime = document.getElementById('results-time');
    const resultsReward = document.getElementById('results-reward');
    const resultsBestLap = document.getElementById('results-best-lap');

    if (results) results.style.display = 'block';
    if (resultsTitle) resultsTitle.textContent = 'RACE COMPLETE';
    if (resultsPosition) resultsPosition.textContent = position + (position === 1 ? 'st' : position === 2 ? 'nd' : position === 3 ? 'rd' : 'th');
    if (resultsTime) resultsTime.textContent = `Time: ${formatTime(time)}`;
    if (resultsReward) resultsReward.textContent = `Reward: ${coinReward} TECHIE + ${xpReward} XP`;
    if (resultsBestLap && raceResults.bestLapTime) {
      resultsBestLap.textContent = `Best Lap: ${formatTime(raceResults.bestLapTime)}`;
      resultsBestLap.style.display = 'block';
    }
  }

  // Format time for display
  function formatTime(ms) {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const hundredths = Math.floor((ms % 1000) / 10);
    return `${minutes}:${seconds.toString().padStart(2, '0')}.${hundredths.toString().padStart(2, '0')}`;
  }

  // Navigate to a UI screen
  function navigate(screenName) {
    hideAllScreens();
    showScreen(screenName);
    currentScreen = screenName;
  }

  // Hide all screens
  function hideAllScreens() {
    const screens = document.querySelectorAll('.screen');
    screens.forEach(s => s.classList.remove('active'));
  }

  // Show a specific screen
  function showScreen(screenName) {
    const screen = document.getElementById('screen-' + screenName);
    if (screen) {
      screen.classList.add('active');
    }
  }

  // Update a setting
  function updateSetting(path, value) {
    const state = SaveManager.load();
    const parts = path.split('.');
    let obj = state.settings;
    for (let i = 0; i < parts.length - 1; i++) {
      obj = obj[parts[i]];
    }
    obj[parts[parts.length - 1]] = value;
    SaveManager.save(state);
    console.log("[Main] Setting updated:", path, value);
  }

  // Getters
  function getState() {
    return {
      isInitialized: isInitialized,
      isGameRunning: isGameRunning,
      isPaused: isPaused,
      gameMode: gameMode,
      selectedVehicleId: selectedVehicleId,
      selectedTrackId: selectedTrackId
    };
  }

  // Expose UI navigation globally for HTML onclick handlers
  window.UI = {
    navigate: navigate,
    pauseGame: pauseGame,
    resumeGame: resumeGame,
    exitGame: exitGame,
    restartRace: restartRace,
    nextRace: function() { /* placeholder for next race logic */ },
    updateSetting: updateSetting
  };

  // Export public API
  return {
    init: init,
    startRace: startRace,
    pauseGame: pauseGame,
    resumeGame: resumeGame,
    exitGame: exitGame,
    restartRace: restartRace,
    finishRace: finishRace,
    navigate: navigate,
    updateSetting: updateSetting,
    getState: getState
  };

})();
