# THREEJS_BRAIN.md — what the three.js library gives StickMindR8 (read before any video with a 3D world)

Library copy: `toolbox/three/` = three.js r187 (commit 8447d7a, 2026-11-30): `src/`, `build/`, `examples/jsm/` (no models/textures, see "Assets on demand").
Upstream is public: any asset can be fetched on demand from https://raw.githubusercontent.com/mrdoob/three.js/master/examples/<path> (GitHub is the only host the cloud workspace can reach).
Studio currently runs three **0.169.0** (node_modules). r187 is NOT wired in yet; swap only after a test render of an old video.

## Hard rules for us
- Stick and every character stay the 2D rig (rig2d). three.js = world, objects, light, camera, effects only.
- Render = headless Chromium, WebGL (software or limited GPU): heavy passes (SSR, GTAO, TAA, ray-traced lighting, WebGPU/TSL) are slow or may not run. WebGPU/TSL (`src/nodes`, `examples/jsm/tsl`, `three.webgpu.js`) = UNTESTED here, do not promise it.
- Always tell the user new ideas first and wait for approval; list the proposed 3D elements with the script.

## 1. Core (src/)
core (Object3D, BufferGeometry, Raycaster, Clock) | cameras (Perspective, Orthographic, Array, Stereo) | scenes (Scene, Fog) | lights (Ambient, Hemisphere, Directional, Point, Spot, RectArea, LightProbe) | materials (Basic, Lambert, Phong, Standard, **Physical**, Toon, Matcap, Normal, Depth, Shadow, Sprite, Points, Line*, ShaderMaterial) | geometries (Box, Sphere, Capsule, Cylinder, Cone, Torus, TorusKnot, Plane, Ring, Circle, Lathe, Extrude, Shape, Tube, Polyhedra, Edges, Wireframe) | objects (Mesh, **InstancedMesh**, SkinnedMesh, Skeleton, Points, Sprite, Line, LOD, Group, BatchedMesh) | animation (AnimationMixer, keyframe tracks) | textures (Canvas, Video, Data, Cube, Depth, CompressedTexture) | extras (**PMREMGenerator**, curves: CatmullRom/Bezier/Arc/Ellipse/Spline, Shape, Path, Earcut) | math (Vector/Matrix/Quaternion/Euler/Color/Box/Sphere/Frustum/Plane/Ray/Spherical, MathUtils.damp/lerp) | audio | helpers.

Premium-relevant core features:
- MeshPhysicalMaterial: transmission (glass), thickness, ior, clearcoat (car paint), sheen (fabric), iridescence (soap bubble/oil), anisotropy, dispersion.
- Shadows: PCFSoft/VSM, spot/directional with soft shadows; RectAreaLight (needs RectAreaLightUniformsLib) = soft window/studio light.
- Tone mapping: ACESFilmic, AgX, Neutral, Reinhard; exposure per scene.
- InstancedMesh/BatchedMesh: thousands of objects (crowds, coins, balls, rain, debris) cheaply.
- Fog/FogExp2, scene.environment (IBL), scene.backgroundBlurriness.

