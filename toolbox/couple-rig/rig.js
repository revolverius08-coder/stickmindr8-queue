// couple rig: traced sheet parts + 2-bone IK limbs drawn as ONE continuous tapered stroke. Units = sheet px.
(function (G) {
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const CH = {
  girl: {
    hair: '#2a2521', shirt: '#d58082', neck: [201, 349], hip: [197, 553], ground: 826,
    sh: { L: [151, 430], R: [244, 430] }, wr: { L: [119, 556], R: [275.5, 556] }, hipJ: { L: [187, 556], R: [222, 556] }, ank: { L: [152.5, 826], R: [231.5, 826] },
    armW: [16, 15], legW: [17, 16], handPivot: { L: [119, 556], R: [275.5, 556] }, shoePivot: { L: [153, 826], R: [231, 826] },
    eye: { L: [215, 226, 20, 39], R: [268, 222.5, 18, 37] }, mouth: [231, 282, 66], browW: 8, headC: [180, 215],
    brow: null,
  },
  boy: {
    hair: '#2b2a2a', shirt: '#263444', neck: [183, 337], hip: [177, 551], ground: 822,
    sh: { L: [120, 430], R: [233, 430] }, wr: { L: [94, 556], R: [260, 556] }, hipJ: { L: [165, 556], R: [206, 556] }, ank: { L: [122, 822], R: [215, 822] },
    armW: [17, 16], legW: [18, 17], handPivot: { L: [94, 556], R: [260, 556] }, shoePivot: { L: [122, 822], R: [215, 822] },
    eye: { L: [195.5, 202, 23, 42], R: [257, 196.5, 20, 41] }, mouth: [216, 263, 74], browW: 9, headC: [190, 190],
    brow: { L: [177.5, 169.5], R: [257, 160.5] },
  },
};
const P2 = {}; // Path2D cache
function paths(who) {
  if (P2[who]) return P2[who];
  const A = G.ASSETS[who], o = {};
  for (const k in A) { const p = A[k]; o[k] = { white: p.white && new Path2D(p.white), pink: p.pink && new Path2D(p.pink), hair: p.hair && new Path2D(p.hair), ink: new Path2D(p.ink), feats: (p.features || []).map(f => ({ bbox: f.bbox, c: f.c, path: new Path2D(f.d) })) }; }
  return (P2[who] = o);
}
function drawSprite(g, who, key, o = {}) {
  const c = CH[who], p = paths(who)[key];
  if (p.white) { g.fillStyle = '#fff'; g.fill(p.white); }
  if (p.pink) { g.fillStyle = c.shirt; g.fill(p.pink); }
  if (p.hair) { g.fillStyle = c.hair; g.fill(p.hair); }
  g.fillStyle = '#0b0b0b'; g.fill(p.ink);
}
// ---- math
const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
const len = a => Math.hypot(a[0], a[1]), rot = (a, r) => [a[0] * Math.cos(r) - a[1] * Math.sin(r), a[0] * Math.sin(r) + a[1] * Math.cos(r)];
function ik(S, W, a, b, bend, stretch = 0.04) {
  let d = len(sub(W, S)); const max = (a + b) * (1 + stretch);
  let dir = d > 1e-6 ? mul(sub(W, S), 1 / d) : [0, 1];
  if (d > max) { W = add(S, mul(dir, max)); d = max; }
  const sc = d > a + b ? d / (a + b) : 1; a *= sc; b *= sc;
  d = Math.max(d, Math.abs(a - b) + 1e-3);
  const cosA = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), ang = Math.acos(cosA) * bend;
  const E = add(S, mul(rot(dir, ang), a));
  return { S, E, W, a, b };
}
// path S->E->W with fillet at E, returns sampled centerline
function limbPts(S, E, W, R) {
  const u = sub(S, E), v = sub(W, E), lu = len(u), lv = len(v);
  const r = Math.min(R, lu * 0.48, lv * 0.48);
  const p0 = add(E, mul(u, r / lu)), p1 = add(E, mul(v, r / lv));
  const pts = [S];
  const N = 14;
  for (let i = 1; i < N; i++) { const t = i / N, a = 1 - t; pts.push([a * a * p0[0] + 2 * a * t * E[0] + t * t * p1[0], a * a * p0[1] + 2 * a * t * E[1] + t * t * p1[1]]); }
  pts.push(W);
  // resample S..p0 and p1..W with a couple of points for smooth width interpolation
  const out = [S, ...[0.33, 0.66].map(t => lerp2(S, p0, t)), p0, ...pts.slice(1, -1), p1, ...[0.33, 0.66].map(t => lerp2(p1, W, t)), W];
  return out;
}
const lerp2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
function strokeTapered(g, pts, w0, w1, col = '#0b0b0b') {
  // cumulative length for width
  let L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + len(sub(pts[i], pts[i - 1])));
  const tot = L[L.length - 1] || 1, left = [], right = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let t = sub(b, a); const lt = len(t) || 1; t = [t[0] / lt, t[1] / lt]; const n = [-t[1], t[0]];
    const w = lerp(w0, w1, L[i] / tot) / 2;
    left.push([p[0] + n[0] * w, p[1] + n[1] * w]); right.push([p[0] - n[0] * w, p[1] - n[1] * w]);
  }
  g.fillStyle = col; g.beginPath(); g.moveTo(...left[0]);
  for (let i = 1; i < left.length; i++) g.lineTo(...left[i]);
  for (let i = right.length - 1; i >= 0; i--) g.lineTo(...right[i]);
  g.closePath(); g.fill();
  g.beginPath(); g.arc(pts[0][0], pts[0][1], w0 / 2, 0, TAU); g.arc(pts[pts.length - 1][0], pts[pts.length - 1][1], w1 / 2, 0, TAU); g.fill();
}
// ---- face
const EXPR = {
  neutral: { eyeY: 1, eyeX: 1, eyeM: 0, brow: 0, tilt: 0, mouth: 0.35, open: 0, w: 1, tear: 0, heart: 0, browShow: 0 },
  happy: { eyeY: 1, eyeX: 1, eyeM: 1, brow: -7, tilt: 0, mouth: 0.9, open: 0.8, w: 1.15, tear: 0, heart: 0, browShow: 0 },
  surprised: { eyeY: 0.95, eyeX: 0.95, eyeM: 0, brow: -18, tilt: 0, mouth: 0, open: 0.65, w: 0.36, tear: 0, heart: 0, browShow: 1 },
  skeptic: { eyeY: 1, eyeX: 1, eyeM: 2, brow: 8, tilt: 0.08, mouth: -0.1, open: 0, w: 0.85, tear: 0, heart: 0, browShow: 1 },
  angry: { eyeY: 0.7, eyeX: 0.95, eyeM: 0, brow: 6, tilt: 0.6, mouth: -0.6, open: 0.85, w: 1.0, tear: 0, heart: 0, browShow: 1 },
  sad: { eyeY: 0.95, eyeX: 1, eyeM: 0, brow: -6, tilt: -0.5, mouth: -0.9, open: 0, w: 0.7, tear: 0, heart: 0, browShow: 1 },
  cry: { eyeY: 0.9, eyeX: 1, eyeM: 0, brow: -6, tilt: -0.55, mouth: -0.9, open: 0, w: 0.75, tear: 1, heart: 0, browShow: 1 },
  love: { eyeY: 1, eyeX: 1, eyeM: 0, brow: 0, tilt: 0, mouth: 0.6, open: 0, w: 1, tear: 0, heart: 1, browShow: 0 },
};
function exprParams(name, name2, k) { const a = EXPR[name] || EXPR.neutral, b = EXPR[name2 || name] || a, o = {}; for (const key in a) o[key] = lerp(a[key], b[key], k || 0); return o; }
function drawFace(g, who, h, ex) {
  const c = CH[who], P = paths(who).head_front, yaw = h.yaw || 0, look = h.look || [0, 0];
  const dx = yaw * 24 + look[0] * 5, dy = (h.pitch || 0) * 10 + look[1] * 4, squeeze = 1 - Math.abs(yaw) * 0.18;
  const blink = h.blink || 0, ink = '#0b0b0b';
  g.save(); g.fillStyle = ink; g.strokeStyle = ink; g.lineCap = 'round'; g.lineJoin = 'round';
  const [hcx] = c.headC;
  // eyes (traced shapes, transformed)
  const fe = P.feats.filter(f => f.bbox[3] - f.bbox[1] > 30 && f.bbox[2] - f.bbox[0] < 30).sort((p, q) => p.c[0] - q.c[0]);
  const fm = P.feats.find(f => f.bbox[2] - f.bbox[0] > 50 && f.c[1] > 240);
  for (const [i, s] of ['L', 'R'].entries()) {
    const f = fe[i], [x, y, w, hh] = [f.c[0], f.c[1], f.bbox[2] - f.bbox[0], f.bbox[3] - f.bbox[1]]; const near = (s === 'L') === (yaw > 0) ? 1 : 1 - Math.abs(yaw) * 0.25;
    const ey = Math.max(0.06, ex.eyeY * (1 - blink)), cx = x + dx * (1 + (x - hcx) / 250), cy = y + dy;
    if (ex.heart > 0.5) { heart(g, cx, cy + 4, w * 2.3, '#e8262f'); continue; }
    if (ex.eyeM > 0.5 && ex.eyeM < 1.5) { const k = Math.min(1, ex.eyeM - 0.5) ; g.save(); g.lineWidth = 8; g.beginPath(); const ew = w * 0.62 * squeeze * near, bl = 1 - blink * 0.5; g.moveTo(cx - ew, cy + 7); g.quadraticCurveTo(cx, cy - 26 * bl, cx + ew, cy + 7); g.stroke(); g.restore(); }
    else if (ex.eyeM >= 1.5) { g.save(); g.beginPath(); g.rect(cx - 40, cy - hh * 0.05 * 0, 80, 80); g.clip(); g.translate(cx, cy + hh * 0.12); g.scale(ex.eyeX * squeeze * near * 1.05, 0.62 * (1 - blink)); g.translate(-x, -y); g.fill(f.path); g.restore(); g.save(); g.lineWidth = 7; g.beginPath(); g.moveTo(cx - w * 0.75, cy - 1); g.lineTo(cx + w * 0.75, cy - 1); g.stroke(); g.restore(); }
    else { g.save(); g.translate(cx, cy); g.scale(ex.eyeX * squeeze * near, ey); g.translate(-x, -y); g.fill(f.path); g.restore(); }
    if (ex.tear > 0 && s === 'L') tear(g, cx - 2, cy + hh / 2 * ey + 6 + (h.tearT || 0) * 40, 9);
  }
  // brows
  if (c.brow) { // boy: traced brows with transform
    const bs = P.feats.filter(f => f.bbox[3] - f.bbox[1] < 30 && f.bbox[2] - f.bbox[0] > 35 && f.c[1] < 190);
    bs.forEach((pb, i) => { const s = pb.c[0] < hcx + 5 ? 'L' : 'R'; const cx = pb.c[0], cy = pb.c[1];
      g.save(); g.translate(cx + dx * (1 + (cx - hcx) / 250), cy + dy + ex.brow * 0.9); g.rotate(ex.tilt * (s === 'L' ? 1 : -1) * 0.9 + (ex.browShow && ex.tilt === 0 ? -0.0 : 0)); g.translate(-cx, -cy); g.fill(pb.path); g.restore(); });
  } else if (ex.browShow > 0.5) for (const s of ['L', 'R']) {
    const [x, y] = c.eye[s]; const side = s === 'L' ? -1 : 1;
    const bx = x + dx * (1 + (x - hcx) / 250), by = y + dy - (c.eye[s][3] / 2) - 22 + ex.brow;
    const tilt = ex.tilt * side * -1 * 0.9, rl = 25;
    g.lineWidth = c.browW; g.beginPath();
    g.moveTo(bx - rl * Math.cos(tilt), by - rl * Math.sin(tilt)); g.quadraticCurveTo(bx, by - 8, bx + rl * Math.cos(tilt), by + rl * Math.sin(tilt)); g.stroke();
  }
  // mouth
  const [mx0, my0, mw0] = c.mouth, mx = mx0 + dx * 1.1, my = my0 + dy, mw = mw0 * ex.w * (1 + (h.talk || 0) * 0.05);
  const open = clamp(ex.open + (h.talk || 0), 0, 1);
  g.lineWidth = 7;
  if (open > 0.12) {
    const oh = 8 + open * 30, e = my - 3 - 4.3 * ex.mouth, cc = my + 6 + 21.4 * ex.mouth;
    g.beginPath(); g.moveTo(mx - mw / 2, e);
    g.quadraticCurveTo(mx, cc + oh * 1.4, mx + mw / 2, e);
    g.quadraticCurveTo(mx, e - 7 + (ex.mouth < 0 ? -oh * 0.35 : 0), mx - mw / 2, e); g.closePath(); g.fill();
  } else if (Math.abs(ex.mouth - 0.35) < 0.02 && Math.abs(ex.w - 1) < 0.02 && fm) {
    g.save(); g.translate(mx, my); g.scale(1, 1); g.translate(-mx0, -my0); g.fill(fm.path); g.restore();
  } else {
    const e = my - 3 - 4.3 * ex.mouth, cc = my + 6 + 21.4 * ex.mouth;
    g.beginPath(); g.moveTo(mx - mw / 2, e); g.quadraticCurveTo(mx, cc, mx + mw / 2, e); g.stroke();
  }
  g.restore();
}
function heart(g, x, y, s, col) { g.save(); g.fillStyle = col; g.translate(x, y); g.scale(s / 30, s / 30); g.beginPath(); g.moveTo(0, 12); g.bezierCurveTo(-26, -6, -14, -24, 0, -10); g.bezierCurveTo(14, -24, 26, -6, 0, 12); g.fill(); g.restore(); }
function tear(g, x, y, r) { g.save(); g.fillStyle = '#58b4f0'; g.strokeStyle = '#0b0b0b'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y - r * 1.8); g.quadraticCurveTo(x + r * 1.1, y, x, y + r); g.quadraticCurveTo(x - r * 1.1, y, x, y - r * 1.8); g.fill(); g.stroke(); g.restore(); }


