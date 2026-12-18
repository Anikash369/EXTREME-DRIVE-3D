// ============================================================================
// EXTREME DRIVE 3D - ENGINE
// Babylon.js engine bootstrap, render loop, FPS tracking, and scene setup
// Offline-first: loads Babylon.js from CDN with fallback documentation
// ============================================================================

const Engine = (function() {

  let engine = null;
  let scene = null;
  let canvas = null;
  let isRunning = false;
  let lastFrameTime = 0;
  let frameCount = 0;
  let fpsTime = 0;
  let fps = 0;
  let renderCallback = null;
  let resizeObserver = null;

  // Configuration
  const config = {
    antialias: true,
    clearColor: [0.1, 0.15, 0.2, 1.0],
    targetFPS: 60,
    adaptiveResolution: true,
    minResolutionScale: 0.5,
    maxResolutionScale: 1.5
  };

  // Initialize the engine and create the scene
  function init(canvasElement, options = {}) {
    canvas = canvasElement;

    // Merge options
    Object.assign(config, options);

    // Check for Babylon.js availability
    if (typeof BABYLON === 'undefined') {
      console.error("[Engine] Babylon.js not loaded. Please include babylon.js script before engine.js.");
      return false;
    }

    try {
      // Create Babylon.js engine
      engine = new BABYLON.Engine(canvas, true, {
        preserveDrawingBuffer: true,
        stencil: true,
        disablePerformanceMonitor: false
      });

      // Create scene
      scene = new BABYLON.Scene(engine);
      scene.clearColor = new BABYLON.Color4(...config.clearColor);

      // Enable debug layer (can be disabled in production)
      // scene.debugLayer.show();

      // Set up render loop
      isRunning = true;
      lastFrameTime = performance.now();
      fpsTime = performance.now();

      engine.runRenderLoop(() => {
        const now = performance.now();
        const deltaTime = (now - lastFrameTime) / 1000;
        lastFrameTime = now;

        // Calculate FPS
        frameCount++;
        if (now - fpsTime >= 1000) {
          fps = frameCount;
          frameCount = 0;
          fpsTime = now;
        }

        // Execute user render callback (game logic + scene rendering)
        if (renderCallback) {
          renderCallback(deltaTime);
        }

        // Render the scene
        scene.render();
      });

      // Handle window resize
      window.addEventListener('resize', () => {
        engine.resize();
      });

      // Handle context loss/restoration
      canvas.addEventListener('webglcontextlost', (e) => {
        console.warn("[Engine] WebGL context lost");
        e.preventDefault();
      });

      canvas.addEventListener('webglcontextrestored', () => {
        console.log("[Engine] WebGL context restored");
        if (engine) {
          engine.resize();
        }
      });

      console.log("[Engine] Initialized successfully");
      return true;

    } catch (e) {
      console.error("[Engine] Initialization failed:", e);
      return false;
    }
  }

  // Set the render callback function
  function setRenderCallback(callback) {
    renderCallback = callback;
  }

  // Get the engine instance
  function getEngine() {
    return engine;
  }

  // Get the scene instance
  function getScene() {
    return scene;
  }

  // Get the canvas element
  function getCanvas() {
    return canvas;
  }

  // Get current FPS
  function getFPS() {
    return fps;
  }

  // Check if engine is running
  function isEngineRunning() {
    return isRunning;
  }

  // Stop the render loop
  function stop() {
    isRunning = false;
    if (engine) {
      engine.stopRenderLoop();
    }
  }

  // Resume the render loop
  function resume() {
    if (engine && !isRunning) {
      isRunning = true;
      engine.runRenderLoop(() => {
        const now = performance.now();
        const deltaTime = (now - lastFrameTime) / 1000;
        lastFrameTime = now;
        if (renderCallback) {
          renderCallback(deltaTime);
        }
        scene.render();
      });
    }
  }

  // Set canvas size
  function setSize(width, height) {
    if (canvas) {
      canvas.width = width;
      canvas.height = height;
      if (engine) {
        engine.resize();
      }
    }
  }

  // Enter fullscreen
  function enterFullscreen() {
    if (canvas.requestFullscreen) {
      canvas.requestFullscreen();
    } else if (canvas.webkitRequestFullscreen) {
      canvas.webkitRequestFullscreen();
    }
  }

  // Exit fullscreen
  function exitFullscreen() {
    if (document.exitFullscreen) {
      document.exitFullscreen();
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    }
  }

  // Dispose of engine resources
  function dispose() {
    stop();
    if (scene) {
      scene.dispose();
    }
    if (engine) {
      engine.dispose();
    }
    engine = null;
    scene = null;
    canvas = null;
    renderCallback = null;
  }

  // Export public API
  return {
    init: init,
    setRenderCallback: setRenderCallback,
    getEngine: getEngine,
    getScene: getScene,
    getCanvas: getCanvas,
    getFPS: getFPS,
    isEngineRunning: isEngineRunning,
    stop: stop,
    resume: resume,
    setSize: setSize,
    enterFullscreen: enterFullscreen,
    exitFullscreen: exitFullscreen,
    dispose: dispose,
    config: config
  };

})();
