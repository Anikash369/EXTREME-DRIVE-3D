// ============================================================================
// EXTREME DRIVE 3D - AUDIO
// Procedural Web Audio synthesis system
// No external audio files required - all sounds generated offline
// ============================================================================

const Audio = (function() {

  let audioContext = null;
  let isInitialized = false;
  let masterGain = null;
  let engineGain = null;
  let sfxGain = null;
  let musicGain = null;

  // Engine sound oscillators
  let engineOscillators = [];
  let engineFilter = null;

  // Active sound sources
  let activeSounds = [];

  // Configuration
  const config = {
    master: 1.0,
    engine: 0.8,
    sfx: 0.8,
    music: 0.5
  };

  // Initialize audio system
  function init() {
    if (isInitialized) return true;

    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) {
      console.warn("[Audio] Web Audio API not supported");
      return false;
    }

    try {
      audioContext = new AudioContext();

      // Create gain nodes
      masterGain = audioContext.createGain();
      masterGain.gain.value = config.master;
      masterGain.connect(audioContext.destination);

      engineGain = audioContext.createGain();
      engineGain.gain.value = config.engine;
      engineGain.connect(masterGain);

      sfxGain = audioContext.createGain();
      sfxGain.gain.value = config.sfx;
      sfxGain.connect(masterGain);

      musicGain = audioContext.createGain();
      musicGain.gain.value = config.music;
      musicGain.connect(masterGain);

      // Engine filter for realistic sound shaping
      engineFilter = audioContext.createBiquadFilter();
      engineFilter.type = 'bandpass';
      engineFilter.frequency.value = 500;
      engineFilter.Q.value = 2;
      engineFilter.connect(engineGain);

      isInitialized = true;
      console.log("[Audio] Initialized successfully");
      return true;

    } catch (e) {
      console.error("[Audio] Initialization failed:", e);
      return false;
    }
  }

  // Resume audio context (required by browsers after user interaction)
  function resume() {
    if (audioContext && audioContext.state === 'suspended') {
      audioContext.resume();
    }
  }

  // Start engine sound for a vehicle
  function startEngine(vehicleId) {
    if (!isInitialized) return;

    // Stop any existing engine sounds
    stopEngine();

    const engineData = EXTREME_DRIVE_CONFIG.audio.engineTypes;
    const vehicle = EXTREME_DRIVE_CONFIG.vehicles.find(v => v.id === vehicleId);
    const type = vehicle ? vehicle.engineSound : 'v8';
    const baseFreq = engineData[type] ? engineData[type].baseFreq : 110;

    // Create oscillators for engine sound
    const oscCount = 3;
    for (let i = 0; i < oscCount; i++) {
      const osc = audioContext.createOscillator();
      const oscGain = audioContext.createGain();

      osc.type = 'sawtooth';
      osc.frequency.value = baseFreq * (1 + i * 0.5);
      oscGain.gain.value = 0.05 / oscCount;

      osc.connect(oscGain);
      oscGain.connect(engineFilter);

      osc.start();
      engineOscillators.push({ osc: osc, gain: oscGain });
    }

    console.log("[Audio] Engine started for:", vehicleId);
  }

  // Stop engine sound
  function stopEngine() {
    engineOscillators.forEach(({ osc, gain }) => {
      try {
        gain.gain.setTargetAtTime(0, audioContext.currentTime, 0.1);
        osc.stop(audioContext.currentTime + 0.2);
      } catch (e) {
        // Oscillator may already be stopped
      }
    });
    engineOscillators = [];
  }

  // Update engine RPM/pitch
  function setEngineRPM(normalizedRPM) {
    if (!isInitialized || engineOscillators.length === 0) return;

    const baseFreqs = [110, 220, 330]; // Base frequencies for each oscillator
    const minRPM = 0.3;
    const maxRPM = 2.5;

    engineOscillators.forEach(({ osc }, i) => {
      const pitch = minRPM + normalizedRPM * (maxRPM - minRPM);
      osc.frequency.setTargetAtTime(baseFreqs[i] * pitch, audioContext.currentTime, 0.05);
    });

    // Adjust filter frequency based on RPM
    const filterFreq = 300 + normalizedRPM * 2000;
    engineFilter.frequency.setTargetAtTime(filterFreq, audioContext.currentTime, 0.1);
  }

  // Play a one-shot sound
  function playSound(type, volume = 1.0) {
    if (!isInitialized) return;

    try {
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();

      osc.connect(gain);
      gain.connect(sfxGain);

      switch (type) {
        case 'nitro':
          osc.type = 'square';
          osc.frequency.setValueAtTime(200, audioContext.currentTime);
          osc.frequency.exponentialRampToValueAtTime(800, audioContext.currentTime + 0.3);
          gain.gain.setValueAtTime(0.1 * volume, audioContext.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
          osc.start();
          osc.stop(audioContext.currentTime + 0.3);
          break;

        case 'collision':
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(100 + Math.random() * 100, audioContext.currentTime);
          osc.frequency.exponentialRampToValueAtTime(30, audioContext.currentTime + 0.3);
          gain.gain.setValueAtTime(0.2 * volume, audioContext.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
          osc.start();
          osc.stop(audioContext.currentTime + 0.3);
          break;

        case 'tire-screech':
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(400, audioContext.currentTime);
          osc.frequency.linearRampToValueAtTime(200, audioContext.currentTime + 0.5);
          gain.gain.setValueAtTime(0.08 * volume, audioContext.currentTime);
          gain.gain.linearRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
          osc.start();
          osc.stop(audioContext.currentTime + 0.5);
          break;

        case 'horn':
          osc.type = 'sine';
          osc.frequency.setValueAtTime(330, audioContext.currentTime);
          gain.gain.setValueAtTime(0.15 * volume, audioContext.currentTime);
          gain.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.5);
          osc.start();
          osc.stop(audioContext.currentTime + 0.5);
          break;

        case 'gear-shift':
          osc.type = 'square';
          osc.frequency.setValueAtTime(600, audioContext.currentTime);
          osc.frequency.linearRampToValueAtTime(800, audioContext.currentTime + 0.1);
          gain.gain.setValueAtTime(0.1 * volume, audioContext.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
          osc.start();
          osc.stop(audioContext.currentTime + 0.1);
          break;

        case 'menu-click':
          osc.type = 'sine';
          osc.frequency.setValueAtTime(800, audioContext.currentTime);
          gain.gain.setValueAtTime(0.05 * volume, audioContext.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
          osc.start();
          osc.stop(audioContext.currentTime + 0.1);
          break;

        case 'nitro-flame':
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(100, audioContext.currentTime);
          osc.frequency.linearRampToValueAtTime(300, audioContext.currentTime + 0.2);
          gain.gain.setValueAtTime(0.1 * volume, audioContext.currentTime);
          gain.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.2);
          osc.start();
          osc.stop(audioContext.currentTime + 0.2);
          break;

        default:
          // Generic beep
          osc.type = 'sine';
          osc.frequency.setValueAtTime(440, audioContext.currentTime);
          gain.gain.setValueAtTime(0.05 * volume, audioContext.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
          osc.start();
          osc.stop(audioContext.currentTime + 0.1);
      }
    } catch (e) {
      console.error("[Audio] Play sound failed:", e);
    }
  }

  // Play nitro loop (continuous while boosting)
  function startNitroLoop() {
    playSound('nitro', 0.5);
  }

  // Stop nitro loop
  function stopNitroLoop() {
    // Nitro sounds are one-shot in procedural synthesis
  }

  // Set master volume
  function setMasterVolume(volume) {
    config.master = volume;
    if (masterGain) masterGain.gain.value = volume;
  }

  // Set engine volume
  function setEngineVolume(volume) {
    config.engine = volume;
    if (engineGain) engineGain.gain.value = volume;
  }

  // Set SFX volume
  function setSfxVolume(volume) {
    config.sfx = volume;
    if (sfxGain) sfxGain.gain.value = volume;
  }

  // Set music volume
  function setMusicVolume(volume) {
    config.music = volume;
    if (musicGain) musicGain.gain.value = volume;
  }

  // Get audio state
  function getState() {
    return {
      initialized: isInitialized,
      master: config.master,
      engine: config.engine,
      sfx: config.sfx,
      music: config.music
    };
  }

  // Dispose audio resources
  function dispose() {
    stopEngine();
    if (audioContext) {
      audioContext.close();
    }
    isInitialized = false;
    audioContext = null;
    masterGain = null;
    engineGain = null;
    sfxGain = null;
    musicGain = null;
  }

  // Export public API
  return {
    init: init,
    resume: resume,
    startEngine: startEngine,
    stopEngine: stopEngine,
    setEngineRPM: setEngineRPM,
    playSound: playSound,
    startNitroLoop: startNitroLoop,
    stopNitroLoop: stopNitroLoop,
    setMasterVolume: setMasterVolume,
    setEngineVolume: setEngineVolume,
    setSfxVolume: setSfxVolume,
    setMusicVolume: setMusicVolume,
    getState: getState,
    dispose: dispose,
    isInitialized: () => isInitialized
  };

})();
