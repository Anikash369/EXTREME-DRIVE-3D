// ============================================================================
// EXTREME DRIVE 3D - UPGRADES
// Performance upgrade purchase and application system
// Integrates with SaveManager (vehicle upgrade persistence) and Economy (TECHIE currency)
// ============================================================================

const Upgrades = (function() {

  let isInitialized = false;

  // Initialize upgrades system
  function init() {
    isInitialized = true;
    console.log("[Upgrades] Initialized");
  }

  // Get upgrade config for a category
  function getConfig() {
    return EXTREME_DRIVE_CONFIG.upgrades;
  }

  // Get available upgrade categories
  function getCategories() {
    return EXTREME_DRIVE_CONFIG.upgrades.categories;
  }

  // Get number of tiers
  function getTiers() {
    return EXTREME_DRIVE_CONFIG.upgrades.tiers;
  }

  // Get base cost for a tier index
  function getBaseCost(tier) {
    const config = EXTREME_DRIVE_CONFIG.upgrades;
    if (tier < 0 || tier >= config.baseCost.length) return 0;
    return config.baseCost[tier];
  }

  // Get cost to upgrade a category to the next tier for a vehicle
  function getUpgradeCost(vehicleId, category) {
    const state = SaveManager.load();
    if (!state) return 0;
    const currentTier = (state.vehicles.upgrades && state.vehicles.upgrades[vehicleId] &&
      state.vehicles.upgrades[vehicleId][category]) || 0;
    const config = EXTREME_DRIVE_CONFIG.upgrades;
    if (currentTier >= config.tiers) return 0;
    return config.baseCost[currentTier];
  }

  // Get current upgrade tier for a vehicle/category
  function getUpgradeTier(vehicleId, category) {
    const state = SaveManager.load();
    if (!state) return 0;
    return (state.vehicles.upgrades && state.vehicles.upgrades[vehicleId] &&
      state.vehicles.upgrades[vehicleId][category]) || 0;
  }

  // Check if a vehicle can afford the next upgrade tier in a category
  function canAffordUpgrade(vehicleId, category) {
    const state = SaveManager.load();
    if (!state) return false;
    const cost = getUpgradeCost(vehicleId, category);
    if (cost === 0) return false; // already maxed
    return state.player.coins >= cost;
  }

  // Purchase and apply an upgrade tier for a vehicle
  function purchaseUpgrade(vehicleId, category) {
    const state = SaveManager.load();
    if (!state) return { success: false, reason: 'no_save' };

    const cost = getUpgradeCost(vehicleId, category);
    if (cost === 0) {
      return { success: false, reason: 'maxed' };
    }

    if (state.player.coins < cost) {
      return { success: false, reason: 'insufficient_funds' };
    }

    const currentTier = (state.vehicles.upgrades && state.vehicles.upgrades[vehicleId] &&
      state.vehicles.upgrades[vehicleId][category]) || 0;
    if (currentTier >= EXTREME_DRIVE_CONFIG.upgrades.tiers) {
      return { success: false, reason: 'maxed' };
    }

    // Spend coins and persist upgrade tier in save state
    state.player.coins -= cost;

    // Ensure upgrades object exists
    if (!state.vehicles.upgrades) state.vehicles.upgrades = {};
    if (!state.vehicles.upgrades[vehicleId]) {
      state.vehicles.upgrades[vehicleId] = { engine: 0, handling: 0, nitro: 0, braking: 0, weight: 0 };
    }

    // Apply tier increment
    state.vehicles.upgrades[vehicleId][category] = currentTier + 1;

    // Record transaction
    if (!state.economy) state.economy = { transactions: [] };
    state.economy.transactions.push({
      type: 'upgrade',
      amount: -cost,
      description: 'Upgrade ' + category + ' to tier ' + (currentTier + 1) + ' for ' + vehicleId,
      timestamp: Date.now(),
      balance: state.player.coins
    });
    if (state.economy.transactions.length > 100) {
      state.economy.transactions.shift();
    }

    SaveManager.save(state);

    console.log("[Upgrades] Purchased", category, "tier", currentTier + 1, "for", vehicleId, "-", cost, "TECHIE");

    return {
      success: true,
      vehicleId: vehicleId,
      category: category,
      tier: currentTier + 1,
      cost: cost,
      balance: state.player.coins
    };
  }

  // Apply all saved upgrades to a live vehicle instance
  function applySavedUpgradesToVehicle(vehicleId) {
    const state = SaveManager.load();
    if (!state) return false;

    const saved = (state.vehicles.upgrades && state.vehicles.upgrades[vehicleId]) ||
      { engine: 0, handling: 0, nitro: 0, braking: 0, weight: 0 };

    if (Vehicle && typeof Vehicle.applyUpgrade === 'function') {
      // Reset to tier 0 then re-apply each saved tier
      Object.keys(saved).forEach(category => {
        const tier = saved[category] || 0;
        for (let i = 0; i < tier; i++) {
          Vehicle.applyUpgrade(category);
        }
      });
    }

    return true;
  }

  // Dispose
  function dispose() {
    isInitialized = false;
  }

  // Export public API
  return {
    init: init,
    getConfig: getConfig,
    getCategories: getCategories,
    getTiers: getTiers,
    getBaseCost: getBaseCost,
    getUpgradeCost: getUpgradeCost,
    getUpgradeTier: getUpgradeTier,
    canAffordUpgrade: canAffordUpgrade,
    purchaseUpgrade: purchaseUpgrade,
    applySavedUpgradesToVehicle: applySavedUpgradesToVehicle,
    dispose: dispose,
    isInitialized: () => isInitialized
  };

})();
