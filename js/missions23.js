// ============================================================================
// EXTREME DRIVE 3D - MISSIONS & CHALLENGES (Phase 23)
// Comprehensive mission system: daily, weekly, career, driving challenges, time trials, special events
// Offline-first, integrated with existing save, progression, achievements, economy
// ============================================================================

const Missions23 = (function() {

  let isInitialized = false;

  // ============================================================================
  // MISSION DEFINITIONS
  // ============================================================================

  // Daily Missions (reset daily at midnight local time)
  const dailyMissions = [
    {
      id: 'daily_race_1',
      category: 'daily',
      subcategory: 'race',
      title: 'Daily Racer',
      description: 'Complete 1 race today',
      type: 'race_completed',
      target: 1,
      reward: { xp: 200, coins: 500 },
      resetType: 'daily',
      resetTime: 0 // midnight
    },
    {
      id: 'daily_race_3',
      category: 'daily',
      subcategory: 'race',
      title: 'Daily Racer Pro',
      description: 'Complete 3 races today',
      type: 'race_completed',
      target: 3,
      reward: { xp: 500, coins: 1000 },
      resetType: 'daily'
    },
    {
      id: 'daily_drift_1',
      category: 'daily',
      subcategory: 'drift',
      title: 'Daily Drifter',
      description: 'Drift for 500 meters today',
      type: 'distance_drifted',
      target: 500,
      reward: { xp: 300, coins: 750 },
      resetType: 'daily'
    },
    {
      id: 'daily_distance_1',
      category: 'daily',
      subcategory: 'distance',
      title: 'Daily Commuter',
      description: 'Drive 10 km today',
      type: 'distance_driven',
      target: 10000,
      reward: { xp: 200, coins: 500 },
      resetType: 'daily'
    },
    {
      id: 'daily_nitro_1',
      category: 'daily',
      subcategory: 'nitro',
      title: 'Daily Boost',
      description: 'Use nitro 5 times today',
      type: 'nitro_used',
      target: 5,
      reward: { xp: 250, coins: 600 },
      resetType: 'daily'
    },
    {
      id: 'daily_speed_1',
      category: 'daily',
      subcategory: 'speed',
      title: 'Speed Demon Daily',
      description: 'Reach 150 km/h today',
      type: 'speed_reached',
      target: 150,
      reward: { xp: 300, coins: 800 },
      resetType: 'daily'
    },

    // Weekly Missions
    {
      id: 'weekly_race_10',
      category: 'weekly',
      subcategory: 'race',
      title: 'Weekly Champion',
      description: 'Win 5 races this week',
      type: 'races_won',
      target: 5,
      reward: { xp: 2000, coins: 5000 },
      resetType: 'weekly'
    },
    {
      id: 'weekly_distance_100',
      category: 'weekly',
      subcategory: 'distance',
      title: 'Weekly Road Warrior',
      description: 'Drive 500 km this week',
      type: 'distance_driven',
      target: 500000,
      reward: { xp: 3000, coins: 7500 },
      resetType: 'weekly'
    },
    {
      id: 'weekly_drift_50',
      category: 'weekly',
      subcategory: 'drift',
      title: 'Weekly Drift King',
      description: 'Drift 20,000 meters this week',
      type: 'distance_drifted',
      target: 20000,
      reward: { xp: 2500, coins: 6000 },
      resetType: 'weekly'
    },
    {
      id: 'weekly_speed_200',
      category: 'weekly',
      subcategory: 'speed',
      title: 'Weekly Speed Demon',
      description: 'Reach 250 km/h this week',
      type: 'speed_reached',
      target: 250,
      reward: { xp: 2000, coins: 5000 },
      resetType: 'weekly'
    },
    {
      id: 'weekly_nitro_50',
      category: 'weekly',
      subcategory: 'nitro',
      title: 'Weekly Boost Junkie',
      description: 'Use nitro 50 times this week',
      type: 'nitro_used',
      target: 50,
      reward: { xp: 1500, coins: 4000 },
      resetType: 'weekly'
    },

    // Career Missions (progressive, unlock sequentially)
    {
      id: 'career_1',
      category: 'career',
      subcategory: 'intro',
      title: 'Welcome to Extreme Drive',
      description: 'Complete your first race',
      type: 'race_completed',
      target: 1,
      reward: { xp: 500, coins: 1000, unlockVehicle: null },
      careerOrder: 1,
      prerequisites: []
    },
    {
      id: 'career_2',
      category: 'career',
      subcategory: 'progression',
      title: 'Rising Star',
      description: 'Win 3 races',
      type: 'races_won',
      target: 3,
      reward: { xp: 1000, coins: 2500, unlockVehicle: null },
      careerOrder: 2,
      prerequisites: ['career_1']
    },
    {
      id: 'career_3',
      category: 'career',
      subcategory: 'progression',
      title: 'Drift Novice',
      description: 'Drift for 1000 meters total',
      type: 'distance_drifted',
      target: 1000,
      reward: { xp: 800, coins: 2000 },
      careerOrder: 3,
      prerequisites: ['career_2']
    },
    {
      id: 'career_4',
      category: 'career',
      subcategory: 'progression',
      title: 'Speed Enthusiast',
      description: 'Reach 180 km/h in any race',
      type: 'speed_reached',
      target: 180,
      reward: { xp: 1200, coins: 3000 },
      careerOrder: 4,
      prerequisites: ['career_3']
    },
    {
      id: 'career_5',
      category: 'career',
      subcategory: 'progression',
      title: 'Nitro Novice',
      description: 'Use nitro 20 times',
      type: 'nitro_used',
      target: 20,
      reward: { xp: 1000, coins: 2500 },
      careerOrder: 5,
      prerequisites: ['career_4']
    },
    {
      id: 'career_6',
      category: 'career',
      subcategory: 'progression',
      title: 'Distance Runner',
      description: 'Drive 50 km total',
      type: 'distance_driven',
      target: 50000,
      reward: { xp: 1500, coins: 4000 },
      careerOrder: 6,
      prerequisites: ['career_5']
    },
    {
      id: 'career_7',
      category: 'career',
      subcategory: 'progression',
      title: 'Race Veteran',
      description: 'Complete 10 races',
      type: 'races_completed',
      target: 10,
      reward: { xp: 2000, coins: 5000, unlockVehicle: 'storm-x' },
      careerOrder: 7,
      prerequisites: ['career_6']
    },
    {
      id: 'career_8',
      category: 'career',
      subcategory: 'mastery',
      title: 'Drift Master',
      description: 'Drift 50,000 meters total',
      type: 'distance_drifted',
      target: 50000,
      reward: { xp: 3000, coins: 8000 },
      careerOrder: 8,
      prerequisites: ['career_7']
    },
    {
      id: 'career_9',
      category: 'career',
      subcategory: 'mastery',
      title: 'Speed King',
      description: 'Reach 280 km/h',
      type: 'speed_reached',
      target: 280,
      reward: { xp: 4000, coins: 10000, unlockVehicle: 'titan-lux' },
      careerOrder: 9,
      prerequisites: ['career_8']
    },
    {
      id: 'career_10',
      category: 'career',
      subcategory: 'mastery',
      title: 'Legend',
      description: 'Win 50 races',
      type: 'races_won',
      target: 50,
      reward: { xp: 10000, coins: 25000, unlockVehicle: 'phantom-r' },
      careerOrder: 10,
      prerequisites: ['career_9']
    },

    // Driving Challenges
    {
      id: 'challenge_drift_1',
      category: 'challenge',
      subcategory: 'drift',
      title: 'Drift Challenge: Initiate',
      description: 'Perform a drift lasting 5 seconds',
      type: 'drift_duration',
      target: 5,
      reward: { xp: 500, coins: 1500 },
      challengeType: 'drift'
    },
    {
      id: 'challenge_drift_2',
      category: 'challenge',
      subcategory: 'drift',
      title: 'Drift Challenge: Chain',
      description: 'Chain 3 drifts in one race',
      type: 'drift_chain',
      target: 3,
      reward: { xp: 1000, coins: 3000 },
      challengeType: 'drift'
    },
    {
      id: 'challenge_speed_1',
      category: 'challenge',
      subcategory: 'speed',
      title: 'Speed Challenge: Sprint',
      description: 'Maintain 200+ km/h for 10 seconds',
      type: 'speed_sustained',
      target: 10,
      reward: { xp: 800, coins: 2500 },
      challengeType: 'speed'
    },
    {
      id: 'challenge_nitro_1',
      category: 'challenge',
      subcategory: 'nitro',
      title: 'Nitro Challenge: Efficiency',
      description: 'Complete a race using only 1 nitro activation',
      type: 'nitro_efficiency',
      target: 1,
      reward: { xp: 1000, coins: 3000 },
      challengeType: 'nitro'
    },
    {
      id: 'challenge_perfect_1',
      category: 'challenge',
      subcategory: 'perfect',
      title: 'Perfect Run',
      description: 'Complete a race without hitting any walls',
      type: 'clean_race',
      target: 1,
      reward: { xp: 2000, coins: 5000 },
      challengeType: 'perfect'
    },

    // Time Trial Missions
    {
      id: 'timetrial_1',
      category: 'timetrial',
      subcategory: 'lap',
      title: 'Time Trial: Dubai Sprint',
      description: 'Complete a lap on Dubai City under 1:30.000',
      type: 'lap_time',
      target: 90000, // milliseconds
      trackId: 'dubai-city',
      reward: { xp: 1000, coins: 3000 },
      trackId: 'dubai-city'
    },
    {
      id: 'timetrial_2',
      category: 'timetrial',
      subcategory: 'lap',
      title: 'Time Trial: Tokyo Neon',
      description: 'Complete a lap on Tokyo Neon under 1:45.000',
      type: 'lap_time',
      target: 105000,
      trackId: 'tokyo-neon',
      reward: { xp: 1200, coins: 3500 },
      trackId: 'tokyo-neon'
    },
    {
      id: 'timetrial_3',
      category: 'timetrial',
      subcategory: 'lap',
      title: 'Time Trial: Mountain Pass',
      description: 'Complete a lap on Mountain Highway under 2:00.000',
      type: 'lap_time',
      target: 120000,
      trackId: 'mountain-highway',
      reward: { xp: 1500, coins: 4000 },
      trackId: 'mountain-highway'
    },
    {
      id: 'timetrial_4',
      category: 'timetrial',
      subcategory: 'checkpoint',
      title: 'Checkpoint Hunter: Dubai',
      description: 'Pass all checkpoints on Dubai City under 2:00.000',
      type: 'checkpoint_time',
      target: 120000,
      trackId: 'dubai-city',
      reward: { xp: 1500, coins: 4000 },
      trackId: 'dubai-city'
    },

    // Special Events (time-limited, but work offline with local date checking)
    {
      id: 'event_weekend_warrior',
      category: 'event',
      subcategory: 'weekend',
      title: 'Weekend Warrior',
      description: 'Complete 10 races on a weekend',
      type: 'races_completed',
      target: 10,
      reward: { xp: 5000, coins: 15000, unlockVehicle: 'ranger-x' },
      eventType: 'weekend',
      activeDays: [0, 6] // Sunday, Saturday
    },
    {
      id: 'event_midnight_madness',
      category: 'event',
      subcategory: 'night',
      title: 'Midnight Madness',
      description: 'Win 3 races between midnight and 6 AM',
      type: 'races_won_night',
      target: 3,
      reward: { xp: 3000, coins: 8000 },
      eventType: 'night',
      activeHours: [0, 6]
    },
    {
      id: 'event_holiday_special',
      category: 'event',
      subcategory: 'holiday',
      title: 'Holiday Special',
      description: 'Complete 5 special holiday races',
      type: 'race_completed',
      target: 5,
      reward: { xp: 5000, coins: 15000, unlockVehicle: 'phantom-r' },
      eventType: 'holiday'
    }
  ];

  // All missions combined
  const allMissions = [
    ...dailyMissions,
    ...weeklyMissions,
    ...careerMissions,
    ...challengeMissions,
    ...timeTrialMissions,
    ...specialEvents
  ];

  // ============================================================================
  // MISSION STATE MANAGEMENT
  // ============================================================================

  let missionProgress = {}; // missionId -> { progress, completed, claimed, startedAt, completedAt }

  // ============================================================================
  // UTILITY FUNCTIONS
  // ============================================================================

  function getTodayKey() {
    const now = new Date();
    return now.toISOString().split('T')[0]; // YYYY-MM-DD
  }

  function getWeekKey() {
    const now = new Date();
    const year = now.getFullYear();
    const week = getWeekNumber(now);
    return `${year}-W${week.toString().padStart(2, '0')}`;
  }

  function getWeekNumber(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  }

  function isWeekend() {
    const day = new Date().getDay();
    return day === 0 || day === 6;
  }

  function isNight() {
    const hour = new Date().getHours();
    return hour >= 0 && hour < 6;
  }

  function isWeekendDay() {
    return isWeekend();
  }

  function isNightTime() {
    return isNight();
  }

  // ============================================================================
  // MISSION STATE MANAGEMENT
  // ============================================================================

  function getMissionState() {
    const state = SaveManager.load();
    if (!state.missions23) {
      state.missions23 = {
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
      };
      SaveManager.save(state);
    }
    return state.missions23;
  }

  function saveMissionState(missionData) {
    const state = SaveManager.load();
    state.missions23 = missionData;
    SaveManager.save(state);
  }

  function resetDailyMissions() {
    const missionData = getMissionState();
    const today = getTodayKey();

    if (missionData.lastDailyReset !== today) {
      missionData.dailyProgress = {};
      missionData.lastDailyReset = today;
      // Re-activate daily missions
      dailyMissions.forEach(m => {
        missionData.activeMissionIds = missionData.activeMissionIds || [];
        if (!missionData.activeMissionIds.includes(m.id)) {
          missionData.activeMissionIds.push(m.id);
        }
      });
      saveMissionState(missionData);
    }
  }

  function resetWeeklyMissions() {
    const missionData = getMissionState();
    const weekKey = getWeekKey();

    if (missionData.lastWeeklyReset !== getWeekKey()) {
      missionData.weeklyProgress = {};
      missionData.lastWeeklyReset = getWeekKey();
      weeklyMissions.forEach(m => {
        missionData.activeMissionIds = missionData.activeMissionIds || [];
        if (!missionData.activeMissionIds.includes(m.id)) {
          missionData.activeMissionIds.push(m.id);
        }
      });
      saveMissionState(missionData);
    }
  }

  // ============================================================================
  // INITIALIZATION
  // ============================================================================

  function init() {
    isInitialized = true;

    // Reset daily/weekly if needed
    resetDailyMissions();
    resetWeeklyMissions();

    // Ensure active mission IDs are populated
    const missionData = getMissionState();
    if (!missionData.activeMissionIds || missionData.activeMissionIds.length === 0) {
      missionData.activeMissionIds = [];
      [...dailyMissions, ...weeklyMissions, ...careerMissions, ...challengeMissions, ...timeTrialMissions, ...specialEvents]
        .filter(m => isMissionAvailable(m))
        .forEach(m => missionData.activeMissionIds.push(m.id));
      saveMissionState(missionData);
    }

    console.log('[Missions23] Initialized with', getAllMissions().length, 'total missions');
    return true;
  }

  function isMissionAvailable(mission) {
    // Check if mission is available based on time, prerequisites, etc.
    if (mission.category === 'daily') return true;
    if (mission.category === 'weekly') return true;
    if (mission.category === 'career') {
      // Check prerequisites
      const state = SaveManager.load();
      const completed = state.missions23?.completedMissions || [];
      return mission.prerequisites?.every(p => completed.includes(p)) ?? true;
    }
    if (mission.category === 'event') {
      // Check if event is active
      if (mission.activeDays && !mission.activeDays.includes(new Date().getDay())) return false;
      if (mission.activeHours) {
        const hour = new Date().getHours();
        if (hour < mission.activeHours[0] || hour >= mission.activeHours[1]) return false;
      }
      return true;
    }
    return true;
  }

  // ============================================================================
  // PROGRESS TRACKING
  // ============================================================================

  function updateMissionProgress(missionId, progress, metadata = {}) {
    const missionData = getMissionState();
    const mission = getMissionById(missionId);
    if (!mission) return false;

    if (!missionData[getProgressKey(mission.category)]) {
      missionData[getProgressKey(mission.category)] = {};
    }

    const progressKey = getProgressKey(mission.category);
    if (!missionData[progressKey][missionId]) {
      missionData[progressKey][missionId] = {
        progress: 0,
        completed: false,
        claimed: false,
        startedAt: Date.now(),
        metadata: {}
      };
    }

    const missionProgress = missionData[progressKey][missionId];

    // Don't update if already completed
    if (missionProgress.completed) return false;

    // Update progress
    const oldProgress = missionProgress.progress;
    missionData.progress = Math.max(missionData.progress, progress);

    // Store metadata (e.g., max speed, drift distance, etc.)
    if (metadata.maxSpeed) missionProgress.metadata.maxSpeed = Math.max(missionProgress.metadata.maxSpeed || 0, metadata.maxSpeed);
    if (metadata.distanceDrifted) missionProgress.metadata.distanceDrifted = (missionProgress.metadata.distanceDrifted || 0) + metadata.distanceDrifted;
    if (metadata.nitroUsed) missionProgress.metadata.nitroUsed = (missionProgress.metadata.nitroUsed || 0) + 1;
    if (metadata.distanceDriven) missionProgress.metadata.distanceDriven = (missionProgress.metadata.distanceDriven || 0) + metadata.distanceDriven;
    if (metadata.racesWon) missionProgress.metadata.racesWon = (missionProgress.metadata.racesWon || 0) + 1;
    if (metadata.racesCompleted) missionProgress.metadata.racesCompleted = (missionProgress.metadata.racesCompleted || 0) + 1;
    if (metadata.cleanRace) missionProgress.metadata.cleanRace = true;
    if (metadata.driftDuration) missionProgress.metadata.maxDriftDuration = Math.max(missionProgress.metadata.maxDriftDuration || 0, metadata.driftDuration);
    if (metadata.driftChain) missionProgress.metadata.maxDriftChain = Math.max(missionProgress.metadata.maxDriftChain || 0, metadata.driftChain);
    if (metadata.sustainedSpeedTime) missionProgress.metadata.maxSustainedSpeedTime = Math.max(missionProgress.metadata.maxSustainedSpeedTime || 0, metadata.sustainedSpeedTime);
    if (metadata.nitroEfficiency) missionProgress.metadata.nitroEfficiency = true;
    if (metadata.cleanRace) missionProgress.metadata.cleanRace = true;
    if (metadata.lapTime) missionProgress.metadata.bestLapTime = Math.min(missionProgress.metadata.bestLapTime || Infinity, metadata.lapTime);
    if (metadata.checkpointTime) missionProgress.metadata.bestCheckpointTime = Math.min(missionProgress.metadata.bestCheckpointTime || Infinity, metadata.checkpointTime);

    // Check completion
    const missionDef = getMissionById(missionId);
    if (missionDef && missionProgress.progress >= missionDef.target) {
      missionProgress.completed = true;
      missionProgress.completedAt = Date.now();

      // Add to completed missions
      const state = SaveManager.load();
      if (!state.missions23.completedMissions.includes(missionId)) {
        state.missions23.completedMissions.push(missionId);
        SaveManager.save(state);
      }

      // Auto-claim rewards for non-career missions (career missions require manual claim)
      if (mission.category !== 'career') {
        claimReward(missionId);
      }

      // Notify
      notifyMissionCompleted(missionId);
    }

    saveMissionState(missionData);
    return true;
  }

  function getProgressKey(category) {
    const map = {
      'daily': 'dailyProgress',
      'weekly': 'weeklyProgress',
      'career': 'careerProgress',
      'challenge': 'challengeProgress',
      'timetrial': 'timeTrialProgress',
      'event': 'eventProgress'
    };
    return map[category] || 'otherProgress';
  }

  function getMissionById(id) {
    return allMissions.find(m => m.id === id);
  }

  function getMissionProgress(missionId) {
    const missionData = getMissionState();
    const mission = getMissionById(missionId);
    if (!mission) return null;
    const progressKey = getProgressKey(mission.category);
    return missionData[getProgressKey(mission.category)]?.[missionId] || { progress: 0, completed: false, claimed: false };
  }

  // ============================================================================
  // REWARD SYSTEM
  // ============================================================================

  function claimReward(missionId) {
    const missionData = getMissionState();
    const mission = getMissionById(missionId);
    if (!mission) return false;

    const progressKey = getProgressKey(mission.category);
    const progress = missionData[getProgressKey(mission.category)]?.[missionId];

    if (!progress || !progress.completed || progress.claimed) {
      return false;
    }

    // Award rewards
    const state = SaveManager.load();
    state.player.xp += mission.reward.xp;
    state.player.coins += mission.reward.coins;
    state.player.totalXP = (state.player.totalXP || 0) + mission.reward.xp;

    // Handle vehicle unlock
    if (mission.reward.unlockVehicle) {
      if (!state.vehicles.unlocked.includes(mission.reward.unlockVehicle)) {
        state.vehicles.unlocked.push(mission.reward.unlockVehicle);
      }
    }

    // Mark as claimed
    missionData[getProgressKey(mission.category)][missionId].claimed = true;
    state.missions23.claimedRewards.push(missionId);

    // Add to history
    state.missions23.missionHistory.push({
      missionId,
      completedAt: Date.now(),
      claimedAt: Date.now(),
      reward: mission.reward
    });

    SaveManager.save(state);
    saveMissionState(missionData);

    // Notify
    notifyRewardClaimed(missionId);

    return true;
  }

  // ============================================================================
  // NOTIFICATIONS
  // ============================================================================

  function notifyMissionCompleted(missionId) {
    const mission = getMissionById(missionId);
    if (!mission) return;

    if (UI && typeof UI.showNotification === 'function') {
      UI.showNotification('mission_completed', mission.title, `Mission completed!`,
        `+${mission.reward.xp} XP, ${mission.reward.coins} TECHIE`);
    }
  }

  function notifyRewardClaimed(missionId) {
    const mission = getMissionById(missionId);
    if (!mission) return;

    if (UI && typeof UI.showNotification === 'function') {
      UI.showNotification('reward_claimed', 'Reward Claimed', mission.title,
        `+${mission.reward.xp} XP, ${mission.reward.coins} TECHIE`);
    }
  }

  function notifyMissionUnlocked(missionId) {
    const mission = getMissionById(missionId);
    if (!mission) return;

    if (UI && typeof UI.showNotification === 'function') {
      UI.showNotification('mission_unlocked', 'New Mission Unlocked!', mission.title,
        `Target: ${mission.target} ${mission.type}`);
    }
  }

  // ============================================================================
  // PUBLIC API
  // ============================================================================

  function getAllMissions() {
    return allMissions;
  }

  function getMissionsByCategory(category) {
    return allMissions.filter(m => m.category === category);
  }

  function getActiveMissions() {
    const missionData = getMissionState();
    return (missionData.activeMissionIds || [])
      .map(id => getMissionById(id))
      .filter(Boolean);
  }

  function getMissionById(id) {
    return allMissions.find(m => m.id === id);
  }

  function getMissionProgressData(missionId) {
    return getMissionProgress(missionId);
  }

  function isMissionCompleted(missionId) {
    const progress = getMissionProgress(missionId);
    return progress?.completed === true;
  }

  function isMissionClaimed(missionId) {
    const progress = getMissionProgress(missionId);
    return progress?.claimed === true;
  }

  function getMissionsByCategoryWithProgress(category) {
    return getMissionsByCategory(category).map(mission => ({
      ...mission,
      progress: getMissionProgress(mission.id)
    }));
  }

  function getDailyMissions() {
    return getMissionsByCategoryWithProgress('daily');
  }

  function getWeeklyMissions() {
    return getMissionsByCategoryWithProgress('weekly');
  }

  function getCareerMissions() {
    return getMissionsByCategoryWithProgress('career');
  }

  function getChallengeMissions() {
    return getMissionsByCategoryWithProgress('challenge');
  }

  function getTimeTrialMissions() {
    return getMissionsByCategoryWithProgress('timetrial');
  }

  function getEventMissions() {
    return getMissionsByCategoryWithProgress('event');
  }

  function claimMissionReward(missionId) {
    return claimReward(missionId);
  }

  function getTotalMissionRewards() {
    const missionData = getMissionState();
    let totalXP = 0, totalCoins = 0;
    Object.values(missionData.claimedRewards || {}).forEach(missionId => {
      const mission = getMissionById(missionId);
      if (mission) {
        totalXP += mission.reward.xp;
        totalCoins += mission.reward.coins;
      }
    });
    return { xp: totalXP, coins: totalCoins };
  }

  // Dispose
  function dispose() {
    isInitialized = false;
  }

  // Export public API
  return {
    init: init,
    getAllMissions: getAllMissions,
    getMissionsByCategory: getMissionsByCategory,
    getActiveMissions: getActiveMissions,
    getMissionById: getMissionById,
    getMissionProgress: getMissionProgressData,
    isMissionCompleted: isMissionCompleted,
    isMissionClaimed: isMissionClaimed,
    getMissionsByCategoryWithProgress: getMissionsByCategoryWithProgress,
    getDailyMissions: getDailyMissions,
    getWeeklyMissions: getWeeklyMissions,
    getCareerMissions: getCareerMissions,
    getChallengeMissions: getChallengeMissions,
    getTimeTrialMissions: getTimeTrialMissions,
    getEventMissions: getEventMissions,
    updateMissionProgress: updateMissionProgress,
    claimMissionReward: claimMissionReward,
    getTotalMissionRewards: getTotalMissionRewards,
    getMissionsByCategory: getMissionsByCategory,
    dispose: dispose,
    isInitialized: () => isInitialized
  };

})();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Missions23;
}