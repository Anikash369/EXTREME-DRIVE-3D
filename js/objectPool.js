// ============================================================================
// EXTREME DRIVE 3D - OBJECT POOL
// Object pooling for particle systems, traffic cars, and environment meshes.
// Reduces garbage collection and Babylon.js mesh creation/disposal overhead.
// Integrates with Effects, Traffic, and World subsystems.
// ============================================================================

const ObjectPool = (function() {

  // Generic object pool
  function Pool(createFn, acquireFn, releaseFn, disposeFn, maxSize) {
    this.createFn = createFn;
    this.acquireFn = acquireFn;
    this.releaseFn = releaseFn;
    this.disposeFn = disposeFn;
    this.maxSize = maxSize;
    this.available = []; // idle objects ready to reuse
    this.inUse = new Set(); // objects currently active
    this.created = 0;
  }

  Pool.prototype.acquire = function() {
    let obj;
    if (this.available.length > 0) {
      obj = this.available.pop();
    } else if (this.created < this.maxSize) {
      obj = this.createFn();
      this.created++;
    } else {
      // Pool exhausted: reuse the oldest in-use object
      const oldest = this.inUse.values().next().value;
      if (oldest !== undefined) {
        this.release(oldest);
        obj = this.available.pop();
      } else {
        return null; // nothing available
      }
    }
    if (obj !== null && obj !== undefined) {
      this.inUse.add(obj);
      if (typeof this.acquireFn === 'function') {
        this.acquireFn(obj);
      }
    }
    return obj;
  };

  Pool.prototype.release = function(obj) {
    if (!obj || !this.inUse.has(obj)) return;
    this.inUse.delete(obj);
    if (typeof this.releaseFn === 'function') {
      this.releaseFn(obj);
    }
    this.available.push(obj);
  };

  Pool.prototype.disposeAll = function() {
    this.inUse.forEach(obj => {
      if (typeof this.disposeFn === 'function') {
        this.disposeFn(obj);
      }
    });
    this.available.forEach(obj => {
      if (typeof this.disposeFn === 'function') {
        this.disposeFn(obj);
      }
    });
    this.inUse.clear();
    this.available = [];
    this.created = 0;
  };

  Pool.prototype.getStats = function() {
    return {
      created: this.created,
      available: this.available.length,
      inUse: this.inUse.size,
      maxSize: this.maxSize
    };
  };

  // --------------------------------------------------------------------------
  // Global pool registry
  // --------------------------------------------------------------------------
  const pools = new Map();

  // Initialize object pool system
  function init() {
    pools.clear();
    console.log("[ObjectPool] Initialized");
  }

  // Register a named pool
  function registerPool(name, createFn, acquireFn, releaseFn, disposeFn, maxSize) {
    pools.set(name, new Pool(createFn, acquireFn, releaseFn, disposeFn, maxSize));
  }

  // Get or create a pool
  function getPool(name) {
    return pools.get(name) || null;
  }

  // Acquire an object from a named pool
  function acquire(name) {
    const pool = pools.get(name);
    return pool ? pool.acquire() : null;
  }

  // Release an object back to a named pool
  function release(name, obj) {
    const pool = pools.get(name);
    if (pool) pool.release(obj);
  }

  // Dispose all pools
  function disposeAll() {
    pools.forEach(pool => pool.disposeAll());
    pools.clear();
  }

  // Get statistics for all pools
  function getStats() {
    const stats = {};
    pools.forEach((pool, name) => {
      stats[name] = pool.getStats();
    });
    return stats;
  }

  // --------------------------------------------------------------------------
  // Preset pools wired into game subsystems
  // --------------------------------------------------------------------------

  // Particle system pool (used by Effects)
  function setupParticlePool(sceneRef) {
    registerPool('particleSystems',
      // create
      () => ({ name: 'pooled_' + Date.now(), system: null, active: false }),
      // acquire
      (obj) => { obj.active = true; },
      // release
      (obj) => { obj.active = false; },
      // dispose
      (obj) => {
        if (obj.system) {
          try { obj.system.dispose(); } catch (e) {}
          obj.system = null;
        }
      },
      EXTREME_DRIVE_CONFIG.performance.pool.maxParticleSystems
    );
  }

  // Traffic car pool (used by Traffic)
  function setupTrafficCarPool(sceneRef) {
    registerPool('trafficCars',
      // create
      () => {
        const car = VehicleModels.buildTrafficCar('#7f8c8d', sceneRef);
        return { mesh: car ? car.mesh : null, wheels: car ? car.wheels : [], active: false };
      },
      // acquire
      (obj) => { obj.active = true; if (obj.mesh) obj.mesh.setEnabled(true); },
      // release
      (obj) => { obj.active = false; if (obj.mesh) obj.mesh.setEnabled(false); },
      // dispose
      (obj) => {
        if (obj.mesh) {
          try { obj.mesh.dispose(); } catch (e) {}
        }
      },
      EXTREME_DRIVE_CONFIG.performance.pool.maxTrafficCars
    );
  }

  // Export public API
  return {
    init: init,
    registerPool: registerPool,
    getPool: getPool,
    acquire: acquire,
    release: release,
    disposeAll: disposeAll,
    getStats: getStats,
    setupParticlePool: setupParticlePool,
    setupTrafficCarPool: setupTrafficCarPool,
    Pool: Pool
  };

})();
