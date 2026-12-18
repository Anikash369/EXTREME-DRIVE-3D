// ============================================================================
// EXTREME DRIVE 3D - CAREER
// Career dashboard, level tree, best stats
// ============================================================================

const Career = (function() {

  let isInitialized = false;

  // Initialize career
  function init() {
    isInitialized = true;
    console.log("[Career] Initialized");
  }

  // Render career screen
  function render() {
    const levelEl = document.getElementById('career-level');
    const xpEl = document.getElementById('career-xp');
    const coinsEl = document.getElementById('career-coins');
    const progressBarEl = document.getElementById('career-progress-bar');
    const progressTextEl = document.getElementById('career-progress-text');
    const unlocksEl = document.getElementById('career-unlocks-list');
    const statsEl = document.getElementById('career-stats');
    const achievementsEl = document.getElementById('career-achievements');

    if (!levelEl) return;

    const state = SaveManager.load();
    const level = state.player.level;
    const xp = state.player.xp;
    const coins = state.player.coins;
    const xpTable = EXTREME_DRIVE_CONFIG.progression.xpTable;
    const levelNames = EXTREME_DRIVE_CONFIG.progression.levelNames;

    levelEl.textContent = level;
    xpEl.textContent = xp;
    coinsEl.textContent = coins;

    // Progress bar
    const xpForCurrent = level > 1 ? xpTable[level - 2] : 0;
    const xpForNext = level <= xpTable.length - 1 ? xpTable[level - 1] : xp;
    const xpNeeded = xpForNext - xpForCurrent;
    const xpProgress = xp - xpForCurrent;
    const pct = xpNeeded > 0 ? (xpProgress / xpNeeded) * 100 : 100;

    if (progressBarEl) {
      progressBarEl.style.width = Math.min(100, pct) + '%';
    }
    if (progressTextEl) {
      progressTextEl.textContent = `${xpProgress} / ${xpNeeded} XP`;
    }

    // Level name
    const levelName = Progression.getLevelName(level);
    if (levelEl) {
      levelEl.textContent = `Level ${level} — ${levelName}`;
    }

    // Unlocked vehicles
    if (unlocksEl) {
      const unlocked = state.vehicles.unlocked.map(id => {
        const v = EXTREME_DRIVE_CONFIG.vehicles.find(veh => veh.id === id);
        return v ? v.name : id;
      }).join(', ');
      unlocksEl.textContent = unlocked;
    }

    // Career statistics
    if (statsEl) {
      statsEl.innerHTML = `
        <h3>Career Statistics</h3>
        <div class="stat-row"><span>Total Races Entered:</span><span>${state.player.racesEntered || 0}</span></div>
        <div class="stat-row"><span>Races Won:</span><span>${state.player.racesWon || 0}</span></div>
        <div class="stat-row"><span>Total Distance Driven:</span><span>${Math.floor((state.player.distanceDriven || 0) / 1000)} km</span></div>
        <div class="stat-row"><span>Total Drift Distance:</span><span>${Math.floor((state.player.driftDistance || 0) / 1000)} km</span></div>
        <div class="stat-row"><span>Nitro Used:</span><span>${state.player.nitroUsed || 0} times</span></div>
        <div class="stat-row"><span>Max Speed Reached:</span><span>${state.player.maxSpeed || 0} km/h</span></div>
        <div class="stat-row"><span>Total Play Time:</span><span>${Math.floor((state.player.playTime || 0) / 60000)} minutes</span></div>
      `;
    }

    // Achievement progress
    if (achievementsEl && Achievements) {
      const earnedAchievements = Achievements.getEarnedAchievements();
      const totalAchievements = Object.keys(Achievements.ACHIEVEMENTS).length;
      const earnedCount = earnedAchievements.length;

      let achievementsHtml = `
        <h3>Achievements (${earnedCount}/${totalAchievements})</h3>
        <div class="achievement-list">
      `;

      const allAchievements = Achievements.ACHIEVEMENTS;
      Object.values(allAchievements).forEach(achievement => {
        const isEarned = Achievements.getEarnedAchievement(achievement.id);
        const progress = Achievements.getProgress(achievement.criteria);
        const progressPercent = Math.floor((progress / achievement.target) * 100);

        achievementsHtml += `
          <div class="achievement-item ${isEarned ? 'earned' : 'locked'}">
            <div class="achievement-info">
              <span class="achievement-name">${achievement.name}</span>
              <span class="achievement-desc">${achievement.description}</span>
              <div class="achievement-progress">
                <div class="achievement-progress-bar" style="width: ${progressPercent}%"></div>
              </div>
              <span class="achievement-progress-text">${progress}/${achievement.target}</span>
            </div>
            <div class="achievement-reward">
              +${achievement.rewardXP} XP, +${achievement.rewardCoins} TECHIE
            </div>
          </div>
        `;
      });

      achievementsHtml += `
        </div>
      `;
      achievementsEl.innerHTML = achievementsHtml;
    }
  }

  // Get career stats
  function getStats() {
    const state = SaveManager.load();
    if (!state) return null;
    return {
      level: state.player.level,
      xp: state.player.xp,
      coins: state.player.coins,
      racesWon: state.player.racesWon,
      racesEntered: state.player.racesEntered,
      totalXP: state.player.totalXP,
      unlockedVehicles: state.vehicles.unlocked.length,
      selectedVehicle: state.vehicles.selected
    };
  }

  // Dispose
  function dispose() {
    isInitialized = false;
  }

  // Export public API
  return {
    init: init,
    render: render,
    getStats: getStats,
    dispose: dispose,
    isInitialized: () => isInitialized
  };

})();
