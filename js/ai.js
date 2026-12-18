// ============================================================================
// EXTREME DRIVE 3D - AI RACING OPPONENTS
// Racing AI with path following, steering, acceleration, braking,
// overtaking, difficulty levels, collision avoidance, and race positions
// ============================================================================

const AIRacing = (function() {

  let scene = null;
  let isInitialized = false;
  let opponents = [];
  let racingLine = [];
  let trackBounds = { minX: -15, maxX: 15, length: 2000 };

  // AI Difficulty levels
  const DIFFICULTY = {
    EASY: {
      name: 'Easy',
      maxSpeed: 0.7,
      reactionTime: 0.4,
      corneringSkill: 0.6,
      overtakingAggression: 0.3,
      mistakeFrequency: 0.15,
      perfectLapTime: 1.3
    },
    MEDIUM: {
      name: 'Medium',
      maxSpeed: 0.85,
      reactionTime: 0.25,
      corneringSkill: 0.8,
      overtakingAggression: 0.5,
      mistakeFrequency: 0.08,
      perfectLapTime: 1.15
    },
    HARD: {
      name: 'Hard',
      maxSpeed: 0.95,
      reactionTime: 0.15,
      corneringSkill: 0.95,
      overtakingAggression: 0.75,
      mistakeFrequency: 0.03,
      perfectLapTime: 1.05
    },
    EXPERT: {
      name: 'Expert',
      maxSpeed: 1.05,
      reactionTime: 0.08,
      corneringSkill: 1.0,
      overtakingAggression: 0.9,
      mistakeFrequency: 0.01,
      perfectLapTime: 1.0
    }
  };

  let currentDifficulty = DIFFICULTY.MEDIUM;

  // Initialize AI racing system
  function init(sceneRef, trackConfig) {
    if (!sceneRef) {
      sceneRef = Engine.getScene();
    }
    if (!sceneRef) {
      console.warn("[AIRacing] Scene not available");
      return false;
    }

    scene = sceneRef;

    // Setup track bounds from config
    if (trackConfig) {
      trackBounds = {
        minX: trackConfig.minX || -15,
        maxX: trackConfig.maxX || 15,
        length: trackConfig.length || 2000
      };
    }

    // Generate racing line (optimal path)
    generateRacingLine();

    isInitialized = true;
    console.log("[AIRacing] Initialized with difficulty:", currentDifficulty.name);
    return true;
  }

  // Generate optimal racing line through track
  function generateRacingLine() {
    racingLine = [];
    const segmentCount = 200;
    const segmentLength = trackBounds.length / segmentCount;

    for (let i = 0; i <= segmentCount; i++) {
      const z = i * segmentLength;
      const progress = i / segmentCount;

      // Racing line hugs inside of corners (x = 0 is center)
      // Add some variation for realistic racing line
      let targetX = 0;
      const curveFreq = 3;
      targetX = Math.sin(progress * Math.PI * curveFreq) * 3;
      targetX += Math.sin(progress * Math.PI * curveFreq * 2) * 1.5;

      // Keep within track bounds
      targetX = Math.max(trackBounds.minX + 2, Math.min(trackBounds.maxX - 2, targetX));

      racingLine.push({
        z: z,
        x: targetX,
        targetSpeed: getTargetSpeedForCorner(progress)
      });
    }

    console.log("[AIRacing] Racing line generated with", racingLine.length, "points");
  }

  // Get target speed based on corner sharpness
  function getTargetSpeedForCorner(progress) {
    // Sharper corners = lower target speed
    const curvature = Math.abs(Math.cos(progress * Math.PI * 3) * 3 + Math.cos(progress * Math.PI * 6) * 1.5);
    const baseSpeed = 100;
    const cornerSpeed = baseSpeed - curvature * 30;
    return Math.max(40, cornerSpeed);
  }

  // Create AI opponent vehicle
  function createOpponent(opponentId, vehicleId, startPosition, difficulty = null) {
    const diff = difficulty || currentDifficulty;
    const vehicleData = EXTREME_DRIVE_CONFIG.vehicles.find(v => v.id === vehicleId) ||
                        EXTREME_DRIVE_CONFIG.vehicles[0];

    const opponent = {
      id: opponentId,
      vehicleId: vehicleId,
      vehicleData: vehicleData,
      difficulty: diff,
      position: new BABYLON.Vector3(startPosition.x, 0.6, startPosition.z),
      rotation: 0,
      speed: 0,
      targetSpeed: 0,
      steerAngle: 0,
      throttle: 0,
      brake: 0,
      nitro: 100,
      isNitroActive: false,
      currentLineIndex: 0,
      lap: 1,
      position: 1,
      distanceTraveled: 0,
      reactionTimer: 0,
      state: 'racing', // racing, overtaking, avoiding, recovering
      overtakeTarget: null,
      overtakeSide: 0, // -1 left, 1 right
      mistakeTimer: 0,
      isMakingMistake: false,
      lastPositionUpdate: 0
    };

    opponents.push(opponent);
    return opponent;
  }

  // Spawn AI opponents for a race
  function spawnOpponents(count, trackId, difficulty = null) {
    // Clear existing opponents
    opponents.forEach(opp => {
      if (opp.mesh) {
        try { opp.mesh.dispose(); } catch (e) {}
      }
    });
    opponents = [];

    const vehicleIds = ['falcon-gt', 'storm-x', 'titan-lux', 'ranger-x', 'phantom-r'];
    const startZ = -50;

    for (let i = 0; i < count && i < vehicleIds.length; i++) {
      const vehicleId = vehicleIds[i];
      const laneOffset = (i % 4 - 1.5) * 3; // Spread across lanes

      const opp = createOpponent(
        'ai_' + vehicleId + '_' + i,
        vehicleId,
        { x: laneOffset, z: startZ },
        difficulty
      );

      // Create visual mesh for opponent
      if (VehicleModels && scene) {
        const model = VehicleModels.buildTrafficCar(opp.vehicleData.color, scene);
        if (model) {
          opp.mesh = model.mesh;
          opp.mesh.position = opp.position.clone();
          opp.mesh.rotation.y = Math.PI; // Face forward
        }
      }
    }

    // Sort by starting position
    opponents.sort((a, b) => b.position.z - a.position.z);

    console.log("[AIRacing] Spawned", opponents.length, "opponents");
    return opponents;
  }

  // Update all AI opponents
  function update(deltaTime) {
    if (!isInitialized) return;

    opponents.forEach((opp, index) => {
      updateOpponent(opp, index, deltaTime);
    });

    // Update race positions
    updateRacePositions();
  }

  // Update individual opponent
  function updateOpponent(opp, index, deltaTime) {
    if (!opp.mesh) return;

    // Get current racing line target
    const linePoint = getCurrentLineTarget(opp);
    if (!linePoint) return;

    // Calculate distance to next waypoint
    const distToWaypoint = linePoint.z - opp.position.z;

    // Determine target speed based on racing line and difficulty
    opp.targetSpeed = linePoint.targetSpeed * opp.difficulty.maxSpeed;

    // Apply difficulty-based reaction time
    opp.reactionTimer += deltaTime;
    const reactionThreshold = opp.difficulty.reactionTime;

    // Steering logic - follow racing line
    const dx = linePoint.x - opp.position.x;
    const steerInput = Math.sign(dx) * Math.min(Math.abs(dx) / 5, 1);

    // Apply steering with reaction delay simulation
    if (opp.reactionTimer >= reactionThreshold) {
      opp.steerAngle = steerInput * opp.difficulty.corneringSkill;
      opp.reactionTimer = 0;
    }

    // Apply throttle/brake based on speed difference
    const speedDiff = opp.targetSpeed - opp.speed;
    if (speedDiff > 5) {
      opp.throttle = 1;
      opp.brake = 0;
    } else if (speedDiff < -10) {
      opp.throttle = 0;
      opp.brake = 1;
    } else {
      opp.throttle = 0.5;
      opp.brake = 0;
    }

    // Nitro usage - use on straights
    const isStraight = Math.abs(linePoint.x) < 1;
    if (isStraight && opp.speed > 60 && opp.nitro > 20 && Math.random() < 0.01 * deltaTime * 60) {
      opp.isNitroActive = true;
      opp.nitro = Math.max(0, opp.nitro - 5 * deltaTime * 60);
    } else {
      opp.isNitroActive = false;
      opp.nitro = Math.min(100, opp.nitro + 2 * deltaTime * 60);
    }

    // Mistake simulation
    if (Math.random() < opp.difficulty.mistakeFrequency * deltaTime) {
      opp.isMakingMistake = true;
      opp.mistakeTimer = 1 + Math.random() * 2;
    }

    if (opp.isMakingMistake) {
      opp.mistakeTimer -= deltaTime;
      if (opp.mistakeTimer <= 0) {
        opp.isMakingMistake = false;
      } else {
        // Apply mistake effect (oversteer, brake early, etc.)
        opp.steerAngle *= 1.5;
        opp.throttle *= 0.5;
      }
    }

    // Overtaking logic
    handleOvertaking(opp, index, deltaTime);

    // Collision avoidance
    handleCollisionAvoidance(opp, deltaTime);

    // Physics integration (simplified)
    applyPhysics(opp, deltaTime);

    // Update mesh position
    if (opp.mesh) {
      opp.mesh.position = opp.position.clone();
      opp.mesh.rotation.y = opp.rotation;
    }
  }

  // Get current racing line target for opponent
  function getCurrentLineTarget(opp) {
    // Find the next waypoint ahead of the opponent
    for (let i = opp.currentLineIndex; i < racingLine.length; i++) {
      if (racingLine[i].z > opp.position.z) {
        opp.currentLineIndex = i;
        return racingLine[i];
      }
    }

    // If past the end, wrap around (new lap)
    if (opp.position.z > trackBounds.length - 50) {
      opp.lap++;
      opp.currentLineIndex = 0;
      opp.position.z = 0;
    }

    return racingLine[opp.currentLineIndex];
  }

  // Overtaking behavior
  function handleOvertaking(opp, index, deltaTime) {
    // Look for slower cars ahead
    const lookAheadDistance = 30;

    for (let i = 0; i < opponents.length; i++) {
      if (i === index) continue;

      const other = opponents[i];
      const distZ = other.position.z - opp.position.z;
      const distX = Math.abs(other.position.x - opp.position.x);

      // Car is ahead and within overtaking range
      if (distZ > 0 && distZ < lookAheadDistance && distX < 4 && other.speed < opp.speed - 5) {
        // Attempt overtake if aggressive enough
        if (Math.random() < opp.difficulty.overtakingAggression * deltaTime * 60) {
          opp.state = 'overtaking';
          opp.overtakeTarget = other;
          opp.overtakeSide = opp.position.x < other.position.x ? 1 : -1;
        }
      }
    }

    // Execute overtake maneuver
    if (opp.state === 'overtaking' && opp.overtakeTarget) {
      const target = opp.overtakeTarget;
      const sideOffset = opp.overtakeSide * 4;

      // Steer towards overtake position
      const targetX = target.position.x + sideOffset;
      const dx = targetX - opp.position.x;
      opp.steerAngle = Math.sign(dx) * 0.8;

      // Check if overtake complete
      if (opp.position.z > target.position.z + 10) {
        opp.state = 'racing';
        opp.overtakeTarget = null;
        opp.overtakeSide = 0;
      }
    }
  }

  // Collision avoidance
  function handleCollisionAvoidance(opp, deltaTime) {
    const avoidanceRadius = 8;

    // Avoid other AI cars
    opponents.forEach(other => {
      if (other === opp) return;

      const distX = other.position.x - opp.position.x;
      const distZ = other.position.z - opp.position.z;
      const distance = Math.sqrt(distX * distX + distZ * distZ);

      if (distance < avoidanceRadius && distZ > -5 && distZ < 20) {
        // Steer away
        const avoidDir = distX > 0 ? -1 : 1;
        opp.steerAngle += avoidDir * 0.5 * deltaTime * 60;

        // Slow down
        opp.throttle = Math.min(opp.throttle, 0.3);
        opp.brake = Math.max(opp.brake, 0.3);
      }
    });

    // Avoid track boundaries
    const margin = 2;
    if (opp.position.x < trackBounds.minX + margin) {
      opp.steerAngle += 0.5;
      opp.throttle = 0.5;
    } else if (opp.position.x > trackBounds.maxX - margin) {
      opp.steerAngle -= 0.5;
      opp.throttle = 0.5;
    }
  }

  // Simplified physics for AI
  function applyPhysics(opp, deltaTime) {
    const accel = 15 * opp.throttle;
    const brakeForce = 20 * opp.brake;
    const nitroBoost = opp.isNitroActive ? 2.5 : 0;
    const friction = 0.98;
    const maxSpeed = 120 * opp.difficulty.maxSpeed;

    // Apply acceleration
    if (opp.throttle > 0) {
      opp.speed += (accel + nitroBoost) * deltaTime * 60;
    }

    // Apply braking
    if (opp.brake > 0 && opp.speed > 0) {
      opp.speed -= brakeForce * deltaTime * 60;
    }

    // Apply friction
    opp.speed *= Math.pow(friction, deltaTime * 60);

    // Clamp speed
    opp.speed = Math.max(0, Math.min(maxSpeed, opp.speed));

    // Apply steering to rotation
    if (Math.abs(opp.speed) > 1) {
      const turnRate = opp.steerAngle * opp.speed * 0.3;
      opp.rotation += turnRate * deltaTime * 60;
    }

    // Update position based on rotation and speed
    const forward = new BABYLON.Vector3(0, 0, 1);
    const rotMatrix = BABYLON.Matrix.RotationY(opp.rotation);
    const rotatedForward = BABYLON.Vector3.TransformCoordinates(forward, rotMatrix);
    opp.position.x += rotatedForward.x * opp.speed * deltaTime * 0.06;
    opp.position.z += rotatedForward.z * opp.speed * deltaTime * 0.06;

    // Track distance
    opp.distanceTraveled += opp.speed * deltaTime * 0.06;
  }

  // Update race positions for all opponents
  function updateRacePositions() {
    // Sort by distance traveled (lap * trackLength + z position)
    opponents.sort((a, b) => {
      const distA = a.lap * trackBounds.length + a.position.z;
      const distB = b.lap * trackBounds.length + b.position.z;
      return distB - distA;
    });

    // Assign position numbers
    opponents.forEach((opp, index) => {
      opp.racePosition = index + 1;
    });
  }

  // Get opponent by index
  function getOpponent(index) {
    return opponents[index];
  }

  // Get all opponents
  function getAllOpponents() {
    return opponents;
  }

  // Get opponent race positions
  function getRacePositions() {
    return opponents.map(opp => ({
      id: opp.id,
      vehicle: opp.vehicleData.name,
      position: opp.racePosition,
      lap: opp.lap,
      speed: Math.floor(opp.speed)
    }));
  }

  // Set difficulty
  function setDifficulty(level) {
    if (DIFFICULTY[level]) {
      currentDifficulty = DIFFICULTY[level];
      // Update all existing opponents
      opponents.forEach(opp => {
        opp.difficulty = currentDifficulty;
      });
      console.log("[AIRacing] Difficulty set to:", currentDifficulty.name);
    }
  }

  // Get current difficulty
  function getDifficulty() {
    return currentDifficulty;
  }

  // Dispose all AI opponents
  function dispose() {
    opponents.forEach(opp => {
      if (opp.mesh) {
        try { opp.mesh.dispose(); } catch (e) {}
      }
    });
    opponents = [];
    racingLine = [];
    isInitialized = false;
  }

  // Export public API
  return {
    init: init,
    createOpponent: createOpponent,
    spawnOpponents: spawnOpponents,
    update: update,
    getOpponent: getOpponent,
    getAllOpponents: getAllOpponents,
    getRacePositions: getRacePositions,
    setDifficulty: setDifficulty,
    getDifficulty: getDifficulty,
    dispose: dispose,
    isInitialized: () => isInitialized,
    DIFFICULTY: DIFFICULTY
  };

})();
