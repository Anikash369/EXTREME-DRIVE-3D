// ============================================================================
// EXTREME DRIVE 3D - CONFIGURATION FILE
// Central game data: vehicles, tracks, missions, upgrades, progression
// Offline-first: all data defined locally, no external dependencies required
// ============================================================================

const EXTREME_DRIVE_CONFIG = {

  // Game metadata
  game: {
    name: "EXTREME DRIVE 3D",
    version: "1.0.0",
    developer: "Umakant Pandey",
    storagePrefix: "extremeDrive3D_",
    defaultGraphics: "medium",
    defaultAudio: {
      master: 1.0,
      engine: 0.8,
      sfx: 0.8,
      music: 0.5
    },
    defaultControls: {
      keyboard: true,
      touch: true,
      tilt: false,
      buttonSize: 1.0,
      buttonOpacity: 0.8
    }
  },

  // Vehicle definitions - procedurally generated placeholders
  vehicles: [
    {
      id: "falcon-gt",
      name: "Falcon GT",
      class: "supercar",
      tier: 1,
      levelRequired: 1,
      price: 0,
      unlocked: true,
      stats: {
        speed: 7,
        acceleration: 6,
        handling: 7,
        braking: 6,
        nitro: 5
      },
      color: "#e74c3c",
      secondaryColor: "#2c3e50",
      engineSound: "v8"
    },
    {
      id: "storm-x",
      name: "Storm X",
      class: "futuristic",
      tier: 2,
      levelRequired: 5,
      price: 2500,
      unlocked: false,
      stats: {
        speed: 8,
        acceleration: 7,
        handling: 8,
        braking: 7,
        nitro: 6
      },
      color: "#3498db",
      secondaryColor: "#ecf0f1",
      engineSound: "v10"
    },
    {
      id: "titan-lux",
      name: "Titan Lux",
      class: "luxury",
      tier: 3,
      levelRequired: 9,
      price: 7500,
      unlocked: false,
      stats: {
        speed: 7,
        acceleration: 5,
        handling: 6,
        braking: 8,
        nitro: 4
      },
      color: "#f1c40f",
      secondaryColor: "#34495e",
      engineSound: "v12"
    },
    {
      id: "ranger-x",
      name: "Ranger X",
      class: "suv",
      tier: 4,
      levelRequired: 13,
      price: 12000,
      unlocked: false,
      stats: {
        speed: 6,
        acceleration: 6,
        handling: 5,
        braking: 7,
        nitro: 7
      },
      color: "#2ecc71",
      secondaryColor: "#7f8c8d",
      engineSound: "diesel-v8"
    },
    {
      id: "phantom-r",
      name: "Phantom R",
      class: "racing",
      tier: 5,
      levelRequired: 17,
      price: 25000,
      unlocked: false,
      stats: {
        speed: 9,
        acceleration: 8,
        handling: 9,
        braking: 8,
        nitro: 8
      },
      color: "#9b59b6",
      secondaryColor: "#2c3e50",
      engineSound: "racing-v12"
    }
  ],

  // Track / environment definitions
  tracks: [
    {
      id: "dubai-city",
      name: "Dubai City",
      type: "city",
      environment: "urban",
      length: 3000,
      difficulty: 1,
      unlockLevel: 1,
      laps: 3,
      timeOfDay: "day",
      weather: "sunny"
    },
    {
      id: "tokyo-neon",
      name: "Tokyo Neon",
      type: "city",
      environment: "neon",
      length: 3200,
      difficulty: 2,
      unlockLevel: 3,
      laps: 3,
      timeOfDay: "night",
      weather: "clear"
    },
    {
      id: "mountain-highway",
      name: "Mountain Highway",
      type: "mountain",
      environment: "alpine",
      length: 3500,
      difficulty: 3,
      unlockLevel: 5,
      laps: 2,
      timeOfDay: "day",
      weather: "cloudy"
    },
    {
      id: "coastal-highway",
      name: "Coastal Highway",
      type: "coastal",
      environment: "tropical",
      length: 3300,
      difficulty: 3,
      unlockLevel: 7,
      laps: 2,
      timeOfDay: "sunset",
      weather: "sunny"
    },
    {
      id: "desert-highway",
      name: "Desert Highway",
      type: "desert",
      environment: "arid",
      length: 3800,
      difficulty: 4,
      unlockLevel: 10,
      laps: 2,
      timeOfDay: "day",
      weather: "hot"
    },
    {
      id: "snowy-roads",
      name: "Snowy Roads",
      type: "winter",
      environment: "snow",
      length: 3100,
      difficulty: 5,
      unlockLevel: 14,
      laps: 3,
      timeOfDay: "day",
      weather: "snow"
    }
  ],

  // Physics constants
  physics: {
    maxSpeed: 120,
    acceleration: 15,
    brakeForce: 20,
    reverseSpeed: 40,
    steeringMax: 0.05,
    steeringSpeed: 0.002,
    friction: 0.98,
    driftThreshold: 0.6,
    driftMultiplier: 2.0,
    nitroBoost: 2.5,
    nitroConsumption: 0.5,
    nitroRecharge: 0.15,
    suspension: 0.3,
    weight: 1500,
    collisionDamping: 0.3,
    gravity: -9.81
  },

  // Nitro system
  nitro: {
    maxCapacity: 100,
    consumptionRate: 5,
    rechargeRate: 2,
    boostMultiplier: 2.5,
    boostDuration: 5,
    exhaustFlameEnabled: true
  },

  // Drift system
  drift: {
    angleThreshold: 30,
    scoreMultiplier: 1.5,
    tireSmokeEnabled: true,
    sparksEnabled: true
  },

  // Graphics settings
  graphics: {
    low: {
      shadows: false,
      reflections: false,
      particles: 50,
      antiAliasing: false,
      resolutionScale: 0.75
    },
    medium: {
      shadows: true,
      reflections: false,
      particles: 150,
      antiAliasing: true,
      resolutionScale: 0.85
    },
    high: {
      shadows: true,
      reflections: true,
      particles: 300,
      antiAliasing: true,
      resolutionScale: 1.0
    },
    ultra: {
      shadows: true,
      reflections: true,
      particles: 500,
      antiAliasing: true,
      resolutionScale: 1.25
    }
  },

  // Audio settings (procedural synthesis, no external audio files needed)
  audio: {
    engineTypes: {
      v8: { baseFreq: 110, revRange: [110, 440] },
      v10: { baseFreq: 130, revRange: [130, 520] },
      v12: { baseFreq: 150, revRange: [150, 600] },
      dieselV8: { baseFreq: 90, revRange: [90, 360] },
      racingV12: { baseFreq: 160, revRange: [160, 640] }
    },
    masterVolume: 1.0,
    engineVolume: 0.8,
    sfxVolume: 0.8,
    musicVolume: 0.5
  },

  // Progression / career
  progression: {
    maxLevel: 20,
    xpTable: [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200, 4000, 4900, 5900, 7000, 8200, 9500, 10900, 12400, 14000, 15700, 17500],
    levelNames: [
      "Rookie Driver", "City Explorer", "Speed Starter", "Rookie Champion",
      "Street Rookie", "Speed Hunter", "Drift Master", "Street Champion",
      "Pro License", "Night Racer", "Highway King", "Pro Champion",
      "Off-Road Rookie", "Mountain Master", "Extreme Driver", "Elite Champion",
      "Legend Begins", "Ultimate Racer", "Speed Legend", "World Champion"
    ],
    milestoneRewards: {
      5: 500,
      10: 1500,
      15: 3000,
      20: 10000
    }
  },

  // Upgrade system
  upgrades: {
    categories: [
      { id: "engine", name: "Engine", description: "Top speed and acceleration" },
      { id: "handling", name: "Handling", description: "Steering and drift control" },
      { id: "nitro", name: "Nitro", description: "Boost power and duration" },
      { id: "braking", name: "Braking", description: "Stopping power" },
      { id: "weight", name: "Weight Reduction", description: "Overall performance" }
    ],
    tiers: 5,
    baseCost: [500, 1500, 4000, 9000, 16000],
    statBonus: [5, 10, 15, 20, 25]
  },

  // Economy
  economy: {
    currencyName: "TECHIE",
    startingBalance: 1000,
    raceRewards: {
      "1st": 500,
      "2nd": 300,
      "3rd": 200,
      "4th": 100,
      "5th": 50
    },
    driftRewardMultiplier: 0.1,
    xpPerRace: 50
  },

  // Performance optimization configuration
  performance: {
    // LOD (Level of Detail) distance thresholds
    lod: {
      highDistance: 40,   // use full detail within 40 units
      mediumDistance: 80, // use medium detail within 80 units
      lowDistance: 150    // use low detail beyond 80 units (up to 150)
    },
    // Object pool sizes
    pool: {
      maxParticleSystems: 24,
      maxTrafficCars: 12,
      maxEnvironmentMeshes: 60
    },
    // Mobile-specific limits
    mobile: {
      maxParticles: 60,
      maxTrafficCars: 4,
      environmentDetailCount: 10,
      shadowMapSize: 512,
      resolutionScale: 0.75
    },
    // Desktop limits
    desktop: {
      maxParticles: 150,
      maxTrafficCars: 10,
      environmentDetailCount: 30,
      shadowMapSize: 1024,
      resolutionScale: 1.0
    },
    // Adaptive quality based on FPS
    adaptive: {
      enabled: true,
      minFPS: 30,
      targetFPS: 60,
      checkIntervalMs: 2000
    }
  }
};

// Export for module systems (if used)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = EXTREME_DRIVE_CONFIG;
}
