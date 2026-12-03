RIG CRITIC - ROUND 1 (front view only)  |  OVERALL SCORE: 4 / 10
Evidence: gestures_sheet, wave_strip, frames 120-230, joints.json, metrics.json, rig.js, anim.js.

CATEGORY SCORES
 Limb continuity (single smooth piece)        7/10  Tapered one-piece stroke with filleted elbow works; limb length variance 0.4% (good). Arm stroke is a flat polygon with no muscle/sleeve overlap, wrist-to-hand seam hidden only by the hand sprite.
 Wrist/hand attachment                         4/10  Hand sprite is a rigid mitten pasted at W and rotated by forearm angle. Wave hand "claws" toward the head; no fingers/grip/open-closed states.
 Smoothness/timing                             5/10  Every move is one smoothstep per keyframe pair (sm = x*x*(3-2x)): robotic ease-in/out, no anticipation, overshoot, follow-through or overlap. Wave is a pure sine on a wrist OFFSET, not forearm rotation.
 Pose quality/naturalness                      3/10  "Hand-hold" is a straight-armed chest-height handshake with two mittens overlapping; no clasp, no finger interlock. Shrug: torso/shoulders do not move (only the arm anchor lifts by 14px, the shirt sprite stays), elbows point up with hands dangling, reads as "broken-armed", not a shrug. Legs/feet frozen; no weight shift; torso is one rigid sprite.
 Facial animation                              5/10  Expressions swap well (8 states) and blink works. Talk = random sine on mouth opening (not phoneme/viseme), mouth shape looks identical in every frame of the wave strip. Brows only on boy / when browShow. Head yaw only shifts features 24px, head outline never turns.
 Capability coverage for couple videos         2/10  See blockers.

