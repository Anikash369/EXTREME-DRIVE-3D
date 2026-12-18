// ============================================================================
// EXTREME DRIVE 3D - CONTROLS
// Keyboard and mobile touch controls with multi-touch support
// ============================================================================

const Controls = (function() {

  // Input state
  const state = {
    isAccelerating: false,
    isBraking: false,
    isSteeringLeft: false,
    isSteeringRight: false,
    isHandbrake: false,
    isNitro: false,
    isCameraSwitch: false,
    isPause: false,
    steerValue: 0, // -1 to 1
    touchSteer: 0 // -1 to 1 from touch controls
  };

  // Touch tracking
  const activeTouches = {};

  // Configuration
  let config = EXTREME_DRIVE_CONFIG.game.defaultControls;

  // Initialize controls
  function init() {
    setupKeyboardListeners();
    setupTouchListeners();
    setupGamepadListeners();
    config = SaveManager.load().controls || config;
    console.log("[Controls] Initialized");
  }

  // Setup keyboard event listeners
  function setupKeyboardListeners() {
    const keyMap = {
      'KeyW': 'accelerate',
      'ArrowUp': 'accelerate',
      'KeyS': 'brake',
      'ArrowDown': 'brake',
      'KeyA': 'steerLeft',
      'ArrowLeft': 'steerLeft',
      'KeyD': 'steerRight',
      'ArrowRight': 'steerRight',
      'Space': 'handbrake',
      'ShiftLeft': 'nitro',
      'ShiftRight': 'nitro',
      'KeyC': 'cameraSwitch',
      'KeyP': 'pause',
      'KeyL': 'headlights',
      'KeyH': 'horn'
    };

    const keyDownHandlers = {
      'accelerate': () => { state.isAccelerating = true; },
      'brake': () => { state.isBraking = true; },
      'steerLeft': () => { state.isSteeringLeft = true; },
      'steerRight': () => { state.isSteeringRight = true; },
      'handbrake': () => { state.isHandbrake = true; },
      'nitro': () => { state.isNitro = true; },
      'cameraSwitch': () => { state.isCameraSwitch = true; },
      'pause': () => { state.isPause = true; }
    };

    const keyUpHandlers = {
      'accelerate': () => { state.isAccelerating = false; },
      'brake': () => { state.isBraking = false; },
      'steerLeft': () => { state.isSteeringLeft = false; },
      'steerRight': () => { state.isSteeringRight = false; },
      'handbrake': () => { state.isHandbrake = false; },
      'nitro': () => { state.isNitro = false; }
    };

    window.addEventListener('keydown', (e) => {
      const action = keyMap[e.code];
      if (action && keyDownHandlers[action]) {
        keyDownHandlers[action]();
        e.preventDefault();
      }
    });

    window.addEventListener('keyup', (e) => {
      const action = keyMap[e.code];
      if (action && keyUpHandlers[action]) {
        keyUpHandlers[action]();
        e.preventDefault();
      }
    });

    // Calculate steer value from keyboard
    setInterval(() => {
      let steer = 0;
      if (state.isSteeringLeft) steer -= 1;
      if (state.isSteeringRight) steer += 1;
      state.steerValue = Math.max(-1, Math.min(1, steer));
    }, 16);
  }

  // Setup touch listeners for mobile controls
  function setupTouchListeners() {
    const canvas = document.getElementById('game-canvas');
    if (!canvas) return;

    // Prevent default touch behaviors
    canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      handleTouchStart(e);
    }, { passive: false });

    canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      handleTouchMove(e);
    }, { passive: false });

    canvas.addEventListener('touchend', (e) => {
      e.preventDefault();
      handleTouchEnd(e);
    }, { passive: false });

    canvas.addEventListener('touchcancel', (e) => {
      e.preventDefault();
      handleTouchEnd(e);
    }, { passive: false });
  }

  function handleTouchStart(e) {
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      activeTouches[touch.identifier] = {
        clientX: touch.clientX,
        clientY: touch.clientY,
        startX: touch.clientX,
        startY: touch.clientY
      };
    }
    updateTouchState();
  }

  function handleTouchMove(e) {
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (activeTouches[touch.identifier]) {
        activeTouches[touch.identifier].clientX = touch.clientX;
        activeTouches[touch.identifier].clientY = touch.clientY;
      }
    }
    updateTouchState();
  }

  function handleTouchEnd(e) {
    for (let i = 0; i < e.changedTouches.length; i++) {
      delete activeTouches[e.changedTouches[i].identifier];
    }
    updateTouchState();
  }

  // Update control state based on touch positions
  function updateTouchState() {
    // Reset touch-based inputs
    const touchSteer = 0;
    let accel = false;
    let brake = false;
    let nitro = false;
    let handbrake = false;

    const canvas = document.getElementById('game-canvas');
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    for (const id in activeTouches) {
      const touch = activeTouches[id];
      const dx = touch.clientX - centerX;
      const dy = touch.clientY - centerY;

      // Left half = steering
      if (touch.clientX < centerX) {
        const steerAmount = (touch.clientX - rect.left) / rect.width - 0.5;
        touchSteer = steerAmount * 2; // -1 to 1
      }
      // Right half = pedals
      else {
        // Top-right quadrant = accelerate
        if (touch.clientY < centerY) {
          // Upper part = accelerate
          accel = true;
        } else {
          // Lower part = brake
          brake = true;
        }
      }
    }

    state.touchSteer = touchSteer;

    // Combine touch with keyboard (touch takes precedence for steering when active)
    if (Object.keys(activeTouches).length > 0) {
      // Check if any touch is on left side for steering
      let hasLeftTouch = false;
      for (const id in activeTouches) {
        if (activeTouches[id].clientX < centerX) {
          hasLeftTouch = true;
          break;
        }
      }
      if (!hasLeftTouch) {
        state.touchSteer = 0;
      }
    }

    // Only override keyboard if touch is active
    if (Object.keys(activeTouches).length > 0) {
      const hasRightTouch = Object.values(activeTouches).some(t => t.clientX >= centerX);
      if (hasRightTouch) {
        // Touch controls on right side
        // Accelerate/brake determined by quadrant
        state.isAccelerating = accel;
        state.isBraking = brake;
      }
    }
  }

  // Setup gamepad listeners (optional)
  function setupGamepadListeners() {
    // Gamepad support can be added here if needed
    // For now, keyboard and touch are primary
  }

  // Update function called each frame
  function update(deltaTime) {
    // Combine touch steer with keyboard steer
    if (Math.abs(state.touchSteer) > 0.1) {
      state.isSteeringLeft = state.touchSteer < 0;
      state.isSteeringRight = state.touchSteer > 0;
    }

    // Reset one-shot triggers
    state.isCameraSwitch = false;
    state.isPause = false;
  }

  // Get combined steering value (-1 to 1)
  function getSteerValue() {
    let steer = state.steerValue;
    if (Math.abs(state.touchSteer) > 0.1) {
      steer = state.touchSteer;
    }
    return Math.max(-1, Math.min(1, steer));
  }

  // Public API
  return {
    init: init,
    update: update,
    getSteerValue: getSteerValue,
    isAccelerating: () => state.isAccelerating,
    isBraking: () => state.isBraking,
    isSteeringLeft: () => state.isSteeringLeft,
    isSteeringRight: () => state.isSteeringRight,
    isHandbrake: () => state.isHandbrake,
    isNitro: () => state.isNitro,
    isCameraSwitch: () => state.isCameraSwitch,
    isPause: () => state.isPause,
    state: () => ({ ...state }),
    setConfig: (newConfig) => { config = newConfig; },
    getConfig: () => config
  };

})();
