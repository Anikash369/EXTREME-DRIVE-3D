// ============================================================================
// EXTREME DRIVE 3D - WORLD
// 3D Game World Foundation: Babylon.js scene, lighting, ground, roads, environment
// ============================================================================

const World = (function() {

  let scene = null;
  let engine = null;
  let isInitialized = false;
  let ground = null;
  let road = null;
  let environment = [];
  let lights = [];

  // Track configurations
  const trackConfigs = {
    'dubai-city': {
      color: new BABYLON.Color3(0.9, 0.8, 0.6),
      roadColor: new BABYLON.Color3(0.2, 0.2, 0.2),
      lineColor: new BABYLON.Color3(1, 1, 1),
      environment: 'urban',
      skyColor: new BABYLON.Color3(0.5, 0.7, 1.0),
      groundColor: new BABYLON.Color3(0.8, 0.75, 0.6),
      details: ['skyscrapers', 'palmTrees', 'goldAccents'],
      timeOfDay: 'day',
      weather: 'sunny'
    },
    'tokyo-neon': {
      color: new BABYLON.Color3(0.1, 0.1, 0.2),
      roadColor: new BABYLON.Color3(0.1, 0.1, 0.15),
      lineColor: new BABYLON.Color3(0, 1, 1),
      environment: 'neon',
      skyColor: new BABYLON.Color3(0.05, 0.05, 0.2),
      groundColor: new BABYLON.Color3(0.1, 0.1, 0.15),
      details: ['neonSigns', 'tallBuildings', 'holograms'],
      timeOfDay: 'night',
      weather: 'clear'
    },
    'mountain-highway': {
      color: new BABYLON.Color3(0.4, 0.5, 0.3),
      roadColor: new BABYLON.Color3(0.3, 0.3, 0.3),
      lineColor: new BABYLON.Color3(1, 1, 0.8),
      environment: 'alpine',
      skyColor: new BABYLON.Color3(0.6, 0.75, 0.9),
      groundColor: new BABYLON.Color3(0.3, 0.4, 0.3),
      details: ['pineTrees', 'rockFormations', 'tunnels'],
      timeOfDay: 'day',
      weather: 'cloudy'
    },
    'coastal-highway': {
      color: new BABYLON.Color3(0.9, 0.9, 0.95),
      roadColor: new BABYLON.Color3(0.15, 0.15, 0.2),
      lineColor: new BABYLON.Color3(1, 1, 1),
      environment: 'tropical',
      skyColor: new BABYLON.Color3(0.4, 0.7, 1.0),
      groundColor: new BABYLON.Color3(0.9, 0.9, 0.95),
      details: ['palmTrees', 'oceanView', 'cliffs'],
      timeOfDay: 'sunset',
      weather: 'sunny'
    },
    'desert-highway': {
      color: new BABYLON.Color3(0.9, 0.8, 0.5),
      roadColor: new BABYLON.Color3(0.3, 0.25, 0.2),
      lineColor: new BABYLON.Color3(1, 0.9, 0.5),
      environment: 'arid',
      skyColor: new BABYLON.Color3(0.9, 0.7, 0.4),
      groundColor: new BABYLON.Color3(0.9, 0.8, 0.5),
      details: ['cacti', 'rockFormations', 'dunes'],
      timeOfDay: 'day',
      weather: 'hot'
    },
    'snowy-roads': {
      color: new BABYLON.Color3(0.9, 0.95, 1),
      roadColor: new BABYLON.Color3(0.4, 0.4, 0.45),
      lineColor: new BABYLON.Color3(1, 1, 1),
      environment: 'snow',
      skyColor: new BABYLON.Color3(0.6, 0.7, 0.9),
      groundColor: new BABYLON.Color3(0.95, 0.95, 1),
      details: ['snowyPines', 'frozenLake', 'iceFormations'],
      timeOfDay: 'day',
      weather: 'snow'
    }
  };

  // Initialize world for a specific track
  function init(trackId) {
    scene = Engine.getScene();
    engine = Engine.getEngine();
    if (!scene || !engine) {
      console.warn("[World] Scene or engine not available");
      return false;
    }

    // Clean up existing world objects
    cleanup();

    const config = trackConfigs[trackId] || trackConfigs['dubai-city'];

    // Create ground plane
    createGround(config);

    // Create road system
    createRoad(config);

    // Setup lighting
    setupLighting();

    // Create skybox
    createSkybox(config);

    // Create environment details (buildings, barriers, etc.)
    createEnvironment(config);

    // Phase 25: set up object pools for this world instance
    if (ObjectPool && typeof ObjectPool.setupTrafficCarPool === 'function') {
      ObjectPool.setupTrafficCarPool(scene);
    }

    // Phase 25: register environment meshes with LOD system
    if (LODSystem && typeof LODSystem.register === 'function') {
      registerEnvironmentLOD();
    }

    isInitialized = true;
    console.log("[World] Initialized for track:", trackId);
    return true;
  }

  // Clean up existing world objects
  function cleanup() {
    environment.forEach(obj => {
      try { obj.dispose(); } catch (e) {}
    });
    environment = [];

    lights.forEach(light => {
      try { light.dispose(); } catch (e) {}
    });
    lights = [];

    if (ground) {
      try { ground.dispose(); } catch (e) {}
      ground = null;
    }
    if (road) {
      try { road.dispose(); } catch (e) {}
      road = null;
    }
  }

  // Create ground plane
  function createGround(config) {
    ground = BABYLON.MeshBuilder.CreateGround("ground", {
      width: 2000,
      height: 2000,
      subdivisions: 32
    }, scene);
    ground.position = new BABYLON.Vector3(0, 0, 0);
    ground.receiveShadows = true;

    const groundMat = new BABYLON.StandardMaterial("groundMat", scene);
    groundMat.diffuseColor = config.groundColor;
    groundMat.specularColor = new BABYLON.Color3(0.1, 0.1, 0.1);
    ground.material = groundMat;

    // Phase 25: track with MemoryManager
    if (MemoryManager) {
      MemoryManager.track('meshes', ground);
      MemoryManager.track('materials', groundMat);
    }

    environment.push(ground);
  }

  // Create road system with lanes
  function createRoad(config) {
    const roadWidth = 20;
    const roadLength = 2000;

    // Main road surface
    road = BABYLON.MeshBuilder.CreateBox("road", {
      width: roadWidth,
      height: 0.5,
      depth: roadLength
    }, scene);
    road.position = new BABYLON.Vector3(0, 0.25, 0);
    road.receiveShadows = true;

    const roadMat = new BABYLON.StandardMaterial("roadMat", scene);
    roadMat.diffuseColor = config.roadColor;
    roadMat.specularColor = new BABYLON.Color3(0.05, 0.05, 0.05);
    road.material = roadMat;

    // Center dividing line (dashed)
    const centerLine = BABYLON.MeshBuilder.CreateBox("centerLine", {
      width: 0.6,
      height: 0.6,
      depth: roadLength
    }, scene);
    centerLine.position = new BABYLON.Vector3(0, 0.6, 0);

    const lineMat = new BABYLON.StandardMaterial("lineMat", scene);
    lineMat.diffuseColor = config.lineColor;
    lineMat.emissiveColor = config.lineColor.scale(0.4);
    centerLine.material = lineMat;

    environment.push(road);
    environment.push(centerLine);

    // Phase 25: track road meshes/materials with MemoryManager
    if (MemoryManager) {
      MemoryManager.track('meshes', road);
      MemoryManager.track('meshes', centerLine);
      MemoryManager.track('materials', roadMat);
      MemoryManager.track('materials', lineMat);
    }

    // Road side barriers (guardrails)
    const barrierHeight = 0.4;
    const barrierDepth = 0.3;

    // Left barrier
    const leftBarrier = BABYLON.MeshBuilder.CreateBox("leftBarrier", {
      width: barrierDepth,
      height: barrierHeight,
      depth: roadLength
    }, scene);
    leftBarrier.position = new BABYLON.Vector3(roadWidth / 2 + barrierDepth / 2, barrierHeight / 2, 0);

    // Right barrier
    const rightBarrier = BABYLON.MeshBuilder.CreateBox("rightBarrier", {
      width: barrierDepth,
      height: barrierHeight,
      depth: roadLength
    }, scene);
    rightBarrier.position = new BABYLON.Vector3(-roadWidth / 2 - barrierDepth / 2, barrierHeight / 2, 0);

    const barrierMat = new BABYLON.StandardMaterial("barrierMat", scene);
    barrierMat.diffuseColor = new BABYLON.Color3(0.95, 0.95, 1.0);
    leftBarrier.material = barrierMat;
    rightBarrier.material = barrierMat;

    // Phase 25: track barrier meshes/materials
    if (MemoryManager) {
      MemoryManager.track('meshes', leftBarrier);
      MemoryManager.track('meshes', rightBarrier);
      MemoryManager.track('materials', barrierMat);
    }

    environment.push(leftBarrier);
    environment.push(rightBarrier);

    // Create repeating road segments for extended track
    const segmentCount = Math.floor(roadLength / 100);
    for (let i = 1; i <= segmentCount; i++) {
      const zPos = i * 100;

      const segment = BABYLON.MeshBuilder.CreateBox("roadSeg_" + i, {
        width: roadWidth,
        height: 0.5,
        depth: 100
      }, scene);
      segment.position = new BABYLON.Vector3(0, 0.25, zPos);
      segment.receiveShadows = true;
      segment.material = roadMat;

      const line = BABYLON.MeshBuilder.CreateBox("lineSeg_" + i, {
        width: 0.6,
        height: 0.6,
        depth: 100
      }, scene);
      line.position = new BABYLON.Vector3(0, 0.6, zPos);
      line.material = lineMat;

      // Phase 25: track road segment meshes/materials
      if (MemoryManager) {
        MemoryManager.track('meshes', segment);
        MemoryManager.track('meshes', line);
      }

      environment.push(segment);
      environment.push(line);
    }

    // Start line at z = -50
    createStartLine(config);

    // Finish line at end of track
    createFinishLine(config, roadLength - 50);
  }

  // Setup lighting (hemispheric + directional sun light)
  function setupLighting() {
    // Hemispheric light for ambient
    const hemiLight = new BABYLON.HemisphericLight("hemiLight", new BABYLON.Vector3(0, 1, 0), scene);
    hemiLight.intensity = 0.7;
    hemiLight.groundColor = new BABYLON.Color3(0.2, 0.2, 0.2);
    lights.push(hemiLight);

    // Directional light for sun
    const sunLight = new BABYLON.DirectionalLight("sunLight", new BABYLON.Vector3(0.5, -1, 0.5), scene);
    sunLight.intensity = 0.8;
    sunLight.diffuse = new BABYLON.Color3(1, 1, 0.9);
    sunLight.specular = new BABYLON.Color3(1, 1, 1);
    lights.push(sunLight);

    // Enable shadows
    const shadowGenerator = new BABYLON.ShadowGenerator(1024, sunLight);
    shadowGenerator.useBlurExponentialShadowMap = true;
    shadowGenerator.setDarkness(0.5);
    scene.shadowsEnabled = true;

    console.log("[World] Lighting configured");
  }

  // Create skybox
  function createSkybox(config) {
    if (scene) {
      scene.clearColor = new BABYLON.Color4(
        config.skyColor.r,
        config.skyColor.g,
        config.skyColor.b,
        1.0
      );
    }

    const skybox = BABYLON.MeshBuilder.CreateBox("skyBox", { size: 2000 }, scene);
    skybox.infiniteDistance = true;
    skybox.position = new BABYLON.Vector3(0, 0, 0);

    const skyMat = new BABYLON.StandardMaterial("skyMat", scene);
    skyMat.backFaceCulling = false;
    skyMat.disableLighting = true;
    skyMat.diffuseColor = config.skyColor;
    skybox.material = skyMat;

    environment.push(skybox);
  }

  // Create environment details (buildings, trees, barriers, etc.)
  function createEnvironment(config) {
    const objCount = 30;
    const roadWidth = 20;

    // Create track-specific details based on config.details
    if (config.details) {
      config.details.forEach(detailType => {
        createTrackDetail(detailType, config, scene, environment);
      });
    }

    for (let i = 0; i < objCount; i++) {
      const x = (Math.random() - 0.5) * 1500;
      const z = (Math.random() - 0.5) * 1500;

      // Skip objects too close to road center
      if (Math.abs(x) < roadWidth + 10 && Math.abs(z) < 600) continue;

      let obj;

      if (config.environment === 'urban' || config.environment === 'neon') {
        // Building
        const buildingWidth = 10 + Math.random() * 30;
        const buildingHeight = 20 + Math.random() * 80;
        const buildingDepth = 10 + Math.random() * 30;
        obj = BABYLON.MeshBuilder.CreateBox("building_" + i, {
          width: buildingWidth,
          height: buildingHeight,
          depth: buildingDepth
        }, scene);
        obj.position.y = buildingHeight / 2;
      } else if (config.environment === 'alpine' || config.environment === 'snow') {
        // Tree (cylinder trunk + sphere top)
        const trunkHeight = 6;
        const trunkDiameter = 1.5;
        obj = BABYLON.MeshBuilder.CreateCylinder("tree_" + i, {
          diameter: trunkDiameter,
          height: trunkHeight,
          tessellation: 6
        }, scene);
        obj.position = new BABYLON.Vector3(x, trunkHeight / 2, z);

        const top = BABYLON.MeshBuilder.CreateSphere("treeTop_" + i, {
          diameter: 4,
          segments: 8
        }, scene);
        top.position = new BABYLON.Vector3(0, trunkHeight + 2, 0);
        top.parent = obj;
      } else {
        // Generic rock/barrier
        obj = BABYLON.MeshBuilder.CreateBox("barrier_" + i, {
          width: 3,
          height: 1.5,
          depth: 3
        }, scene);
        obj.position.y = 0.75;
      }

      obj.position = new BABYLON.Vector3(x, obj.position.y, z);

      const mat = new BABYLON.StandardMaterial("envMat_" + i, scene);
      mat.diffuseColor = new BABYLON.Color3(
        0.4 + Math.random() * 0.4,
        0.4 + Math.random() * 0.4,
        0.4 + Math.random() * 0.4
      );
      obj.material = mat;

      // Phase 25: track environment mesh/material with MemoryManager
      if (MemoryManager) {
        MemoryManager.track('meshes', obj);
        MemoryManager.track('materials', mat);
      }

      environment.push(obj);
    }

    console.log("[World] Environment objects created:", objCount);
  }

  // Create track-specific environmental details
  function createTrackDetail(detailType, config, scene, environment) {
    const count = 15;
    const roadWidth = 20;

    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 1800;
      const z = (Math.random() - 0.5) * 1800;

      // Skip objects too close to road
      if (Math.abs(x) < roadWidth + 10 && Math.abs(z) < 800) continue;

      let obj;
      const offsetY = config.environment === 'snow' ? 0.5 : 0;

      switch (detailType) {
        case 'skyscrapers':
          // Tall buildings for Dubai
          const bWidth = 8 + Math.random() * 20;
          const bHeight = 40 + Math.random() * 120;
          const bDepth = 8 + Math.random() * 20;
          obj = BABYLON.MeshBuilder.CreateBox("sky_" + i, {
            width: bWidth, height: bHeight, depth: bDepth
          }, scene);
          obj.position.y = bHeight / 2;
          obj.position = new BABYLON.Vector3(x, bHeight / 2 + offsetY, z);
          break;

        case 'palmTrees':
          // Palm trees for Dubai and Coastal
          const trunkH = 4 + Math.random() * 4;
          obj = BABYLON.MeshBuilder.CreateCylinder("palm_" + i, {
            diameter: 0.8, height: trunkH, tessellation: 6
          }, scene);
          obj.position = new BABYLON.Vector3(x, trunkH / 2 + offsetY, z);
          const fronds = BABYLON.MeshBuilder.CreateSphere("fronds_" + i, {
            diameter: 3, segments: 6
          }, scene);
          fronds.position = new BABYLON.Vector3(0, trunkH + 1, 0);
          fronds.parent = obj;
          break;

        case 'goldAccents':
          // Gold decorative elements for Dubai
          obj = BABYLON.MeshBuilder.CreateBox("gold_" + i, {
            width: 2, height: 2, depth: 2
          }, scene);
          obj.position = new BABYLON.Vector3(x, 1 + offsetY, z);
          break;

        case 'neonSigns':
          // Neon signs for Tokyo
          obj = BABYLON.MeshBuilder.CreateBox("neon_" + i, {
            width: 4, height: 2, depth: 0.2
          }, scene);
          obj.position = new BABYLON.Vector3(x, 3 + offsetY, z);
          break;

        case 'tallBuildings':
          // Tall buildings for Tokyo
          const tbWidth = 6 + Math.random() * 15;
          const tbHeight = 30 + Math.random() * 100;
          const tbDepth = 6 + Math.random() * 15;
          obj = BABYLON.MeshBuilder.CreateBox("tallB_" + i, {
            width: tbWidth, height: tbHeight, depth: tbDepth
          }, scene);
          obj.position.y = tbHeight / 2;
          obj.position = new BABYLON.Vector3(x, tbHeight / 2 + offsetY, z);
          break;

        case 'holograms':
          // Holographic displays for Tokyo
          obj = BABYLON.MeshBuilder.CreateBox("holo_" + i, {
            width: 3, height: 3, depth: 0.1
          }, scene);
          obj.position = new BABYLON.Vector3(x, 5 + offsetY, z);
          break;

        case 'pineTrees':
          // Pine trees for Mountain
          const ptTrunkH = 5 + Math.random() * 5;
          obj = BABYLON.MeshBuilder.CreateCylinder("mtTree_" + i, {
            diameter: 1.2, height: ptTrunkH, tessellation: 6
          }, scene);
          obj.position = new BABYLON.Vector3(x, ptTrunkH / 2 + offsetY, z);
          const ptTop = BABYLON.MeshBuilder.CreateSphere("mtTreeTop_" + i, {
            diameter: 3, segments: 6
          }, scene);
          ptTop.position = new BABYLON.Vector3(0, ptTrunkH + 1.5, 0);
          ptTop.parent = obj;
          break;

        case 'rockFormations':
          // Rocks for Mountain and Desert
          obj = BABYLON.MeshBuilder.CreateBox("rock_" + i, {
            width: 4 + Math.random() * 6,
            height: 3 + Math.random() * 5,
            depth: 4 + Math.random() * 6
          }, scene);
          obj.position.y = (2 + Math.random() * 3) / 2 + offsetY;
          obj.position = new BABYLON.Vector3(x, obj.position.y, z);
          break;

        case 'tunnels':
          // Tunnel arch for Mountain
          obj = BABYLON.MeshBuilder.CreateCylinder("tunnel_" + i, {
            diameter: 12, height: 2, tessellation: 12
          }, scene);
          obj.rotation = new BABYLON.Vector3(Math.PI / 2, 0, 0);
          obj.position = new BABYLON.Vector3(x, 1 + offsetY, z);
          break;

        case 'oceanView':
          // Ocean blue planes for Coastal
          obj = BABYLON.MeshBuilder.CreatePlane("ocean_" + i, {
            size: 30
          }, scene);
          obj.rotation = new BABYLON.Vector3(Math.PI / 2, 0, 0);
          obj.position = new BABYLON.Vector3(x, 0.1 + offsetY, z);
          break;

        case 'cliffs':
          // Cliff formations for Coastal
          obj = BABYLON.MeshBuilder.CreateBox("cliff_" + i, {
            width: 10 + Math.random() * 20,
            height: 15 + Math.random() * 30,
            depth: 10 + Math.random() * 20
          }, scene);
          obj.position.y = (20 + Math.random() * 20) / 2 + offsetY;
          obj.position = new BABYLON.Vector3(x, obj.position.y, z);
          break;

        case 'cacti':
          // Cacti for Desert
          obj = BABYLON.MeshBuilder.CreateCylinder("cactus_" + i, {
            diameter: 1, height: 2 + Math.random() * 4, tessellation: 6
          }, scene);
          obj.position = new BABYLON.Vector3(x, (1 + Math.random() * 2) + offsetY, z);
          break;

        case 'dunes':
          // Sand dunes for Desert
          obj = BABYLON.MeshBuilder.CreateSphere("dune_" + i, {
            diameter: 20 + Math.random() * 30, segments: 8
          }, scene);
          obj.position.y = (10 + Math.random() * 15) / 2 + offsetY;
          obj.position = new BABYLON.Vector3(x, obj.position.y, z);
          break;

        case 'snowyPines':
          // Snow-covered pines for Snowy
          const spTrunkH = 6 + Math.random() * 6;
          obj = BABYLON.MeshBuilder.CreateCylinder("spTree_" + i, {
            diameter: 1.5, height: spTrunkH, tessellation: 6
          }, scene);
          obj.position = new BABYLON.Vector3(x, spTrunkH / 2 + offsetY, z);
          const spTop = BABYLON.MeshBuilder.CreateSphere("spTreeTop_" + i, {
            diameter: 4, segments: 6
          }, scene);
          spTop.position = new BABYLON.Vector3(0, spTrunkH + 2, 0);
          spTop.parent = obj;
          break;

        case 'frozenLake':
          // Frozen lake surface for Snowy
          obj = BABYLON.MeshBuilder.CreatePlane("frozen_" + i, {
            size: 50
          }, scene);
          obj.rotation = new BABYLON.Vector3(Math.PI / 2, 0, 0);
          obj.position = new BABYLON.Vector3(x, 0.1 + offsetY, z);
          break;

        case 'iceFormations':
          // Ice formations for Snowy
          obj = BABYLON.MeshBuilder.CreateBox("ice_" + i, {
            width: 3 + Math.random() * 4,
            height: 4 + Math.random() * 6,
            depth: 3 + Math.random() * 4
          }, scene);
          obj.position.y = (2 + Math.random() * 3) / 2 + offsetY;
          obj.position = new BABYLON.Vector3(x, obj.position.y, z);
          break;

        default:
          obj = BABYLON.MeshBuilder.CreateBox("generic_" + i, {
            width: 3, height: 3, depth: 3
          }, scene);
          obj.position = new BABYLON.Vector3(x, 1.5 + offsetY, z);
      }

      // Apply material based on environment
      const mat = new BABYLON.StandardMaterial("detailMat_" + detailType + "_" + i, scene);
      if (config.environment === 'neon') {
        mat.diffuseColor = new BABYLON.Color3(0, 1, 1);
        mat.emissiveColor = new BABYLON.Color3(0, 0.5, 0.5);
      } else if (config.environment === 'snow') {
        mat.diffuseColor = new BABYLON.Color3(0.9, 0.95, 1);
      } else if (config.environment === 'arid') {
        mat.diffuseColor = new BABYLON.Color3(0.8, 0.7, 0.5);
      } else if (config.environment === 'urban') {
        mat.diffuseColor = new BABYLON.Color3(0.7, 0.7, 0.8);
      } else {
        mat.diffuseColor = new BABYLON.Color3(
          0.4 + Math.random() * 0.4,
          0.4 + Math.random() * 0.4,
          0.4 + Math.random() * 0.4
        );
      }
      obj.material = mat;

      // Phase 25: track detail mesh/material with MemoryManager
      if (MemoryManager) {
        MemoryManager.track('meshes', obj);
        MemoryManager.track('materials', mat);
      }

      environment.push(obj);
    }

    console.log("[World] Track detail created:", detailType, "count:", count);
  }

  // Phase 25: Register environment meshes with LOD system for distance-based detail
  function registerEnvironmentLOD() {
    if (!LODSystem || typeof LODSystem.register !== 'function') return;

    environment.forEach((obj, index) => {
      if (!obj) return;
      // Only register larger environment objects (buildings, rocks, dunes, cliffs) for LOD
      // Skip small decorative items and the ground/road meshes
      const isLODCandidate = obj.name.indexOf('building') >= 0 ||
                             obj.name.indexOf('rock') >= 0 ||
                             obj.name.indexOf('cliff') >= 0 ||
                             obj.name.indexOf('dune') >= 0 ||
                             obj.name.indexOf('sky_') >= 0 ||
                             obj.name.indexOf('tallB_') >= 0;
      if (!isLODCandidate) return;

      // Build LOD levels: reuse same mesh at different enabled states (simulated LOD)
      // Full detail mesh is obj itself; medium/low reference the same mesh (enabled toggling)
      LODSystem.register('env_' + index, {
        x: obj.position.x,
        y: obj.position.y,
        z: obj.position.z
      }, {
        high: obj,
        medium: obj,
        low: obj
      }, {
        high: EXTREME_DRIVE_CONFIG.performance.lod.highDistance,
        medium: EXTREME_DRIVE_CONFIG.performance.lod.mediumDistance,
        low: EXTREME_DRIVE_CONFIG.performance.lod.lowDistance
      });
    });
  }

  // Create start line
  function createStartLine(config) {
    const startLine = BABYLON.MeshBuilder.CreateBox("startLine", {
      width: 20,
      height: 0.8,
      depth: 1
    }, scene);
    startLine.position = new BABYLON.Vector3(0, 0.4, -50);
    startLine.receiveShadows = true;

    const startMat = new BABYLON.StandardMaterial("startMat", scene);
    startMat.diffuseColor = new BABYLON.Color3(0, 1, 0);
    startMat.emissiveColor = new BABYLON.Color3(0, 0.5, 0);
    startLine.material = startMat;

    environment.push(startLine);
  }

  // Create finish line
  function createFinishLine(config, zPos) {
    const finishLine = BABYLON.MeshBuilder.CreateBox("finishLine", {
      width: 20,
      height: 0.8,
      depth: 1
    }, scene);
    finishLine.position = new BABYLON.Vector3(0, 0.4, zPos);
    finishLine.receiveShadows = true;

    const finishMat = new BABYLON.StandardMaterial("finishMat", scene);
    finishMat.diffuseColor = new BABYLON.Color3(1, 0, 0);
    finishMat.emissiveColor = new BABYLON.Color3(0.5, 0, 0);
    finishLine.material = finishMat;

    environment.push(finishLine);
  }

  // Update world each frame
  function update(deltaTime) {
    // Procedural world animations could go here
  }

  // Get scene reference
  function getScene() {
    return scene;
  }

  // Get ground
  function getGround() {
    return ground;
  }

  // Get road
  function getRoad() {
    return road;
  }

  // Dispose world
  function dispose() {
    cleanup();
    isInitialized = false;
  }

  // Export public API
  return {
    init: init,
    cleanup: cleanup,
    update: update,
    getScene: getScene,
    getGround: getGround,
    getRoad: getRoad,
    dispose: dispose,
    isInitialized: () => isInitialized
  };

})();
