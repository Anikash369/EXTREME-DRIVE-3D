// ============================================================================
// EXTREME DRIVE 3D - SAVE SYSTEM
// LocalStorage-based persistent save/load manager
// Offline-first: all progress stored locally in the browser
// ============================================================================

const SaveManager = (function() {

  const PREFIX = EXTREME_DRIVE_CONFIG.game.storagePrefix;
  const SAVE_VERSION = 2;

  // Default save state
  const defaultState = {
    player: {
      name: "Driver",
      level: 1,
      xp: 0,
      totalXP: 0,
      coins: EXTREME_DRIVE_CONFIG.economy.startingBalance,
      racesWon: 0,
      racesEntered: 0,
      driftDistance: 0,
      nitroUsed: 0,
      distanceDriven: 0,
      playTime: 0,
      dateCreated: null,
      lastLogin: null
    },
    vehicles: {
      unlocked: ["falcon-gt"],
      selected: "falcon-gt",
      upgrades: {
        "falcon-gt": { engine: 0, handling: 0, nitro: 0, braking: 0, weight: 0 },
        "storm-x": { engine: 0, handling: 0, nitro: 0, braking: 0, weight: 0 },
        "titan-lux": { engine: 0, handling: 0, nitro: 0, braking: 0, weight: 0 },
        "ranger-x": { engine: 0, handling: 0, nitro: 0, braking: 0, weight: 0 },
        "phantom-r": { engine: 0, handling: 0, nitro: 0, braking: 0, weight: 0 }
      },
      paint: {
        "falcon-gt": "#e74c3c",
        "storm-x": "#3498db",
        "titan-lux": "#f1c40f",
        "ranger-x": "#2ecc71",
        "phantom-r": "#9b59b6"
      },
      rims: {
        "falcon-gt": "stock",
        "storm-x": "stock",
        "titan-lux": "stock",
        "ranger-x": "stock",
        "phantom-r": "stock"
      },
      spoilers: {
        "falcon-gt": "none",
        "storm-x": "none",
        "titan-lux": "none",
        "ranger-x": "none",
        "phantom-r": "none"
      }
    },
    settings: {
      graphics: EXTREME_DRIVE_CONFIG.game.defaultGraphics,
      audio: EXTREME_DRIVE_CONFIG.game.defaultAudio,
      controls: EXTREME_DRIVE_CONFIG.game.defaultControls
    },
    progress: {
      tracksUnlocked: ["dubai-city"],
      missionsCompleted: [],
      achievements: [],
      lastPlayed: null
    },
    missions23: {
      dailyProgress: {},
      weeklyProgress: {},
      careerProgress: {},
      challengeProgress: {},
      timeTrialProgress: {},
      eventProgress: {},
      completedMissions: [],
      claimedRewards: [],
      missionHistory: [],
      lastDailyReset: null,
      lastWeeklyReset: null,
      activeMissionIds: []
    }
  };

  // Generate storage key
  function _key(name) {
    return PREFIX + name;
  }

  // Deep clone helper
  function _clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  // Save entire game state
  function save(state) {
    try {
      const payload = {
        version: EXTREME_DRIVE_CONFIG.game.version,
        timestamp: Date.now(),
        data: state
      };
      localStorage.setItem(_key("save"), JSON.stringify(payload));
      return true;
    } catch (e) {
      console.error("[SaveManager] Save failed:", e);
      return false;
    }
  }

  // Load entire game state
  function load() {
    try {
      const raw = localStorage.getItem(_key("save"));
      if (!raw) {
        return _clone(defaultState);
      }
      const parsed = JSON.parse(raw);
      // Merge with defaults to handle new fields added in updates
      const merged = _mergeDefaults(_clone(defaultState), parsed.data || parsed);
      return merged;
    } catch (e) {
      console.error("[SaveManager] Load failed:", e);
      return _clone(defaultState);
    }
  }

  // Recursively merge missing default fields into loaded data
  function _mergeDefaults(defaults, loaded) {
    const result = _clone(defaults);
    for (const key in loaded) {
      if (loaded.hasOwnProperty(key)) {
        if (typeof loaded[key] === 'object' && loaded[key] !== null && !Array.isArray(loaded[key]) &&
            typeof result[key] === 'object' && result[key] !== null && !Array.isArray(result[key])) {
          result[key] = _mergeDefaults(result[key], loaded[key]);
        } else {
          result[key] = loaded[key];
        }
      }
    }
    return result;
  }

  // Clear all saved data
  function clear() {
    try {
      localStorage.removeItem(_key("save"));
      return true;
    } catch (e) {
      console.error("[SaveManager] Clear failed:", e);
      return false;
    }
  }

  // Check if a save exists
  function exists() {
    return localStorage.getItem(_key("save")) !== null;
  }

  // Export public API
  return {
    save: save,
    load: load,
    clear: clear,
    exists: exists,
    defaultState: _clone(defaultState)
  };

})();
