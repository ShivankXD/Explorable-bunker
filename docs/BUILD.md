## Build and test

The launcher uses the existing production build and requires only Node. For development, install Node 22 and run `npm ci`, `npm run dev` and `npm test`. Run `npm run build` to regenerate dist. Run `npm start` to serve the static version.

With the local production server running, `node tools/release.mjs 0 native final` captures the actual Edge browser output and tests keyboard, pointer lock, zoom and reset. Place the reference at **Bunker-reference.png** in your local project root for the optional overlay. Run `node tools/check-path.mjs` to check clearance. Run `node tools/release.mjs 60 native final` for a short first pass followed by a timed 1080p camera route. Results are in **review**. The route samples player clearance on every frame. It moves the test camera directly for repeatability. The separate input test drives the capsule with real keyboard and mouse events. Frame times are browser animation-frame intervals and include scheduling effects. They do not measure monitor scanout or input latency.

## Art and rendering

- The scene authoring files under tools generate meshes in meters. **base.js** holds the shared geometry helpers and glTF packer. **scene.mjs** sets room dimensions, then **architecture.js**, **furnish.js**, **kitchen.js**, **bunks.js** and **details.js** build the objects. The generated GLB uses Meshopt and spatial batches. Static repetitions share materials and are baked into batches so each can carry its own lighting. The texture set is WebP, including packed tangent-space normal and roughness maps.
- The Windows authoring toolchain used here includes Python 3.12, NumPy, OpenCV, Pillow, requests, embreex, Zig 0.13 and Blender 4.5.9. The tracked **raw/cloth.json** holds the fabric meshes. **tools/cloth.py** also saves a local **raw/fabrics.blend**. Blender can regenerate these in background mode with `blender -b --python tools/cloth.py` from this folder. The rest of the geometry is authored procedurally. Use **tools/get.py** to retrieve the material sources. The public-domain map data is in raw. **tools/materials.py** and **tools/prints.py** produce surface and print maps. Three small board photos come from earlier browser captures. See **CREDITS.txt** for sources.
- The included offline light baker uses Embree for ray tests, area-light visibility, occlusion and an approximation of indirect light. Large surfaces have padded lightmap charts. Small parts receive vertex lighting. **src/renderer.ts** adds normal detail, view-dependent specular highlights, a local box-projected reflection probe, contact shading and tone mapping. Haze and glows use soft additive sprites. Lighting on static objects does not change with the clock. Inspect the room in motion to see fan blades, radio activity, hands and lantern flicker.
- To regenerate geometry and lighting, run the three commands below in sequence, then rebuild the site. The script assembles **tools/generated.mjs** from the authored files. The two geometry passes must use identical sources and deterministic random seeds.

```powershell
node --max-old-space-size=8192 tools/build.mjs --bake
python tools/bake.py 48
node --max-old-space-size=8192 tools/build.mjs --pack
```

Install the offline dependencies separately with `python -m pip install --target .baker --no-deps embreex==4.4.0.post1 ziglang==0.13.0`. These packages are only used during authoring. To regenerate the transport library, use `.baker/ziglang/zig.exe cc -shared -O3 tools/transport.c -o .baker/transport2.dll`. The baker expects the Embree 4 runtime in .baker/embreex.libs. The browser requires none of these tools.

## Scope

The image establishes the forward view. The unseen end, room depth, prop backs and small print were inferred. This is a visual exploration scene. The furniture and appliances stay in place. Collision uses simplified solids, so small items and fabric folds do not catch the player. The reference image is excluded from the website and repository.


## Record a walkthrough

Start the production server with `npm start`. The capture scripts use Playwright and Edge. The shots and their focus points are in **tools/tour.mjs**. Run these commands from the root of the checkout.

```powershell
node tools/film.mjs preview
node tools/film.mjs stills
node tools/film.mjs film
python tools/soundtrack.py
./tools/encode.ps1
```

The recording samples the WebGL canvas 60 times per second of scene time with a scripted camera and a fixed starting clock time. It uses the same scene, materials and animations as the playable site. The stereo sound design is a separate original mix of synthesized airflow, footsteps, low sustained notes and equipment sounds. The audio script needs NumPy and SciPy. The final encode uses FFmpeg, libass and NVIDIA NVENC. The commands replace the generated shots and movie.

## Site files

The main branch includes the source and a ready-to-serve dist folder. The gh-pages branch serves the contents of dist at the root. The separate tour directory holds the chapter player, poster and film. The game does not request the film or 4K gallery. The maintainer can run `node tools/site-tree.mjs` after committing a build to prepare a Pages commit from those tracked files. The script prints the commit ID without publishing it.
