// ============================================================================
// EXTREME DRIVE 3D - MISSIONS 23 UI
// Missions & Challenges Dashboard UI
// ============================================================================

const Missions23UI = (function() {

  let isInitialized = false;
  let currentCategory = 'daily';

  // ============================================================================
  // INITIALIZATION
  // ============================================================================

  function init() {
    isInitialized = true;
    setupEventListeners();
    console.log('[Missions23UI] Initialized');
    return true;
  }

  function setupEventListeners() {
    // Tab buttons
    document.querySelectorAll('.mission-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        const category = btn.dataset.category;
        if (category) showCategory(category);
      });
    });

    // Listen for mission data updates
    window.addEventListener('missionDataUpdated', () => {
      renderCurrentCategory();
    });
  }

  // ============================================================================
  // CATEGORY DISPLAY
  // ============================================================================

  function showCategory(category) {
    // Update tabs
    document.querySelectorAll('.mission-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.category === category);
    });

    // Show/hide category containers
    document.querySelectorAll('.mission-category').forEach(el => {
      el.classList.toggle('active', el.id === `missions-${category}`);
    });

    currentCategory = category;
    renderCategory(category);
  }

  function renderCurrentCategory() {
    renderCategory(currentCategory);
  }

  function renderCategory(category) {
    const container = document.getElementById(`missions-${category}`);
    if (!container) return;

    let missions = [];
    if (typeof Missions23 !== 'undefined') {
      switch (category) {
        case 'daily':
          missions = Missions23.getDailyMissions();
          break;
        case 'weekly':
          missions = Missions23.getWeeklyMissions();
          break;
        case 'career':
          missions = Missions23.getCareerMissions();
          break;
        case 'challenge':
          missions = Missions23.getChallengeMissions();
          break;
        case 'timetrial':
          missions = Missions23.getTimeTrialMissions();
          break;
        case 'event':
          missions = Missions23.getEventMissions();
          break;
        default:
          missions = [];
      }
    }

    if (!missions || missions.length === 0) {
      container.innerHTML = '<div class="no-missions">No missions available</div>';
      return;
    }

    const container2 = document.getElementById(`missions-${category}`);
    if (!container2) return;

    container2.innerHTML = missions.map(mission => {
      const progressData = Missions23.getMissionProgress ? Missions23.getMissionProgress(mission.id) : { progress: 0, completed: false, claimed: false };
      const isCompleted = progressData.completed;
      const isClaimed = progressData.claimed;
      const progressValue = progressData.progress || 0;
      const target = mission.target;
      const progressPercent = target > 0 ? Math.min(100, Math.round((progressData.progress || 0) / mission.target * 100)) : 0;

      const statusClass = progressData.completed ? (progressData.claimed ? 'claimed' : 'completed') : 'active';

      return `
        <div class="mission-card ${progressData.completed ? 'completed' : ''} ${progressData.claimed ? 'claimed' : ''}" data-mission-id="${mission.id}">
          <div class="mission-header">
            <div class="mission-icon">${getMissionIcon(mission)}</div>
            <div class="mission-title-area">
              <h3 class="mission-title">${mission.title}</h3>
              <p class="mission-desc">${mission.description}</p>
            </div>
            <div class="mission-status ${progressData.completed ? 'completed' : 'active'}">
              ${progressData.completed ? (progressData.claimed ? 'CLAIMED' : 'COMPLETED') : 'IN PROGRESS'}
            </div>
          </div>
          <div class="mission-progress">
            <div class="progress-bar-container">
              <div class="progress-bar" style="width: ${Math.min(100, Math.round((progressData.progress || 0) / mission.target * 100))}%"></div>
            </div>
            <div class="progress-text">${progressData.progress || 0} / ${mission.target} ${getUnitForType(mission.type)}</div>
          </div>
          <div class="mission-rewards">
            <span class="reward-xp">+${mission.reward.xp} XP</span>
            <span class="reward-coins">${mission.reward.coins} TECHIE</span>
            ${mission.reward.unlockVehicle ? `<span class="reward-unlock">Unlock: ${getVehicleName(mission.reward.unlockVehicle)}</span>` : ''}
          </div>
          <div class="mission-actions">
            ${getMissionActions(mission.id, progressData)}
          </div>
        </div>
      `;
    }).join('');

    // Add event listeners to buttons
    container2.querySelectorAll('.btn-claim').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const missionId = e.target.dataset.missionId;
        claimMissionReward(missionId);
      });
    });

    container2.querySelectorAll('.btn-view').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const missionId = e.target.dataset.missionId;
        viewMissionDetails(missionId);
      });
    });
  }

  function getMissionIcon(mission) {
    const icons = {
      'race': '🏁',
      'race_completed': '🏁',
      'races_completed': '🏁',
      'races_won': '🏆',
      'races_won_night': '🌙',
      'drift': '🌪️',
      'drift_duration': '🌪️',
      'drift_chain': '🔗',
      'drift_duration': '⏱️',
      'drift_chain': '🔗',
      'drift_started': '🌪️',
      'drifts_completed': '🌪️',
      'distance': '🛣️',
      'distance_driven': '🛣️',
      'distance_drifted': '🌪️',
      'drift_duration': '⏱️',
      'drift_chain': '🔗',
      'speed': '🚀',
      'speed_reached': '🚀',
      'speed_sustained': '⚡',
      'nitro': '🚀',
      'nitro_used': '🚀',
      'nitro_efficiency': '⚡',
      'nitro_used': '🚀',
      'clean_race': '💎',
      'distance_driven': '🛣️',
      'distance_drifted': '🌪️',
      'drift_duration': '⏱️',
      'drift_chain': '🔗',
      'lap_time': '⏱️',
      'checkpoint_time': '🏁',
      'speed_reached': '🚀',
      'speed_sustained': '⚡',
      'nitro_used': '🚀',
      'nitro_efficiency': '⚡',
      'clean_race': '💎',
      'races_completed': '🏁',
      'races_won': '🏆',
      'races_won_night': '🌙',
    };
    return icons[mission.type] || '🎯';
  }

  function getUnitForType(type) {
    const units = {
      'race_completed': 'races',
      'races_completed': 'races',
      'races_won': 'wins',
      'races_won_night': 'wins',
      'drift_started': 'drift',
      'drifts_completed': 'drift',
      'drift_duration': 'sec',
      'drift_chain': 'drifts',
      'distance_driven': 'm',
      'distance_drifted': 'm',
      'drift_duration': 'sec',
      'drift_chain': 'drifts',
      'speed_reached': 'km/h',
      'speed_sustained': 'sec',
      'nitro_used': 'uses',
      'nitro_efficiency': 'race',
      'clean_race': 'race',
      'lap_time': 'ms',
      'checkpoint_time': 'ms',
      'speed_reached': 'km/h',
      'speed_sustained': 'sec',
      'nitro_used': 'uses',
      'nitro_efficiency': 'race',
      'clean_race': 'race',
    };
    return units[mission.type] || '';
  }

  function getMissionActions(missionId, progress) {
    if (!Missions23) return '';
    const progressData = Missions23.getMissionProgress ? Missions23.getMissionProgress(missionId) : { completed: false, claimed: false };

    if (progress.completed && !progress.claimed) {
      return `<button class="btn-claim" data-mission-id="${missionId}">CLAIM REWARD</button>`;
    } else if (progress.completed && progress.claimed) {
      return '<span class="claimed-badge">CLAIMED</span>';
    } else {
      return `<button class="btn-view" data-mission-id="${missionId}">VIEW</button>`;
    }
  }

  function getVehicleName(vehicleId) {
    const vehicles = {
      'falcon-gt': 'Falcon GT',
      'storm-x': 'Storm X',
      'titan-lux': 'Titan Lux',
      'ranger-x': 'Ranger X',
      'phantom-r': 'Phantom R'
    };
    return vehicles[vehicleId] || vehicleId;
  }

  function claimMissionReward(missionId) {
    if (Missions23 && typeof Missions23.claimMissionReward === 'function') {
      const result = Missions23.claimMissionReward(missionId);
      if (result) {
        // Refresh UI
        renderCurrentCategory();
        // Show notification
        if (UI && typeof UI.showNotification === 'function') {
          const mission = Missions23.getMissionById ? Missions23.getMissionById(missionId) : null;
          if (mission) {
            UI.showNotification('reward', 'Reward Claimed!', `+${mission.reward.xp} XP, ${mission.reward.coins} TECHIE`);
          }
        }
      }
    }

  function viewMissionDetails(missionId) {
    // Could open a detailed modal - for now just log
    console.log('[Missions23UI] View mission details:', missionId);
  }

  function renderCurrentCategory() {
    // This would be called when data updates
  }

  // Export
  return {
    init: function() {
      console.log('[Missions23UI] Initialized');
      return true;
    },
    showCategory: function(category) {
      // Show/hide category tabs
      document.querySelectorAll('.mission-tab').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.category === category);
      });
      document.querySelectorAll('.mission-category').forEach(el => {
        el.classList.toggle('active', el.id === `missions-${category}`);
      });
      currentCategory = category;
      // Re-render
      setTimeout(() => {
        const container = document.getElementById(`missions-${category}`);
        if (container) {
          // Re-render will happen via missionDataUpdated event
          window.dispatchEvent(new CustomEvent('missionDataUpdated'));
        }
      }, 0);
    },
    renderCategory: function(category) {
      // Trigger re-render
      window.dispatchEvent(new CustomEvent('missionDataUpdated'));
    }
  };
}
})();