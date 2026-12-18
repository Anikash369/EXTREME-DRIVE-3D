// ============================================================================
// EXTREME DRIVE 3D - CAMERA
// Third-person chase camera with multiple camera modes
// ============================================================================

const Camera = (function() {

  let scene = null;
  let camera = null;
  let vehicle = null;
  let isInitialized = false;

  // Camera modes
  const MODES = {
    THIRD_PERSON: 'third-person',
    CLOSE_CHASE: 'close-chase',
    HOOD: 'hood',
    COCKPIT: 'cockpit'
  };

  let currentMode = MODES.THIRD_PERSON;
  let modeIndex = 0;

  // Camera settings per mode
  const modeSettings = {
    [MODES.THIRD_PERSON]: { offset: new BABYLON.Vector3(0, 3, -8), lookAtOffset: new BABYLON.Vector3(0, 1, 0), lerp: 0.1, fov: 75 },
    [MODES.CLOSE_CHASE]: { offset: new BABYLON.Vector3(0, 2, -4), lookAtOffset: new BABYLON.Vector3(0, 0.5, 0), lerp: 0.15, fov: 90 },
    [MODES.HOOD]: { offset: new BABYLON.Vector3(0, 1.5, 1), lookAtOffset: new BABYLON.Vector3(0, 1, 10), lerp: 0.2, fov: 50 },
    [MODES.COCKPIT]: { offset: new BABYLON.Vector3(0, 0.8, 0.5), lookAtOffset: new BABYLON.Vector3(0, 0.8, 10), lerp: 0.25, fov: 35 }
  };

  // Camera transition settings
  const transitionSettings = {
    enabled: true,
    lerpSpeed: 0.15,
    fovLerpSpeed: 0.2
  };

  // Initialize camera
  function init() {
    scene = Engine.getScene();
    if (!scene) {
      console.warn("[Camera] Scene not available");
      return false;
    }

    // Create a free camera as base
    camera = new BABYLON.FreeCamera("gameCamera", new BABYLON.Vector3(0, 5, -10), scene);
    camera.setTarget(new BABYLON.Vector3(0, 1, 0));
    camera.attachControl(null, false); // Disable default controls

    isInitialized = true;
    currentMode = MODES.THIRD_PERSON;
    console.log("[Camera] Initialized");
    return true;
  }

  // Set the vehicle to follow
  function setVehicle(veh) {
    vehicle = veh;
  }

  // Switch to next camera mode
  function switchMode() {
    const modes = Object.values(MODES);
    modeIndex = (modeIndex + 1) % modes.length;
    currentMode = modes[modeIndex];
    return currentMode;
  }

  // Get current mode
  function getMode() {
    return currentMode;
  }

  // Update camera position each frame with smooth transitions
  function update(veh, deltaTime) {
    if (!isInitialized) return;

    vehicle = vehicle || veh;
    if (!vehicle || !vehicle.getMesh) return;

    const mesh = vehicle.getMesh();
    if (!mesh) return;

    const settings = modeSettings[currentMode];
    if (!settings) return;

    // Calculate target position based on vehicle matrix
    const forward = new BABYLON.Vector3(0, 0, 1);
    const up = new BABYLON.Vector3(0, 1, 0);

    // Rotate offset by vehicle's rotation
    const rotMatrix = BABYLON.Matrix.RotationY(mesh.rotation ? mesh.rotation.y : 0);
    const rotatedOffset = BABYLON.Vector3.TransformCoordinates(settings.offset, rotMatrix);

    const targetPos = mesh.position.add(rotatedOffset);
    const targetLookAt = mesh.position.add(BABYLON.Vector3.TransformCoordinates(settings.lookAtOffset, rotMatrix));

    // Smoothly interpolate camera position with transition
    if (transitionSettings.enabled) {
      camera.position = camera.position.lerp(targetPos, settings.lerp * transitionSettings.lerpSpeed);
      camera.setTarget(targetLookAt);
    } else {
      camera.position = targetPos;
      camera.setTarget(targetLookAt);
    }

    // Smoothly interpolate FOV if we switched modes
    if (transitionSettings.enabled && vehicle.lastCameraMode !== currentMode) {
      // FOV lerp logic could go here
      vehicle.lastCameraMode = currentMode;
    }
  }

  // Get camera instance
  function getCamera() {
    return camera;
  }

  // Set camera position directly (for cutscenes, etc.)
  function setPosition(position) {
    if (camera) {
      camera.position = position;
    }
  }

  // Set camera target
  function setTarget(target) {
    if (camera) {
      camera.setTarget(target);
    }
  }

  // Dispose camera
  function dispose() {
    if (camera) {
      camera.dispose();
      camera = null;
    }
    isInitialized = false;
  }

  // Export public API
  return {
    init: init,
    setVehicle: setVehicle,
    switchMode: switchMode,
    getMode: getMode,
    update: update,
    getCamera: getCamera,
    setPosition: setPosition,
    setTarget: setTarget,
    dispose: dispose,
    MODES: MODES
  };

})();
