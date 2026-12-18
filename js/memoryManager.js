// ============================================================================
// EXTREME DRIVE 3D - MEMORY MANAGER
// Centralized tracking and disposal of Babylon.js resources (meshes, materials,
// particle systems, lights) to prevent memory leaks. Provides FPS-based
// adaptive quality scaling and per-frame resource accounting.
// Integrates with Save System (Phase 24) via settings persistence.
// ============================================================================

const MemoryManager = (function() {

  // Tracked resource groups
  const tracked = {
    meshes: new Set(),
    materials: new Set(),
    particleSystems: new Set(),
    lights: new Set(),
    textures: new Set()
  };

  let isInitialized = false;
  let lastFpsCheck = 0;
  let adaptiveEnabled = true;
  let currentFPS = 60;
  let adaptionCount = 0;

  // Initialize memory manager
  function init() {
    isInitialized = true;
    lastFpsCheck = performance.now();
    console.log("[MemoryManager] Initialized");
  }

  // Track a disposable resource
  function track(type, resource) {
    if (!resource || !isInitialized) return resource;
    const group = tracked[type];
    if (group) {
      group.add(resource);
    }
    return resource;
  }

  // Untrack a resource (caller still responsible for disposal unless using disposeAll)
  function untrack(type, resource) {
    if (!resource || !isInitialized) return;
    const group = tracked[type];
    if (group) {
      group.delete(resource);
    }
  }

  // Dispose all tracked resources of a given type
  function disposeType(type) {
    const group = tracked[type];
    if (!group) return 0;
    let count = 0;
    group.forEach(resource => {
      try {
        if (typeof resource.dispose === 'function') {
          resource.dispose();
        } else if (resource.system && typeof resource.system.dispose === 'function') {
          resource.system.dispose();
        }
        count++;
      } catch (e) {
        // individual disposal failure should not abort the rest
      }
    });
    group.clear();
    return count;
  }

  // Dispose all tracked resources
  function disposeAll() {
    let total = 0;
    total += disposeType('meshes');
    total += disposeType('materials');
    total += disposeType('particleSystems');
    total += disposeType('lights');
    total += disposeType('textures');
    console.log("[MemoryManager] Disposed", total, "tracked resources");
    return total;
  }

  // Get resource counts
  function getStats() {
    return {
      meshes: tracked.meshes.size,
      materials: tracked.materials.size,
      particleSystems: tracked.particleSystems.size,
      lights: tracked.lights.size,
      textures: tracked.textures.size,
      total: tracked.meshes.size + tracked.materials.size +
        tracked.particleSystems.size + tracked.lights.size + tracked.textures.size
    };
  }

  // Record FPS for adaptive quality scaling
  function recordFPS(fps) {
    if (!isInitialized) return;
    currentFPS = fps;
  }

  // Check if adaptive quality should downgrade/upgrade based on FPS
  // Returns 'downgrade', 'upgrade', or 'stable'
  function checkAdaptiveQuality() {
    if (!isInitialized || !adaptiveEnabled) return 'stable';

    const now = performance.now();
    if (now - lastFpsCheck < EXTREME_DRIVE_CONFIG.performance.adaptive.checkIntervalMs) {
      return 'stable';
    }
    lastFpsCheck = now;

    const cfg = EXTREME_DRIVE_CONFIG.performance.adaptive;

    if (currentFPS < cfg.minFPS && adaptionCount < 3) {
      adaptionCount++;
      return 'downgrade';
    }

    if (currentFPS > cfg.targetFPS && adaptionCount > 0) {
      adaptionCount--;
      return 'upgrade';
    }

    return 'stable';
  }

  // Get current tracked FPS
  function getFPS() {
    return currentFPS;
  }

  // Enable/disable adaptive quality
  function setAdaptive(enabled) {
    adaptiveEnabled = enabled;
  }

  // Dispose
  function dispose() {
    disposeAll();
    isInitialized = false;
  }

  // Export public API
  return {
    init: init,
    track: track,
    untrack: untrack,
    disposeType: disposeType,
    disposeAll: disposeAll,
    getStats: getStats,
    recordFPS: recordFPS,
    checkAdaptiveQuality: checkAdaptiveQuality,
    getFPS: getFPS,
    setAdaptive: setAdaptive,
    dispose: dispose
  };

})();
