// ============================================================================
// EXTREME DRIVE 3D - MISSIONS
// Mission system: objectives, rewards, progress tracking
// ============================================================================

const Missions = (function() {

  let isInitialized = false;

  // Mission definitions
  const missionDefinitions = [
    { id: 1, title: "First Steps", type: "distance", target: 500, reward: 100, xp: 50 },
    { id: 2, title: "Speed Demon", type: "speed", target: 100, reward: 150, xp: 75 },
    { id: 3, title: "Drift King", type: "drift", target: 5000, reward: 200, xp: 100 },
    { id: 4, title: "Nitro Burn", type: "nitro", target: 10, reward: 125, xp: 60 },
    { id: 5, title: "Clean Race", type: "race", target: 1, reward: 300, xp: 150 },
    { id: 6, title: "Midnight Racer", type: "race", target: 3, reward: 500, xp: 200 },
    { id: 7, title: "Drift Master", type: "drift", target: 15000, reward: 400, xp: 175 },
    { id: 8, title: "Nitro Expert", type: "nitro", target: 25, reward: 300, xp: 120 },
    { id: 9, title: "Long Journey", type: "distance", target: 5000, reward: 350, xp: 140 },
    { id: 10, title: "Champion", type: "race", target: 5, reward: 1000, xp: 300 },
    { id: 11, title: "Drift Legend", type: "drift", target: 30000, reward: 600, xp: 250 },
    { id: 12, title: "Nitro Maniac", type: "nitro", target: 50, reward: 500, xp: 180 },
    { id: 13, title: "Endurance", type: "distance", target: 10000, reward: 700, xp: 220 },
    { id: 14, title: "Race Winner", type: "race", target: 10, reward: 1500, xp: 400 },
    { id: 15, title: "Ultimate Drift", type: "drift", target: 50000, reward: 1000, xp: 350 },
    { id: 16, title: "Nitro God", type: "nitro", target: 100, reward: 800, xp: 280 },
    { id: 17, title: "Marathon", type: "distance", target: 25000, reward: 1200, xp: 300 },
    { id: 18, title: "Dominator", type: "race", target: 20, reward: 2500, xp: 500 },
    { id: 19, title: "Drift God", type: "drift", target: 100000, reward: 1500, xp: 450 },
    { id: 20, title: "Legend", type: "race", target: 50, reward: 5000, xp: 1000 }
  ];

  // Initialize missions
  function init() {
    isInitialized = true;
    console.log("[Missions] Initialized");
  }

  // Get all missions
  function getAllMissions() {
    return missionDefinitions;
  }

  // Get mission by ID
  function getMission(id) {
    return missionDefinitions.find(m => m.id === id);
  }

  // Check if mission is completed
  function isCompleted(missionId) {
    const state = SaveManager.load();
    if (!state) return false;
    return state.progress.missionsCompleted.includes(missionId);
  }

  // Complete a mission
  function completeMission(missionId) {
    const state = SaveManager.load();
    if (!state) return false;

    if (state.progress.missionsCompleted.includes(missionId)) {
      return false; // Already completed
    }

    const mission = getMission(missionId);
    if (!mission) return false;

    // Add reward
    state.player.coins += mission.reward;
    state.player.xp += mission.xp;
    state.progress.missionsCompleted.push(missionId);

    SaveManager.save(state);

    return {
      reward: mission.reward,
      xp: mission.xp,
      mission: mission
    };
  }

  // Get completed missions count
  function getCompletedCount() {
    const state = SaveManager.load();
    if (!state) return 0;
    return state.progress.missionsCompleted.length;
  }

  // Get active (incomplete) missions
  function getActiveMissions() {
    const state = SaveManager.load();
    if (!state) return missionDefinitions;
    return missionDefinitions.filter(m => !state.progress.missionsCompleted.includes(m.id));
  }

  // Dispose
  function dispose() {
    isInitialized = false;
  }

  // Export public API
  return {
    init: init,
    getAllMissions: getAllMissions,
    getMission: getMission,
    isCompleted: isCompleted,
    completeMission: completeMission,
    getCompletedCount: getCompletedCount,
    getActiveMissions: getActiveMissions,
    dispose: dispose,
    isInitialized: () => isInitialized
  };

})();
