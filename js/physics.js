// ============================================================================
// EXTREME DRIVE 3D - PHYSICS
// Driving physics: acceleration, braking, steering, nitro, drift, collision
// ============================================================================

const Physics = (function() {

  let config = EXTREME_DRIVE_CONFIG.physics;

  // Suspension state per wheel
  const suspensionState = {
    frontLeft: 0,
    frontRight: 0,
    rearLeft: 0,
    rearRight: 0
  };

  // Drift state tracking
  const driftState = {
    isActive: false,
    score: 0,
    multiplier: 1.0,
    startTime: 0,
    duration: 0,
    maxAngle: 0,
    tireSmokeTimer: 0,
    sparkTimer: 0,
    comboCount: 0
  };

  // Initialize physics (called once)
  function init() {
    config = EXTREME_DRIVE_CONFIG.physics;
    console.log("[Physics] Initialized");
  }

  // Update vehicle physics each frame
  function update(vehicle, controls, deltaTime) {
    if (!vehicle || !controls) return;

    // Get current input state
    const input = {
      accelerate: controls.isAccelerating || false,
      brake: controls.isBraking || false,
      steerLeft: controls.isSteeringLeft || false,
      steerRight: controls.isSteeringRight || false,
      handbrake: controls.isHandbrake || false,
      nitro: controls.isNitro || false
    };

    // Apply vehicle upgrades to physics parameters
    applyUpgradesToPhysics(vehicle);

    // Update steering
    updateSteering(vehicle, input, deltaTime);

    // Update speed (acceleration/braking)
    updateSpeed(vehicle, input, deltaTime);

    // Apply suspension
    updateSuspension(vehicle, input, deltaTime);

    // Apply tire friction and traction
    applyTireFriction(vehicle, deltaTime);

    // Apply nitro boost
    applyNitro(vehicle, input, deltaTime);

    // Apply drift mechanics
    applyDrift(vehicle, input, deltaTime);

    // Handle reverse
    handleReverse(vehicle, input, deltaTime);

    // Clamp speed
    clampSpeed(vehicle);

    // Update vehicle orientation based on steering and speed
    updateOrientation(vehicle, deltaTime);

    // Update drift state for visual effects (smoke, sparks)
    updateDriftStateEffects(vehicle, input, deltaTime);
  }

  // Apply vehicle upgrade bonuses to physics parameters
  function applyUpgradesToPhysics(vehicle) {
    if (!vehicle.upgrades) return;

    const config = EXTREME_DRIVE_CONFIG.upgrades;
    const bonusPercent = config.statBonus;

    // Engine upgrade affects acceleration and max speed
    const engineBonus = 1 + (vehicle.upgrades.engine || 0) * bonusPercent[0] / 100;
    vehicle.accelMultiplier = engineBonus;
    vehicle.speedMultiplier = engineBonus;

    // Handling upgrade affects steering
    const handlingBonus = 1 + (vehicle.upgrades.handling || 0) * bonusPercent[1] / 100;
    vehicle.steerMultiplier = handlingBonus;

    // Nitro upgrade affects boost
    const nitroBonus = 1 + (vehicle.upgrades.nitro || 0) * bonusPercent[2] / 100;
    vehicle.nitroMultiplier = nitroBonus;

    // Braking upgrade affects brake force
    const brakingBonus = 1 + (vehicle.upgrades.braking || 0) * bonusPercent[3] / 100;
    vehicle.brakeMultiplier = brakingBonus;

    // Weight reduction affects overall performance
    const weightBonus = 1 + (vehicle.upgrades.weight || 0) * bonusPercent[4] / 100;
    vehicle.weightMultiplier = weightBonus;
  }

  // Get effective acceleration considering upgrades and vehicle stats
  function getEffectiveAcceleration(vehicle) {
    const baseAccel = config.acceleration * (vehicle.accelMultiplier || 1);
    const statBonus = (vehicle.stats?.acceleration || 6) / 10;
    return baseAccel * (1 + statBonus * 0.1) * (vehicle.weightMultiplier || 1);
  }

  // Get effective brake force considering upgrades
  function getEffectiveBrakeForce(vehicle) {
    const baseBrake = config.brakeForce * (vehicle.brakeMultiplier || 1);
    const statBonus = (vehicle.stats?.braking || 6) / 10;
    return baseBrake * (1 + statBonus * 0.1);
  }

  // Get effective max speed considering upgrades
  function getEffectiveMaxSpeed(vehicle) {
    const baseMax = config.maxSpeed * (vehicle.speedMultiplier || 1);
    const statBonus = (vehicle.stats?.speed || 7) / 10;
    return baseMax * (1 + statBonus * 0.1);
  }

  // Get effective steering considering upgrades
  function getEffectiveSteering(vehicle) {
    const baseSteer = config.steeringMax * (vehicle.steerMultiplier || 1);
    const statBonus = (vehicle.stats?.handling || 7) / 10;
    return baseSteer * (1 + statBonus * 0.1);
  }

  // Update steering angle based on input
  function updateSteering(vehicle, input, deltaTime) {
    const steerSpeed = config.steeringSpeed;
    const maxSteer = getEffectiveSteering(vehicle);

    // Adjust max steering based on speed (less steering at high speed)
    const speedFactor = Math.max(0, 1 - Math.abs(vehicle.speed) / getEffectiveMaxSpeed(vehicle));
    const dynamicMaxSteer = maxSteer * (0.4 + 0.6 * speedFactor);

    if (input.steerLeft) {
      vehicle.steerAngle -= steerSpeed * deltaTime * 60 * (vehicle.steerMultiplier || 1);
    }
    if (input.steerRight) {
      vehicle.steerAngle += steerSpeed * deltaTime * 60 * (vehicle.steerMultiplier || 1);
    }

    // Return to center when no input
    if (!input.steerLeft && !input.steerRight) {
      const returnSpeed = steerSpeed * 0.5 * deltaTime * 60;
      if (vehicle.steerAngle > 0) {
        vehicle.steerAngle = Math.max(0, vehicle.steerAngle - returnSpeed);
      }
      if (vehicle.steerAngle < 0) {
        vehicle.steerAngle = Math.min(0, vehicle.steerAngle + returnSpeed);
      }
    }

    // Clamp steering angle
    vehicle.steerAngle = Math.max(-dynamicMaxSteer, Math.min(dynamicMaxSteer, vehicle.steerAngle));
  }

  // Update speed based on acceleration and braking
  function updateSpeed(vehicle, input, deltaTime) {
    const accel = getEffectiveAcceleration(vehicle);
    const brakeForce = getEffectiveBrakeForce(vehicle);

    if (input.accelerate) {
      // Accelerate forward with weight consideration
      const weightFactor = 1 / (vehicle.weightMultiplier || 1);
      vehicle.speed += accel * deltaTime * 60 * weightFactor;
    }

    if (input.brake) {
      // Brake
      if (vehicle.speed > 0) {
        vehicle.speed -= brakeForce * deltaTime * 60;
      } else if (vehicle.speed < 0) {
        vehicle.speed += brakeForce * deltaTime * 60;
      }
    }
  }

  // Update suspension based on speed and terrain
  function updateSuspension(vehicle, input, deltaTime) {
    const suspension = config.suspension;

    // Simulate suspension compression based on acceleration/braking
    const accelInput = input.accelerate ? 1 : 0;
    const brakeInput = input.brake ? 1 : 0;

    // Front suspension compresses under braking, rear under acceleration
    const frontCompression = brakeInput * suspension * deltaTime * 60;
    const rearCompression = accelInput * suspension * deltaTime * 60;

    // Suspension returns to rest over time
    const returnRate = suspension * 0.5 * deltaTime * 60;

    suspensionState.frontLeft = Math.max(0, suspensionState.frontLeft - returnRate + frontCompression * 0.5);
    suspensionState.frontRight = Math.max(0, suspensionState.frontRight - returnRate + frontCompression * 0.5);
    suspensionState.rearLeft = Math.max(0, suspensionState.rearLeft - returnRate + rearCompression * 0.5);
    suspensionState.rearRight = Math.max(0, suspensionState.rearRight - returnRate + rearCompression * 0.5);

    // Store for visual effects
    vehicle.suspension = {
      front: (suspensionState.frontLeft + suspensionState.frontRight) / 2,
      rear: (suspensionState.rearLeft + suspensionState.rearRight) / 2
    };
  }

  // Apply friction to slow down naturally
  function applyFriction(vehicle, deltaTime) {
    const friction = config.friction;

    // Different friction when drifting
    const driftFriction = vehicle.isDrifting ? 0.95 : friction;

    if (Math.abs(vehicle.speed) > 0.1) {
      vehicle.speed *= Math.pow(driftFriction, deltaTime * 60);
    } else {
      vehicle.speed = 0;
    }
  }

  // Apply nitro boost with meter management
  function applyNitro(vehicle, input, deltaTime) {
    if (!config) config = EXTREME_DRIVE_CONFIG.physics;

    if (input.nitro && vehicle.nitro > 0 && vehicle.speed > 10) {
      // Activate nitro - drain meter
      vehicle.isNitroActive = true;

      // Apply boost proportional to current nitro level
      const boostRatio = vehicle.nitro / config.nitro.maxCapacity;
      const boost = config.nitroBoost * boostRatio * (vehicle.nitroMultiplier || 1);
      vehicle.speed += boost * deltaTime * 60;

      // Consume nitro
      vehicle.nitro = Math.max(0, vehicle.nitro - config.nitroConsumption * deltaTime * 60);

      // Track nitro usage for effects
      vehicle.nitroUsedThisFrame = config.nitroConsumption * deltaTime * 60;
    } else {
      // Deactivate nitro
      vehicle.isNitroActive = false;
      vehicle.nitroUsedThisFrame = 0;

      // Recharge nitro meter when not in use
      if (vehicle.nitro < config.nitro.maxCapacity) {
        const rechargeRate = config.nitroRecharge * (vehicle.nitroMultiplier || 1);
        vehicle.nitro = Math.min(
          config.nitro.maxCapacity,
          vehicle.nitro + rechargeRate * deltaTime * 60
        );
      }
    }

    // Visual effects
    updateNitroEffects(vehicle);
  }

  // Update nitro visual effects (exhaust flames, smoke, speed lines)
  function updateNitroEffects(vehicle) {
    if (!vehicle) return;

    if (vehicle.isNitroActive && vehicle.nitro > 0) {
      // Nitro is active - show effects
      vehicle.needsExhaustFlames = true;
      vehicle.needsSmokeEffect = true;
      vehicle.needsSpeedLines = true;

      // Exhaust flame intensity based on nitro level
      vehicle.exhaustFlameIntensity = vehicle.nitro / config.nitro.maxCapacity;

      // Smoke intensity
      vehicle.smokeIntensity = 0.8;

      // Speed lines are active
      vehicle.speedLinesActive = true;
    } else {
      // Nitro recharging or inactive
      vehicle.needsExhaustFlames = false;
      vehicle.needsSmokeEffect = false;
      vehicle.speedLinesActive = false;

      // Smoke fading during recharge
      if (vehicle.smokeIntensity > 0) {
        vehicle.smokeIntensity = Math.max(0, vehicle.smokeIntensity - 0.1);
      }
    }
  }

  // Get current nitro meter level (percentage)
  function getNitroLevel() {
    if (!config) config = EXTREME_DRIVE_CONFIG.physics;
    if (!vehicle || !vehicle.nitro) return 0;
    return Math.max(0, Math.min(100, (vehicle.nitro / config.nitro.maxCapacity) * 100));
  }

  // Get nitro usage this frame
  function getNitroUsedThisFrame() {
    return vehicle?.nitroUsedThisFrame || 0;
  }

  // Export already covered above - ensure nitro functions are included

  // Handle reverse gear
  function handleReverse(vehicle, input, deltaTime) {
    if (input.brake && Math.abs(vehicle.speed) < 1 && !input.accelerate) {
      // Allow reverse from standstill or near-standstill
      vehicle.speed = -config.reverseSpeed * 0.5;
    }
  }

  // Clamp speed to maximum
  function clampSpeed(vehicle) {
    const maxSpeed = getEffectiveMaxSpeed(vehicle);
    vehicle.speed = Math.max(-config.reverseSpeed, Math.min(maxSpeed, vehicle.speed));
  }

  // Update vehicle orientation/rotation based on steering and speed
  function updateOrientation(vehicle, deltaTime) {
    // Only turn if moving
    if (Math.abs(vehicle.speed) > 1) {
      // Turn rate depends on speed, steering angle, and handling
      const turnRate = vehicle.steerAngle * Math.abs(vehicle.speed) * 0.5 * (vehicle.steerMultiplier || 1);
      vehicle.rotation += turnRate * deltaTime * 60;

      // Drift causes sliding (reduced turn effectiveness when drifting)
      if (vehicle.isDrifting) {
        vehicle.rotation *= 0.85;
      }

      // Weight affects turn responsiveness
      const weightFactor = 1 / (vehicle.weightMultiplier || 1);
      vehicle.rotation *= weightFactor;
    }

    // Normalize rotation
    while (vehicle.rotation > Math.PI) vehicle.rotation -= Math.PI * 2;
    while (vehicle.rotation < -Math.PI) vehicle.rotation += Math.PI * 2;
  }

  // Apply tire friction based on drift state and surface
  function applyTireFriction(vehicle, deltaTime) {
    const handlingFactor = vehicle.stats?.handling || 7;

    // Base tire grip - higher handling = better grip
    const baseGrip = 0.95 + (handlingFactor / 1000);

    // Drift reduces rear tire grip significantly
    if (vehicle.isDrifting) {
      // Rear tires lose grip during drift
      const driftSlip = 0.85 + (handlingFactor / 2000);
      vehicle.speed *= driftSlip;
      vehicle.steerAngle *= 0.92; // Reduced steering control during drift
    } else {
      // Normal grip when not drifting
      vehicle.speed *= baseGrip;
    }

    // Weight affects tire grip (heavier = more grip but slower response)
    const weightFactor = Math.min(1.05, vehicle.weightMultiplier || 1);
    vehicle.speed *= weightFactor;

    return baseGrip;
  }

  // Apply drift mechanics with dedicated drift state
  function applyDrift(vehicle, input, deltaTime) {
    const driftThreshold = config.driftThreshold;
    const handlingFactor = vehicle.stats?.handling || 7;

    // Better handling = harder to initiate drift, easier to maintain control
    const adjustedThreshold = driftThreshold * (1 + (10 - handlingFactor) / 50);

    // Determine if drifting: handbrake + steering + sufficient speed
    const isHandbrakeDrift = input.handbrake && Math.abs(vehicle.steerAngle) > 0.01 && Math.abs(vehicle.speed) > 20;

    // Natural drift at high speed with sharp steering
    const isSpeedDrift = Math.abs(vehicle.steerAngle) > adjustedThreshold * config.steeringMax &&
                         Math.abs(vehicle.speed) > 60;

    const shouldDrift = isHandbrakeDrift || isSpeedDrift;

    // Drift state transitions
    if (shouldDrift && !driftState.isActive) {
      driftState.isActive = true;
      driftState.score = 0;
      driftState.multiplier = 1.0;
      driftState.startTime = Date.now();
      driftState.duration = 0;
      driftState.maxAngle = 0;
      driftState.comboCount = 0;
      vehicle.isDrifting = true;
    } else if (!shouldDrift && driftState.isActive) {
      driftState.isActive = false;
      vehicle.isDrifting = false;
      // Drift ends - score is preserved in vehicle.driftScore
    }

    if (driftState.isActive) {
      vehicle.isDrifting = true;
      driftState.duration += deltaTime;

      // Track max drift angle
      const currentAngle = Math.abs(vehicle.steerAngle);
      if (currentAngle > driftState.maxAngle) {
        driftState.maxAngle = currentAngle;
      }

      // Calculate drift score based on angle, speed, and duration
      const angleFactor = currentAngle / config.steeringMax;
      const speedFactor = Math.min(Math.abs(vehicle.speed) / 100, 1.0);
      const timeFactor = 1 + driftState.duration * 0.1;

      const pointsThisFrame = angleFactor * speedFactor * timeFactor * config.driftMultiplier * deltaTime * 60;
      driftState.score += pointsThisFrame;

      // Combo multiplier for sustained drifting
      if (driftState.duration > 2.0) {
        driftState.multiplier = Math.min(3.0, 1.0 + driftState.duration * 0.1);
        driftState.comboCount = Math.floor(driftState.duration / 2.0);
      }

      // Reduce speed while drifting
      vehicle.speed *= 0.97;

      // Store score on vehicle for game logic
      vehicle.driftScore = driftState.score;
      vehicle.driftMultiplier = driftState.multiplier;
      vehicle.driftCombo = driftState.comboCount;
    } else {
      vehicle.isDrifting = false;
      vehicle.driftMultiplier = 1.0;
      vehicle.driftCombo = 0;
    }
  }

  // Update drift state for visual effects (tire smoke, sparks)
  function updateDriftStateEffects(vehicle, input, deltaTime) {
    const handlingFactor = vehicle.stats?.handling || 7;

    if (driftState.isActive && Math.abs(vehicle.speed) > 30) {
      // Tire smoke effect timer
      driftState.tireSmokeTimer += deltaTime;
      if (driftState.tireSmokeTimer > 0.08) {
        driftState.tireSmokeTimer = 0;
        vehicle.needsSmokeEffect = true;
        vehicle.smokeIntensity = Math.min(1.0, Math.abs(vehicle.steerAngle) / config.steeringMax);
      }

      // Spark effect when drifting at very high angle and speed
      if (Math.abs(vehicle.steerAngle) > 0.8 * config.steeringMax && Math.abs(vehicle.speed) > 80) {
        driftState.sparkTimer += deltaTime;
        if (driftState.sparkTimer > 0.15) {
          driftState.sparkTimer = 0;
          vehicle.needsSparkEffect = true;
        }
      }
    } else {
      vehicle.needsSmokeEffect = false;
      vehicle.needsSparkEffect = false;
    }

    // Backward compatibility with vehicle.isDrifting
    vehicle.isDrifting = driftState.isActive;
    vehicle.driftScore = driftState.score;
  }

  // Get current drift score
  function getDriftScore() {
    return driftState.score;
  }

  // Get drift multiplier
  function getDriftMultiplier() {
    return driftState.multiplier;
  }

  // Get drift combo count
  function getDriftCombo() {
    return driftState.comboCount;
  }

  // Check if currently drifting
  function isDrifting() {
    return driftState.isActive;
  }

  // Reset drift state
  function resetDrift() {
    driftState.isActive = false;
    driftState.score = 0;
    driftState.multiplier = 1.0;
    driftState.duration = 0;
    driftState.maxAngle = 0;
    driftState.comboCount = 0;
    if (typeof vehicle !== 'undefined' && vehicle) {
      vehicle.isDrifting = false;
      vehicle.driftScore = 0;
    }
  }

  // Apply collision response
  function applyCollision(vehicle, other, normal) {
    // Reduce speed based on collision and vehicle weight
    const weightFactor = 1 / (vehicle.weightMultiplier || 1);
    const impactForce = Math.abs(vehicle.speed) * 0.5 * weightFactor;
    vehicle.speed *= (1 - config.collisionDamping * weightFactor);

    // Bounce off normal
    if (normal) {
      // Simple reflection with weight consideration
      vehicle.rotation += normal * 0.3 * weightFactor;
    }

    // Add damage / visual effects
    vehicle.needsCollisionEffect = true;
    vehicle.collisionImpact = impactForce;

    return impactForce;
  }

  // Calculate drift score for a completed drift
  function calculateDriftScore(vehicle) {
    if (!vehicle.driftScore) return 0;
    const score = Math.floor(vehicle.driftScore * config.driftMultiplier);
    vehicle.driftScore = 0;
    return score;
  }

  // Get speed in km/h (for display)
  function getSpeedKmh(speed) {
    return Math.floor(speed * 3.6);
  }

  // Get current gear based on speed
  function getGear(speed) {
    const absSpeed = Math.abs(speed);
    if (absSpeed < 5) return 'N';
    if (absSpeed < 25) return '1';
    if (absSpeed < 50) return '2';
    if (absSpeed < 75) return '3';
    if (absSpeed < 100) return '4';
    return '5';
  }

  // Get suspension compression for visual effects
  function getSuspension() {
    return { ...suspensionState };
  }

  // Export public API
  return {
    init: init,
    update: update,
    updateSteering: updateSteering,
    updateSpeed: updateSpeed,
    applyFriction: applyFriction,
    applyTireFriction: applyTireFriction,
    applyNitro: applyNitro,
    applyDrift: applyDrift,
    applyCollision: applyCollision,
    calculateDriftScore: calculateDriftScore,
    getSpeedKmh: getSpeedKmh,
    clampSpeed: clampSpeed,
    getEffectiveAcceleration: getEffectiveAcceleration,
    getEffectiveBrakeForce: getEffectiveBrakeForce,
    getEffectiveMaxSpeed: getEffectiveMaxSpeed,
    getEffectiveSteering: getEffectiveSteering,
    updateSuspension: updateSuspension,
    getGear: getGear,
    getSuspension: getSuspension,
    getDriftScore: getDriftScore,
    getDriftMultiplier: getDriftMultiplier,
    getDriftCombo: getDriftCombo,
    isDrifting: isDrifting,
    resetDrift: resetDrift,
    getNitroLevel: getNitroLevel,
    getNitroUsedThisFrame: getNitroUsedThisFrame,
    config: config
  };

})();
