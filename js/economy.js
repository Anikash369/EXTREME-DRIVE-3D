// ============================================================================
// EXTREME DRIVE 3D - ECONOMY
// TECHIE currency system, rewards, transactions
// ============================================================================

const Economy = (function() {

  let isInitialized = false;

  // Initialize economy
  function init() {
    isInitialized = true;
    console.log("[Economy] Initialized");
  }

  // Get current balance
  function getBalance() {
    const state = SaveManager.load();
    return state ? state.player.coins : 0;
  }

  // Add coins
  function addCoins(amount) {
    const state = SaveManager.load();
    if (state) {
      state.player.coins += amount;
      SaveManager.save(state);
      return state.player.coins;
    }
    return 0;
  }

  // Spend coins
  function spendCoins(amount) {
    const state = SaveManager.load();
    if (state && state.player.coins >= amount) {
      state.player.coins -= amount;
      SaveManager.save(state);
      return true;
    }
    return false;
  }

  // Get race reward for position
  function getRaceReward(position) {
    const rewards = EXTREME_DRIVE_CONFIG.economy.raceRewards;
    return rewards[position] || 50;
  }

  // Get upgrade cost
  function getUpgradeCost(category, tier) {
    const config = EXTREME_DRIVE_CONFIG.upgrades;
    if (tier < 0 || tier >= config.baseCost.length) return 0;
    return config.baseCost[tier];
  }

  // Check if player can afford
  function canAfford(amount) {
    return getBalance() >= amount;
  }

  // Get currency name
  function getCurrencyName() {
    return EXTREME_DRIVE_CONFIG.economy.currencyName;
  }

  // Transaction history
  function addTransaction(type, amount, description) {
    const state = SaveManager.load();
    if (!state) return false;

    if (!state.economy) {
      state.economy = { transactions: [] };
    }

    state.economy.transactions.push({
      type,
      amount,
      description,
      timestamp: Date.now(),
      balance: state.player.coins
    });

    // Keep only last 100 transactions
    if (state.economy.transactions.length > 100) {
      state.economy.transactions.shift();
    }

    SaveManager.save(state);
    return true;
  }

  function getTransactionHistory(limit = 20) {
    const state = SaveManager.load();
    if (!state || !state.economy || !state.economy.transactions) return [];
    return state.economy.transactions.slice(-limit).reverse();
  }

  // Get currency name
  function getCurrencyName() {
    return EXTREME_DRIVE_CONFIG.economy.currencyName;
  }

  // Dispose
  function dispose() {
    isInitialized = false;
  }

  // Export public API
  return {
    init: init,
    getBalance: getBalance,
    addCoins: addCoins,
    spendCoins: spendCoins,
    getRaceReward: getRaceReward,
    getUpgradeCost: getUpgradeCost,
    canAfford: canAfford,
    getCurrencyName: getCurrencyName,
    addTransaction: addTransaction,
    getTransactionHistory: getTransactionHistory,
    dispose: dispose,
    isInitialized: () => isInitialized
  };

})();
