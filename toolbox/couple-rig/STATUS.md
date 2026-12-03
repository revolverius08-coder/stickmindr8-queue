# Couple rig (girl + boy), status 2026-12-03

Pipeline: sheets -> `build_assets.py` (potrace, per-part vectors: head, torso, hands, shoes, side head/torso/shoe) -> `rig.js` (Couple.draw front rig: 2-bone IK, one tapered stroke per limb, traced mitten hands/shoes, procedural expressions; Couple.drawSide: first side-view/walk) -> `harness.html` + `rend.mjs` (headless frames) -> `metrics.py` (limb length variance, wrist step, jerk).

## Critic scores, round 1 (adversarial subagents)
- Look critic: 4/10. Rest figure 5, expressions 4, posed consistency 4, missing material 1 (turnarounds, 14 poses, ground shadow).
- Rig critic: 4/10. Blockers: only front view; no walk/sit/hug; hand-hold not a real constraint; one mitten (needs 6 states); wave drives wrist offset not forearm; shrug does not deform torso; flat smoothstep timing (no anticipation/overshoot); no hair secondary motion; talk is a sine (needs visemes).
- Research critic: pending (report in crit/REPORT.md).
Note: critic claim "limbs thinner than sheet" was measured and is wrong (arm 16 px, leg 16-17 px, same as sheet); legs bowed 6 px because pelvis bob moved the hip (fixed: legs use hipDy only).

## Done
- Front rig matches sheet silhouette/colours; limb length variance 0.4 %; elbow-flip handled by straightening in transition.
- Side heads/torso/shoes traced; walk generator with ground-locked feet exists (anim_side.js) but side torso looks like a thin ribbon (low-res source), needs redrawn side body.

## Next (in order)
1. Redraw side/3-4/back body parts procedurally in sheet style (sheet turnarounds are only ~260 px tall); add ground shadow ellipse; smooth hair polygons, near-black fill.
2. Expressions to match 8 reference faces (bigger happy D mouth, oval surprised, heavy angled brows, two tears, large hearts, plain black mouth).
3. Hand states (fist/open/point/palm/clasp) with cross-fade; hand-pair constraint for hold/hug; draw-order layers.
4. Walk/sit/hug/turn polish, anticipation/overshoot easing, hair spring, visemes.
5. Re-run look + rig critics (pass criteria in crit/rig_round1.md and look_round1.md) until both give 10/10, then show the user.
