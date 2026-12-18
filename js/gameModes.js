// ============================================================================
// EXTREME DRIVE 3D - RACING GAME MODES
// Career, Quick Race, Time Trial, Championship, Traffic Racing, Free Drive
// ============================================================================

const GameModes = (function() {

  let isInitialized = false;
  let currentMode = null;
  let modeData = null;

  // Game mode configurations
  const MODES = {
    'career': {
      name: 'Career',
      description: 'Progress through levels, unlock cars, earn rewards',
      icon: 'career',
      requiresTrack: true,
      requiresOpponents: true,
      maxOpponents: 5,
      laps: 'track_default',
      rewards: { xp: 100, coins: 500 },
      progression: true
    },
    'quick-race': {
      name: 'Quick Race',
      description: 'Single race with customizable settings',
      icon: 'flag',
      requiresTrack: true,
      requiresOpponents: true,
      maxOpponents: 5,
      laps: 'track_default',
      rewards: { xp: 50, coins: 300 },
      progression: false
    },
    'time-trial': {
      name: 'Time Trial',
      description: 'Race against the clock for the best lap time',
      icon: 'timer',
      requiresTrack: true,
      requiresOpponents: false,
      maxOpponents: 0,
      laps: 3,
      rewards: { xp: 75, coins: 400 },
      progression: false,
      ghostCar: true,
      bestTimeKey: 'bestTime'
    },
    'championship': {
      name: 'Championship',
      description: 'Series of races across multiple tracks',
      icon: 'trophy',
      requiresTrack: true,
      requiresOpponents: true,
      maxOpponents: 7,
      laps: 'track_default',
      rewards: { xp: 500, coins: 2000 },
      progression: true,
      rounds: 5,
      tracks: ['dubai-city', 'tokyo-neon', 'mountain-highway', 'coastal-highway', 'desert-highway']
    },
    'traffic-racing': {
      name: 'Traffic Racing',
      description: 'Race through heavy traffic at high speeds',
      icon: 'traffic',
      requiresTrack: true,
      requiresOpponents: true,
      maxOpponents: 5,
      trafficDensity: 'high',
      laps: 'track_default',
      rewards: { xp: 100, coins: 600 },
      progression: false
    },
    'free-drive': {
      name: 'Free Drive',
      description: 'Explore the world without time limits or objectives',
      icon: 'explore',
      requiresTrack: true,
      requiresOpponents: false,
      maxOpponents: 0,
      laps: 0,
      timeLimit: 0,
      rewards: { xp: 10, coins: 50 },
      progression: false,
      noTimeLimit: true,
      noCheckpoints: true
    }
  };

  // Championship state
  let championshipState = {
    currentRound: 0,
    totalRounds: 5,
    playerPoints: 0,
    opponentPoints: {},
    tracks: [],
    completed: false
  };

  // Initialize game modes
  function init() {
    isInitialized = true;
    console.log("[GameModes] Initialized");
    return true;
  }

  // Get mode configuration
  function getModeConfig(modeId) {
    return MODES[modeId] || null;
  }

  // Get all available modes
  function getAllModes() {
    return Object.keys(MODES).map(key => ({
      id: key,
      ...MODES[key]
    }));
  }

  // Start a game mode
  function startMode(modeId, options = {}) {
    const config = MODES[modeId];
    if (!config) {
      console.error("[GameModes] Unknown mode:", modeId);
      return false;
    }

    currentMode = modeId;
    modeData = {
      config: config,
      options: options,
      startTime: Date.now(),
      state: 'starting'
    };

    // Initialize mode-specific state
    switch (modeId) {
      case 'championship':
        initChampionship(options);
        break;
      case 'time-trial':
        initTimeTrial(options);
        break;
      case 'traffic-racing':
        initTrafficRacing(options);
        break;
      case 'free-drive':
        initFreeDrive(options);
        break;
      default:
        // Quick race and career use default setup
        break;
    }

    console.log("[GameModes] Started mode:", config.name);
    return true;
  }

  // Initialize championship mode
  function initChampionship(options) {
    const tracks = options.tracks || MODES.championship.tracks;
    championshipState = {
      currentRound: 0,
      totalRounds: tracks.length,
      playerPoints: 0,
      opponentPoints: {},
      tracks: tracks,
      completed: false,
      roundResults: []
    };

    modeData.championship = championshipState;
  }

  // Initialize time trial
  function initTimeTrial(options) {
    const state = SaveManager.load();
    const trackId = options.trackId || 'dubai-city';
    const bestTimeKey = `timeTrial_${trackId}`;

    modeData.timeTrial = {
      trackId: trackId,
      bestTime: state.progress[bestTimeKey] || null,
      currentLap: 0,
      lapTimes: [],
      ghostData: state.progress[`ghost_${trackId}`] || null
    };
  }

  // Initialize traffic racing
  function initTrafficRacing(options) {
    modeData.trafficRacing = {
      trafficDensity: options.density || 'high',
      trafficSpeed: options.speed || 'normal',
      nearMisses: 0,
      closeCalls: 0
    };
  }

  // Initialize free drive
  function initFreeDrive(options) {
    modeData.freeDrive = {
      timeLimit: options.timeLimit || 0,
      distanceDriven: 0,
      areasVisited: []
    };
  }

  // Get current mode
  function getCurrentMode() {
    return currentMode;
  }

  // Get current mode data
  function getModeData() {
    return modeData;
  }

  // Championship: get current round track
  function getChampionshipTrack() {
    if (!championshipState.tracks.length) return 'dubai-city';
    return championshipState.tracks[championshipState.currentRound];
  }

  // Championship: advance to next round
  function advanceChampionship(roundResult) {
    championshipState.currentRound++;
    championshipState.playerPoints += roundResult.playerPoints || 0;

    if (roundResult.opponentPoints) {
      Object.entries(roundResult.opponentPoints).forEach(([id, points]) => {
        championshipState.opponentPoints[id] = (championshipState.opponentPoints[id] || 0) + points;
      });
    }

    championshipState.roundResults.push(roundResult);

    if (championshipState.currentRound >= championshipState.totalRounds) {
      championshipState.completed = true;
      return { completed: true, finalStandings: getChampionshipStandings() };
    }

    return { completed: false, nextTrack: getChampionshipTrack() };
  }

  // Get championship standings
  function getChampionshipStandings() {
    const standings = [{
      name: 'Player',
      points: championshipState.playerPoints
    }];

    Object.entries(championshipState.opponentPoints).forEach(([id, points]) => {
      standings.push({ name: id, points });
    });

    standings.sort((a, b) => b.points - a.points);
    return standings;
  }

  // Time Trial: record lap time
  function recordLapTime(lapTime) {
    if (currentMode !== 'time-trial' || !modeData.timeTrial) return;

    modeData.timeTrial.lapTimes.push(lapTime);
    modeData.timeTrial.currentLap++;

    // Update best time
    if (!modeData.timeTrial.bestTime || lapTime < modeData.timeTrial.bestTime) {
      modeData.timeTrial.bestTime = lapTime;

      // Save to progress
      const state = SaveManager.load();
      const trackId = modeData.timeTrial.trackId;
      const bestTimeKey = `timeTrial_${trackId}`;
      state.progress[bestTimeKey] = lapTime;
      SaveManager.save(state);
    }

    return modeData.timeTrial;
  }

  // Time Trial: get ghost car data
  function getGhostData() {
    if (currentMode !== 'time-trial' || !modeData.timeTrial) return null;
    return modeData.timeTrial.ghostData;
  }

  // Traffic Racing: record near miss
  function recordNearMiss() {
    if (currentMode !== 'traffic-racing' || !modeData.trafficRacing) return;
    modeData.trafficRacing.nearMisses++;
    modeData.trafficRacing.closeCalls++;
  }

  // Free Drive: record area visit
  function recordAreaVisit(areaName) {
    if (currentMode !== 'free-drive' || !modeData.freeDrive) return;
    if (!modeData.freeDrive.areasVisited.includes(areaName)) {
      modeData.freeDrive.areasVisited.push(areaName);
    }
  }

  // Free Drive: update distance
  function updateFreeDriveDistance(distance) {
    if (currentMode !== 'free-drive' || !modeData.freeDrive) return;
    modeData.freeDrive.distanceDriven += distance;
  }

  // Get mode rewards
  function getRewards(modeId, position = 1) {
    const config = MODES[modeId];
    if (!config) return { xp: 0, coins: 0 };

    let xp = config.rewards.xp || 0;
    let coins = config.rewards.coins || 0;

    // Position multipliers
    if (config.requiresOpponents) {
      const positionMultipliers = { 1: 1.5, 2: 1.2, 3: 1.0, 4: 0.8, 5: 0.6 };
      const multiplier = positionMultipliers[position] || 0.5;
      xp = Math.floor(xp * multiplier);
      coins = Math.floor(coins * multiplier);
    }

    return { xp, coins };
  }

  // Check if mode is unlocked
  function isModeUnlocked(modeId) {
    const config = MODES[modeId];
    if (!config) return false;

    // All modes unlocked for now - could add level requirements
    if (modeId === 'championship') {
      const state = SaveManager.load();
      return state.player.level >= 5; // Championship unlocks at level 5
    }

    return true;
  }

  // End current mode
  function endMode(result = {}) {
    const wasMode = currentMode;
    currentMode = null;
    modeData = null;
    console.log("[GameModes] Ended mode:", wasMode);
    return { mode: wasMode, result };
  }

  // Dispose
  function dispose() {
    currentMode = null;
    modeData = null;
    championshipState = {
      currentRound: 0,
      totalRounds: 5,
      playerPoints: 0,
      opponentPoints: {},
      tracks: [],
      completed: false
    };
    isInitialized = false;
  }

  // Export public API
  return {
    init: init,
    getModeConfig: getModeConfig,
    getAllModes: getAllModes,
    startMode: startMode,
    getCurrentMode: getCurrentMode,
    getModeData: getModeData,
    getChampionshipTrack: getChampionshipTrack,
    advanceChampionship: advanceChampionship,
    getChampionshipStandings: getChampionshipStandings,
    recordLapTime: recordLapTime,
    getGhostData: getGhostData,
    recordNearMiss: recordNearMiss,
    recordAreaVisit: recordAreaVisit,
    updateFreeDriveDistance: updateFreeDriveDistance,
    getRewards: getRewards,
    isModeUnlocked: isModeUnlocked,
    endMode: endMode,
    dispose: dispose,
    isInitialized: () => isInitialized,
    MODES: MODES
  };

})();
