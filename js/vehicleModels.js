// ============================================================================
// EXTREME DRIVE 3D - VEHICLE MODELS
// Procedural 3D vehicle builders for Babylon.js
// Each vehicle is built from basic meshes (no external model dependencies)
// ============================================================================

const VehicleModels = (function() {

  let scene = null;

  // Initialize with scene reference
  function init(sceneRef) {
    scene = sceneRef;
  }

  // Build a vehicle mesh from primitives - distinct model per vehicle class
  function buildVehicle(vehicleId, color, sceneRef) {
    if (!sceneRef) {
      sceneRef = scene;
    }
    if (!sceneRef) {
      console.warn("[VehicleModels] No scene available");
      return null;
    }

    const vehicleData = EXTREME_DRIVE_CONFIG.vehicles.find(v => v.id === vehicleId) ||
                        EXTREME_DRIVE_CONFIG.vehicles[0];
    const carColor = color || vehicleData.color || "#e74c3c";

    // Build the appropriate vehicle type based on class
    switch (vehicleData.class) {
      case 'supercar':
        return buildSupercar(vehicleId, carColor, sceneRef);
      case 'futuristic':
        return buildFuturisticCar(vehicleId, carColor, sceneRef);
      case 'luxury':
        return buildLuxuryCar(vehicleId, carColor, sceneRef);
      case 'suv':
        return buildSUV(vehicleId, carColor, sceneRef);
      case 'racing':
        return buildRacingCar(vehicleId, carColor, sceneRef);
      default:
        return buildStandardCar(vehicleId, carColor, sceneRef);
    }
  }

  // Standard vehicle (base model)
  function buildStandardCar(vehicleId, color, sceneRef) {
    const container = new BABYLON.Mesh("vehicle_" + vehicleId, sceneRef);

    // Chassis
    const chassis = BABYLON.MeshBuilder.CreateBox("chassis", {
      width: 1.8, height: 0.6, depth: 3.6
    }, sceneRef);
    chassis.position = new BABYLON.Vector3(0, 0.8, 0);

    // Roof
    const roof = BABYLON.MeshBuilder.CreateBox("roof", {
      width: 1.4, height: 0.4, depth: 1.8
    }, sceneRef);
    roof.position = new BABYLON.Vector3(0, 1.2, -0.2);

    // Hood
    const hood = BABYLON.MeshBuilder.CreateBox("hood", {
      width: 1.6, height: 0.3, depth: 1.2
    }, sceneRef);
    hood.position = new BABYLON.Vector3(0, 0.7, 1.4);

    // Trunk
    const trunk = BABYLON.MeshBuilder.CreateBox("trunk", {
      width: 1.6, height: 0.3, depth: 1.0
    }, sceneRef);
    trunk.position = new BABYLON.Vector3(0, 0.7, -1.6);

    return assembleVehicle(container, [chassis, roof, hood, trunk], color, sceneRef);
  }

  // Supercar - Falcon GT: sleek, low profile, aerodynamic
  function buildSupercar(vehicleId, color, sceneRef) {
    const container = new BABYLON.Mesh("vehicle_" + vehicleId, sceneRef);

    // Low, wide chassis
    const chassis = BABYLON.MeshBuilder.CreateBox("chassis", {
      width: 1.6, height: 0.5, depth: 3.4
    }, sceneRef);
    chassis.position = new BABYLON.Vector3(0, 0.7, 0);

    // Sleek roof
    const roof = BABYLON.MeshBuilder.CreateBox("roof", {
      width: 1.2, height: 0.3, depth: 1.4
    }, sceneRef);
    roof.position = new BABYLON.Vector3(0, 1.0, -0.4);

    // Long hood
    const hood = BABYLON.MeshBuilder.CreateBox("hood", {
      width: 1.5, height: 0.25, depth: 1.3
    }, sceneRef);
    hood.position = new BABYLON.Vector3(0, 0.65, 1.5);

    // Short trunk
    const trunk = BABYLON.MeshBuilder.CreateBox("trunk", {
      width: 1.5, height: 0.25, depth: 0.9
    }, sceneRef);
    trunk.position = new BABYLON.Vector3(0, 0.65, -1.7);

    // Rear spoiler
    const spoiler = BABYLON.MeshBuilder.CreateBox("spoiler", {
      width: 1.7, height: 0.4, depth: 0.3
    }, sceneRef);
    spoiler.position = new BABYLON.Vector3(0, 1.1, -1.8);

    return assembleVehicle(container, [chassis, roof, hood, trunk, spoiler], color, sceneRef);
  }

  // Futuristic - Storm X: angular, sharp edges, low drag
  function buildFuturisticCar(vehicleId, color, sceneRef) {
    const container = new BABYLON.Mesh("vehicle_" + vehicleId, sceneRef);

    // Angular chassis
    const chassis = BABYLON.MeshBuilder.CreateBox("chassis", {
      width: 1.7, height: 0.55, depth: 3.5
    }, sceneRef);
    chassis.position = new BABYLON.Vector3(0, 0.75, 0);

    // Angular roof (tapered)
    const roof = BABYLON.MeshBuilder.CreateBox("roof", {
      width: 1.3, height: 0.35, depth: 1.6
    }, sceneRef);
    roof.position = new BABYLON.Vector3(0, 1.05, -0.3);

    // Sharp hood
    const hood = BABYLON.MeshBuilder.CreateBox("hood", {
      width: 1.6, height: 0.3, depth: 1.4
    }, sceneRef);
    hood.position = new BABYLON.Vector3(0, 0.7, 1.6);

    // Angular trunk
    const trunk = BABYLON.MeshBuilder.CreateBox("trunk", {
      width: 1.6, height: 0.3, depth: 1.1
    }, sceneRef);
    trunk.position = new BABYLON.Vector3(0, 0.7, -1.8);

    // Side air intakes
    const leftIntake = BABYLON.MeshBuilder.CreateBox("intakeL", {
      width: 0.3, height: 0.4, depth: 0.6
    }, sceneRef);
    leftIntake.position = new BABYLON.Vector3(-0.95, 0.7, -0.5);

    const rightIntake = BABYLON.MeshBuilder.CreateBox("intakeR", {
      width: 0.3, height: 0.4, depth: 0.6
    }, sceneRef);
    rightIntake.position = new BABYLON.Vector3(0.95, 0.7, -0.5);

    return assembleVehicle(container, [chassis, roof, hood, trunk, leftIntake, rightIntake], color, sceneRef);
  }

  // Luxury - Titan Lux: long, elegant, spacious
  function buildLuxuryCar(vehicleId, color, sceneRef) {
    const container = new BABYLON.Mesh("vehicle_" + vehicleId, sceneRef);

    // Long, elegant chassis
    const chassis = BABYLON.MeshBuilder.CreateBox("chassis", {
      width: 1.9, height: 0.7, depth: 4.2
    }, sceneRef);
    chassis.position = new BABYLON.Vector3(0, 0.9, 0);

    // High roof
    const roof = BABYLON.MeshBuilder.CreateBox("roof", {
      width: 1.6, height: 0.5, depth: 2.2
    }, sceneRef);
    roof.position = new BABYLON.Vector3(0, 1.35, -0.3);

    // Long hood
    const hood = BABYLON.MeshBuilder.CreateBox("hood", {
      width: 1.7, height: 0.4, depth: 1.6
    }, sceneRef);
    hood.position = new BABYLON.Vector3(0, 0.85, 1.8);

    // Long trunk
    const trunk = BABYLON.MeshBuilder.CreateBox("trunk", {
      width: 1.7, height: 0.4, depth: 1.4
    }, sceneRef);
    trunk.position = new BABYLON.Vector3(0, 0.85, -2.0);

    return assembleVehicle(container, [chassis, roof, hood, trunk], color, sceneRef);
  }

  // SUV - Ranger X: tall, rugged, high ground clearance
  function buildSUV(vehicleId, color, sceneRef) {
    const container = new BABYLON.Mesh("vehicle_" + vehicleId, sceneRef);

    // Tall, boxy chassis
    const chassis = BABYLON.MeshBuilder.CreateBox("chassis", {
      width: 2.0, height: 0.9, depth: 3.8
    }, sceneRef);
    chassis.position = new BABYLON.Vector3(0, 1.1, 0);

    // Tall roof
    const roof = BABYLON.MeshBuilder.CreateBox("roof", {
      width: 1.7, height: 0.6, depth: 2.0
    }, sceneRef);
    roof.position = new BABYLON.Vector3(0, 1.55, -0.2);

    // Hood
    const hood = BABYLON.MeshBuilder.CreateBox("hood", {
      width: 1.8, height: 0.5, depth: 1.4
    }, sceneRef);
    hood.position = new BABYLON.Vector3(0, 1.0, 1.6);

    // Trunk
    const trunk = BABYLON.MeshBuilder.CreateBox("trunk", {
      width: 1.8, height: 0.5, depth: 1.2
    }, sceneRef);
    trunk.position = new BABYLON.Vector3(0, 1.0, -2.0);

    // Roof rack
    const roofRack = BABYLON.MeshBuilder.CreateBox("roofRack", {
      width: 1.8, height: 0.1, depth: 1.8
    }, sceneRef);
    roofRack.position = new BABYLON.Vector3(0, 1.85, -0.2);

    return assembleVehicle(container, [chassis, roof, hood, trunk, roofRack], color, sceneRef);
  }

  // Racing - Phantom R: low, wide, aerodynamic with large spoiler
  function buildRacingCar(vehicleId, color, sceneRef) {
    const container = new BABYLON.Mesh("vehicle_" + vehicleId, sceneRef);

    // Very low, wide chassis
    const chassis = BABYLON.MeshBuilder.CreateBox("chassis", {
      width: 1.9, height: 0.4, depth: 3.2
    }, sceneRef);
    chassis.position = new BABYLON.Vector3(0, 0.6, 0);

    // Very low roof
    const roof = BABYLON.MeshBuilder.CreateBox("roof", {
      width: 1.4, height: 0.25, depth: 1.2
    }, sceneRef);
    roof.position = new BABYLON.Vector3(0, 0.85, -0.3);

    // Long nose
    const hood = BABYLON.MeshBuilder.CreateBox("hood", {
      width: 1.7, height: 0.2, depth: 1.5
    }, sceneRef);
    hood.position = new BABYLON.Vector3(0, 0.55, 1.5);

    // Short rear deck
    const trunk = BABYLON.MeshBuilder.CreateBox("trunk", {
      width: 1.7, height: 0.2, depth: 0.8
    }, sceneRef);
    trunk.position = new BABYLON.Vector3(0, 0.55, -1.7);

    // Large rear wing
    const wing = BABYLON.MeshBuilder.CreateBox("wing", {
      width: 2.0, height: 0.6, depth: 0.4
    }, sceneRef);
    wing.position = new BABYLON.Vector3(0, 1.1, -1.8);

    // Front splitter
    const splitter = BABYLON.MeshBuilder.CreateBox("splitter", {
      width: 2.1, height: 0.2, depth: 0.5
    }, sceneRef);
    splitter.position = new BABYLON.Vector3(0, 0.4, 1.7);

    return assembleVehicle(container, [chassis, roof, hood, trunk, wing, splitter], color, sceneRef);
  }

  // Helper: assemble vehicle with materials and wheels
  function assembleVehicle(container, parts, color, sceneRef) {
    const wheels = [];
    const wheelPositions = [
      { x: -0.95, z: 1.2 },
      { x: 0.95, z: 1.2 },
      { x: -0.95, z: -1.2 },
      { x: 0.95, z: -1.2 }
    ];

    wheelPositions.forEach((pos, i) => {
      const wheel = BABYLON.MeshBuilder.CreateCylinder("wheel_" + i, {
        diameter: 0.6,
        height: 0.3,
        tessellation: 16
      }, sceneRef);
      wheel.rotation = new BABYLON.Vector3(Math.PI / 2, 0, 0);
      wheel.position = new BABYLON.Vector3(pos.x, 0.5, pos.z);
      wheels.push(wheel);
    });

    // Materials
    const bodyMat = new BABYLON.StandardMaterial("bodyMat_" + container.name, sceneRef);
    bodyMat.diffuseColor = BABYLON.Color3.FromHexString(color.replace('#', ''));
    bodyMat.specularColor = new BABYLON.Color3(0.4, 0.4, 0.4);

    const wheelMat = new BABYLON.StandardMaterial("wheelMat_" + container.name, sceneRef);
    wheelMat.diffuseColor = new BABYLON.Color3(0.15, 0.15, 0.15);
    wheelMat.specularColor = new BABYLON.Color3(0.2, 0.2, 0.2);

    const glassMat = new BABYLON.StandardMaterial("glassMat_" + container.name, sceneRef);
    glassMat.diffuseColor = new BABYLON.Color3(0.7, 0.8, 0.9);
    glassMat.alpha = 0.6;

    // Apply materials to parts
    parts.forEach(p => p.material = bodyMat);
    wheels.forEach(w => w.material = wheelMat);

    // Parent all parts to container
    parts.forEach(p => p.parent = container);
    wheels.forEach(w => w.parent = container);

    // Position container at origin
    container.position = new BABYLON.Vector3(0, 0, 0);

    // Phase 25: track vehicle meshes/materials with MemoryManager
    if (MemoryManager) {
      MemoryManager.track('meshes', container);
      wheels.forEach(w => MemoryManager.track('meshes', w));
      parts.forEach(p => MemoryManager.track('meshes', p));
      MemoryManager.track('materials', bodyMat);
      MemoryManager.track('materials', wheelMat);
      MemoryManager.track('materials', glassMat);
    }

    return {
      mesh: container,
      chassis: parts[0],
      wheels: wheels,
      vehicleId: container.name.replace('vehicle_', '')
    };
  }

  // Build a traffic/AI car (simpler version)
  function buildTrafficCar(color, sceneRef) {
    if (!sceneRef) sceneRef = scene;
    if (!sceneRef) return null;

    const carColor = color || "#7f8c8d";

    const container = new BABYLON.Mesh("trafficCar", sceneRef);

    const body = BABYLON.MeshBuilder.CreateBox("trafficBody", {
      width: 1.6,
      height: 0.5,
      depth: 3.2
    }, sceneRef);
    body.position = new BABYLON.Vector3(0, 0.75, 0);

    const wheels = [];
    const wheelPositions = [
      { x: -0.85, z: 1.1 },
      { x: 0.85, z: 1.1 },
      { x: -0.85, z: -1.1 },
      { x: 0.85, z: -1.1 }
    ];

    wheelPositions.forEach((pos, i) => {
      const wheel = BABYLON.MeshBuilder.CreateCylinder("tWheel_" + i, {
        diameter: 0.5,
        height: 0.25,
        tessellation: 12
      }, sceneRef);
      wheel.rotation = new BABYLON.Vector3(Math.PI / 2, 0, 0);
      wheel.position = new BABYLON.Vector3(pos.x, 0.6, pos.z);
      wheels.push(wheel);
    });

    const bodyMat = new BABYLON.StandardMaterial("tBodyMat", sceneRef);
    bodyMat.diffuseColor = BABYLON.Color3.FromHexString(carColor.replace('#', ''));

    const wheelMat = new BABYLON.StandardMaterial("tWheelMat", sceneRef);
    wheelMat.diffuseColor = new BABYLON.Color3(0.1, 0.1, 0.1);

    body.material = bodyMat;
    wheels.forEach(w => w.material = wheelMat);

    body.parent = container;
    wheels.forEach(w => w.parent = container);

    return {
      mesh: container,
      wheels: wheels
    };
  }

  // Build track environment objects
  function buildBarrier(x, y, z, sceneRef) {
    if (!sceneRef) sceneRef = scene;
    if (!sceneRef) return null;

    const barrier = BABYLON.MeshBuilder.CreateBox("barrier", {
      width: 2,
      height: 1,
      depth: 0.5
    }, sceneRef);
    barrier.position = new BABYLON.Vector3(x, y, z);

    const mat = new BABYLON.StandardMaterial("barrierMat", sceneRef);
    mat.diffuseColor = new BABYLON.Color3(1, 1, 1);
    barrier.material = mat;

    return barrier;
  }

  // Build start/finish line
  function buildFinishLine(x, y, z, sceneRef) {
    if (!sceneRef) sceneRef = scene;
    if (!sceneRef) return null;

    const line = BABYLON.MeshBuilder.CreateBox("finishLine", {
      width: 20,
      height: 0.8,
      depth: 1
    }, sceneRef);
    line.position = new BABYLON.Vector3(x, y, z);

    const mat = new BABYLON.StandardMaterial("finishLineMat", sceneRef);
    mat.diffuseColor = new BABYLON.Color3(1, 1, 1);
    line.material = mat;

    return line;
  }

  // Dispose vehicle model
  function disposeVehicle(vehicleModel) {
    if (!vehicleModel) return;
    if (vehicleModel.mesh) {
      vehicleModel.mesh.dispose();
    }
  }

  // Export public API
  return {
    init: init,
    buildVehicle: buildVehicle,
    buildTrafficCar: buildTrafficCar,
    buildBarrier: buildBarrier,
    buildFinishLine: buildFinishLine,
    disposeVehicle: disposeVehicle
  };

})();
