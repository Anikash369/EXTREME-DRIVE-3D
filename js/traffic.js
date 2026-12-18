// ============================================================================
// EXTREME DRIVE 3D - TRAFFIC
// AI traffic cars for racing modes
// ============================================================================

const Traffic = (function() {

  let scene = null;
  let world = null;
  let cars = [];
  let isInitialized = false;
  let trafficPool = null; // Phase 25: object pool for traffic cars

  // Initialize traffic system
  function init(worldRef) {
    scene = Engine.getScene();
    world = worldRef || null;

    // Phase 25: set up object pool for traffic cars
    if (ObjectPool && typeof ObjectPool.setupTrafficCarPool === 'function') {
      ObjectPool.setupTrafficCarPool(scene);
      trafficPool = ObjectPool.getPool('trafficCars');
    }

    isInitialized = true;
    console.log("[Traffic] Initialized");
  }

  // Spawn traffic cars along the track using object pool
  function spawnCars(count, trackId) {
    if (!scene) return;

    // Clear existing cars
    clear();

    const colors = ["#e74c3c", "#3498db", "#2ecc71", "#f1c40f", "#9b59b6", "#e67e22"];

    for (let i = 0; i < count; i++) {
      const color = colors[i % colors.length];

      // Phase 25: acquire from object pool when available
      let carMesh = null;
      let carWheels = [];
      if (trafficPool) {
        const pooled = trafficPool.acquire();
        if (pooled && pooled.mesh) {
          carMesh = pooled.mesh;
          carWheels = pooled.wheels;
        }
      }
      if (!carMesh) {
        const car = VehicleModels.buildTrafficCar(color, scene);
        if (!car) continue;
        carMesh = car.mesh;
        carWheels = car.wheels;
      }

      // Position cars along the road
      const laneOffset = (i % 3 - 1) * 4; // -4, 0, 4
      const zPos = -50 + (i * 60);

      carMesh.position = new BABYLON.Vector3(laneOffset, 0.6, zPos);

      // Rotate to face forward
      carMesh.rotation.y = Math.PI;

      cars.push({
        mesh: carMesh,
        wheels: carWheels,
        speed: 30 + Math.random() * 20,
        lane: laneOffset,
        z: zPos,
        active: true,
        pooled: !!trafficPool
      });
    }
  }

  // Update traffic cars each frame
  function update(deltaTime) {
    if (!scene) return;

    for (let i = 0; i < cars.length; i++) {
      const car = cars[i];
      if (!car.active) continue;

      // Move car forward
      car.z += car.speed * deltaTime * 0.06;
      car.mesh.position.z = car.z;

      // Simple lane following (slight sinusoidal movement)
      car.mesh.position.x = car.lane + Math.sin(car.z * 0.01) * 1;

      // Remove cars that are too far behind or ahead
      if (car.z > 1000) {
        car.z = -100;
        car.mesh.position.z = car.z;
        car.lane = (Math.random() * 2 - 1) * 4;
      }
    }
  }

  // Clear all traffic cars (release pooled cars back to pool)
  function clear() {
    cars.forEach(car => {
      if (car.pooled && trafficPool) {
        trafficPool.release(car);
      } else {
        try { car.mesh.dispose(); } catch (e) {}
      }
    });
    cars = [];
  }

  // Get all traffic cars
  function getCars() {
    return cars;
  }

  // Dispose traffic system
  function dispose() {
    clear();
    isInitialized = false;
  }

  // Export public API
  return {
    init: init,
    spawnCars: spawnCars,
    update: update,
    clear: clear,
    getCars: getCars,
    dispose: dispose,
    isInitialized: () => isInitialized
  };

})();
