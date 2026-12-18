// ============================================================================
// EXTREME DRIVE 3D - VISUAL EFFECTS AND ANIMATIONS
// Nitro flames, smoke, tire effects, dust, sparks, collision effects,
// speed effects, and menu animations
// ============================================================================

const Effects = (function() {

  let scene = null;
  let isInitialized = false;
  let particleSystems = {};
  let pooledParticleNames = []; // particle systems backed by the object pool

  // Effect configuration
  const config = {
    nitroFlame: {
      enabled: true,
      particleCount: 50,
      minSize: 0.2,
      maxSize: 0.5,
      minLife: 0.1,
      maxLife: 0.3,
      emitRate: 100,
      color: new BABYLON.Color3(1, 0.5, 0),
      emissiveColor: new BABYLON.Color3(1, 0.3, 0),
      gravity: new BABYLON.Vector3(0, -10, 0),
      direction1: new BABYLON.Vector3(-0.5, -1, 0),
      direction2: new BABYLON.Vector3(0.5, -1, 0)
    },
    tireSmoke: {
      enabled: true,
      particleCount: 30,
      minSize: 0.5,
      maxSize: 1.5,
      minLife: 0.5,
      maxLife: 1.5,
      emitRate: 30,
      color: new BABYLON.Color3(0.8, 0.8, 0.8),
      emissiveColor: new BABYLON.Color3(0.2, 0.2, 0.2),
      gravity: new BABYLON.Vector3(0, -2, 0),
      direction1: new BABYLON.Vector3(-1, 0.5, 0),
      direction2: new BABYLON.Vector3(1, 0.5, 0)
    },
    dust: {
      enabled: true,
      particleCount: 20,
      minSize: 0.3,
      maxSize: 0.8,
      minLife: 0.4,
      maxLife: 1.0,
      emitRate: 20,
      color: new BABYLON.Color3(0.6, 0.5, 0.4),
      emissiveColor: new BABYLON.Color3(0.1, 0.1, 0.1),
      gravity: new BABYLON.Vector3(0, -5, 0),
      direction1: new BABYLON.Vector3(-0.8, 0.3, 0),
      direction2: new BABYLON.Vector3(0.8, 0.3, 0)
    },
    sparks: {
      enabled: true,
      particleCount: 15,
      minSize: 0.1,
      maxSize: 0.3,
      minLife: 0.3,
      maxLife: 0.6,
      emitRate: 20,
      color: new BABYLON.Color3(1, 0.8, 0),
      emissiveColor: new BABYLON.Color3(1, 0.5, 0),
      gravity: new BABYLON.Vector3(0, -15, 0),
      direction1: new BABYLON.Vector3(-1, -1, 0),
      direction2: new BABYLON.Vector3(1, -1, 0)
    },
    collision: {
      enabled: true,
      particleCount: 100,
      minSize: 0.2,
      maxSize: 0.8,
      minLife: 0.5,
      maxLife: 1.0,
      emitRate: 1000,
      color: new BABYLON.Color3(1, 0.4, 0),
      emissiveColor: new BABYLON.Color3(1, 0.2, 0),
      gravity: new BABYLON.Vector3(0, -10, 0),
      direction1: new BABYLON.Vector3(-1, 1, 0),
      direction2: new BABYLON.Vector3(1, 1, 0)
    },
    speedLines: {
      enabled: true,
      particleCount: 40,
      minSize: 0.1,
      maxSize: 0.5,
      minLife: 0.05,
      maxLife: 0.15,
      emitRate: 200,
      color: new BABYLON.Color3(0.8, 0.9, 1),
      emissiveColor: new BABYLON.Color3(0.5, 0.7, 1),
      gravity: new BABYLON.Vector3(0, 0, 0),
      direction1: new BABYLON.Vector3(0, 0, -1),
      direction2: new BABYLON.Vector3(0, 0, -1)
    }
  };

  // Initialize effects system
  function init(sceneRef) {
    if (!sceneRef) {
      sceneRef = Engine.getScene();
    }
    if (!sceneRef) {
      console.warn("[Effects] Scene not available");
      return false;
    }

    scene = sceneRef;
    isInitialized = true;
    console.log("[Effects] Initialized");
    return true;
  }

  // Create a particle system (tracked by MemoryManager for bulk disposal)
  function createParticleSystem(name, options) {
    if (!scene) return null;

    const ps = new BABYLON.ParticleSystem(name, options.particleCount || 100, scene);

    // Track with MemoryManager for lifecycle management
    if (MemoryManager && typeof MemoryManager.track === 'function') {
      MemoryManager.track('particleSystems', ps);
    }

    ps.emitter = new BABYLON.Vector3(0, 0, 0);
    ps.minEmitBox = options.minEmitBox || new BABYLON.Vector3(0, 0, 0);
    ps.maxEmitBox = options.maxEmitBox || new BABYLON.Vector3(0, 0, 0);
    ps.minSize = options.minSize || 0.1;
    ps.maxSize = options.maxSize || 0.3;
    ps.minLife = options.minLife || 0.5;
    ps.maxLife = options.maxLife || 1.0;
    ps.emitRate = options.emitRate || 100;
    ps.blendMode = options.blendMode || BABYLON.ParticleSystem.BLENDMODE_ONEONE;
    ps.gravity = options.gravity || new BABYLON.Vector3(0, -9.81, 0);
    ps.direction1 = options.direction1 || new BABYLON.Vector3(-1, 0, 0);
    ps.direction2 = options.direction2 || new BABYLON.Vector3(1, 0, 0);
    ps.minEmitPower = options.minEmitPower || 1;
    ps.maxEmitPower = options.maxEmitPower || 2;
    ps.updateSpeed = options.updateSpeed || 0.01;
    ps.color1 = new BABYLON.Color4(options.color.r || 1, options.color.g || 1, options.color.b || 1, 1);
    ps.color2 = new BABYLON.Color4(0, 0, 0, 0);
    ps.colorDead = new BABYLON.Color4(0, 0, 0, 0);

    particleSystems[name] = ps;
    return ps;
  }

  // Create nitro flame effect at exhaust position
  function createNitroFlame(position, intensity = 1.0) {
    if (!scene || !config.nitroFlame.enabled) return null;

    const psName = "nitroFlame_" + Date.now();
    const psConfig = { ...config.nitroFlame };

    // Scale emission by intensity
    psConfig.emitRate = Math.floor(config.nitroFlame.emitRate * intensity);

    const ps = createParticleSystem(psName, psConfig);
    if (!ps) return null;

    ps.emitter = new BABYLON.Vector3(position.x, position.y, position.z);
    ps.minEmitBox = new BABYLON.Vector3(-0.2, 0, -0.1);
    ps.maxEmitBox = new BABYLON.Vector3(0.2, 0, 0.1);
    ps.start();

    // Auto-dispose after short time
    setTimeout(() => {
      ps.stop();
      setTimeout(() => {
        ps.dispose();
        delete particleSystems[psName];
      }, 1000);
    }, 300);

    return ps;
  }

  // Create tire smoke effect at wheel position
  function createTireSmoke(position, intensity = 1.0) {
    if (!scene || !config.tireSmoke.enabled) return null;

    const psName = "tireSmoke_" + Date.now();
    const psConfig = { ...config.tireSmoke };
    psConfig.emitRate = Math.floor(config.tireSmoke.emitRate * intensity);

    const ps = createParticleSystem(psName, psConfig);
    if (!ps) return null;

    ps.emitter = new BABYLON.Vector3(position.x, position.y - 0.3, position.z);
    ps.minEmitBox = new BABYLON.Vector3(-0.1, 0, -0.1);
    ps.maxEmitBox = new BABYLON.Vector3(0.1, 0, 0.1);
    ps.start();

    setTimeout(() => {
      ps.stop();
      setTimeout(() => {
        ps.dispose();
        delete particleSystems[psName];
      }, 1500);
    }, 500);

    return ps;
  }

  // Create dust effect at vehicle position
  function createDust(position, intensity = 1.0) {
    if (!scene || !config.dust.enabled) return null;

    const psName = "dust_" + Date.now();
    const psConfig = { ...config.dust };
    psConfig.emitRate = Math.floor(config.dust.emitRate * intensity);

    const ps = createParticleSystem(psName, psConfig);
    if (!ps) return null;

    ps.emitter = new BABYLON.Vector3(position.x, position.y - 0.5, position.z);
    ps.minEmitBox = new BABYLON.Vector3(-0.5, 0, -0.5);
    ps.maxEmitBox = new BABYLON.Vector3(0.5, 0, 0.5);
    ps.start();

    setTimeout(() => {
      ps.stop();
      setTimeout(() => {
        ps.dispose();
        delete particleSystems[psName];
      }, 1000);
    }, 400);

    return ps;
  }

  // Create spark effects at impact point
  function createSparks(position, intensity = 1.0, count = 15) {
    if (!scene || !config.sparks.enabled) return null;

    const psName = "sparks_" + Date.now();
    const psConfig = { ...config.sparks };
    psConfig.particleCount = count;
    psConfig.emitRate = count; // One-shot burst

    const ps = createParticleSystem(psName, psConfig);
    if (!ps) return null;

    ps.emitter = new BABYLON.Vector3(position.x, position.y, position.z);
    ps.minEmitBox = new BABYLON.Vector3(0, 0, 0);
    ps.maxEmitBox = new BABYLON.Vector3(0, 0, 0);
    ps.emitRate = count; // Emit all at once
    ps.start();

    setTimeout(() => {
      ps.stop();
      setTimeout(() => {
        ps.dispose();
        delete particleSystems[psName];
      }, 800);
    }, 100);

    return ps;
  }

  // Create collision effects at impact point
  function createCollisionEffect(position, impactForce = 1.0) {
    if (!scene || !config.collision.enabled) return null;

    const psName = "collision_" + Date.now();
    const psConfig = { ...config.collision };
    psConfig.emitRate = Math.floor(config.collision.emitRate * Math.min(impactForce, 3));

    const ps = createParticleSystem(psName, psConfig);
    if (!ps) return null;

    ps.emitter = new BABYLON.Vector3(position.x, position.y + 0.5, position.z);
    ps.minEmitBox = new BABYLON.Vector3(-0.5, -0.5, -0.5);
    ps.maxEmitBox = new BABYLON.Vector3(0.5, 0.5, 0.5);
    ps.start();

    setTimeout(() => {
      ps.stop();
      setTimeout(() => {
        ps.dispose();
        delete particleSystems[psName];
      }, 1200);
    }, 200);

    return ps;
  }

  // Create speed lines behind vehicle (nitro boost visual)
  function createSpeedLines(position, rotation, intensity = 1.0) {
    if (!scene || !config.speedLines.enabled) return null;

    const psName = "speedLines_" + Date.now();
    const psConfig = { ...config.speedLines };
    psConfig.emitRate = Math.floor(config.speedLines.emitRate * intensity);

    const ps = createParticleSystem(psName, psConfig);
    if (!ps) return null;

    ps.emitter = new BABYLON.Vector3(position.x, position.y + 0.5, position.z + 2);
    ps.minEmitBox = new BABYLON.Vector3(-1, -0.5, -0.2);
    ps.maxEmitBox = new BABYLON.Vector3(1, 0.5, 0.2);

    // Rotate direction based on vehicle orientation
    const forward = new BABYLON.Vector3(0, 0, -1);
    const rotMatrix = BABYLON.Matrix.RotationY(rotation || 0);
    const rotatedForward = BABYLON.Vector3.TransformCoordinates(forward, rotMatrix);
    ps.direction1 = rotatedForward;
    ps.direction2 = rotatedForward;

    ps.start();

    return ps;
  }

  // Update all active particle systems
  function update(deltaTime) {
    // Particle systems auto-update in Babylon.js
    // This function can be used for custom effect logic
    for (const name in particleSystems) {
      const ps = particleSystems[name];
      if (ps && ps.emitRate === 0 && ps.getActiveCount() === 0) {
        // Clean up finished systems
        try { ps.dispose(); } catch (e) {}
        delete particleSystems[name];
      }
    }
  }

  // Get all active particle systems
  function getActiveSystems() {
    return particleSystems;
  }

  // Dispose all effects
  function dispose() {
    for (const name in particleSystems) {
      try { particleSystems[name].dispose(); } catch (e) {}
    }
    particleSystems = {};
    scene = null;
    isInitialized = false;
  }

  // Export public API
  return {
    init: init,
    createParticleSystem: createParticleSystem,
    createNitroFlame: createNitroFlame,
    createTireSmoke: createTireSmoke,
    createDust: createDust,
    createSparks: createSparks,
    createCollisionEffect: createCollisionEffect,
    createSpeedLines: createSpeedLines,
    update: update,
    getActiveSystems: getActiveSystems,
    dispose: dispose,
    isInitialized: () => isInitialized,
    config: config
  };

})();
