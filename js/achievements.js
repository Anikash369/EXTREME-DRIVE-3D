// ============================================================================
// EXTREME DRIVE 3D - ACHIEVEMENTS
// Achievement system with criteria, tracking, and rewards
// ============================================================================

const Achievements = (function() {

  // Achievement definitions
  const ACHIEVEMENTS = {
    // Beginner achievements
    firstRace: {
      id: "firstRace",
      name: "First Race",
      description: "Complete your first race",
      criteria: "raceCompleted",
      target: 1,
      rewardXP: 100,
      rewardCoins: 500,
      hidden: false
    },
    firstDrift: {
      id: "firstDrift",
      name: "First Drift",
      description: "Perform your first drift",
      criteria: "driftStarted",
      target: 1,
      rewardXP: 150,
      rewardCoins: 750,
      hidden: false
    },
    firstNitro: {
      id: "firstNitro",
      name: "Nitro Beginner",
      description: "Use nitro for the first time",
      criteria: "nitroUsed",
      target: 1,
      rewardXP: 100,
      rewardCoins: 500,
      hidden: false
    },

    // Driver achievements
    fiveRaces: {
      id: "fiveRaces",
      name: "Five Races",
      description: "Complete 5 races",
      criteria: "racesCompleted",
      target: 5,
      rewardXP: 200,
      rewardCoins: 1000,
      hidden: false
    },
    tenRaces: {
      id: "tenRaces",
      name: "Ten Races",
      description: "Complete 10 races",
      criteria: "racesCompleted",
      target: 10,
      rewardXP: 350,
      rewardCoins: 1500,
      hidden: false
    },
    hundredRaces: {
      id: "hundredRaces",
      name: "Hundred Races",
      description: "Complete 100 races",
      criteria: "racesCompleted",
      target: 100,
      rewardXP: 1000,
      rewardCoins: 5000,
      hidden: true
    },

    // Speed achievements
    speedFifty: {
      id: "speedFifty",
      name: "Speed Fifty",
      description: "Reach 50 km/h",
      criteria: "speedAchieved",
      target: 50,
      rewardXP: 150,
      rewardCoins: 750,
      hidden: false
    },
    speedHundred: {
      id: "speedHundred",
      name: "Speed Hundre",
      description: "Reach 100 km/h",
      criteria: "speedAchieved",
      target: 100,
      rewardXP: 300,
      rewardCoins: 1500,
      hidden: false
    },

    // Drift achievements
    driftFive: {
      id: "driftFive",
      name: "Drift Five",
      description: "Drift 5 times",
      criteria: "driftsCompleted",
      target: 5,
      rewardXP: 200,
      rewardCoins: 1000,
      hidden: false
    },
    driftFifty: {
      id: "driftFifty",
      name: "Drift Fifty",
      description: "Drift 50 times",
      criteria: "driftsCompleted",
      target: 50,
      rewardXP: 500,
      rewardCoins: 2000,
      hidden: true
    },

    // Nitro achievements
    nitroFive: {
      id: "nitroFive",
      name: "Nitro Five",
      description: "Use nitro 5 times",
      criteria: "nitroUsed",
      target: 5,
      rewardXP: 150,
      rewardCoins: 750,
      hidden: false
    },
    nitroHundred: {
      id: "nitroHundred",
      name: "Nitro Hundred",
      description: "Use nitro 100 times",
      criteria: "nitroUsed",
      target: 100,
      rewardXP: 500,
      rewardCoins: 2500,
      hidden: true
    }
  };

  // Save state
  let savedAchievements = [];

  // Initialize achievements from saved state
  function init() {
    const state = SaveManager.load();
    if (state && state.progress && state.progress.achievements) {
      savedAchievements = state.progress.achievements;
    }
  }

  // Check and award achievement with gameplay data
  function checkAchievement(criteria, target, gameplayData) {
    // Find achievement by criteria
    const achievement = Object.values(ACHIEVEMENTS).find(a => a.criteria === criteria);
    if (!achievement) return null;

    // Check if already earned
    if (savedAchievements.includes(achievement.id)) {
      return null; // Already earned
    }

    // Check if criteria met using gameplay data
    const state = SaveManager.load();
    let criteriaMet = false;

    switch (criteria) {
      case "raceCompleted":
        criteriaMet = (gameplayData && gameplayData.racesCompleted >= target);
        break;
      case "driftStarted":
        criteriaMet = (gameplayData && gameplayData.driftsCompleted >= target);
        break;
      case "distanceDriven":
        criteriaMet = (gameplayData && gameplayData.distanceDriven >= target);
        break;
      case "nitroUsed":
        criteriaMet = (state && state.player && state.player.nitroUsed > 0);
        break;
      case "racesCompleted":
        criteriaMet = (state && state.player && state.player.racesWon >= target);
        break;
      case "speedAchieved":
        criteriaMet = (gameplayData && gameplayData.maxSpeed >= target);
        break;
      default:
        criteriaMet = false;
    }

    if (criteriaMet && !savedAchievements.includes(achievement.id)) {
      // Award the achievement
      awardAchievement(achievement, gameplayData);
      return achievement;
    }

    return null;
  }

  // Award an achievement with gameplay data
  function awardAchievement(achievement, gameplayData) {
    savedAchievements.push(achievement.id);

    // Apply rewards
    const state = SaveManager.load();
    if (state) {
      state.player.xp += achievement.rewardXP;
      state.player.coins += achievement.rewardCoins;
      state.player.totalXP = (state.player.totalXP || 0) + achievement.rewardXP;
      SaveManager.save(state);
    }

    console.log("[Achievements] Earned:", achievement.name, "+", achievement.rewardXP, "XP, +", achievement.rewardCoins, "coins");

    // Return achievement data for UI display
    return {
      id: achievement.id,
      name: achievement.name,
      rewardXP: achievement.rewardXP,
      rewardCoins: achievement.rewardCoins,
      criteria: achievement.criteria,
      target: achievement.target
    };
  }

  // Get all earned achievements
  function getEarnedAchievements() {
    return savedAchievements.map(id => ACHIEVEMENTS[id]);
  }

  // Get total achievement XP
  function getTotalXP() {
    return savedAchievements.reduce((sum, id) => {
      const ach = ACHIEVEMENTS[id];
      return sum + (ach ? ach.rewardXP : 0);
    }, 0);
  }

  // Get total achievement coins
  function getTotalCoins() {
    return savedAchievements.reduce((sum, id) => {
      const ach = ACHIEVEMENTS[id];
      return sum + (ach ? ach.rewardCoins : 0);
    }, 0);
  }

  // Get progress toward an achievement
  function getProgress(criteria) {
    const achievement = Object.values(ACHIEVEMENTS).find(a => a.criteria === criteria);
    if (!achievement) return 0;

    const state = SaveManager.load();
    let current = 0;

    switch (criteria) {
      case "raceCompleted":
        if (state && state.player) current = state.player.racesWon || 0;
        break;
      case "driftStarted":
        if (state && state.player) current = state.player.driftDistance > 0 ? 1 : 0;
        break;
      case "distanceDriven":
        if (state && state.player) current = state.player.distanceDriven || 0;
        break;
      case "nitroUsed":
        if (state && state.player) current = state.player.nitroUsed || 0;
        break;
      case "racesCompleted":
        if (state && state.player) current = state.player.racesWon || 0;
        break;
      case "speedAchieved":
        if (state && state.player) current = state.player.maxSpeed || 0;
        break;
    }

    return Math.min(current, achievement.target);
  }

  // Get earned achievement by ID
  function getEarnedAchievement(id) {
    if (savedAchievements.includes(id)) {
      return ACHIEVEMENTS[id];
    }
    return null;
  }

  // Check all triggered achievement bonuses and return total bonus XP
  function checkTriggeredBonuses(amount, gameplayData) {
    const bonusBonuses = {};

    // Check race completion achievements
    const raceAchievement = checkAchievement("racesCompleted", 1, gameplayData);
    if (raceAchievement) {
      bonusBonuses.raceCompletion = raceAchievement.rewardXP;
    }

    // Check drift achievements
    const driftAchievement = checkAchievement("driftStarted", 1, gameplayData);
    if (driftAchievement) {
      bonusBonuses.driftCompletion = driftAchievement.rewardXP;
    }

    // Check distance driven achievements
    const distanceAchievement = checkAchievement("distanceDriven", 1000, gameplayData);
    if (distanceAchievement) {
      bonusBonuses.distanceBonus = distanceAchievement.rewardXP;
    }

    // Check nitro usage achievements
    const nitroAchievement = checkAchievement("nitroUsed", 5, gameplayData);
    if (nitroAchievement) {
      bonusBonuses.nitroBonus = nitroAchievement.rewardXP;
    }

    // Apply all bonuses
    const totalBonus = Object.values(bonusBonuses).reduce((sum, xp) => sum + xp, 0);

    return {
      totalBonus: totalBonus,
      bonuses: bonusBonuses
    };
  }

  // Dispose
  function dispose() {
    savedAchievements = [];
  }

  // Export public API
  return {
    init: init,
    checkAchievement: checkAchievement,
    checkTriggeredBonuses: checkTriggeredBonuses,
    awardAchievement: awardAchievement,
    getEarnedAchievements: getEarnedAchievements,
    getTotalXP: getTotalXP,
    getTotalCoins: getTotalCoins,
    getProgress: getProgress,
    getEarnedAchievement: getEarnedAchievement,
    dispose: dispose,
    ACHIEVEMENTS: ACHIEVEMENTS
  };

})();