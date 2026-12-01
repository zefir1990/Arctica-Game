# AGENTS.md

## Project

Arctica Game is a static 3D browser game built with vanilla JavaScript, native ES modules, and a trimmed Three.js distribution. There is no package manager, bundler, transpiler, or build step.

The entry point is `index.html`, which loads `build/main.js` through an import map.

## Running And Verification

Serve the project over HTTP from the repository root:

```bash
python -m http.server 8080
```

or

```bash
npx http-server . -p 8080
```

Open <http://localhost:8080/>.

There is no automated test suite. After changes, verify the game in a browser and inspect the console. The known favicon 404 is pre-existing.

Useful checks:

- The canvas fills the viewport and updates on window resize and orientation change.
- The company splash renders `CompanyLogo.jpg` centered with its aspect ratio preserved; tapping or clicking it opens `https://zefir1990.space` in a new tab.
- The game starts right after the company splash and shows `GameCover.jpg` over the WebGL canvas while the level loads.
- The cover blocks input, keeps filling the viewport after window resize and orientation change, and disappears after 5 seconds.
- Mouse drag shows the joystick and moves the bear.
- Touch drag shows the joystick and moves the bear.
- The bear turns toward the joystick direction gradually and walks along its current facing, so sideways drags arc the bear instead of strafing.
- Double click (mouse) and double tap (touch) fire an apple, then a snowball once apples run out.
- Background music starts automatically or on the first pointer or key press, and loops without stopping.
- The bear cannot pass through walls, sharks, or unknown tiles.
- The point light never enters walls, the bear, or other objects.
- Shadows remain visible near walls.

## Architecture

The game uses a small state machine:

```text
CompanyLogoState -> InGameState -> InGameState restarts at level 1 after level 100
```

Key modules:

- `build/main.js` starts the game and the animation loop.
- `build/context.js` owns the canvas, scene controller, background music, translator, and current state.
- `build/backgroundMusic.js` loops `music.mp3` and resumes playback on the first pointer or key press if autoplay is blocked.
- `build/sceneController.js` wraps Three.js renderers, models, lighting, shadows, CSS3D overlays, and camera-based visible tile bounds.
- `build/gameCover.js` shows the `GameCover.jpg` curtain for 5 seconds.
- `build/mapController.js` owns the logical tile grid and procedural generation.
- `build/mapAdapter.js` mirrors visible map tiles and entities into the 3D scene.
- `build/inputController.js` handles mouse and touch input.
- `build/virtualJoystick.js` renders the virtual joystick.
- `build/inGameState.js` contains gameplay rules, movement, lighting, and level transitions.
- `build/paths.js` defines asset naming and extensions.

## Conventions

- Use vanilla JavaScript ES modules and browser-native APIs.
- Do not add dependencies unless explicitly requested.
- Do not add code comments. Use self-documenting names and small methods.
- Prefer clean code, single responsibility, decomposition, DRY, and established design patterns.
- Use full variable and method names.
- Keep `README.md` accurate when changing architecture, controls, assets, or setup.
- Keep changes consistent with the existing generated JavaScript style.
- Do not edit vendored Three.js modules unless the task requires it.

## Assets

Assets are resolved through `build/paths.js`:

| Kind | Convention |
| --- | --- |
| Model | `<name>.model.glb` |
| Texture | `<name>.texture.jpg` |
| Skybox face | `<name>.skybox.<face>.texture.jpg` |
| Skybox environment | `<name>.skybox.environment.hdr` |

The company splash shows the root-level `CompanyLogo.jpg` in a fullscreen flex container with `object-fit: contain`; the image is wrapped in a link to `https://zefir1990.space`. The game then starts behind the root-level `GameCover.jpg` in a fullscreen `.gameCover` image with `object-fit: cover` while the level assets load.

Keep the Draco decoder at `build/three/examples/jsm/libs/draco/`. Compressed GLB assets require it.

## Important Invariants

- Do not reintroduce dat.GUI or Eruda.
- The renderer uses `visualViewport` dimensions and listens for `resize`, `orientationchange`, and `visualViewport.resize`.
- The virtual joystick is visible while a primary pointer (mouse, touch, or pen) is pressed in the game area and hidden otherwise.
- The point light must remain outside solid tiles, entity tiles, the bear, and other scene objects.
- The shadow camera uses a near plane of `0.01`; do not raise it without checking shadows near walls.
- Map visibility is derived from the camera frustum, not a fixed region.
- Collision uses the hero footprint with `InGameState.heroCollisionHalfSize`.
- Map generation never overwrites existing tiles, so rendered walls, apples, sharks, and teleports stay in sync with collision and pickup state.
- Completing level 100 restarts the game at level 1; there is no end video.
- Apples are ammunition: each shot consumes one apple, and an apple hit removes the shark. At zero apples the bear fires unlimited snowballs, and each snowball hit removes the shark with a 25 percent chance.
- `SceneController` reuses one `GLTFLoader` and one `DRACOLoader`; never create a loader per model, because each Draco decoder allocates a WASM instance and exhausts memory.
- The game starts immediately after the company splash; `GameCover.jpg` covers the WebGL canvas, blocks input, and hides after 5 seconds regardless of load progress.
- `music.mp3` loops forever through every state and starts on the first user gesture when autoplay is blocked.
- `index.html` redirects HTTP to HTTPS except on localhost and 127.0.0.1.
- iOS pinch zoom and native double-tap zoom are intentionally disabled; the game's own double press fires apples.

## Git And Deployment

Git is installed at `C:\git\cmd\git.exe` and is not on PATH.

When asked to commit and push:

```powershell
C:\git\cmd\git.exe add -A
C:\git\cmd\git.exe commit -m "Short descriptive message"
C:\git\cmd\git.exe push origin main
```

When asked to deploy to GitHub Pages, fast-forward `gh-pages` to `main`:

```powershell
C:\git\cmd\git.exe checkout gh-pages
C:\git\cmd\git.exe merge --ff-only main
C:\git\cmd\git.exe push origin gh-pages
C:\git\cmd\git.exe checkout main
```

The deployed site is <https://zefir1990.github.io/Arctica-Game/>.