DEFECTS / BLOCKERS (prioritised)
 1. BLOCKER: front view only. No profile, 3/4, back views; head outline cannot turn (yaw just slides features). Couple scenes need face-to-face 3/4 or profile, looking at each other. Fix: head_34L/R, head_profileL/R sprites + body 3/4/profile torsos; yaw-driven sprite swap with 2-3 in-between frames or a squash-blend, hair as separate secondary layer.
 2. BLOCKER: no walk cycle, no leg motion (ik exists but anim never moves ankles; feet have no heel-toe, no ground contact lock). Need walk/idle-shift/turn-in-place, sliding-free foot planting, pelvis bob, arm swing. Fix: foot-lock IK + step phases, pelvis dy = |sin|, counter-rotate torso 2-4 deg.
 3. BLOCKER: no sitting (bench/sofa/chair), no hug, no head-on-shoulder. Needs hip/knee bend poses, torso lean/rotation, arm wrap around other body with draw-order (armFront per limb already exists, extend per layer: behind-body, in-front-of-body, behind-partner).
 4. BLOCKER: hand-holding not real. Needs a hand-pair constraint (A.wrist = B.wrist + offset, both IK to one shared target that follows the pair's motion), hand sprites for hold/grip/palm/point/fist/open, hold while walking with arm swing damping, and clasped overlap draw order.
 5. Hand sprite: single mitten; add >=6 hand states (relaxed, open, point, fist, grip, clasp) with tween/cross-fade over 3 frames; rotate about wrist with forearm twist, not bare angle copy.
 6. Wave is a wobble of the wrist target (offR x +-18 px) so forearm length stretches/rotates via IK instead of elbow-driven forearm swing; hand rotation 0.25 rad amplitude is fixed. Fix: drive forearm angle about elbow (keep elbow quasi-static), 2-3 beats with decaying amplitude, hand lags 2-3 frames (follow-through).
 7. Shrug/shoulder: `shr` moves the shoulder anchor but the torso sprite does not deform; arm detaches from sleeve silhouette. Fix: shoulder joint inside torso sprite (separate sleeve layer rotating with the arm) or torso skew/scale 3-5% with shoulder lift; add head sink and slight neck compression.
 8. Timing: all transitions use identical smoothstep, 0.6-0.8 s duration. Add per-limb ease curves (ease-out with overshoot 5-10%, anticipation dip before big moves), overlapping action (shoulder->elbow->wrist lag 1-3 frames), moving holds (+-1 px drift, not frozen between keys). Wrist-step peak 28.1 px/frame at t=2.29 (girl R raise) and speed spike ratio up to 6.1x p90 (gL): lower with longer ease or arc interpolation.
 9. Straight-line wrist interpolation: IK target moves in a straight line, so the hand does not follow an arc (raise from hip to 145 deg goes through the body). Fix: interpolate in joint-angle space (shoulder angle, elbow angle) or add arc offset; add elbow-side hysteresis (bend flips happen at near-straight arms; keep bend fixed, check cross-product sign changes per key).
10. Secondary motion: ponytail and boy's hair are static sprites; breathe/sway amplitudes tiny (lean 0.006 rad). Add hair spring (2-bone pendulum, 2-4 deg), torso counter-sway during gestures, blink variation, eye darts, head follow of gesture direction.
11. Lip sync: replace random sine with viseme set (closed/M-B-P, A, E, O, U, F-V, rest) driven by phoneme/amplitude timeline; at least 5 mouth shapes with 1-frame in-betweens, jaw bob 1-2 px.
12. Expressions: no brows on girl by default, no cheek/blush, no gaze direction toward partner (look[] exists but unused in anim). Add eye-tracking to partner/hand with head lead (head 40%, eyes 60%), "love", "kiss" mouth, and closed-eye blink tied to emotion.
13. Draw order is fixed (legs, arms, torso, head, front arm); no per-limb depth control for crossing arms behind partner; no props anchor (bag, phone, coffee).

MEASURABLE PASS CRITERIA FOR 10/10
 - Views: front, 3/4 (L/R), profile (L/R) for both characters, with yaw change without feature slide; rendered 4-view contact sheet, silhouette consistent (height diff <2% between views).
 - Limb length variance <1.0% per limb across all clips (now 0.4%: keep). Elbow bend sign flips only at pose keys (0 flips mid-motion when |bend angle| > 10 deg).
 - Wrist step <= 14 px/frame at 1080x1920/24 fps in non-impact motion (now 28.1); forearm turn <= 10 deg/frame (now 12.7); jerk peak/p90 <= 3.0 on every arm (now 3.7-6.1); no step exceeds 2.5x previous-frame step except designated hits.
 - Smoothness: SPARC-like score <= 5 for every limb in conversational gestures (gR now 11.2); each gesture has >=1 detectable anticipation (opposite motion >= 3 deg) and overshoot 4-12% then settle.
 - Follow-through: wrist peak lags elbow peak by 1-3 frames, hand lags wrist by 1-3 frames (cross-correlation test); hair lags head by >= 2 frames.
 - Walk cycle: foot slide <= 1 px/frame during plant; stride cycle 24-32 frames; hands stay within 12 px of the pair anchor during hand-held walk for 5 s; pelvis bob 6-12 px.
 - Hand-hold/hug: contact distance between partner hand centres <= 6 px for >= 90% of hold frames; correct overlap order verified in render (no line crossing artifacts); hug has both arms wrapping with no limb passing through torso silhouette.
 - Hands: >=6 states with 3-frame cross-fades; grip hand attaches to object anchor with <=2 px error over 100 frames.
 - Lip sync: >=6 visemes, mouth change at least every 2-4 frames during speech, closed-mouth when audio below threshold (100% of silent frames), sync offset <= 1 frame.
 - Sitting: pelvis rests on seat height with <=2 px penetration; legs bend with knees, feet locked.
 - Visual QC: frame-by-frame review of 12 s clip shows no pop, pose snap, or disconnected arm; every shoulder lift deforms the sleeve/torso.