// ---- pose + draw
function restPose() { return { dx: 0, dy: 0, lean: 0, breathe: 0, head: { rot: 0, yaw: 0, pitch: 0, look: [0, 0], blink: 0, talk: 0, expr: 'neutral', expr2: null, k: 0 }, L: null, R: null, legL: null, legR: null, handL: { rot: 0 }, handR: { rot: 0 }, footL: { rot: 0 }, footR: { rot: 0 }, bendArm: [1, 1], bendLeg: [1, 1], armFront: [false, false] }; }
function rotAbout(p, c, r) { return add(c, rot(sub(p, c), r)); }
function draw(g, who, pose) {
  const c = CH[who], pz = Object.assign(restPose(), pose); pz.head = Object.assign(restPose().head, pose.head || {});
  const hipW = add(c.hip, [pz.dx, pz.dy]);
  const T = p => add(hipW, rot(sub(p, c.hip), pz.lean)); // torso-local rest point -> world
  const sx = 1 + pz.breathe * 0.012, sy = 1 + pz.breathe * 0.02;
  // legs (ik) — legs hang from the pelvis (moves with dx,dy, not lean)
  const legs = {};
  for (const s of ['L', 'R']) {
    const H = add(c.hipJ[s], [pz.dx, pz.hipDy || 0]); const A = pz['leg' + s] || c.ank[s];
    const rest = len(sub(c.ank[s], c.hipJ[s])); legs[s] = ik(H, A, rest / 2, rest / 2, pz.bendLeg[s === 'L' ? 0 : 1] * (s === 'L' ? 1 : -1), 0.02);
  }
  // arms
  const arms = {};
  for (const s of ['L', 'R']) {
    const S = T(add(c.sh[s], [0, -(pz.shr || 0)])), restW = c.wr[s], Lr = len(sub(restW, c.sh[s]));
    let W;
    if (pz.armSpec && pz.armSpec[s]) { const [ang, reach] = pz.armSpec[s], out = s === 'L' ? -1 : 1, a = ang * Math.PI / 180; const off = (pz.armOff && pz.armOff[s]) || [0, 0];
      W = [S[0] + out * Math.sin(a) * Lr * reach + off[0], S[1] + Math.cos(a) * Lr * reach + off[1]]; }
    else W = pz[s] || add(restW, [pz.dx, pz.dy]);
    arms[s] = ik(S, W, Lr / 2, Lr / 2, pz.bendArm[s === "L" ? 0 : 1] * (s === "L" ? 1 : -1), 0.015);
  }
  const drawLeg = s => { const l = legs[s], pts = limbPts(l.S, l.E, l.W, 34); const sp = c.shoePivot[s]; g.save(); g.translate(l.W[0], l.W[1]); g.rotate(pz['foot' + s].rot || 0); g.translate(-sp[0], -sp[1]); drawSprite(g, who, 'shoe_' + s); g.restore(); strokeTapered(g, pts, c.legW[0], c.legW[1]); };
  const drawHand = s => { const a = arms[s];
    const ang = Math.atan2(a.W[1] - a.E[1], a.W[0] - a.E[0]), restAng = Math.atan2(c.wr[s][1] - c.sh[s][1], c.wr[s][0] - c.sh[s][0]);
    g.save(); g.translate(a.W[0], a.W[1]); g.rotate(ang - restAng + (pz['hand' + s].rot || 0)); const hp = c.handPivot[s]; g.translate(-hp[0], -hp[1]); drawSprite(g, who, 'hand_' + s); g.restore(); };
  const drawStroke = (s, skip) => { const a = arms[s]; let pts = limbPts(a.S, a.E, a.W, 26);
    if (skip) { let acc = 0, i = 1; while (i < pts.length - 1 && acc < skip) { acc += len(sub(pts[i], pts[i - 1])); i++; } pts = pts.slice(i - 1); }
    strokeTapered(g, pts, c.armW[0], c.armW[1]); };
  g.save();
  drawLeg('R'); drawLeg('L');
  for (const s of ['L', 'R']) if (!pz.armFront[s === 'L' ? 0 : 1]) drawStroke(s, 0);
  g.save(); g.translate(hipW[0], hipW[1]); g.rotate(pz.lean); g.scale(sx, sy); g.translate(-c.hip[0], -c.hip[1]); drawSprite(g, who, 'torso'); g.restore();
  const nk = T(c.neck); g.save(); g.translate(nk[0], nk[1]); g.rotate(pz.lean + pz.head.rot); g.translate(-c.neck[0], -c.neck[1] + (pz.head.bob || 0));
  drawSprite(g, who, 'head_front'); drawFace(g, who, pz.head, exprParams(pz.head.expr, pz.head.expr2, pz.head.k)); g.restore();
  for (const s of ['L', 'R']) if (pz.armFront[s === 'L' ? 0 : 1]) drawStroke(s, 30);
  for (const s of ['L', 'R']) drawHand(s);
  g.restore();
  return { arms, legs, hip: hipW };
}

