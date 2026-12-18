// ============================================================================
// EXTREME DRIVE 3D - GARAGE
// Car showroom, selection, and upgrade management
// ============================================================================

const Garage = (function() {

  let isInitialized = false;
  let selectedVehicleId = null;
  let previewMesh = null; // Babylon.js 3D preview mesh
  let previewContainer = null; // DOM element for 3D preview
  let previewRotation = 0;

  // Paint color options available for customization
  const PAINT_COLORS = [
    { id: 'red', name: 'Racing Red', hex: '#e74c3c' },
    { id: 'blue', name: 'Electric Blue', hex: '#3498db' },
    { id: 'yellow', name: 'Sunset Yellow', hex: '#f1c40f' },
    { id: 'green', name: 'Emerald Green', hex: '#2ecc71' },
    { id: 'purple', name: 'Neon Purple', hex: '#9b59b6' },
    { id: 'white', name: 'Pearl White', hex: '#ecf0f1' },
    { id: 'black', name: 'Midnight Black', hex: '#2c3e50' },
    { id: 'orange', name: 'Vivid Orange', hex: '#e67e22' }
  ];

  // Rim styles available
  const RIM_STYLES = [
    { id: 'stock', name: 'Stock', cost: 0 },
    { id: 'alloy', name: 'Alloy', cost: 500 },
    { id: 'carbon', name: 'Carbon Fiber', cost: 1500 },
    { id: 'chrome', name: 'Chrome', cost: 2500 }
  ];

  // Spoiler styles available
  const SPOILER_STYLES = [
    { id: 'none', name: 'None', cost: 0 },
    { id: 'lip', name: 'Lip Spoiler', cost: 300 },
    { id: 'ducktail', name: 'Ducktail', cost: 700 },
    { id: 'wing', name: 'GT Wing', cost: 1500 }
  ];

  // Initialize garage
  function init() {
    isInitialized = true;
    selectedVehicleId = SaveManager.load().vehicles.selected || 'falcon-gt';
    console.log("[Garage] Initialized");
  }

  // Render garage UI
  function render() {
    const container = document.getElementById('garage-car-list');
    const statsContainer = document.getElementById('garage-stats');
    if (!container || !statsContainer) return;

    const state = SaveManager.load();
    const vehicles = EXTREME_DRIVE_CONFIG.vehicles;

    container.innerHTML = '';

    vehicles.forEach(vehicle => {
      const isUnlocked = state.vehicles.unlocked.includes(vehicle.id);
      const isSelected = vehicle.id === selectedVehicleId;

      const card = document.createElement('div');
      card.className = 'garage-car-card' + (isSelected ? ' selected' : '') + (isUnlocked ? '' : ' locked');

      // Vehicle color preview swatch
      const colorSwatch = document.createElement('div');
      colorSwatch.className = 'car-color-swatch';
      colorSwatch.style.backgroundColor = vehicle.color;
      card.appendChild(colorSwatch);

      if (!isUnlocked) {
        const lockBadge = document.createElement('div');
        lockBadge.className = 'car-lock-badge';
        lockBadge.textContent = 'LOCKED';
        card.appendChild(lockBadge);
      }

      const name = document.createElement('div');
      name.className = 'car-name';
      name.textContent = vehicle.name;
      card.appendChild(name);

      const carClass = document.createElement('div');
      carClass.className = 'car-class';
      carClass.textContent = vehicle.class.toUpperCase();
      card.appendChild(carClass);

      if (!isUnlocked) {
        const price = document.createElement('div');
        price.className = 'car-price';
        price.textContent = vehicle.price + ' TECHIE';
        card.appendChild(price);
      }

      const selectBtn = document.createElement('button');
      selectBtn.className = 'car-select-btn';
      selectBtn.textContent = isSelected ? 'SELECTED' : (isUnlocked ? 'SELECT' : 'UNLOCK');
      selectBtn.disabled = !isUnlocked || isSelected;
      selectBtn.onclick = () => selectVehicle(vehicle.id);
      card.appendChild(selectBtn);

      container.appendChild(card);
    });

    renderStats(statsContainer);

    // Update 3D preview if available
    if (previewMesh && VehicleModels) {
      const vehicleData = EXTREME_DRIVE_CONFIG.vehicles.find(v => v.id === selectedVehicleId);
      if (vehicleData) {
        previewRotation += 0.01;
        previewMesh.rotation.y = previewRotation;
      }
    }
  }

  // Create 3D preview of selected vehicle in the garage
  function createPreview(vehicleId, color, sceneRef) {
    if (!VehicleModels || !sceneRef) return null;

    // Dispose existing preview
    if (previewMesh) {
      try { previewMesh.dispose(); } catch (e) {}
      previewMesh = null;
    }

    const model = VehicleModels.buildVehicle(vehicleId, color, sceneRef);
    if (model) {
      previewMesh = model.mesh;
      previewMesh.position = new BABYLON.Vector3(0, 0, 5);
      previewMesh.rotation = new BABYLON.Vector3(0, Math.PI, 0);
    }
    return previewMesh;
  }

  // Rotate the 3D preview vehicle
  function rotatePreview(angleDelta) {
    if (previewMesh) {
      previewMesh.rotation.y += angleDelta;
    }
  }

  // Get preview mesh
  function getPreviewMesh() {
    return previewMesh;
  }

  // Render stats and customization for selected vehicle
  function renderStats(container) {
    const vehicleData = EXTREME_DRIVE_CONFIG.vehicles.find(v => v.id === selectedVehicleId);
    if (!vehicleData) return;

    const state = SaveManager.load();
    const upgrades = state.vehicles.upgrades[selectedVehicleId] || { engine: 0, handling: 0, nitro: 0, braking: 0, weight: 0 };
    const paint = state.vehicles.paint[selectedVehicleId] || vehicleData.color;

    const config = EXTREME_DRIVE_CONFIG.upgrades;

    container.innerHTML = '';

    // Vehicle header with paint selector
    const header = document.createElement('div');
    header.className = 'garage-vehicle-header';
    header.style.marginBottom = '20px';

    const title = document.createElement('h3');
    title.textContent = vehicleData.name.toUpperCase();
    header.appendChild(title);

    // Paint color selector
    const paintSection = document.createElement('div');
    paintSection.className = 'garage-paint-section';
    paintSection.style.marginTop = '15px';

    const paintLabel = document.createElement('div');
    paintLabel.textContent = 'PAINT COLOR';
    paintLabel.style.fontSize = '12px';
    paintLabel.style.color = '#95a5a6';
    paintLabel.style.textTransform = 'uppercase';
    paintLabel.style.letterSpacing = '1px';
    paintLabel.style.marginBottom = '8px';
    paintSection.appendChild(paintLabel);

    const colorGrid = document.createElement('div');
    colorGrid.className = 'garage-color-grid';

    PAINT_COLORS.forEach(paintOpt => {
      const isActive = paint === paintOpt.hex;
      const swatch = document.createElement('button');
      swatch.className = 'paint-swatch' + (isActive ? ' active' : '');
      swatch.style.backgroundColor = paintOpt.hex;
      swatch.title = paintOpt.name;
      swatch.onclick = () => applyPaint(selectedVehicleId, paintOpt.hex);
      colorGrid.appendChild(swatch);
    });

    paintSection.appendChild(colorGrid);
    header.appendChild(paintSection);
    container.appendChild(header);

    // Base stats
    const statsTitle = document.createElement('h4');
    statsTitle.textContent = 'BASE STATS';
    statsTitle.style.fontSize = '12px';
    statsTitle.style.color = '#95a5a6';
    statsTitle.style.textTransform = 'uppercase';
    statsTitle.style.letterSpacing = '1px';
    statsTitle.style.margin = '20px 0 10px';
    container.appendChild(statsTitle);

    const stats = [
      { label: 'Speed', value: vehicleData.stats.speed },
      { label: 'Acceleration', value: vehicleData.stats.acceleration },
      { label: 'Handling', value: vehicleData.stats.handling },
      { label: 'Braking', value: vehicleData.stats.braking },
      { label: 'Nitro', value: vehicleData.stats.nitro }
    ];

    const statsGrid = document.createElement('div');
    statsGrid.className = 'garage-stats-grid';
    statsGrid.style.display = 'grid';
    statsGrid.style.gridTemplateColumns = 'repeat(auto-fit, minmax(100px, 1fr))';
    statsGrid.style.gap = '10px';

    stats.forEach(s => {
      const row = document.createElement('div');
      row.className = 'stat-row';
      row.style.background = 'rgba(255, 255, 255, 0.05)';
      row.style.padding = '10px';
      row.style.borderRadius = '6px';
      row.innerHTML = `<div style="font-size: 11px; color: #95a5a6; text-transform: uppercase;">${s.label}</div><div style="font-size: 18px; font-weight: 700; color: #ffffff;">${s.value}</div>`;
      statsGrid.appendChild(row);
    });
    container.appendChild(statsGrid);

    // Upgrade section
    const upgradeTitle = document.createElement('h4');
    upgradeTitle.textContent = 'PERFORMANCE UPGRADES';
    upgradeTitle.style.fontSize = '12px';
    upgradeTitle.style.color = '#95a5a6';
    upgradeTitle.style.textTransform = 'uppercase';
    upgradeTitle.style.letterSpacing = '1px';
    upgradeTitle.style.margin = '25px 0 10px';
    container.appendChild(upgradeTitle);

    config.categories.forEach(cat => {
      const tier = upgrades[cat.id] || 0;
      const maxTier = config.tiers;
      const cost = tier < maxTier ? config.baseCost[tier] : 0;
      const canAfford = Economy.canAfford(cost);

      const row = document.createElement('div');
      row.className = 'stat-row';
      row.style.marginBottom = '10px';
      row.style.padding = '12px';
      row.style.background = 'rgba(255, 255, 255, 0.05)';
      row.style.borderRadius = '8px';
      row.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div>
            <div style="color: #bdc3c7; font-size: 11px; text-transform: uppercase;">${cat.name}</div>
            <div style="color: #ffffff; font-weight: 700;">Tier ${tier}/${maxTier}</div>
          </div>
          <div style="text-align: right;">
            <div style="color: #f1c40f; font-weight: 700;">${cost > 0 ? cost + ' TECHIE' : 'MAX'}</div>
            <button class="upgrade-btn" onclick="Garage.applyUpgrade('${cat.id}')" ${tier >= maxTier || !canAfford ? 'disabled' : ''}>
              ${tier >= maxTier ? 'MAX' : 'UPGRADE'}
            </button>
          </div>
        </div>
      `;
      container.appendChild(row);
    });

    // Customization section
    const customTitle = document.createElement('h4');
    customTitle.textContent = 'CUSTOMIZATION';
    customTitle.style.fontSize = '12px';
    customTitle.style.color = '#95a5a6';
    customTitle.style.textTransform = 'uppercase';
    customTitle.style.letterSpacing = '1px';
    customTitle.style.margin = '25px 0 10px';
    container.appendChild(customTitle);

    // Rims selector
    const rimsSection = document.createElement('div');
    rimsSection.className = 'garage-custom-section';
    rimsSection.style.marginBottom = '15px';

    const rimsLabel = document.createElement('div');
    rimsLabel.textContent = 'RIMS';
    rimsLabel.style.fontSize = '11px';
    rimsLabel.style.color = '#95a5a6';
    rimsLabel.style.textTransform = 'uppercase';
    rimsLabel.style.marginBottom = '8px';
    rimsSection.appendChild(rimsLabel);

    const rimsGrid = document.createElement('div');
    rimsGrid.className = 'garage-rims-grid';
    rimsGrid.style.display = 'flex';
    rimsGrid.style.gap = '8px';
    rimsGrid.style.flexWrap = 'wrap';

    RIM_STYLES.forEach(rim => {
      const rimBtn = document.createElement('button');
      rimBtn.className = 'rim-btn';
      rimBtn.textContent = rim.name;
      rimBtn.style.padding = '6px 10px';
      rimBtn.style.fontSize = '11px';
      rimBtn.style.border = rim.id === (state.vehicles.rims[selectedVehicleId] || 'stock') ? '2px solid #00d2ff' : '1px solid rgba(255,255,255,0.2)';
      rimBtn.style.background = rim.id === (state.vehicles.rims[selectedVehicleId] || 'stock') ? 'rgba(0, 210, 255, 0.2)' : 'rgba(255,255,255,0.05)';
      rimBtn.style.color = '#ffffff';
      rimBtn.style.borderRadius = '4px';
      rimBtn.style.cursor = 'pointer';
      rimBtn.title = rim.cost > 0 ? rim.name + ' - ' + rim.cost + ' TECHIE' : rim.name;
      rimBtn.onclick = () => applyRim(selectedVehicleId, rim.id, rim.cost);
      rimsGrid.appendChild(rimBtn);
    });

    rimsSection.appendChild(rimsGrid);
    container.appendChild(rimsSection);

    // Spoiler selector
    const spoilerSection = document.createElement('div');
    spoilerSection.className = 'garage-spoiler-section';

    const spoilerLabel = document.createElement('div');
    spoilerLabel.textContent = 'SPOILER';
    spoilerLabel.style.fontSize = '11px';
    spoilerLabel.style.color = '#95a5a6';
    spoilerLabel.style.textTransform = 'uppercase';
    spoilerLabel.style.marginBottom = '8px';
    spoilerSection.appendChild(spoilerLabel);

    const spoilerGrid = document.createElement('div');
    spoilerGrid.style.display = 'flex';
    spoilerGrid.style.gap = '8px';
    spoilerGrid.style.flexWrap = 'wrap';

    SPOILER_STYLES.forEach(spoiler => {
      const spoilerBtn = document.createElement('button');
      spoilerBtn.className = 'spoiler-btn';
      spoilerBtn.textContent = spoiler.name;
      spoilerBtn.style.padding = '6px 10px';
      spoilerBtn.style.fontSize = '11px';
      spoilerBtn.style.border = spoiler.id === (state.vehicles.spoilers[selectedVehicleId] || 'none') ? '2px solid #00d2ff' : '1px solid rgba(255,255,255,0.2)';
      spoilerBtn.style.background = spoiler.id === (state.vehicles.spoilers[selectedVehicleId] || 'none') ? 'rgba(0, 210, 255, 0.2)' : 'rgba(255,255,255,0.05)';
      spoilerBtn.style.color = '#ffffff';
      spoilerBtn.style.borderRadius = '4px';
      spoilerBtn.style.cursor = 'pointer';
      spoilerBtn.title = spoiler.cost > 0 ? spoiler.name + ' - ' + spoiler.cost + ' TECHIE' : spoiler.name;
      spoilerBtn.onclick = () => applySpoiler(selectedVehicleId, spoiler.id, spoiler.cost);
      spoilerGrid.appendChild(spoilerBtn);
    });

    spoilerSection.appendChild(spoilerGrid);
    container.appendChild(spoilerSection);
  }

  // Apply paint color to vehicle
  function applyPaint(vehicleId, hexColor) {
    const state = SaveManager.load();
    if (!state.vehicles.paint) state.vehicles.paint = {};
    state.vehicles.paint[vehicleId] = hexColor;
    SaveManager.save(state);
    Vehicle.setPaintColor(hexColor);
    render();
    Audio.playSound('menu-click');
    console.log("[Garage] Paint applied:", vehicleId, hexColor);
  }

  // Apply rims to vehicle
  function applyRim(vehicleId, rimId, cost) {
    const state = SaveManager.load();
    const current = state.vehicles.rims[vehicleId] || 'stock';
    if (current === rimId) return;

    if (cost > 0 && !Economy.canAfford(cost)) {
      console.log("[Garage] Cannot afford rims:", rimId);
      return;
    }

    if (!state.vehicles.rims) state.vehicles.rims = {};
    state.vehicles.rims[vehicleId] = rimId;
    if (cost > 0) Economy.spendCoins(cost);
    SaveManager.save(state);
    render();
    Audio.playSound('menu-click');
    console.log("[Garage] Rims applied:", vehicleId, rimId);
  }

  // Apply spoiler to vehicle
  function applySpoiler(vehicleId, spoilerId, cost) {
    const state = SaveManager.load();
    const current = state.vehicles.spoilers[vehicleId] || 'none';
    if (current === spoilerId) return;

    if (cost > 0 && !Economy.canAfford(cost)) {
      console.log("[Garage] Cannot afford spoiler:", spoilerId);
      return;
    }

    if (!state.vehicles.spoilers) state.vehicles.spoilers = {};
    state.vehicles.spoilers[vehicleId] = spoilerId;
    if (cost > 0) Economy.spendCoins(cost);
    SaveManager.save(state);
    render();
    Audio.playSound('menu-click');
    console.log("[Garage] Spoiler applied:", vehicleId, spoilerId);
  }

  // Select a vehicle
  function selectVehicle(vehicleId) {
    const state = SaveManager.load();
    if (state.vehicles.unlocked.includes(vehicleId)) {
      selectedVehicleId = vehicleId;
      state.vehicles.selected = vehicleId;
      SaveManager.save(state);
      Vehicle.init(vehicleId);
      Audio.playSound('menu-click');
      render();
      console.log("[Garage] Selected vehicle:", vehicleId);
      return true;
    }
    return false;
  }

  // Apply a performance upgrade
  function applyUpgrade(category) {
    const result = Vehicle.applyUpgrade(category);
    if (result) {
      Audio.playSound('menu-click');
      render();
    }
    return result;
  }

  // Get selected vehicle ID
  function getSelectedVehicleId() {
    return selectedVehicleId;
  }

  // Get all vehicles
  function getAllVehicles() {
    return EXTREME_DRIVE_CONFIG.vehicles;
  }

  // Get available paint colors
  function getPaintColors() {
    return PAINT_COLORS;
  }

  // Get available rim styles
  function getRimStyles() {
    return RIM_STYLES;
  }

  // Get available spoiler styles
  function getSpoilerStyles() {
    return SPOILER_STYLES;
  }

  // Dispose
  function dispose() {
    isInitialized = false;
    if (previewMesh) {
      try { previewMesh.dispose(); } catch (e) {}
      previewMesh = null;
    }
  }

  // Export public API
  return {
    init: init,
    render: render,
    selectVehicle: selectVehicle,
    applyUpgrade: applyUpgrade,
    applyPaint: applyPaint,
    applyRim: applyRim,
    applySpoiler: applySpoiler,
    getSelectedVehicleId: getSelectedVehicleId,
    getAllVehicles: getAllVehicles,
    getPaintColors: getPaintColors,
    getRimStyles: getRimStyles,
    getSpoilerStyles: getSpoilerStyles,
    createPreview: createPreview,
    rotatePreview: rotatePreview,
    getPreviewMesh: getPreviewMesh,
    dispose: dispose,
    isInitialized: () => isInitialized
  };

})();
