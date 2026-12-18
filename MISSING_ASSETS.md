# MISSING ASSETS - EXTREME DRIVE 3D

This document lists all assets that are missing from the project and need to be acquired or created.

## Missing Car Models

Currently using procedural Babylon.js primitive vehicles. The following high-quality models are needed:

| Asset | Format | Priority | Notes |
|-------|--------|----------|-------|
| Falcon GT (Supercar) | GLB/GLTF | High | Player's starting car |
| Storm X (Futuristic) | GLB/GLTF | High | Level 5 unlock |
| Titan Lux (Luxury) | GLB/GLTF | High | Level 9 unlock |
| Ranger X (SUV) | GLB/GLTF | High | Level 13 unlock |
| Phantom R (Racing) | GLB/GLTF | High | Level 17 unlock |
| Traffic cars (various) | GLB/GLTF | Medium | AI opponent vehicles |

## Missing Environment Models

| Asset | Format | Priority | Notes |
|-------|--------|----------|-------|
| City buildings | GLB/GLTF | Medium | Dubai, Tokyo urban environments |
| Mountain terrain | GLB/GLTF | Medium | Mountain highway environment |
| Coastal scenery | GLB/GLTF | Medium | Coastal highway environment |
| Desert scenery | GLB/GLTF | Medium | Desert highway environment |
| Snowy terrain | GLB/GLTF | Medium | Snowy roads environment |
| Bridges | GLB/GLTF | Low | Track details |
| Tunnels | GLB/GLTF | Low | Track details |
| Road signs | GLB/GLTF | Low | Track details |
| Barriers | GLB/GLTF | Low | Track details |
| Trees/vegetation | GLB/GLTF | Low | Environment detail |

## Missing Textures

| Asset | Format | Priority | Notes |
|-------|--------|----------|-------|
| Road asphalt | PNG/JPG | High | Track surface |
| Road markings | PNG | High | Lane dividers, start/finish lines |
| Car paint textures | PNG | High | Vehicle customization |
| Building textures | PNG/JPG | Medium | Urban environments |
| Terrain textures | PNG/JPG | Medium | Mountain, desert, snow |
| Grass/nature | PNG/JPG | Low | Environment detail |
| Sky textures | PNG/JPG | Low | Skybox |

## Missing Sounds

| Asset | Format | Priority | Notes |
|-------|--------|----------|-------|
| Engine idle | WAV/OGG | High | Vehicle engine sound |
| Engine rev | WAV/OGG | High | Acceleration sound |
| Brake screech | WAV/OGG | High | Braking sound |
| Collision | WAV/OGG | High | Crash sound |
| Nitro whoosh | WAV/OGG | High | Nitro activation |
| Tire screech | WAV/OGG | High | Drifting sound |
| Menu click | WAV/OGG | Medium | UI interaction |
| Background music | MP3/OGG | Low | Menu and race music |
| Horn | WAV/OGG | Low | Vehicle horn |

## Missing Fonts

| Asset | Format | Priority | Notes |
|-------|--------|----------|-------|
| Main title font | TTF/WOFF | Medium | Game logo typography |
| UI font | TTF/WOFF | Medium | Menu and HUD text |
| Digital font (speedometer) | TTF/WOFF | Low | HUD numeric display |

## Required Asset Formats

- **3D Models**: GLB (preferred) or GLTF
- **Textures**: PNG (preferred) or JPG
- **Audio**: WAV or OGG (preferred), MP3 (acceptable)
- **Fonts**: TTF or WOFF/WOFF2
- **Images/Icons**: PNG

## Placeholder Strategy

Until assets are acquired:
- 3D vehicles: Procedural Babylon.js primitives (implemented in vehicleModels.js)
- Textures: Procedural colors (implemented in world.js, config.js)
- Audio: Web Audio procedural synthesis (implemented in audio.js)
- Fonts: System fonts (CSS font stacks)

## Asset Acquisition Sources (When Online)

- OpenGameArt.org - Free game assets
- Kenney.nl - Free game assets (CC0)
- Sketchfab - Free 3D models (check license)
- Freesound.org - Free sound effects (check license)
- Google Fonts - Free web fonts
- Babylon.js - CDN or download from babylonjs.com