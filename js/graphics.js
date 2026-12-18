// ============================================================================
// EXTREME DRIVE 3D - GRAPHICS
// Graphics settings management: quality presets, LOD, performance
// ============================================================================

const Graphics = (function() {

  let currentPreset = 'medium';
  let isInitialized = false;
  let shadowGenerator = null;
  let currentSettings = null;

  // Graphics quality state
  const qualityState = {
    shadows: false,
    reflections: false,
    particles: 150,
    antiAliasing: true,
    resolutionScale: 0.85,
    materialQuality: 'medium',
    textureQuality: 'medium',
    postProcessing: false
  };

  // Initialize graphics settings
  function init() {
    const state = SaveManager.load();
    currentPreset = state.settings.graphics || 'medium';
    applyPreset(currentPreset);
    isInitialized = true;
    console.log("[Graphics] Initialized:", currentPreset);
  }

  // Apply a graphics preset with full quality settings
  function applyPreset(presetName) {
    const preset = EXTREME_DRIVE_CONFIG.graphics[presetName];
    if (!preset) {
      console.warn("[Graphics] Unknown preset:", presetName);
      return false;
    }

    currentPreset = presetName;
    currentSettings = { ...preset };

    // Save to settings
    const state = SaveManager.load();
    state.settings.graphics = presetName;
    SaveManager.save(state);

    // Apply to engine/scene
    const scene = Engine.getScene();
    const engine = Engine.getEngine();

    if (scene) {
      // Shadows
      scene.shadowsEnabled = preset.shadows;
      qualityState.shadows = preset.shadows;

      // Setup shadow generator if shadows enabled
      if (preset.shadows && engine) {
        setupShadows(scene, engine, preset);
      }

      // Reflections (if available)
      scene.reflectionsEnabled = preset.reflections;
      qualityState.reflections = preset.reflections;

      // Anti-aliasing
      if (engine && engine.setHardwareScalingLevel) {
        engine.setHardwareScalingLevel(1 / preset.resolutionScale);
      }
      qualityState.antiAliasing = preset.antiAliasing;
      qualityState.resolutionScale = preset.resolutionScale;

      // Particle limit
      qualityState.particles = preset.particles;

      // Material quality based on preset
      if (presetName === 'low') {
        qualityState.materialQuality = 'low';
        qualityState.textureQuality = 'low';
        qualityState.postProcessing = false;
      } else if (presetName === 'medium') {
        qualityState.materialQuality = 'medium';
        qualityState.textureQuality = 'medium';
        qualityState.postProcessing = false;
      } else if (presetName === 'high') {
        qualityState.materialQuality = 'high';
        qualityState.textureQuality = 'high';
        qualityState.postProcessing = true;
      } else if (presetName === 'ultra') {
        qualityState.materialQuality = 'ultra';
        qualityState.textureQuality = 'ultra';
        qualityState.postProcessing = true;
      }

      // Apply scene-wide effects
      applySceneEffects(scene, preset);
    }

    console.log("[Graphics] Applied preset:", presetName, qualityState);
    return true;
  }

  // Setup shadow generator for the scene
  function setupShadows(scene, engine, preset) {
    // Find the main directional light (sun)
    const sunLight = scene.lights.find(l => l instanceof BABYLON.DirectionalLight);
    if (!sunLight) return;

    // Create shadow generator
    const shadowMapSize = preset.resolutionScale >= 1.0 ? 2048 : 1024;
    shadowGenerator = new BABYLON.ShadowGenerator(shadowMapSize, sunLight);

    if (preset.resolutionScale >= 1.0) {
      shadowGenerator.useBlurExponentialShadowMap = true;
      shadowGenerator.blurKernel = 32;
    } else {
      shadowGenerator.useBlurExponentialShadowMap = true;
      shadowGenerator.blurKernel = 16;
    }

    shadowGenerator.setDarkness(0.3);
  }

  // Apply scene-wide visual effects based on preset
  function applySceneEffects(scene, preset) {
    // Fog for depth
    if (preset.resolutionScale >= 0.85) {
      scene.fogMode = BABYLON.Scene.FOGMODE_EXP2;
      scene.fogDensity = 0.0002;
      scene.fogColor = new BABYLON.Color4(0.1, 0.15, 0.2, 1);
    } else {
      scene.fogMode = BABYLON.Scene.FOGMODE_NONE;
    }

    // Glow layer for ultra preset
    if (currentPreset === 'ultra' && typeof BABYLON.GlowLayer !== 'undefined') {
      const glowLayer = BABYLON.GlowLayer.CreateFromScene("glow", scene);
      if (glowLayer) {
        glowLayer.intensity = 0.4;
      }
    }
  }

  // Register a mesh for shadow casting
  function registerShadowCaster(mesh) {
    if (shadowGenerator && mesh) {
      shadowGenerator.addShadowCaster(mesh);
    }
  }

  // Unregister a mesh from shadow casting
  function unregisterShadowCaster(mesh) {
    if (shadowGenerator && mesh) {
      shadowGenerator.removeShadowCaster(mesh);
    }
  }

  // Get current graphics quality state
  function getQualityState() {
    return { ...qualityState };
  }

  // Check if shadows are enabled
  function shadowsEnabled() {
    return qualityState.shadows;
  }

  // Check if reflections are enabled
  function reflectionsEnabled() {
    return qualityState.reflections;
  }

  // Get particle limit
  function getParticleLimit() {
    return qualityState.particles;
  }

  // Get material quality level
  function getMaterialQuality() {
    return qualityState.materialQuality;
  }

  // Get texture quality level
  function getTextureQuality() {
    return qualityState.textureQuality;
  }

  // Check if post-processing is enabled
  function postProcessingEnabled() {
    return qualityState.postProcessing;
  }

  // Get current preset
  function getCurrentPreset() {
    return currentPreset;
  }

  // Get preset configuration
  function getPresetConfig(presetName) {
    return EXTREME_DRIVE_CONFIG.graphics[presetName] || EXTREME_DRIVE_CONFIG.graphics.medium;
  }

  // Set individual graphics option
  function setOption(option, value) {
    const state = SaveManager.load();
    if (state.settings.graphics) {
      // Individual options override preset settings
      state.settings.graphics = state.settings.graphics || 'custom';
    }
    SaveManager.save(state);
  }

  // Get available presets
  function getPresets() {
    return Object.keys(EXTREME_DRIVE_CONFIG.graphics);
  }

  // Optimize for mobile
  function optimizeForMobile() {
    const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    if (isMobile) {
      applyPreset('medium');
    }
  }

  // Dispose
  function dispose() {
    isInitialized = false;
  }

  // Export public API
  return {
    init: init,
    applyPreset: applyPreset,
    getCurrentPreset: getCurrentPreset,
    getPresetConfig: getPresetConfig,
    setOption: setOption,
    getPresets: getPresets,
    optimizeForMobile: optimizeForMobile,
    registerShadowCaster: registerShadowCaster,
    unregisterShadowCaster: unregisterShadowCaster,
    getQualityState: getQualityState,
    shadowsEnabled: shadowsEnabled,
    reflectionsEnabled: reflectionsEnabled,
    getParticleLimit: getParticleLimit,
    getMaterialQuality: getMaterialQuality,
    getTextureQuality: getTextureQuality,
    postProcessingEnabled: postProcessingEnabled,
    dispose: dispose,
    isInitialized: () => isInitialized
  };

})();
