# Research: 2D couple-stickman rigging tools (2026-12-03)

Method: `gh search repos` for stars/license/last-push (the `gh api repos/...` endpoint is blocked for repos not attached to the session, so stars/dates come from search + `git log -1` of a depth-1 clone). Clones live in `/home/claude/couple/research/tools/`. "RAN" = I executed it here; "READ" = only inspected the source/README; "NOT TESTED" = no install/run.

## 1. Candidate table

| # | Candidate | Stars / license / last commit | Evidence | Verdict | Why |
|---|---|---|---|---|---|
| 1 | spine-animation-ai (GenielabsOpenSource) | 870 / PolyForm Noncommercial 1.0 / 2026-08-26 | READ (clone) | SKIP | Claude skill + Python scripts that emit Spine 4.2 JSON and a Spine web player. Needs the proprietary Spine runtime/editor ecosystem; the NC license blocks monetized Shorts. Its `position_parts.py` (cv2 RANSAC part placement) is the only idea worth borrowing. `reskin-app/` listed in README is absent from the clone. |
| 2a | OpenMontage skill `character-rigging` | repo 85k stars / AGPL-3.0 repo, skill front-matter says MIT / 2026-12-01 | READ | SKIP (reuse checklist only) | 53 lines of generic advice: rigid parts + pivots + rotation limits. That model is exactly what produces visible joints and "broken wrists". No geometry, no deformation. AGPL repo, so do not copy code. |
| 2b | OpenMontage `svg-character-animation` | same | READ | SKIP | 56 lines, GSAP `svgOrigin` rotation of rigid parts, Remotion/HyperFrames patterns. Nothing for continuous limbs. |
| 2c | OpenMontage `character-animation-qa` | same | READ | MAYBE (copy the idea) | 43 lines: schema check, Playwright screenshot, "frames differ" check, ffprobe, visual review. Useful as a gate list, but contains no jerk/foot-slip/pop metrics. We build those ourselves (section 3). |
| 3a | dylantarre/animation-principles (incl. `character-appeal`, `animator-traditional`) | 749 / MIT / 2025-12-30 | READ | MAYBE | Pure prose skills (12 principles by persona). Cheap to drop in `.claude/skills/` to bias acting choices (anticipation, overlap, arcs, holds); zero effect on geometry. Costs tokens each time loaded, so load `animator-traditional` only when authoring choreography. |
| 4 | rigc (rig-c/core, `@rig-c/core`) | 30 / MIT / 2026-12-03 (v3.12.0) | RAN: `bun install`, `rigc build` + `rigc render` on `gallery/flex` OK headless with Bun 1.4.4 (own CPU rasterizer, no browser) | MAYBE (strong, but wrong output target) | Real, active, verified compiler: part PNGs + rig JSON + motion JSON -> Spine 4.3 skeleton with meshes (contour meshes traced from alpha, weights, deform keys), 51 named assertions, `render --seam` reports joint gaps, `bonedist`, `meshcompare`. Matches our "one smooth limb" goal via weighted meshes. BUT: it rasterizes PNG parts (our art is SVG; we would rasterize at 2x), the runtime output is Spine format whose runtime license (Esoteric) has commercial terms, and its own player is CPU, so a 1080x1920x24fps Short is slow. Use as a verification/reference, not the main renderer. |
| 5 | Inochi2D (inochi2d SDK, inochi-creator) | 1.9k SDK, 1.3k creator / BSD-2 / SDK 2026-11-25, creator last 2025-06 | NOT TESTED (clone blocked/unneeded) | SKIP | D-language SDK, OpenGL, editor GUI for authoring .inp puppets; face/VTuber-oriented mesh puppets. No GUI/GPU in sandbox; inox2d (Rust, 306 stars) is a renderer only. |
| 6 | Rive + rive-mcp (ODU33104/rive-mcp) | 38 / custom freeware "not open source; modify/fork/redistribute needs author permission" / 2026-12-03 | READ README + clone; not run. I could not find an official `rive-app/rive-mcp` repo; `riv_rig_character` and "2-bone head tilt" are claimed in README ("auto-rig: PNG -> rigged .riv with bone-skinned head mesh, blink, idle") and I did not verify them | SKIP for rigging, MAYBE as inspiration | Runs official Rive WASM runtime in headless Chromium (good for cloud), has bones + skinning + IK + mesh deformation + motion lint (`teleports`, linear motion) and `riv_critique`. But the auto-rig is head-only, the license forbids forking, and `.riv` adds a binary format we do not need since we render canvas directly. |
| 7 | Synfig (synfig/synfig) | 2.5k / GPL-3.0 / 2026-11-29 | NOT TESTED; `apt-cache policy` empty here, only npm/pip/GitHub reachable | SKIP | CLI render exists and Skeleton Deformation layer is real, but needs a native install (not available), XML authoring is awkward for an agent, GPL, slow CPU render. |
| 8 | Blender Grease Pencil via MCP (e.g. sandraschi/blender-mcp, 70 stars, MIT) | 70 / MIT / 2026-12-02 | `pip download bpy` succeeded (bpy-5.3.0 wheel for cp313), nothing run | SKIP | Heavy, slow, and your standing rule is bpy only on explicit request. Armature + Grease Pencil would give good limbs but not our flat 2D look cheaply. |
| 9 | **animeStudio (denerFernandes/animeStudio)** | 8 / **no LICENSE file found** (all rights reserved by default) / 2026-10-19 | RAN: `pnpm install`, `vitest run packages/core` = 339/339 pass; `toon render hello.scene.json -o f.svg` then Chromium screenshot OK | **USE (as reference code; get license first)** | Closest match to the brief: skeleton + IK + SVG, part types `rigid`, `skinned` (path vertices weighted to bones), **`hose`** (variable-width tube through joint chain with smoothing = one continuous tapered limb), `hull`; deterministic `pose = f(time)`; planted-foot locked walks "measured stride, no sliding"; arcs, overlap, anticipation. Tests pass here. Risks: single author, 8 stars, no license, TypeScript/pnpm; read `packages/core/src/paths.ts: hoseOutline` and `render.ts` and port the idea. |
| 10 | **svg-cutout-rig (lutfitek/animation-skills)** | 1 / MIT / 2026-10-21 | RAN: `pytest tests` = 68 passed. READ SKILL.md | **MAYBE-USE as pattern** | Python SVG puppet with fixed segment lengths, planted-feet IK, easing, hit-stops, "limb angle: 0 down, 90 fwd, + bend at elbow", plus `svg-film-renderer` (headless Chromium + ffmpeg, parallel parts) which matches our stack. Side-view profile only (we need front/3-4 couples), rigid segments, so limbs are not smooth by themselves. Take the data-driven keys + test style. |
| 11 | **StickFigure-Animation-Engine (GmasterPo)** | 0 / MIT / 2026-11-26 | RAN: `node tests/smoke.mjs` = 15 checks pass | **MAYBE** | Zero-dep ESM canvas skeleton: clip format, blending/cross-dissolve, `ProceduralLocomotion` (idle/walk/run). Renderer is round-cap strokes (`lineCap=round`), no IK, no mesh. Good source for a walk-cycle + blend state machine in 289 lines; we must add IK and our limb renderer. |
| 12 | kaomei/stickman-video-director | 9.7k / MIT / 2026-12-03 | cloned, not run | MAYBE | Skill "script -> stickman video". High stars but generic stickman; read for storyboard/QA workflow only. Do not adopt its figure. |
| 13 | jaisurya-dev-art/rigby2d | 438 / Apache-2.0 / 2026-12-01 | search listing only | MAYBE | Editor with AutoRig of layered PSDs; GUI-centric so poor fit for headless, but a permissive license worth a look for weight-painting logic. |
| 14 | mmannerm/animsmith | 3 / Apache-2.0 or MIT / 2026-10-27 | README read | MAYBE (metric ideas only) | Rust linter for glTF/FBX clips: loop seam, gait phase, root motion, track hygiene. Wrong input format, right idea set; we re-implement the checks on our own joint JSON. |
| 15 | dragonBones (DragonBonesJS) | 866 / MIT / 2026-01-23 | listing only | SKIP | Editor (DesignPanel) is dead (2021), runtime needs authored data, no tool for generating it headless. |
| 16 | pixijs-userland/spine | 625 / Spine runtime license / 2025-03 | listing only | SKIP | Runtime only; needs Spine data and WebGL. |
| 17 | pose-animator (yemount) | 8.9k / Apache-2.0 / 2024-05 | listing only | SKIP | Webcam pose -> SVG skeleton retarget (PoseNet); needs TF.js + camera. Concept of SVG paths bound to bones with weighted vertices is the same as our "skinned" idea. |
| 18 | Lottie / dotLottie (dotlottie-web, 968) | MIT / 2026-12-03 | listing only | SKIP | Player for AE exports; no rig/IK; would add a format between us and canvas. |
| 19 | steveruizok/perfect-freehand | 5.8k / MIT / 2026-04-13 | listing only | MAYBE (limb outline) | Variable-width stroke outline from points with smoothing and taper. Alternative to `hoseOutline` for the tapered limb polygon; but our limb is mostly constant width, so a custom 40-line function is enough. |
| 20 | orangeduck/GenoView-InverseKinematics | 64 / MIT / 2026-07-30 | listing only (not cloned) | MAYBE (reference) | Article + code on IK with foot locking; reference for foot plant blending. 3D, so port the math only. |
| 21 | artemnovitckii/claude-animation-skills (1.9k, "other"), mromidev/claude-animated-shorts (6k, MIT), SyedBahjat/claude-stickman-shorts (34, MIT) | | listing only | SKIP | Workflow skills for reels, not rigs. |
| 22 | K-ulucay/spine_anim_mcp | 5 / MIT / 2026-06-14 | listing only | SKIP | PSD -> Spine with IK foot-lock; Spine-bound. |

