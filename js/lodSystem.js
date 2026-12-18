// ============================================================================
// EXTREME DRIVE 3D - LOD SYSTEM
// Level-of-Detail management for environment meshes and vehicles.
// Switches mesh detail based on distance from the player vehicle to reduce
// per-frame draw cost. Integrates with World and MemoryManager.
// ============================================================================

const LODSystem = (function() {

  let scene = null;
  let isInitialized = false;

  // LOD entries: { id, position: {x,y,z}, levels: {high, medium, low: mesh}, distances, currentLevel }
  const lodEntries = [];

  // Camera / player position reference (returns {x, y, z})
  let getPlayerPosition = null;

  // Initialize LOD system
  function init(sceneRef, positionGetter) {
    scene = sceneRef;
    getPlayerPosition = positionGetter;
    lodEntries.length = 0;
    isInitialized = true;
    console.log("[LODSystem] Initialized");
  }

  // Register a mesh group for LOD management.
  // position: reference position {x, y, z} used for distance checks
  // meshLevels: { high: mesh, medium: mesh, low: mesh } — only one visible at a time
  // distances: optional { high, medium, low } distance thresholds
  function register(id, position, meshLevels, distances) {
    if (!scene) return false;

    // Ensure only the high-detail mesh is visible initially
    Object.keys(meshLevels).forEach(level => {
      const m = meshLevels[level];
      if (m) {
        m.setEnabled(level === 'high');
      }
    });

    lodEntries.push({
      id: id,
      position: position || { x: 0, y: 0, z: 0 },
      levels: meshLevels,
      distances: distances || {
        high: EXTREME_DRIVE_CONFIG.performance.lod.highDistance,
        medium: EXTREME_DRIVE_CONFIG.performance.lod.mediumDistance,
        low: EXTREME_DRIVE_CONFIG.performance.lod.lowDistance
      },
      currentLevel: 'high'
    });

    return true;
  }

  // Unregister a mesh group and dispose its LOD meshes
  function unregister(id) {
    const index = lodEntries.findIndex(e => e.id === id);
    if (index < 0) return;

    const entry = lodEntries[index];
    Object.values(entry.levels).forEach(m => {
      if (m) {
        try { m.dispose(); } catch (e) {}
      }
    });
    lodEntries.splice(index, 1);
  }

  // Update LOD based on player position — call each frame
  function update() {
    if (!isInitialized || !scene || !getPlayerPosition) return;

    const playerPos = getPlayerPosition();
    if (!playerPos) return;

    lodEntries.forEach(entry => {
      const dx = entry.position.x - playerPos.x;
      const dy = entry.position.y - playerPos.y;
      const dz = entry.position.z - playerPos.z;
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

      let bestLevel = 'high';
      if (dist > entry.distances.low) {
        bestLevel = 'low';
      } else if (dist > entry.distances.medium) {
        bestLevel = 'medium';
      }

      if (bestLevel !== entry.currentLevel) {
        setLevel(entry, bestLevel);
        entry.currentLevel = bestLevel;
      }
    });
  }

  // Internal: set visibility for a given LOD entry/level
  function setLevel(entry, level) {
    Object.keys(entry.levels).forEach(l => {
      const m = entry.levels[l];
      if (m) {
        m.setEnabled(l === level);
      }
    });
  }

  // Get number of registered LOD groups
  function getCount() {
    return lodEntries.length;
  }

  // Dispose all LOD groups
  function dispose() {
    lodEntries.forEach(entry => {
      Object.values(entry.levels).forEach(m => {
        if (m) {
          try { m.dispose(); } catch (e) {}
        }
      });
    });
    lodEntries.length = 0;
    isInitialized = false;
  }

  // Export public API
  return {
    init: init,
    register: register,
    unregister: unregister,
    update: update,
    getCount: getCount,
    dispose: dispose,
    isInitialized: () => isInitialized
  };

})();
