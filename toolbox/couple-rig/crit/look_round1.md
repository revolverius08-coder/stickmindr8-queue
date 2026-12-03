LOOK CRITIC ROUND 1 (looked at both sheets, rest/expression compares, gestures, wave strip; did not read code)
CATEGORY            SCORE
Rest figure         5/10  (silhouette/colours close, line weight + limbs + hair finish off)
Expressions         4/10  (right idea, weaker/smaller than every ref except neutral)
Posed consistency   4/10  (arm stroke thin, specks, seams)
Missing material    1/10  (no turnaround views, 0 of 14 poses, no ground shadow)
OVERALL: 4/10

DEFECTS (priority order)
1. Limb weight (rest + posed). Ref arms/legs are one heavy uniform stroke (~ the head-outline weight), parallel, legs nearly touching and straight. Mine are thinner, tapered and the legs bow outward (knees wider than hips). Fix: redraw limbs as constant-width capsules (lineWidth = ref measured ~1.6x current), legs hip-gap ~ref, no taper, and re-measure from the sheet bbox.
2. Posed arms (wave, handshake): the raised arm is a thin hairline, far thinner than the rest arm, with the hand as a different-weight blob. Looks like another character. Fix: one arm renderer for rest and posed, same lineWidth, round caps; rest-pose arm should be the same two-segment path, just rotated.
3. Stray specks: small black triangles beside the raised arm (t=3.2/3.6, wave strip, handshake, reach frames) at the sleeve/shoulder. Sleeve-stub artifacts. Fix: find the sleeve stub/shoulder cap part drawn separately and clip or remove it; draw the sleeve after the arm so it covers the join.
4. Shirt hem/sleeves. Mine has a thick dark wedge/step where arms meet the shirt hem (girl: both sides at hem; boy: small tick marks at hem corners). Ref: shirt is a clean trapezoid, sleeve outline continuous with body, arm exits from under the sleeve. Boy shirt is also shorter/boxier and the sleeve outline thinner. Fix: single closed shirt path with uniform stroke; arms drawn behind it; trace the hem corners again.
5. Shoes. Ref shoes are bigger, wider, flat soles with a heavy outline and a grey ellipse ground shadow under each figure. Mine are smaller/rounder and no shadow. Fix: scale shoes ~1.2x, flatten the sole, add the grey contact ellipse (it is part of the front figure).
6. Hair finish. Girl hair has a visible grainy/noisy texture and lighter brown-grey fill; ref is near-black (#2a2420 flat) with smooth ink edges and distinct highlight swoosh strands, thicker outer outline on ponytail. Boy hair is dark grey (#222) not pure black, spike edges are rougher, ear tuft and fringe spikes simplified. Fix: smooth the traced polygons (Chaikin/bezier fit), flatten the fill, restore highlight strands as separate shapes, boy to #111.
7. Head/face rest. Ref face shows slightly larger eyes, thicker eyebrow on boy, smile curve a bit wider; my head reads slightly smaller relative to the body. Check head diameter and eye size against sheet; boy brow stroke needs ~1.3x.
8. Expressions (vs ref):
 - Happy: mouth open far smaller; ref D-shaped mouth about 2x wide, eyes are thick arcs with upper-lid cheek line.
 - Surprised: mine is a tiny dot/teardrop; ref is a visible oval O with raised brows.
 - Annoyed(4th): ref has slanted heavy brows over half-closed eyes; mine just flat lid line.
 - Angry/shouting: mine is a small wedge; ref is a big open shouting mouth with teeth edge and strongly angled brows.
 - Worried(6th): ref has raised inner-brow worry brows; mine nearly neutral frown.
 - Crying: ref has two large blue tears plus worry brows; mine one small drop.
 - Hearts: row cropped by a black rectangle (render bug at right edge); hearts must be big red ones that replace the pupils, with a soft smile.
9. Neck/collar: neck joins collar with a small white notch; ref neck is a clean thin stick into the collar. Minor.
10. Outline consistency: different strokes between parts (hair edge, shirt, limbs) read as pieces; unify one outline weight and round joins.
11. Missing, needed by rig: 6 turnaround views (front-ish, 3/4 L, profile, back 3/4, back, profile R), 14 poses per sheet (arms-crossed, shrug, chin hand, pointing, arms wide, phone-in-hand wave, hands-on-head with stress lines, sitting on chair, sitting on floor, in bed, lounging, laptop, phone, hug with heart), props (chair, bed, laptop, phone). Fix: build side/back head parts + torso variants, mirrored limbs, then pose presets as joint-angle data.

TO EARN 10/10
- Overlay of my render on the sheet front figure shows no outline offset larger than a few px for head, hair, shirt, limbs, hands, shoes, shadow.
- Same stroke weight for every limb and outline in rest AND every posed frame; no specks, wedges or seams at wrist, ankle, sleeve, hem.
- All 8 expressions per character match the ref (mouth shape/size, brows, tears, heart eyes), no cropping bugs, mouth plain black.
- Hair is smooth near-black ink with highlight strands, scrunchie exact.
- Turnaround views and all 14 poses exist, with props, and look the same as the front figure.
