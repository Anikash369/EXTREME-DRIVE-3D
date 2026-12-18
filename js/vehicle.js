// ============================================================================
// EXTREME DRIVE 3D - VEHICLE
// Player vehicle controller, stats, upgrades, nitro, and state management
// ============================================================================

const Vehicle = (function() {

  let vehicle = null;
  let mesh = null; // Babylon.js mesh reference

  // Default vehicle state
  const defaultState = {
    id: 'falcon-gt',
    name: 'Falcon GT',
    class: 'supercar',
    speed: 0,
    maxSpeed: 100,
    acceleration: 10,
    handling: 7,
    braking: 7,
    nitro: 100,
    maxNitro: 100,
    nitroBoost: 2.0,
    steerAngle: 0,
    rotation: 0,
    isNitroActive: false,
    isDrifting: false,
    driftScore: 0,
    gear: 'N',
    gearIndex: 0,
    health: 100,
    position: { x: 0, y: 1, z: 0 },
    color: '#e74c3c',
    upgrades: { engine: 0, handling: 0, nitro: 0, braking: 0, weight: 0 }
  };

  // Initialize vehicle
  function init(vehicleId) {
    const vehicleData = EXTREME_DRIVE_CONFIG.vehicles.find(v => v.id === vehicleId) ||
                        EXTREME_DRIVE_CONFIG.vehicles[0];

    vehicle = {
      id: vehicleData.id,
      name: vehicleData.name,
      class: vehicleData.class,
      speed: 0,
      maxSpeed: vehicleData.stats.speed * 10 + 50,
      acceleration: vehicleData.stats.acceleration,
      handling: vehicleData.stats.handling,
      braking: vehicleData.stats.braking,
      nitro: EXTREME_DRIVE_CONFIG.nitro.maxCapacity,
      maxNitro: EXTREME_DRIVE_CONFIG.nitro.maxCapacity,
      nitroBoost: EXTREME_DRIVE_CONFIG.nitro.boostMultiplier,
      steerAngle: 0,
      rotation: 0,
      isNitroActive: false,
      isDrifting: false,
      driftScore: 0,
      gear: 'N',
      gearIndex: 0,
      health: 100,
      position: { x: 0, y: 1, z: 0 },
      color: vehicleData.color,
      upgrades: { engine: 0, handling: 0, nitro: 0, braking: 0, weight: 0 },
      stats: { ...vehicleData.stats },
      engineSound: vehicleData.engineSound
    };

    // Apply saved upgrades if available
    applySavedUpgrades();

    // Apply upgrade bonuses to stats
    recalculateStats();

    console.log("[Vehicle] Initialized:", vehicle.name);
    return vehicle;
  }

  // Apply saved upgrades from save system
  function applySavedUpgrades() {
    const state = SaveManager.load();
    if (state && state.vehicles && state.vehicles.upgrades && state.vehicles.upgrades[vehicle.id]) {
      vehicle.upgrades = { ...state.vehicles.upgrades[vehicle.id] };
    }
  }

  // Save current upgrades to save system
  function saveUpgrades() {
    const state = SaveManager.load();
    if (state && state.vehicles && state.vehicles.upgrades) {
      state.vehicles.upgrades[vehicle.id] = { ...vehicle.upgrades };
      SaveManager.save(state);
    }
  }

  // Recalculate stats based on upgrades
  function recalculateStats() {
    const config = EXTREME_DRIVE_CONFIG.upgrades;
    const bonusPercent = config.statBonus;

    // Base stats from vehicle data
    const baseSpeed = vehicle.stats.speed;
    const baseAccel = vehicle.stats.acceleration;
    const baseHandling = vehicle.stats.handling;
    const baseBraking = vehicle.stats.braking;
    const baseNitro = vehicle.stats.nitro;

    // Apply upgrade bonuses
    vehicle.maxSpeed = (baseSpeed * 10 + 50) * (1 + (vehicle.upgrades.engine * bonusPercent[0] / 100));
    vehicle.acceleration = baseAccel * (1 + (vehicle.upgrades.engine * bonusPercent[0] / 100));
    vehicle.handling = baseHandling * (1 + (vehicle.upgrades.handling * bonusPercent[1] / 100));
    vehicle.braking = baseBraking * (1 + (vehicle.upgrades.braking * bonusPercent[3] / 100));
    vehicle.nitroBoost = EXTREME_DRIVE_CONFIG.nitro.boostMultiplier * (1 + (vehicle.upgrades.nitro * bonusPercent[2] / 100));
    vehicle.maxNitro = EXTREME_DRIVE_CONFIG.nitro.maxCapacity * (1 + (vehicle.upgrades.nitro * bonusPercent[2] / 100));
    vehicle.nitro = Math.min(vehicle.nitro, vehicle.maxNitro);
  }

  // Get current speed
  function getSpeed() {
    return vehicle ? vehicle.speed : 0;
  }

  // Get gear based on speed
  function getGear() {
    if (!vehicle) return 'N';
    const speed = Math.abs(vehicle.speed);
    if (speed < 5) return 'N';
    if (speed < 30) return '1';
    if (speed < 60) return '2';
    if (speed < 90) return '3';
    if (speed < 120) return '4';
    return '5';
  }

  // Get current nitro amount
  function getNitro() {
    return vehicle ? vehicle.nitro : 0;
  }

  // Set nitro amount
  function setNitro(amount) {
    if (vehicle) {
      vehicle.nitro = Math.max(0, Math.min(vehicle.maxNitro, amount));
    }
  }

  // Consume nitro
  function consumeNitro(amount) {
    if (vehicle) {
      vehicle.nitro = Math.max(0, vehicle.nitro - amount);
      return vehicle.nitro;
    }
    return 0;
  }

  // Add nitro (recharge)
  function addNitro(amount) {
    if (vehicle) {
      vehicle.nitro = Math.min(vehicle.maxNitro, vehicle.nitro + amount);
    }
  }

  // Get vehicle state
  function getState() {
    return vehicle ? { ...vehicle } : null;
  }

  // Get vehicle mesh (for Babylon.js integration)
  function getMesh() {
    return mesh;
  }

  // Set vehicle mesh
  function setMesh(babylonMesh) {
    mesh = babylonMesh;
  }

  // Update vehicle position from physics
  function setPosition(x, y, z) {
    vehicle.position = { x, y, z };
    if (mesh) {
      mesh.position = new BABYLON.Vector3(x, y, z);
    }
  }

  // Update vehicle rotation
  function setRotation(rotation) {
    vehicle.rotation = rotation;
    if (mesh) {
      mesh.rotation.y = rotation;
    }
  }

  // Apply an upgrade to a category
  function applyUpgrade(category) {
    if (!vehicle) return false;

    const config = EXTREME_DRIVE_CONFIG.upgrades;
    const tierIndex = config.categories.findIndex(c => c.id === category);
    if (tierIndex < 0) return false;

    const currentTier = vehicle.upgrades[category] || 0;
    if (currentTier >= config.tiers) return false;

    // Check cost
    const cost = config.baseCost[currentTier];
    const state = SaveManager.load();
    if (state.player.coins < cost) return false;

    // Apply upgrade
    vehicle.upgrades[category] = currentTier + 1;
    state.player.coins -= cost;
    SaveManager.save(state);

    // Recalculate stats
    recalculateStats();
    saveUpgrades();

    return true;
  }

  // Get upgrade cost for next tier
  function getUpgradeCost(category) {
    if (!vehicle) return 0;
    const currentTier = vehicle.upgrades[category] || 0;
    const config = EXTREME_DRIVE_CONFIG.upgrades;
    if (currentTier >= config.tiers) return 0;
    return config.baseCost[currentTier];
  }

  // Get upgrade tier for category
  function getUpgradeTier(category) {
    return vehicle ? (vehicle.upgrades[category] || 0) : 0;
  }

  // Set paint color
  function setPaintColor(color) {
    if (vehicle) {
      vehicle.color = color;
      const state = SaveManager.load();
      if (state && state.vehicles && state.vehicles.paint) {
        state.vehicles.paint[vehicle.id] = color;
        SaveManager.save(state);
      }
    }
  }

  // Get paint color
  function getPaintColor() {
    return vehicle ? vehicle.color : '#e74c3c';
  }

  // Dispose vehicle
  function dispose() {
    if (mesh) {
      mesh.dispose();
      mesh = null;
    }
    vehicle = null;
  }

  // Export public API
  return {
    init: init,
    getSpeed: getSpeed,
    getGear: getGear,
    getNitro: getNitro,
    setNitro: setNitro,
    consumeNitro: consumeNitro,
    addNitro: addNitro,
    getState: getState,
    getMesh: getMesh,
    setMesh: setMesh,
    setPosition: setPosition,
    setRotation: setRotation,
    applyUpgrade: applyUpgrade,
    getUpgradeCost: getUpgradeCost,
    getUpgradeTier: getUpgradeTier,
    setPaintColor: setPaintColor,
    getPaintColor: getPaintColor,
    saveUpgrades: saveUpgrades,
    dispose: dispose,
    vehicle: () => vehicle
  };

})();