## 2. examples/jsm — by purpose
**Post-processing (EffectComposer):** RenderPass, **UnrealBloomPass** (glow), **BokehPass** (depth of field / blurred background close-ups), FilmPass (grain), VignetteShader, OutlinePass, SMAA/FXAA/SSAA/TAA (anti-alias), GTAO/SSAO/SAO (contact darkening), SSRPass (reflections), AfterimagePass (motion trails / slow-mo ghosting), GlitchPass, HalftonePass, DotScreen, RenderPixelatedPass, LUTPass (**colour grade with .cube LUT**), RenderTransitionPass (scene-to-scene transitions), OutputPass (tone map + sRGB). Shaders: BleachBypass, Technicolor, Sepia, HueSaturation, BrightnessContrast, ColorCorrection, Kaleidoscope, Mirror, RGBShift (chromatic aberration), TiltShift (miniature look), Sobel/FreiChen (edge), Toon, SubsurfaceScattering, WaterRefraction, Volume.
**Loaders:** GLTFLoader (+DRACO, KTX2, Meshopt) = main 3D model format; FBX, OBJ/MTL, Collada, STL, PLY, 3MF, USD/USDZ, VRML, LDraw (LEGO), PDB (molecules), VOX, BVH (mocap), **SVGLoader** (extrude our SVG logos/icons into 3D), **FontLoader/TTFLoader + TextGeometry** (real 3D text), RGBE/HDR/EXR/UltraHDR (HDRI lighting), KTX, TGA, TIFF, LUT loaders (.cube/.3dl), Gaussian-splat loaders (SPLAT/KSPLAT/SPZ/PLY).
**Objects:** **Water / Water2 / WaterMesh** (ocean, pool, rivers), **Sky / SkyMesh** (physical sky + sun), GroundedSkybox, **Reflector** (mirror, glossy floor), Refractor, **Lensflare**, MarchingCubes (blobs/slime/liquid metaballs), ShadowMesh, GaussianSplat.
**Generators (procedural worlds):** TerrainGenerator, ForestGenerator, TreeGenerator, CityGenerator (+city/).
**Geometries:** RoundedBox, Text, Decal (stickers/bullet holes/graffiti on any mesh), Convex hull, Parametric, Loft, Teapot, BoxLine.
**Lines:** Line2/LineSegments2/LineMaterial = fat constant-width lines (laser, path, blueprint, HUD), Wireframe.
**Modifiers/Curves:** CurveModifier (make text/objects flow along a curve), Simplify, Tessellate, EdgeSplit; NURBS curves/surfaces.
**Controls/Camera:** Orbit, Trackball, Fly, FirstPerson, Map, Transform, Arcball, DragControls, Pointer lock (we script cameras, but math/ideas reusable); CSM = cascaded shadows for big outdoor scenes.
**Lighting (heavy):** ClusteredLighting, DynamicLighting, LightMapper, LightProbeGrid, RayTracedRadiosity, vxgi, ProgressiveLightMap (baked soft GI), RectAreaLightTexturesLib.
**Physics/math:** Octree, OBB, Capsule, ConvexHull, ImprovedNoise/SimplexNoise, MeshSurfaceSampler (scatter points on a mesh surface), ConvexObjectBreaker (shatter objects), RapierHelper (we already use Rapier).
**Misc:** GPUComputationRenderer (GPU particles/flocking), TubePainter, Sculptor, RollerCoaster, Volume/VolumeSlice, MD2/Morph characters.
**Environments:** RoomEnvironment (instant studio IBL for PMREM, great for reflections), ColorEnvironment, DebugEnvironment.
**Exporters:** GLTF/OBJ/PLY/STL/USDZ/DRACO/KTX2 exporters.
**Effects:** OutlineEffect (cel outline), AsciiEffect, Anaglyph/Parallax/Stereo.
**Interactive/web UI:** HTMLMesh (HTML as texture), CSS2D/3D renderers.
**WebGPU/TSL (untested here):** `src/nodes`, `examples/jsm/tsl`, `three.webgpu.js` — node-based shaders, compute, advanced post-FX.
**Dev:** `examples/jsm/inspector`, utils (BufferGeometryUtils, SkeletonUtils, SceneUtils, ShadowMapViewer, WorkerPool), `libs` (draco, ktx2/basis, meshopt, rapier, lil-gui, stats, potpack…).

## 3. Assets on demand (fetch from upstream when a scene needs them; not stored)
`examples/models/` gltf (82 files: DamagedHelmet, Soldier, Flamingo/Horse/Parrot/Stork, LittlestTokyo, ferrari, etc.), svg (48), obj (27), fbx (22), ldraw (22), md2, collada, stl, ply, pdb, vox. `examples/textures/` cube (skyboxes, 102), equirectangular HDRIs (17), ktx2/compressed, planets (earth, moon, sun…), lensflare, water (normals), noises, matcaps (4), decal, sprites (11), pbr, terrain, ambientcg. `examples/fonts/` (droid, helvetiker, gentilis, optimer: JSON for TextGeometry). Check licences per file before publishing.

