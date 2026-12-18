// ============================================================================
// EXTREME DRIVE 3D - UI
// State machine, screen navigation, HUD updates, menu integration
// ============================================================================

const UI = (function() {

  let isInitialized = false;
  let currentScreen = 'main-menu';
  let isPaused = false;

  // Initialize UI
  function init() {
    // Set up screen navigation
    setupNavigation();

    // Load saved settings into UI
    loadSettingsIntoUI();

    // Handle visibility change (pause when tab hidden)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && Main.getState().isGameRunning) {
        Main.pauseGame();
      }
    });

    isInitialized = true;
    console.log("[UI] Initialized");
  }

  // Setup navigation button handlers
  function setupNavigation() {
    // All navigation is handled via onclick attributes in HTML
    // This function can be used for programmatic navigation setup
  }

  // Navigate to a screen
  function navigate(screenName) {
    hideAllScreens();
    showScreen(screenName);
    currentScreen = screenName;

    // Render screen-specific content
    if (screenName === 'career') {
      Career.render();
    }
    if (screenName === 'garage') {
      Garage.render();
    }
    if (screenName === 'missions') {
      renderMissions();
    }
  }

  // Hide all screens
  function hideAllScreens() {
    const screens = document.querySelectorAll('.screen');
    screens.forEach(s => s.classList.remove('active'));
  }

  // Show a specific screen with animation
  function showScreen(screenName) {
    const screen = document.getElementById('screen-' + screenName);
    if (screen) {
      // Add animation class for menu transition
      screen.classList.add('screen-enter');
      screen.classList.add('active');

      // Remove animation class after it completes
      setTimeout(() => {
        screen.classList.remove('screen-enter');
      }, 400);
    }
  }

  // Load saved settings into UI elements
  function loadSettingsIntoUI() {
    const state = SaveManager.load();
    if (!state) return;

    // Graphics setting
    const graphicsSelect = document.getElementById('setting-graphics');
    if (graphicsSelect) {
      graphicsSelect.value = state.settings.graphics || 'medium';
    }

    // Audio settings
    const masterInput = document.getElementById('setting-audio-master');
    if (masterInput) masterInput.value = state.settings.audio.master || 1;

    const engineInput = document.getElementById('setting-audio-engine');
    if (engineInput) engineInput.value = state.settings.audio.engine || 0.8;

    const sfxInput = document.getElementById('setting-audio-sfx');
    if (sfxInput) sfxInput.value = state.settings.audio.sfx || 0.8;

    const musicInput = document.getElementById('setting-audio-music');
    if (musicInput) musicInput.value = state.settings.audio.music || 0.5;

    // Apply audio volumes
    if (Audio.isInitialized()) {
      Audio.setMasterVolume(state.settings.audio.master || 1);
      Audio.setEngineVolume(state.settings.audio.engine || 0.8);
      Audio.setSfxVolume(state.settings.audio.sfx || 0.8);
      Audio.setMusicVolume(state.settings.audio.music || 0.5);
    }

    // Controls settings
    const tiltCheckbox = document.getElementById('setting-controls-tilt');
    if (tiltCheckbox) tiltCheckbox.checked = state.settings.controls.tilt || false;

    const sizeInput = document.getElementById('setting-controls-size');
    if (sizeInput) sizeInput.value = state.settings.controls.buttonSize || 1;
  }

  // Update a setting value
  function updateSetting(path, value) {
    Main.updateSetting(path, value);

    // Apply immediately for audio
    if (path.startsWith('audio.')) {
      const volume = parseFloat(value);
      const key = path.split('.')[1];
      if (Audio.isInitialized()) {
        if (key === 'master') Audio.setMasterVolume(volume);
        if (key === 'engine') Audio.setEngineVolume(volume);
        if (key === 'sfx') Audio.setSfxVolume(volume);
        if (key === 'music') Audio.setMusicVolume(volume);
      }
    }

    // Apply graphics preset immediately
    if (path === 'graphics') {
      Graphics.applyPreset(value);
    }
  }

  // Pause game
  function pauseGame() {
    Main.pauseGame();
  }

  // Resume game
  function resumeGame() {
    Main.resumeGame();
  }

  // Exit game to main menu
  function exitGame() {
    Main.exitGame();
  }

  // Restart race
  function restartRace() {
    Main.restartRace();
  }

  // Update HUD
  function update(deltaTime) {
    // HUD updates are handled in Main.updateHUD
  }

  // Render missions list
  function renderMissions() {
    const container = document.getElementById('missions-list');
    if (!container) return;

    const missions = Missions.getAllMissions();
    const state = SaveManager.load();
    const completed = state ? state.progress.missionsCompleted : [];

    container.innerHTML = '';

    missions.forEach(mission => {
      const isDone = completed.includes(mission.id);

      const card = document.createElement('div');
      card.className = 'mission-card';

      const info = document.createElement('div');
      info.className = 'mission-info';

      const title = document.createElement('h4');
      title.textContent = mission.title;
      info.appendChild(title);

      const desc = document.createElement('p');
      desc.textContent = getMissionDescription(mission);
      info.appendChild(desc);

      card.appendChild(info);

      const reward = document.createElement('div');
      reward.className = 'mission-reward';
      reward.textContent = mission.reward + ' TECHIE + ' + mission.xp + ' XP';
      card.appendChild(reward);

      const status = document.createElement('div');
      status.className = 'mission-status ' + (isDone ? 'completed' : 'available');
      status.textContent = isDone ? 'COMPLETED' : 'ACTIVE';
      card.appendChild(status);

      container.appendChild(card);
    });
  }

  // Get mission description
  function getMissionDescription(mission) {
    const typeDesc = {
      distance: `Drive ${mission.target} meters`,
      speed: `Reach ${mission.target} km/h`,
      drift: `Score ${mission.target} drift points`,
      nitro: `Use nitro ${mission.target} times`,
      race: `Win ${mission.target} races`
    };
    return typeDesc[mission.type] || mission.type;
  }

  // Show notification
  function showNotification(type, title, message, reward) {
    const container = document.getElementById('notification-container');
    if (!container) return;

    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
      <div class="notification-header">${type.toUpperCase()}</div>
      <div class="notification-title">${title}</div>
      <div class="notification-reward">${message}${reward ? ' | ' + reward : ''}</div>
    `;

    container.appendChild(notification);

    // Auto-remove after 5 seconds
    setTimeout(() => {
      notification.style.animation = 'slideIn 0.3s ease-out reverse';
      setTimeout(() => notification.remove(), 300);
    }, 5000);
  }

  // Show level-up notification
  function showLevelUpNotification(level, unlockedVehicle) {
    const message = unlockedVehicle ? `Unlocked: ${unlockedVehicle}` : 'New level reached!';
    const reward = `+${EXTREME_DRIVE_CONFIG.progression.milestoneRewards[level] || 0} TECHIE`;
    showNotification('levelup', `LEVEL ${level} REACHED!`, message, reward);
  }

  // Show achievement unlocked notification
  function showAchievementNotification(achievement) {
    const reward = `+${achievement.rewardXP} XP, +${achievement.rewardCoins} TECHIE`;
    showNotification('achievement', 'ACHIEVEMENT UNLOCKED!', achievement.name, reward);
  }

  // Show vehicle unlock notification
  function showVehicleUnlockNotification(vehicleName) {
    showNotification('unlock', 'VEHICLE UNLOCKED!', vehicleName, 'Available in Garage');
  }

  // Start game / race
  function startRace(mode, vehicleId, trackId) {
    // Hide all UI screens first
    hideAllScreens();

    // Start the race via Main
    const result = Main.startRace(mode, vehicleId, trackId);

    return result;
  }

  // Show race results
  function showResults(position, time) {
    Main.finishRace(position, time);
  }

  // Get current screen
  function getCurrentScreen() {
    return currentScreen;
  }

  // Is paused
  function isGamePaused() {
    return isPaused;
  }

  // Dispose
  function dispose() {
    isInitialized = false;
  }

  // Export public API
  return {
    init: init,
    navigate: navigate,
    pauseGame: pauseGame,
    resumeGame: resumeGame,
    exitGame: exitGame,
    restartRace: restartRace,
    startRace: startRace,
    showResults: showResults,
    update: update,
    updateSetting: updateSetting,
    getCurrentScreen: getCurrentScreen,
    isGamePaused: isGamePaused,
    renderMissions: renderMissions,
    dispose: dispose,
    isInitialized: () => isInitialized
  };

})();
