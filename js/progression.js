// ============================================================================
// EXTREME DRIVE 3D - PROGRESSION
// XP, levels, level-up rewards, career progression
// ============================================================================

const Progression = (function() {

  let isInitialized = false;

  // Initialize progression
  function init() {
    isInitialized = true;
    console.log("[Progression] Initialized");
  }

  // Get current level
  function getLevel() {
    const state = SaveManager.load();
    return state ? state.player.level : 1;
  }

  // Get current XP
  function getXP() {
    const state = SaveManager.load();
    return state ? state.player.xp : 0;
  }

  // Get XP needed for next level
  function getXPForNextLevel() {
    const state = SaveManager.load();
    if (!state) return 0;
    const level = state.player.level;
    const xpTable = EXTREME_DRIVE_CONFIG.progression.xpTable;
    if (level >= xpTable.length - 1) return 0;
    return xpTable[level] - state.player.xp;
  }

  // Add XP and check for level up
  function addXP(amount) {
    const state = SaveManager.load();
    if (!state) return { leveledUp: false, newLevel: 1 };

    state.player.xp += amount;

    // Check for achievement bonuses (race completion, distance, etc.)
    // Use checkAchievement with gameplay data from the race system
    // The actual gameplayData would be provided by the game loop
    // For now, check basic achievements that can be tracked from save state
    const gameplayData = {
      racesCompleted: state.player ? state.player.racesWon : 0,
      driftsCompleted: state && state.player && state.player.driftDistance > 0 ? 1 : 0,
      distanceDriven: state && state.player && state.player.distanceDriven > 0 ? state.player.distanceDriven : 0,
      nitroUsed: state && state.player && state.player.nitroUsed > 0 ? 1 : 0,
      maxSpeed: state && state.player && state.player.maxSpeed ? state.player.maxSpeed : 0
    };

    // Check each relevant achievement criteria
    const bonusBonuses = {};

    // Check race completion achievements
    const raceAchievement = Achievements.checkAchievement("racesCompleted", 1, gameplayData);
    if (raceAchievement) {
      bonusBonuses.raceCompletion = raceAchievement.rewardXP;
    }

    // Check drift achievements
    const driftAchievement = Achievements.checkAchievement("driftStarted", 1, gameplayData);
    if (driftAchievement) {
      bonusBonuses.driftCompletion = driftAchievement.rewardXP;
    }

    // Check distance driven achievements
    const distanceAchievement = Achievements.checkAchievement("distanceDriven", 1000, gameplayData);
    if (distanceAchievement) {
      bonusBonuses.distanceBonus = distanceAchievement.rewardXP;
    }

    // Check nitro usage achievements
    const nitroAchievement = Achievements.checkAchievement("nitroUsed", 5, gameplayData);
    if (nitroAchievement) {
      bonusBonuses.nitroBonus = nitroAchievement.rewardXP;
    }

    // Apply all bonuses
    const totalBonus = Object.values(bonusBonuses).reduce((sum, xp) => sum + xp, 0);
    state.player.xp += totalBonus;

    const xpTable = EXTREME_DRIVE_CONFIG.progression.xpTable;
    let newLevel = state.player.level;
    let leveledUp = false;

    while (newLevel < xpTable.length - 1 && state.player.xp >= xpTable[newLevel]) {
      newLevel++;
      leveledUp = true;
    }

    if (leveledUp) {
      state.player.level = newLevel;

      // Check vehicle unlocks
      EXTREME_DRIVE_CONFIG.vehicles.forEach(v => {
        if (v.levelRequired === newLevel && !state.vehicles.unlocked.includes(v.id)) {
          state.vehicles.unlocked.push(v.id);
        }
      });

      // Milestone reward
      if (EXTREME_DRIVE_CONFIG.progression.milestoneRewards[newLevel]) {
        state.player.coins += EXTREME_DRIVE_CONFIG.progression.milestoneRewards[newLevel];
      }
    }

    SaveManager.save(state);

    return {
      leveledUp: leveledUp,
      newLevel: newLevel,
      oldLevel: state.player.level - (leveledUp ? 1 : 0),
      xp: state.player.xp,
      achievementBonus: totalBonus
    };
  }

  // Get level name
  function getLevelName(level) {
    const names = EXTREME_DRIVE_CONFIG.progression.levelNames;
    if (level >= 1 && level <= names.length) {
      return names[level - 1];
    }
    return "Unknown";
  }

  // Get max level
  function getMaxLevel() {
    return EXTREME_DRIVE_CONFIG.progression.maxLevel;
  }

  // Get all levels data
  function getAllLevels() {
    return EXTREME_DRIVE_CONFIG.progression.xpTable.map((xp, index) => ({
      level: index + 1,
      name: getLevelName(index + 1),
      xpRequired: xp
    }));
  }

  // Check if vehicle is unlocked
  function isVehicleUnlocked(vehicleId) {
    const state = SaveManager.load();
    if (!state) return vehicleId === 'falcon-gt';
    return state.vehicles.unlocked.includes(vehicleId);
  }

  // Dispose
  function dispose() {
    isInitialized = false;
  }

  // Export public API
  return {
    init: init,
    getLevel: getLevel,
    getXP: getXP,
    getXPForNextLevel: getXPForNextLevel,
    addXP: addXP,
    getLevelName: getLevelName,
    getMaxLevel: getMaxLevel,
    getAllLevels: getAllLevels,
    isVehicleUnlocked: isVehicleUnlocked,
    dispose: dispose,
    isInitialized: () => isInitialized
  };

})();