CH.girl.S = { head: { k: 2.35, anchor: [836, 146], mouth: [866, 127, 9], eye: [870.5, 107] }, torso: { k: 2.9, top: [840, 150], bot: [840, 215] }, shoe: { k: 2.3, pivot: [833, 298] }, legLen: 272, shLen: 130 };
CH.boy.S = { head: { k: 2.9, anchor: [840, 148], mouth: [860, 131, 9], eye: [863, 110] }, torso: { k: 2.8, top: [832, 151], bot: [832, 219] }, shoe: { k: 2.3, pivot: [831, 298] }, legLen: 268, shLen: 126 };
// side view. local frame: origin = ground point under pelvis, y down is +, dir=+1 faces right.
// pz: {dir, hipDy (pelvis drop, +down), lean, head:{rot,blink,talk}, ankle:{n:[x,y],f:[x,y]} (local coords, near/far), foot:{n,f rot}, arm:{n:[ang,reach], f:[ang,reach]} ang: 0 down, + forward}
function drawSide(g, who, pz) {
  const c = CH[who], S = c.S, d = pz.dir || 1; pz = Object.assign({ hipDy: 0, lean: 0, head: {}, ankle: {}, foot: {}, arm: { n: [6, 1.004], f: [-6, 1.004] }, bendLeg: 1, bendArm: 1, armW: 1 }, pz);
  const hip = [0, -(S.legLen - pz.hipDy)], paths_ = paths(who);
  const hd = Object.assign({ rot: 0, blink: 0, talk: 0, expr: 'neutral' }, pz.head);
  g.save(); g.scale(d, 1);
  const tk = S.torso.k, tH = (S.torso.bot[1] - S.torso.top[1]) * tk;
  const torsoPt = (p) => { const q = [(p[0] - S.torso.bot[0]) * tk, (p[1] - S.torso.bot[1]) * tk]; return add(hip, rot(q, pz.lean)); };
  const neck = add(hip, rot([0, -tH + 6], pz.lean));
  const shoulder = add(hip, rot([0, -tH + 44], pz.lean));
  const knee = pz.bendLeg;
  const legs = {};
  for (const k of ['f', 'n']) {
    const A = pz.ankle[k] || [0, 0]; legs[k] = ik(add(hip, [0, 0]), A, S.legLen / 2, S.legLen / 2, -knee, 0.012);
  }
  const arms = {};
  for (const k of ['f', 'n']) { const [ang, reach] = pz.arm[k], a = ang * Math.PI / 180, L = S.shLen;
    arms[k] = ik(shoulder, [shoulder[0] + Math.sin(a) * L * reach, shoulder[1] + Math.cos(a) * L * reach], L / 2, L / 2, pz.bendArm, 0.015); }
  const drawFoot = k => { const l = legs[k]; g.save(); g.translate(l.W[0], l.W[1]); g.rotate(pz.foot[k] || 0); g.scale(S.shoe.k, S.shoe.k); g.translate(-S.shoe.pivot[0], -S.shoe.pivot[1]); drawSprite(g, who, 'shoe_side'); g.restore(); strokeTapered(g, limbPts(l.S, l.E, l.W, 34), c.legW[0], c.legW[1]); };
  const drawArmS = k => { const a = arms[k]; strokeTapered(g, limbPts(a.S, a.E, a.W, 24), c.armW[0], c.armW[1]);
    g.save(); g.translate(a.W[0], a.W[1]); const ang = Math.atan2(a.W[1] - a.E[1], a.W[0] - a.E[0]); g.rotate(ang - Math.PI / 2); g.scale(0.92, 0.92); const hp = c.handPivot.L; g.translate(-hp[0], -hp[1]); drawSprite(g, who, 'hand_L'); g.restore(); };
  // far limbs first
  drawFoot('f'); drawArmS('f');
  drawFoot('n');
  g.save(); g.translate(hip[0], hip[1]); g.rotate(pz.lean); g.scale(tk, tk); g.translate(-S.torso.bot[0], -S.torso.bot[1]); drawSprite(g, who, 'torso_side'); g.restore();
  // head
  const hk = S.head.k; g.save(); g.translate(neck[0], neck[1]); g.rotate(pz.lean + hd.rot); g.scale(hk, hk); g.translate(-S.head.anchor[0], -S.head.anchor[1]); drawSprite(g, who, 'head_side');
  const P = paths_.head_side, ex = exprParams(hd.expr);
  g.fillStyle = '#0b0b0b'; g.strokeStyle = '#0b0b0b'; g.lineCap = 'round';
  // eye: traced
  const ef = P.feats[0]; if (ef) { g.save(); g.translate(S.head.eye[0], S.head.eye[1]); g.scale(1, Math.max(0.08, 1 - hd.blink)); g.translate(-S.head.eye[0], -S.head.eye[1]); g.fill(ef.path); g.restore(); }
  const [mx, my, mw] = S.head.mouth, tk2 = hd.talk || 0;
  g.lineWidth = 2.6; g.beginPath();
  if (tk2 > 0.12) { const o = 2 + tk2 * 5; g.moveTo(mx - mw * .3, my - 1); g.quadraticCurveTo(mx, my + o * 1.7, mx + mw * .9, my - 1); g.closePath(); g.fill(); }
  else { g.moveTo(mx - mw * .1, my); g.quadraticCurveTo(mx + mw * .4, my + 2.4 + ex.mouth * 2, mx + mw, my - 1.2); g.stroke(); }
  g.restore();
  drawArmS('n');
  g.restore();
  return { legs, arms, hip, d };
}

G.Couple = { drawSide,  CH, draw, restPose, ik, EXPR, clamp, lerp, add, sub, mul, rot, len };
})(typeof window !== 'undefined' ? window : globalThis);