## 2. Recommended pipeline (10 steps)

1. Trace each character into SVG parts: head (circle + outline), torso/T-shirt, upper-arm path, forearm path, mitten hand, thigh, shin, sneaker. Limbs are NOT separate shapes in the final render; keep only the centerline joints (shoulder, elbow, wrist) plus width and the hand/foot as attachments. Keep a model-sheet reference PNG per character.
2. Define rig data (JSON, one file per character): bone lengths (fixed constants; never vary per pose), pivots in artwork space, joint angle limits, layer order, limb widths, hand/foot anchor offsets. Borrow naming/structure from animeStudio and svg-cutout-rig.
3. Limb renderer: for each limb build one polyline through [shoulder, elbow, wrist], smooth it with Catmull-Rom/quadratic (smooth factor like animeStudio's `hose`), stroke with round caps/joins in black; the mitten hand is drawn at the wrist with rotation = tangent at the end of the curve, plus a small blend so the wrist never kinks. This makes limbs one continuous piece by construction; no joint overlap shapes.
4. Add a 2-bone analytic IK solver (law of cosines, with elbow/knee bend direction hint) for hands (hand-holding, hugging, gesture targets) and feet (planting). No FABRIK needed for 2-bone limbs.
5. Locomotion: phase-based walk with planted feet. Feet are placed by world-space plant positions; the hips move at stride/step-time velocity, so feet stay locked while planted. Use StickFigure-Animation-Engine `ProceduralLocomotion` and animeStudio's measured-stride logic as references. Idle breathing and weight shifts between actions.
6. Author motion as poses + keys (data): key pose set (stand, walk, sit, lean, wave, hold-hands, hug). Interpolate with monotone cubic/critically-damped springs, not linear; add anticipation, overlap (hand lags forearm, head lags torso), and arcs for hand travel (reach along an arc, not a straight line). Contact beats (hand touches hand) are IK-targeted for a window of frames so contact is physically attached every frame.
7. Two-character constraints: shared world coordinates; hand-hold = one hand IK target is the other character's hand anchor with a soft constraint; hug = torso offset + arm IK to the partner's back anchor; seated = pelvis y and thigh angles from chair height. Add `keep_apart`-style torso collision push (from svg-cutout-rig).
8. Render: HTML canvas 2D in headless Chromium, frame-by-frame deterministic `pose = f(t)`, parallel chunks, ffmpeg encode (pattern from svg-film-renderer and animeStudio). Render at 2x supersample and downscale for clean outlines.
9. Automatic QC before any full render: run the metrics in section 3 on the joint-trajectory JSON (no rendering needed, seconds not minutes), then render contact sheets at the beats (reach, contact, grip, release, final pose) and have Claude look at them. Fail the build on hard thresholds.
10. Cross-check with an independent geometry oracle (optional): export the rig to rigc (`rigc build` + `render --seam`) only if we need an external second opinion on joint gaps; otherwise skip, it costs tokens.

## 3. Motion-quality metrics computable from joint trajectories

Input: per-frame JSON `{t, joints:{name:[x,y]}, angles:{name:deg}, contacts:{footL:bool,...}}` at 24 fps.

| Metric | Computation | Hard-fail guide (tune on good takes) |
|---|---|---|
| Max jerk per joint | third finite difference of position times fps^3, ignoring frames at declared impacts/hits | spike > 5x median jerk of that joint |
| Velocity pop / pose-to-pose pop | frame-to-frame joint displacement vs. neighbors; flag when disp[t] > 3x median(disp[t-3..t+3]) and no key declared there | any unexplained pop |
| Direction reversals without ease | sign flip of velocity with |v| before and after both above threshold | any |
| Foot slip px | for frames where foot flagged planted, world-space foot position change per frame (plus drift over the whole plant) | per-frame > 0.5 px, total drift > 2 px |
| Foot plant duration/count | plants per stride; planted frames of left and right alternate | missing alternation |
| Foot penetration/float | foot y vs ground line while planted/airborne | > 1.5 px |
| Limb length variance | per limb `|shoulder-elbow|+|elbow-wrist|` per frame vs. rig constant (for IK-reached targets, number of frames where target unreachable and clamped) | variance > 0.5 px (should be 0 for rigid segments); count clamped frames |
| Wrist angle discontinuity | angle between forearm tangent and hand axis per frame; |delta| per frame | > 25 deg/frame, or hand flips > 90 deg in 1 frame (broken wrist) |
| Hand attachment error | distance from held-object anchor (or partner's hand anchor) to hand anchor while grip is active | > 1 px |
| Elbow/knee flip | sign of cross product (hip-knee-ankle) flips | any outside declared bend change |
| Joint limit violation | angles vs. rig limits | any |
| Hyperextension snap | elbow/knee angle approaching 180 with speed spike | any |
| Smoothness score | spectral arc length (SPARC) or mean squared jerk normalized by duration and amplitude | track per clip, compare to a reference take |
| Loop seam | last frame vs. first frame pose distance and velocity mismatch (walk/idle loops) | > 1 px or > 1 px/frame |
| Hold liveness | joints stationary > 12 frames while body should be alive (breathing amplitude < threshold) | warn on dead holds |
| Head accessory/torso follow | accessory-to-head anchor distance per frame | > 0.5 px |
| Bounds | any joint or outline outside frame, and inside the Instagram safe crop y=300..1640 for key action | any |
| Overlap/interpenetration | torso-torso, hand through partner's body outside hug/hold windows (circle/capsule overlap) | any |
| Z-order flips | layer order changes in a frame without a declared swap | any |

Pixel-side checks after render (cheap): frame-difference spikes (SSIM drop between adjacent frames), outline discontinuity around wrists (sample the stroke mask width at wrist ring), and contact sheet review at declared beats.

## 4. Honest limitations

- I could not call `gh api` for repo metadata (blocked per-repo), so star counts and dates for items I did not clone come from search listings and may be a few days stale; all dates are 2026.
- Verified by running: rigc (build + render of one gallery sample), animeStudio core test suite (339 pass) and one SVG scene render through Chromium, svg-cutout-rig tests (68 pass), StickFigure-Animation-Engine smoke tests (15 pass). Everything else was README/source reading or search listing only. Inochi2D, Synfig, Blender and Rive were NOT run.
- I did not verify the claimed Rive `riv_rig_character`/2-bone-head-tilt behavior, nor visual quality of any tool's limbs on a flat white-mitten stickman (I viewed a single animeStudio frame, and it was a pig scene, framing was off).
- animeStudio has no license file and one author: treat it as a design reference and ask the author for a license before copying code. rive-mcp is freeware with a no-fork clause. spine-animation-ai is non-commercial. OpenMontage repo is AGPL.
- No tool found does what we most need out of the box (white mitten attached to a smooth tapered limb for a front-view stickman with hand-holding/hug IK between two characters). The core is custom work: roughly a 2-bone IK solver, a smooth limb renderer, a walk generator and the metrics script, all small (hundreds of lines) and testable without rendering.
- Metric thresholds in section 3 are starting guesses, not calibrated; they need tuning on one good take and one deliberately bad take.
- Hugging and tight hand contact are the riskiest part: IK between two characters can fight with each other, and a flat 2D look makes depth ordering (whose arm is in front) a frequent bug.
- Cloned repos under `tools/` are untrusted third-party code; I only ran their own test suites/CLI inside the sandbox.