## 4. How we can level up (PROPOSALS, wait for approval before adding to any video)
1. **Glass/liquid/neon look for objects:** MeshPhysicalMaterial transmission+clearcoat+iridescence for product-like props (phone, bottle, coins) + RoomEnvironment IBL = premium reflections without a GPU.
2. **Cinematic camera glass:** BokehPass depth of field for close-ups with blurred background (already in our standards), TiltShift for miniature wide shots, subtle RGBShift on impacts, FilmPass grain, Vignette, LUTPass grade per series (one unified look).
3. **Glow & energy:** UnrealBloom on neon signs, lasers (Line2), lightning, emissive pop-ups; AfterimagePass for slow-motion ghost trails at the big moment.
4. **Real 3D text & logos:** TextGeometry / SVGLoader extrusions for big words (FREE, ZERO, EPISODE n) that catch light, fly in, and get hit by the camera.
5. **Worlds fast:** Terrain/Forest/City generators + Sky + Water for establishing shots (island, city chase, bunker exterior), Reflector for wet floors.
6. **Crowds & particles:** InstancedMesh for 1,000s of balls/coins/zombies-as-silhouettes/rain; MeshSurfaceSampler to scatter; GPUComputationRenderer for flocks (needs a test).
7. **Destruction & impacts:** ConvexObjectBreaker + Rapier for shatter on contact; DecalGeometry for cracks/stickers; camera shake + hit-stop already standard.
8. **Transitions:** RenderTransitionPass between 3D scenes; Kaleidoscope/Mirror for dream/time effects.
9. **Mixed 2D+3D (our signature):** 2D Stick composited in front of/inside a 3D world with parallax layers, contact shadows (ShadowMaterial plane) and Reflector floor so the 2D figure "sits" in the 3D light.
10. **Blobs/liquid:** MarchingCubes for slime, lava, potion, water-balloon scenes.
Risks: slow software rendering for SSR/GTAO/TAA/ray-traced lighting; WebGPU/TSL unproven here; r187 vs 0.169 API differences (test before swap). Large models must be fetched per scene and kept under the workspace disk limit.

## 5. WebGPU test result (2026-12-01) — WORKS, with conditions
- Headless Chromium shell that Playwright uses by default (v141): `navigator.gpu` exists only on a localhost http origin; device is lost instantly and r187 fails (needs newer WebGPU features). NOT usable.
- Full **Google Chrome 153** (`chromium.launch({channel:'chrome'})`, already installed at /usr/bin/google-chrome) with flags `--no-sandbox --enable-unsafe-webgpu --enable-unsafe-swiftshader --use-webgpu-adapter=swiftshader --enable-features=Vulkan --use-angle=swiftshader --ignore-gpu-blocklist --disable-dev-shm-usage` gives a SwiftShader WebGPU adapter and r187 (`three/webgpu`, TSL, `RenderPipeline`) renders: MeshPhysicalMaterial glass, emissive MRT + `BloomNode` verified (toolbox/webgpu_test.html + webgpu_test_run.mjs).
- Must be served over http://localhost (not file://, not about:blank). Imports: `three/webgpu`, `three/tsl`, `three/addons/` via importmap to toolbox/three.
- Canvas screenshots and drawImage of the WebGPU canvas come out BLACK. Capture by rendering into a `THREE.RenderTarget` (`renderer.setRenderTarget(rt); pipeline.render()`) and `await renderer.readRenderTargetPixelsAsync(rt,...)`, then encode the RGBA array.
- Speed at 540x960 with bloom: ~70 ms/frame (software). 1080x1920 ≈ 4x. Not yet integrated into the studio's render.mjs (which uses WebGL/SwiftShader and three 0.169): a WebGPU path needs its own frame loop (render -> readback -> ffmpeg pipe) and compositing with the 2D Stick layer.
