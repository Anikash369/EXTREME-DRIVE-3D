// ============================================================================
// EXTREME DRIVE 3D - ADVANCED RACE SYSTEM
// Countdown, starting grid, checkpoints, lap tracking, position calculation,
// finish line, results, restart
// ============================================================================

const RaceSystem = (function() {

  let isInitialized = false;
  let raceState = {
    phase: 'waiting', // waiting, countdown, racing, finished
    countdown: 3,
    countdownTimer: 0,
    startTime: 0,
    finishTime: 0,
    playerLap: 1,
    totalLaps: 3,
    checkpoints: [],
    currentCheckpoint: 0,
    playerProgress: 0,
    opponentProgress: {},
    raceResults: null,
    ghostTimes: [],
    bestLapTime: null,
    currentLapTime: 0,
    lapStartTime: 0
  };

  // Checkpoint configuration
  const CHECKPOINT_CONFIG = {
    radius: 15,
    minCheckpoints: 4,
    maxCheckpoints: 12
  };

  // Initialize race system
  function init(trackLength, totalLaps) {
    if (!trackLength) trackLength = 2000;
    if (!totalLaps) totalLaps = 3;

    raceState = {
      phase: 'waiting',
      countdown: 3,
      countdownTimer: 0,
      startTime: 0,
      finishTime: 0,
      playerLap: 1,
      totalLaps: totalLaps,
      checkpoints: [],
      currentCheckpoint: 0,
      playerProgress: 0,
      opponentProgress: {},
      raceResults: null,
      ghostTimes: [],
      bestLapTime: null,
      currentLapTime: 0,
      lapStartTime: 0
    };

    // Generate checkpoints around the track
    generateCheckpoints(trackLength);

    isInitialized = true;
    console.log("[RaceSystem] Initialized with", totalLaps, "laps");
    return true;
  }

  // Generate checkpoints along the track
  function generateCheckpoints(trackLength) {
    raceState.checkpoints = [];

    // Start/finish line
    raceState.checkpoints.push({
      index: 0,
      position: new BABYLON.Vector3(0, 0, 0),
      radius: CHECKPOINT_CONFIG.radius,
      isStartFinish: true,
      passed: false
    });

    // Intermediate checkpoints
    const numCheckpoints = Math.min(CHECKPOINT_CONFIG.maxCheckpoints,
      Math.max(CHECKPOINT_CONFIG.minCheckpoints, Math.floor(trackLength / 500)));

    for (let i = 1; i < numCheckpoints; i++) {
      const z = (i / numCheckpoints) * trackLength;
      raceState.checkpoints.push({
        index: i,
        position: new BABYLON.Vector3(0, 0, z),
        radius: CHECKPOINT_CONFIG.radius,
        isStartFinish: false,
        passed: false
      });
    }

    console.log("[RaceSystem] Generated", raceState.checkpoints.length, "checkpoints");
  }

  // Start the race countdown
  function startCountdown() {
    raceState.phase = 'countdown';
    raceState.countdown = 3;
    raceState.countdownTimer = 0;
    console.log("[RaceSystem] Countdown started");
  }

  // Update race system (called each frame)
  function update(deltaTime, player, opponents) {
    if (!isInitialized) return;

    switch (raceState.phase) {
      case 'countdown':
        updateCountdown(deltaTime);
        break;
      case 'racing':
        updateRacing(deltaTime, player, opponents);
        break;
      case 'finished':
        // Race finished, wait for restart or exit
        break;
    }
  }

  // Update countdown phase
  function updateCountdown(deltaTime) {
    raceState.countdownTimer += deltaTime;

    if (raceState.countdownTimer >= 1.0) {
      raceState.countdown--;
      raceState.countdownTimer = 0;

      if (raceState.countdown <= 0) {
        // Countdown finished - start race
        raceState.phase = 'racing';
        raceState.startTime = Date.now();
        raceState.lapStartTime = Date.now();
        raceState.currentCheckpoint = 0;
        raceState.playerProgress = 0;
        console.log("[RaceSystem] GO! Race started");
      }
    }
  }

  // Update racing phase
  function updateRacing(deltaTime, player, opponents) {
    if (!player) return;

    // Update lap timer
    raceState.currentLapTime = (Date.now() - raceState.lapStartTime) / 1000;

    // Check checkpoint progression
    checkCheckpoints(player);

    // Update opponent progress
    if (opponents) {
      updateOpponentProgress(opponents);
    }

    // Check finish condition
    checkFinish(player);

    // Update HUD elements would go here (delegated to main.js)
  }

  // Check if player passed a checkpoint
  function checkCheckpoints(player) {
    if (!player || !player.position) return;

    const checkpoints = raceState.checkpoints;
    let currentIdx = raceState.currentCheckpoint;

    // Check next checkpoint
    const nextIdx = (currentIdx + 1) % checkpoints.length;
    const checkpoint = checkpoints[nextIdx];

    if (!checkpoint) return;

    const dist = Math.sqrt(
      Math.pow(player.position.x - checkpoint.position.x, 2) +
      Math.pow(player.position.z - checkpoint.position.z, 2)
    );

    if (dist < checkpoint.radius && !checkpoint.passed) {
      // Checkpoint passed
      checkpoint.passed = true;
      raceState.currentCheckpoint = nextIdx;

      // If start/finish line passed
      if (checkpoint.isStartFinish) {
        handleLapComplete();
      }

      // Calculate player progress (0-1)
      raceState.playerProgress = nextIdx / checkpoints.length;

      console.log("[RaceSystem] Checkpoint", nextIdx, "passed");
    }
  }

  // Handle lap completion
  function handleLapComplete() {
    raceState.playerLap++;

    // Record lap time
    const lapTime = (Date.now() - raceState.lapStartTime) / 1000;

    // Update best lap time
    if (!raceState.bestLapTime || lapTime < raceState.bestLapTime) {
      raceState.bestLapTime = lapTime;
    }

    // Store for ghost car
    raceState.ghostTimes.push({
      lap: raceState.playerLap - 1,
      time: lapTime
    });

    // Reset checkpoint passed flags for new lap
    raceState.checkpoints.forEach(cp => cp.passed = false);
    raceState.checkpoints[0].passed = true; // Start/finish always "passed" at start of lap

    raceState.lapStartTime = Date.now();

    console.log("[RaceSystem] Lap", raceState.playerLap - 1, "completed in", lapTime.toFixed(2), "s");

    // Check if race finished
    if (raceState.playerLap > raceState.totalLaps) {
      finishRace();
    }
  }

  // Update opponent progress
  function updateOpponentProgress(opponents) {
    if (!opponents) return;

    const checkpoints = raceState.checkpoints;

    opponents.forEach(opp => {
      if (!opp || !opp.position || !opp.mesh) return;

      // Find which checkpoint opponent is approaching
      let currentIdx = raceState.opponentProgress[opp.id]?.currentCheckpoint || 0;
      const nextIdx = (currentIdx + 1) % checkpoints.length;
      const checkpoint = checkpoints[nextIdx];

      if (!checkpoint) return;

      const dist = Math.sqrt(
        Math.pow(opp.position.x - checkpoint.position.x, 2) +
        Math.pow(opp.position.z - checkpoint.position.z, 2)
      );

      if (dist < checkpoint.radius) {
        raceState.opponentProgress[opp.id] = {
          currentCheckpoint: nextIdx,
          lap: raceState.opponentProgress[opp.id]?.lap || 1,
          progress: nextIdx / checkpoints.length
        };

        // Check for lap completion
        if (checkpoint.isStartFinish) {
          raceState.opponentProgress[opp.id].lap++;
        }
      }
    });
  }

  // Check if player finished the race
  function checkFinish(player) {
    if (raceState.playerLap > raceState.totalLaps) {
      finishRace();
    }
  }

  // Finish the race
  function finishRace() {
    if (raceState.phase === 'finished') return;

    raceState.phase = 'finished';
    raceState.finishTime = Date.now();
    raceState.raceResults = {
      totalTime: (raceState.finishTime - raceState.startTime) / 1000,
      playerLaps: raceState.totalLaps,
      bestLapTime: raceState.bestLapTime,
      lapTimes: raceState.ghostTimes.map(g => g.time),
      finalPosition: raceState.finalPosition || 1,
      opponentPositions: {}
    };

    console.log("[RaceSystem] Race finished in", raceState.raceResults.totalTime.toFixed(2), "s");
  }

  // Get current race state
  function getRaceState() {
    return { ...raceState };
  }

  // Get countdown value for display
  function getCountdown() {
    if (raceState.phase !== 'countdown') return null;
    return raceState.countdown;
  }

  // Get current lap info
  function getLapInfo() {
    return {
      currentLap: raceState.playerLap,
      totalLaps: raceState.totalLaps,
      currentLapTime: raceState.currentLapTime,
      bestLapTime: raceState.bestLapTime,
      lapProgress: raceState.playerProgress
    };
  }

  // Get race results
  function getResults() {
    return raceState.raceResults;
  }

  // Restart the race
  function restartRace(trackLength, totalLaps) {
    init(trackLength, totalLaps);
    startCountdown();
  }

  // Reset for new race
  function reset(trackLength, totalLaps) {
    init(trackLength, totalLaps);
  }

  // Dispose
  function dispose() {
    raceState = {
      phase: 'waiting',
      countdown: 3,
      checkpoints: [],
      opponentProgress: {}
    };
    isInitialized = false;
  }

  // Export public API
  return {
    init: init,
    startCountdown: startCountdown,
    update: update,
    getRaceState: getRaceState,
    getCountdown: getCountdown,
    getLapInfo: getLapInfo,
    getResults: getResults,
    restartRace: restartRace,
    reset: reset,
    dispose: dispose,
    isInitialized: () => isInitialized
  };

})();
