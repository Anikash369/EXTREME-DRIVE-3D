// ============================================================================
// EXTREME DRIVE 3D - WEATHER
// Weather system and day/night cycle
// ============================================================================

const Weather = (function() {

  let scene = null;
  let isInitialized = false;
  let light = null;
  let skybox = null;
  let rainParticles = null;
  let currentWeather = 'sunny';
  let timeOfDay = 'day'; // day, sunset, night, sunrise

  // Initialize weather system
  function init(weatherType) {
    scene = Engine.getScene();
    if (!scene) {
      console.warn("[Weather] Scene not available");
      return false;
    }

    currentWeather = weatherType || 'sunny';
    timeOfDay = 'day';

    setupLighting();
    setupSkybox();
    setupWeatherEffects();

    isInitialized = true;
    console.log("[Weather] Initialized:", currentWeather);
    return true;
  }

  // Setup scene lighting based on time of day
  function setupLighting() {
    // Remove existing lights
    scene.lights.forEach(l => l.dispose());

    // Create hemisphere light for ambient
    const hemiLight = new BABYLON.HemisphericLight("hemiLight", new BABYLON.Vector3(0, 1, 0), scene);
    hemiLight.intensity = 0.7;

    // Create directional light for sun
    light = new BABYLON.DirectionalLight("sunLight", new BABYLON.Vector3(0.5, -1, 0.5), scene);
    light.intensity = 0.8;

    updateLightingForTime();
  }

  // Update lighting based on time of day
  function updateLightingForTime() {
    if (!light || !scene) return;

    switch (timeOfDay) {
      case 'day':
        light.intensity = 0.8;
        light.diffuse = new BABYLON.Color3(1, 1, 0.9);
        scene.ambientColor = new BABYLON.Color3(0.3, 0.3, 0.3);
        break;
      case 'sunset':
        light.intensity = 0.5;
        light.diffuse = new BABYLON.Color3(1, 0.4, 0.2);
        scene.ambientColor = new BABYLON.Color3(0.2, 0.1, 0.1);
        break;
      case 'night':
        light.intensity = 0.2;
        light.diffuse = new BABYLON.Color3(0.2, 0.2, 0.4);
        scene.ambientColor = new BABYLON.Color3(0.05, 0.05, 0.1);
        break;
      case 'sunrise':
        light.intensity = 0.4;
        light.diffuse = new BABYLON.Color3(1, 0.6, 0.3);
        scene.ambientColor = new BABYLON.Color3(0.15, 0.1, 0.1);
        break;
    }
  }

  // Setup skybox
  function setupSkybox() {
    if (skybox) {
      skybox.dispose();
    }

    skybox = BABYLON.MeshBuilder.CreateBox("skyBox", { size: 1000 }, scene);
    skybox.infiniteDistance = true;

    const skyMat = new BABYLON.StandardMaterial("skyMat", scene);
    skyMat.backFaceCulling = false;
    skyMat.disableLighting = true;

    // Set sky color based on time
    switch (timeOfDay) {
      case 'day': skyMat.diffuseColor = new BABYLON.Color3(0.5, 0.7, 1); break;
      case 'sunset': skyMat.diffuseColor = new BABYLON.Color3(1, 0.4, 0.2); break;
      case 'night': skyMat.diffuseColor = new BABYLON.Color3(0.05, 0.05, 0.15); break;
      case 'sunrise': skyMat.diffuseColor = new BABYLON.Color3(1, 0.6, 0.4); break;
    }

    skybox.material = skyMat;
  }

  // Setup weather effects (rain, snow, fog)
  function setupWeatherEffects() {
    // Remove existing particle systems
    scene.particleSystems.forEach(ps => ps.dispose());

    switch (currentWeather) {
      case 'rain':
        createRain();
        break;
      case 'snow':
        createSnow();
        break;
      case 'fog':
        // Fog is handled by scene.fogMode
        scene.fogMode = BABYLON.Scene.FOGMODE_EXP2;
        scene.fogDensity = 0.003;
        scene.fogColor = new BABYLON.Color3(0.7, 0.7, 0.8);
        break;
      default:
        scene.fogMode = BABYLON.Scene.FOGMODE_NONE;
        break;
    }
  }

  // Create rain particle system
  function createRain() {
    const rainSystem = new BABYLON.ParticleSystem("rain", 1000, scene);
    rainSystem.emitter = new BABYLON.Vector3(0, 20, 0);
    rainSystem.minEmitBox = new BABYLON.Vector3(-50, 20, -50);
    rainSystem.maxEmitBox = new BABYLON.Vector3(50, 20, 50);
    rainSystem.minSize = 0.1;
    rainSystem.maxSize = 0.3;
    rainSystem.minLife = 0.2;
    rainSystem.maxLife = 0.5;
    rainSystem.emitRate = 500;
    rainSystem.blendMode = BABYLON.ParticleSystem.BLENDMODE_ONEONE;
    rainSystem.gravity = new BABYLON.Vector3(0, -30, 0);
    rainSystem.direction1 = new BABYLON.Vector3(-1, -10, 0);
    rainSystem.direction2 = new BABYLON.Vector3(1, -10, 0);
    rainSystem.minEmitPower = 1;
    rainSystem.maxEmitPower = 2;
    rainSystem.updateSpeed = 0.01;
    rainSystem.start();

    rainParticles = rainSystem;
  }

  // Create snow particle system
  function createSnow() {
    const snowSystem = new BABYLON.ParticleSystem("snow", 500, scene);
    snowSystem.emitter = new BABYLON.Vector3(0, 20, 0);
    snowSystem.minEmitBox = new BABYLON.Vector3(-50, 20, -50);
    snowSystem.maxEmitBox = new BABYLON.Vector3(50, 20, 50);
    snowSystem.minSize = 0.2;
    snowSystem.maxSize = 0.5;
    snowSystem.minLife = 1;
    snowSystem.maxLife = 2;
    snowSystem.emitRate = 200;
    snowSystem.blendMode = BABYLON.ParticleSystem.BLENDMODE_ONEONE;
    snowSystem.gravity = new BABYLON.Vector3(0, -5, 0);
    snowSystem.direction1 = new BABYLON.Vector3(-1, -5, 0);
    snowSystem.direction2 = new BABYLON.Vector3(1, -5, 0);
    snowSystem.minEmitPower = 0.5;
    snowSystem.maxEmitPower = 1.5;
    snowSystem.updateSpeed = 0.005;
    snowSystem.start();

    rainParticles = snowSystem;
  }

  // Set weather type
  function setWeather(weatherType) {
    currentWeather = weatherType;
    setupWeatherEffects();
  }

  // Set time of day
  function setTimeOfDay(time) {
    timeOfDay = time;
    updateLightingForTime();
    setupSkybox();
  }

  // Get current weather
  function getWeather() {
    return currentWeather;
  }

  // Get current time of day
  function getTimeOfDay() {
    return timeOfDay;
  }

  // Update weather each frame
  function update(deltaTime) {
    // Weather animations handled by particle system
  }

  // Dispose weather system
  function dispose() {
    if (rainParticles) {
      rainParticles.dispose();
      rainParticles = null;
    }
    if (skybox) {
      skybox.dispose();
      skybox = null;
    }
    if (light) {
      light.dispose();
      light = null;
    }
    isInitialized = false;
  }

  // Export public API
  return {
    init: init,
    setWeather: setWeather,
    setTimeOfDay: setTimeOfDay,
    getWeather: getWeather,
    getTimeOfDay: getTimeOfDay,
    update: update,
    dispose: dispose,
    isInitialized: () => isInitialized
  };

})();
