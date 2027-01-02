/* Character Roll - 3D mannequin pose engine.
   No dependencies. Used by pose3d.html and admin.html. */
(function (global) {
  'use strict';
  const DEG = Math.PI / 180;
  const TAU = Math.PI * 2;
  const DEFAULT_CAMERA = {yaw: 0.55, pitch: 0.14, distance: 3.5};
  const MAX_DUMMIES = 8;
  const MIN_DISTANCE = 1.2;
  const MAX_DISTANCE = 14;

  // Joint hierarchy. Units are metres, Y is up and +Z is the model's front.
  const JOINT_DEFS = [
    {id: 'pelvis', name: 'Hips', parent: null, offset: [0, 0.98, 0], radius: 0.13, group: 'body', selectable: true},
    {id: 'spine', name: 'Lower back', parent: 'pelvis', offset: [0, 0.15, 0], radius: 0.115, group: 'body', selectable: true},
    {id: 'chest', name: 'Chest', parent: 'spine', offset: [0, 0.2, 0], radius: 0.15, group: 'body', selectable: true},
    {id: 'neck', name: 'Neck', parent: 'chest', offset: [0, 0.15, 0], radius: 0.058, group: 'body', selectable: true},
    {id: 'head', name: 'Head', parent: 'neck', offset: [0, 0.14, 0], radius: 0.132, group: 'body', selectable: true},
    {id: 'shoulderL', name: 'Left shoulder', parent: 'chest', offset: [-0.215, 0.09, 0], radius: 0.068, group: 'left', selectable: true},
    {id: 'elbowL', name: 'Left elbow', parent: 'shoulderL', offset: [0, -0.28, 0], radius: 0.052, group: 'left', selectable: true},
    {id: 'wristL', name: 'Left wrist', parent: 'elbowL', offset: [0, -0.26, 0], radius: 0.042, group: 'left', selectable: true},
    {id: 'handL', name: 'Left hand', parent: 'wristL', offset: [0, -0.1, 0], radius: 0.038, group: 'left', selectable: false},
    {id: 'shoulderR', name: 'Right shoulder', parent: 'chest', offset: [0.215, 0.09, 0], radius: 0.068, group: 'right', selectable: true},
    {id: 'elbowR', name: 'Right elbow', parent: 'shoulderR', offset: [0, -0.28, 0], radius: 0.052, group: 'right', selectable: true},
    {id: 'wristR', name: 'Right wrist', parent: 'elbowR', offset: [0, -0.26, 0], radius: 0.042, group: 'right', selectable: true},
    {id: 'handR', name: 'Right hand', parent: 'wristR', offset: [0, -0.1, 0], radius: 0.038, group: 'right', selectable: false},
    {id: 'hipL', name: 'Left hip', parent: 'pelvis', offset: [-0.11, -0.05, 0], radius: 0.085, group: 'left', selectable: true},
    {id: 'kneeL', name: 'Left knee', parent: 'hipL', offset: [0, -0.45, 0], radius: 0.063, group: 'left', selectable: true},
    {id: 'ankleL', name: 'Left ankle', parent: 'kneeL', offset: [0, -0.405, 0], radius: 0.048, group: 'left', selectable: true},
    {id: 'toeL', name: 'Left foot', parent: 'ankleL', offset: [0, -0.035, 0.15], radius: 0.036, group: 'left', selectable: false},
    {id: 'hipR', name: 'Right hip', parent: 'pelvis', offset: [0.11, -0.05, 0], radius: 0.085, group: 'right', selectable: true},
    {id: 'kneeR', name: 'Right knee', parent: 'hipR', offset: [0, -0.45, 0], radius: 0.063, group: 'right', selectable: true},
    {id: 'ankleR', name: 'Right ankle', parent: 'kneeR', offset: [0, -0.405, 0], radius: 0.048, group: 'right', selectable: true},
    {id: 'toeR', name: 'Right foot', parent: 'ankleR', offset: [0, -0.035, 0.15], radius: 0.036, group: 'right', selectable: false}
  ];

  const BONES = [
    {a: 'pelvis', b: 'spine', r1: 0.13, r2: 0.115, group: 'body'},
    {a: 'spine', b: 'chest', r1: 0.115, r2: 0.15, group: 'body'},
    {a: 'chest', b: 'neck', r1: 0.14, r2: 0.058, group: 'body'},
    {a: 'neck', b: 'head', r1: 0.055, r2: 0.075, group: 'body'},
    {a: 'chest', b: 'shoulderL', r1: 0.08, r2: 0.068, group: 'left'},
    {a: 'shoulderL', b: 'elbowL', r1: 0.064, r2: 0.052, group: 'left'},
    {a: 'elbowL', b: 'wristL', r1: 0.05, r2: 0.04, group: 'left'},
    {a: 'wristL', b: 'handL', r1: 0.04, r2: 0.032, group: 'left'},
    {a: 'chest', b: 'shoulderR', r1: 0.08, r2: 0.068, group: 'right'},
    {a: 'shoulderR', b: 'elbowR', r1: 0.064, r2: 0.052, group: 'right'},
    {a: 'elbowR', b: 'wristR', r1: 0.05, r2: 0.04, group: 'right'},
    {a: 'wristR', b: 'handR', r1: 0.04, r2: 0.032, group: 'right'},
    {a: 'pelvis', b: 'hipL', r1: 0.105, r2: 0.085, group: 'left'},
    {a: 'hipL', b: 'kneeL', r1: 0.085, r2: 0.06, group: 'left'},
    {a: 'kneeL', b: 'ankleL', r1: 0.06, r2: 0.047, group: 'left'},
    {a: 'ankleL', b: 'toeL', r1: 0.048, r2: 0.036, group: 'left'},
    {a: 'pelvis', b: 'hipR', r1: 0.105, r2: 0.085, group: 'right'},
    {a: 'hipR', b: 'kneeR', r1: 0.085, r2: 0.06, group: 'right'},
    {a: 'kneeR', b: 'ankleR', r1: 0.06, r2: 0.047, group: 'right'},
    {a: 'ankleR', b: 'toeR', r1: 0.048, r2: 0.036, group: 'right'}
  ];

  const SPHERES = [
    {j: 'neck', r: 0.055, group: 'body'},
    {j: 'head', r: 0.132, group: 'body'},
    {j: 'shoulderL', r: 0.068, group: 'left'}, {j: 'elbowL', r: 0.052, group: 'left'},
    {j: 'wristL', r: 0.042, group: 'left'}, {j: 'handL', r: 0.038, group: 'left'},
    {j: 'shoulderR', r: 0.068, group: 'right'}, {j: 'elbowR', r: 0.052, group: 'right'},
    {j: 'wristR', r: 0.042, group: 'right'}, {j: 'handR', r: 0.038, group: 'right'},
    {j: 'hipL', r: 0.084, group: 'left'}, {j: 'kneeL', r: 0.063, group: 'left'},
    {j: 'ankleL', r: 0.048, group: 'left'}, {j: 'toeL', r: 0.036, group: 'left'},
    {j: 'hipR', r: 0.084, group: 'right'}, {j: 'kneeR', r: 0.063, group: 'right'},
    {j: 'ankleR', r: 0.048, group: 'right'}, {j: 'toeR', r: 0.036, group: 'right'}
  ];

  // Each dummy gets one smooth clay color. Dummy A uses the studio blue
  // from the reference sculpt. The others use clear, separate hues so a
  // group pose stays easy to read.
  const DUMMY_THEMES = [
    {name: 'Studio Blue', body: {hi: '#b7d8fb', base: '#5b9ce2', lo: '#2b5d95'}, left: {hi: '#b7d8fb', base: '#5b9ce2', lo: '#2b5d95'}, right: {hi: '#b7d8fb', base: '#5b9ce2', lo: '#2b5d95'}},
    {name: 'Coral', body: {hi: '#ffd0bf', base: '#ef8264', lo: '#7a3525'}, left: {hi: '#ffd0bf', base: '#ef8264', lo: '#7a3525'}, right: {hi: '#ffd0bf', base: '#ef8264', lo: '#7a3525'}},
    {name: 'Mint', body: {hi: '#c9f7e6', base: '#54c5a3', lo: '#1f5e4c'}, left: {hi: '#c9f7e6', base: '#54c5a3', lo: '#1f5e4c'}, right: {hi: '#c9f7e6', base: '#54c5a3', lo: '#1f5e4c'}},
    {name: 'Violet', body: {hi: '#d9cbff', base: '#9879ea', lo: '#44307f'}, left: {hi: '#d9cbff', base: '#9879ea', lo: '#44307f'}, right: {hi: '#d9cbff', base: '#9879ea', lo: '#44307f'}},
    {name: 'Amber', body: {hi: '#ffe6ae', base: '#eab34f', lo: '#7c5514'}, left: {hi: '#ffe6ae', base: '#eab34f', lo: '#7c5514'}, right: {hi: '#ffe6ae', base: '#eab34f', lo: '#7c5514'}},
    {name: 'Rose', body: {hi: '#ffd4e4', base: '#e574a0', lo: '#7a2b4a'}, left: {hi: '#ffd4e4', base: '#e574a0', lo: '#7a2b4a'}, right: {hi: '#ffd4e4', base: '#e574a0', lo: '#7a2b4a'}},
    {name: 'Lime', body: {hi: '#dcf5c0', base: '#8ec65c', lo: '#3f6121'}, left: {hi: '#dcf5c0', base: '#8ec65c', lo: '#3f6121'}, right: {hi: '#dcf5c0', base: '#8ec65c', lo: '#3f6121'}},
    {name: 'Cyan', body: {hi: '#c3f1f9', base: '#45bdd2', lo: '#185563'}, left: {hi: '#c3f1f9', base: '#45bdd2', lo: '#185563'}, right: {hi: '#c3f1f9', base: '#45bdd2', lo: '#185563'}}
  ];

  const PRESET_DEFS = {
    neutral: {},
    wave: {
      shoulderR: [0, 0, 155], elbowR: [0, 0, 85], wristR: [0, 0, -25],
      shoulderL: [-6, 0, -14], elbowL: [-10, 0, 0],
      head: [0, 12, -5], chest: [0, 8, 2], pelvis: [0, 0, -2],
      hipR: [0, 0, 6], hipL: [0, 0, -4]
    },
    run: {
      pelvis: [10, 0, 0], spine: [6, 0, 0], chest: [4, 0, 0], head: [-12, 0, 0],
      shoulderL: [38, 0, -8], elbowL: [-95, 0, 0],
      shoulderR: [-48, 0, 8], elbowR: [-90, 0, 0],
      hipL: [-42, 0, -3], kneeL: [78, 0, 0], ankleL: [-18, 0, 0],
      hipR: [28, 0, 3], kneeR: [40, 0, 0], ankleR: [25, 0, 0]
    },
    cheer: {
      shoulderL: [0, 0, -150], elbowL: [0, 0, -25],
      shoulderR: [0, 0, 150], elbowR: [0, 0, 25],
      head: [-8, 0, 0], chest: [-4, 0, 0],
      hipL: [0, 0, -5], hipR: [0, 0, 5]
    },
    bow: {
      pelvis: [28, 0, 0], spine: [18, 0, 0], chest: [14, 0, 0], neck: [8, 0, 0], head: [-18, 0, 0],
      shoulderL: [-30, 0, -10], elbowL: [-15, 0, 0],
      shoulderR: [-30, 0, 10], elbowR: [-15, 0, 0],
      hipL: [-15, 0, 0], kneeL: [22, 0, 0], hipR: [-15, 0, 0], kneeR: [22, 0, 0],
      ankleL: [-7, 0, 0], ankleR: [-7, 0, 0]
    },
    kick: {
      pelvis: [-8, 0, 0], spine: [-4, 0, 0], chest: [-2, 0, 0], head: [8, 0, 0],
      hipR: [-72, 0, 4], kneeR: [15, 0, 0], ankleR: [-12, 0, 0],
      hipL: [6, 0, -3], kneeL: [8, 0, 0],
      shoulderL: [10, 0, -35], elbowL: [0, 0, -25],
      shoulderR: [0, 0, 35], elbowR: [-35, 0, 0]
    },
    dance: {
      pelvis: [0, 18, -8], spine: [0, 8, 6], chest: [0, 10, 6], head: [0, -18, -6],
      shoulderL: [0, 0, -70], elbowL: [0, 0, 80],
      shoulderR: [-25, 0, 55], elbowR: [-70, 0, 0],
      hipL: [-10, 0, -14], kneeL: [22, 0, 0], ankleL: [-10, 0, 0],
      hipR: [10, 0, 8], kneeR: [18, 0, 0]
    },
    point: {
      chest: [0, -8, 0], head: [0, -6, 0],
      shoulderR: [-86, 0, 8], elbowR: [-6, 0, 8],
      shoulderL: [0, 0, -32], elbowL: [0, 0, 92],
      hipL: [0, 0, -4], hipR: [0, 0, 4]
    }
  };
  const PRESET_LABELS = {
    neutral: 'Neutral', wave: 'Wave', run: 'Run', cheer: 'Cheer',
    bow: 'Bow', kick: 'Kick', dance: 'Dance', point: 'Point'
  };

  const JOINTS = JOINT_DEFS.map(j => Object.freeze(Object.assign({}, j, {offset: j.offset.slice()})));
  const SELECTABLE = JOINTS.filter(j => j.selectable);
  const JOINT_BY_ID = {};
  for (const j of JOINTS) JOINT_BY_ID[j.id] = j;

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function round1(v) { return Math.round(v * 10) / 10; }
  function round2(v) { return Math.round(v * 100) / 100; }
  function cleanRot(arr) {
    if (!Array.isArray(arr)) return [0, 0, 0];
    return [0, 1, 2].map(i => {
      const n = Number(arr[i]);
      return isFinite(n) ? round1(clamp(n, -180, 180)) : 0;
    });
  }
  function cleanCamera(c) {
    c = c && typeof c === 'object' ? c : {};
    const yaw = Number(c.yaw), pitch = Number(c.pitch), distance = Number(c.distance);
    return {
      yaw: isFinite(yaw) ? yaw : DEFAULT_CAMERA.yaw,
      pitch: isFinite(pitch) ? clamp(pitch, -1.25, 1.25) : DEFAULT_CAMERA.pitch,
      distance: isFinite(distance) ? clamp(distance, MIN_DISTANCE, MAX_DISTANCE) : DEFAULT_CAMERA.distance
    };
  }
  function cleanOffset(off) {
    const a = Array.isArray(off) ? off : [];
    const x = Number(a[0]), y = Number(a[1]), z = Number(a[2]);
    return [
      isFinite(x) ? clamp(round2(x), -6, 6) : 0,
      isFinite(y) ? clamp(round2(y), 0, 3) : 0,
      isFinite(z) ? clamp(round2(z), -6, 6) : 0
    ];
  }
  function cleanLocks(list) {
    const out = [];
    if (!Array.isArray(list)) return out;
    for (const id of list) {
      if (typeof id === 'string' && JOINT_BY_ID[id] && JOINT_BY_ID[id].selectable && !out.includes(id)) out.push(id);
    }
    return out;
  }
  function cleanDummy(src) {
    const d = src && typeof src === 'object' ? src : {};
    const srcRot = d.rotations && typeof d.rotations === 'object' ? d.rotations : {};
    const rotations = {};
    for (const j of JOINTS) rotations[j.id] = cleanRot(srcRot[j.id]);
    const yaw = Number(d.yaw);
    return {
      rotations,
      offset: cleanOffset(d.offset),
      yaw: isFinite(yaw) ? round1(clamp(yaw, -180, 180)) : 0,
      locks: cleanLocks(d.locks)
    };
  }
  // Poses saved before multi-dummy support have only rotations and camera.
  // They load as one dummy at the center.
  function normalizePose(pose) {
    const src = pose && typeof pose === 'object' ? pose : {};
    let dummies;
    if (Array.isArray(src.dummies) && src.dummies.length) {
      dummies = src.dummies.slice(0, MAX_DUMMIES).map(cleanDummy);
    } else {
      dummies = [cleanDummy({rotations: src.rotations})];
    }
    const ai = Math.floor(Number(src.active));
    const active = isFinite(ai) ? clamp(ai, 0, dummies.length - 1) : 0;
    return {v: 2, dummies, active, camera: cleanCamera(src.camera)};
  }
  function clonePose(pose) {
    const n = normalizePose(pose);
    return {
      v: 2,
      dummies: n.dummies.map(d => {
        const rotations = {};
        for (const j of JOINTS) rotations[j.id] = d.rotations[j.id].slice();
        return {rotations, offset: d.offset.slice(), yaw: d.yaw, locks: d.locks.slice()};
      }),
      active: n.active,
      camera: Object.assign({}, n.camera)
    };
  }
  function poseFromPreset(name, camera) {
    const preset = PRESET_DEFS[name] || {};
    const rotations = {};
    for (const j of JOINTS) rotations[j.id] = cleanRot(preset[j.id]);
    return normalizePose({v: 2, dummies: [{rotations, offset: [0, 0, 0], yaw: 0, locks: []}], active: 0, camera: camera || DEFAULT_CAMERA});
  }
  function hasPreset(name) { return Object.prototype.hasOwnProperty.call(PRESET_DEFS, name); }
  function dummyCount(pose) { return normalizePose(pose).dummies.length; }

  // 3x3 rotation helpers (row-major).
  function matEuler(rot) {
    const x = (rot[0] || 0) * DEG, y = (rot[1] || 0) * DEG, z = (rot[2] || 0) * DEG;
    const cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z);
    // R = Ry * Rx * Rz
    return [
      cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx,
      cx * sz, cx * cz, -sx,
      -sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx
    ];
  }
  function mulMat(a, b) {
    return [
      a[0] * b[0] + a[1] * b[3] + a[2] * b[6], a[0] * b[1] + a[1] * b[4] + a[2] * b[7], a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
      a[3] * b[0] + a[4] * b[3] + a[5] * b[6], a[3] * b[1] + a[4] * b[4] + a[5] * b[7], a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
      a[6] * b[0] + a[7] * b[3] + a[8] * b[6], a[6] * b[1] + a[7] * b[4] + a[8] * b[7], a[6] * b[2] + a[7] * b[5] + a[8] * b[8]
    ];
  }
  function mulVec(m, v) {
    return [
      m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
      m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
      m[6] * v[0] + m[7] * v[1] + m[8] * v[2]
    ];
  }
  // World positions for one dummy, including its stage position and turn.
  function computeWorld(rotations, dummy) {
    const world = {};
    for (const j of JOINTS) {
      const local = matEuler(rotations[j.id]);
      if (!j.parent) {
        world[j.id] = {pos: j.offset.slice(), rot: local};
      } else {
        const p = world[j.parent];
        const o = mulVec(p.rot, j.offset);
        world[j.id] = {pos: [p.pos[0] + o[0], p.pos[1] + o[1], p.pos[2] + o[2]], rot: mulMat(p.rot, local)};
      }
    }
    if (dummy) {
      const off = cleanOffset(dummy.offset);
      const yawDeg = Number(dummy.yaw);
      const yaw = isFinite(yawDeg) ? yawDeg * DEG : 0;
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      const ym = [cy, 0, sy, 0, 1, 0, -sy, 0, cy];
      for (const j of JOINTS) {
        const wj = world[j.id];
        const p = wj.pos;
        wj.pos = [p[0] * cy + p[2] * sy + off[0], p[1] + off[1], -p[0] * sy + p[2] * cy + off[2]];
        if (yaw) wj.rot = mulMat(ym, wj.rot);
      }
    }
    return world;
  }

  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }
  function norm(a) {
    const l = Math.hypot(a[0], a[1], a[2]);
    return l ? [a[0] / l, a[1] / l, a[2] / l] : [0, 0, 0];
  }
  function buildCamera(cam, w, h) {
    const target = [0, 0.92, 0];
    const cp = Math.cos(cam.pitch);
    const pos = [
      target[0] + cam.distance * cp * Math.sin(cam.yaw),
      target[1] + cam.distance * Math.sin(cam.pitch),
      target[2] + cam.distance * cp * Math.cos(cam.yaw)
    ];
    const zAxis = norm(sub(target, pos));
    const xAxis = norm(cross(zAxis, [0, 1, 0]));
    const yAxis = cross(xAxis, zAxis);
    return {pos, xAxis, yAxis, zAxis, focal: Math.min(w, h) * 1.55, cx: w / 2, cy: h * 0.52};
  }
  function projectPoint(p, cam) {
    const rel = [p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]];
    const z = Math.max(0.05, dot(rel, cam.zAxis));
    const s = cam.focal / z;
    return {x: cam.cx + dot(rel, cam.xAxis) * s, y: cam.cy - dot(rel, cam.yAxis) * s, z, s};
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  // ---------------------------------------------------------------------------
  // Modeled mannequin renderer
  // The figure is built as a smooth clay-like body. WebGL draws it with soft
  // studio light. A simple 2D drawing is used only when WebGL is not available.
  // ---------------------------------------------------------------------------

  function smoothstep(a, b, x) {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function hexToRgb(hex) {
    const s = String(hex || '#4a8fd8').replace('#', '');
    const n = parseInt(s.length === 3 ? s.split('').map(c => c + c).join('') : s, 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  function calcNormals(verts, tris) {
    const n = verts.map(() => [0, 0, 0]);
    for (const t of tris) {
      const a = verts[t[0]], b = verts[t[1]], c = verts[t[2]];
      if (!a || !b || !c) continue;
      const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const cr = cross(e1, e2);
      for (const i of t) {
        n[i][0] += cr[0]; n[i][1] += cr[1]; n[i][2] += cr[2];
      }
    }
    return n.map(v => {
      const l = Math.hypot(v[0], v[1], v[2]);
      return l > 1e-9 ? [v[0] / l, v[1] / l, v[2] / l] : [0, 1, 0];
    });
  }

  function MeshBuilder() {
    this.verts = [];
    this.normals = [];
    this.tris = [];
  }
  MeshBuilder.prototype.addPart = function (verts, normals, tris) {
    const base = this.verts.length;
    for (const v of verts) this.verts.push(v);
    for (const n of normals) this.normals.push(n);
    for (const t of tris) this.tris.push([t[0] + base, t[1] + base, t[2] + base]);
  };
  function addRigidPart(mb, frame, verts, tris) {
    const normals = calcNormals(verts, tris);
    const r = frame.rot, p = frame.pos;
    const wv = verts.map(v => [
      p[0] + r[0] * v[0] + r[1] * v[1] + r[2] * v[2],
      p[1] + r[3] * v[0] + r[4] * v[1] + r[5] * v[2],
      p[2] + r[6] * v[0] + r[7] * v[1] + r[8] * v[2]
    ]);
    const wn = normals.map(n => [
      r[0] * n[0] + r[1] * n[1] + r[2] * n[2],
      r[3] * n[0] + r[4] * n[1] + r[5] * n[2],
      r[6] * n[0] + r[7] * n[1] + r[8] * n[2]
    ]);
    mb.addPart(wv, wn, tris);
  }

  // Build a closed tube along a path of rings. The ring path flows along u x v.
  // Each ring is {c:[x,y,z], rx, rz}. The two ends get a small fan cap.
  function tubeMesh(rings, segs, u, v) {
    const S = segs, R = rings.length;
    const verts = [], tris = [];
    for (const ring of rings) {
      const c = ring.c;
      for (let j = 0; j < S; j++) {
        const a = TAU * j / S, ca = Math.cos(a), sa = Math.sin(a);
        const x = c[0] + u[0] * ring.rx * ca + v[0] * ring.rz * sa;
        const y = c[1] + u[1] * ring.rx * ca + v[1] * ring.rz * sa;
        const z = c[2] + u[2] * ring.rx * ca + v[2] * ring.rz * sa;
        verts.push([x, y, z]);
      }
    }
    for (let i = 0; i < R - 1; i++) {
      for (let j = 0; j < S; j++) {
        const j1 = (j + 1) % S;
        const a = i * S + j, b = i * S + j1;
        const c = (i + 1) * S + j, d = (i + 1) * S + j1;
        tris.push([a, b, c], [b, d, c]);
      }
    }
    const capA = verts.length;
    verts.push(rings[0].c.slice());
    const capB = verts.length;
    verts.push(rings[R - 1].c.slice());
    const lastBase = (R - 1) * S;
    for (let j = 0; j < S; j++) {
      const j1 = (j + 1) % S;
      tris.push([capA, j1, j]);
      tris.push([capB, lastBase + j, lastBase + j1]);
    }
    return {verts, tris};
  }
  function addTubePart(mb, frame, rings, segs, u, v) {
    const t = tubeMesh(rings, segs, u, v);
    addRigidPart(mb, frame, t.verts, t.tris);
  }
  function addEllipsoidPart(mb, frame, center, radii, lat, lon) {
    lat = lat || 12; lon = lon || 18;
    const verts = [], tris = [];
    for (let i = 0; i <= lat; i++) {
      const phi = Math.PI * i / lat;
      const sy = Math.cos(phi), sr = Math.sin(phi);
      for (let j = 0; j < lon; j++) {
        const th = TAU * j / lon;
        verts.push([
          center[0] + radii[0] * sr * Math.cos(th),
          center[1] + radii[1] * sy,
          center[2] + radii[2] * sr * Math.sin(th)
        ]);
      }
    }
    for (let i = 0; i < lat; i++) {
      for (let j = 0; j < lon; j++) {
        const j1 = (j + 1) % lon;
        const a = i * lon + j, b = i * lon + j1;
        const c = (i + 1) * lon + j, d = (i + 1) * lon + j1;
        tris.push([a, c, b], [b, c, d]);
      }
    }
    // Make sure every face points away from the ellipsoid center.
    for (const t of tris) {
      const a = verts[t[0]], b = verts[t[1]], c = verts[t[2]];
      const cr = cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]);
      const cen = [(a[0] + b[0] + c[0]) / 3 - center[0], (a[1] + b[1] + c[1]) / 3 - center[1], (a[2] + b[2] + c[2]) / 3 - center[2]];
      if (dot(cr, cen) < 0) { const k = t[1]; t[1] = t[2]; t[2] = k; }
    }
    addRigidPart(mb, frame, verts, tris);
  }

  // Torso bends smoothly with the hips, lower back and chest.
  function addTorso(mb, world) {
    const rings = [
      {c: [0, 0.792, -0.004], rx: 0.020, rz: 0.020},
      {c: [0, 0.806, -0.005], rx: 0.072, rz: 0.066},
      {c: [0, 0.840, -0.008], rx: 0.138, rz: 0.105},
      {c: [0, 0.890, -0.010], rx: 0.175, rz: 0.122},
      {c: [0, 0.950, -0.010], rx: 0.184, rz: 0.126},
      {c: [0, 1.010, -0.004], rx: 0.165, rz: 0.114},
      {c: [0, 1.060, 0.000], rx: 0.134, rz: 0.097},
      {c: [0, 1.110, 0.003], rx: 0.112, rz: 0.085},
      {c: [0, 1.160, 0.005], rx: 0.113, rz: 0.086},
      {c: [0, 1.210, 0.007], rx: 0.128, rz: 0.095},
      {c: [0, 1.255, 0.009], rx: 0.142, rz: 0.102},
      {c: [0, 1.300, 0.010], rx: 0.153, rz: 0.106},
      {c: [0, 1.340, 0.008], rx: 0.160, rz: 0.107},
      {c: [0, 1.375, 0.005], rx: 0.165, rz: 0.105},
      {c: [0, 1.405, 0.003], rx: 0.169, rz: 0.101},
      {c: [0, 1.430, 0.000], rx: 0.170, rz: 0.093},
      {c: [0, 1.455, 0.000], rx: 0.132, rz: 0.076},
      {c: [0, 1.480, 0.000], rx: 0.058, rz: 0.054}
    ];
    const t = tubeMesh(rings, 40, [1, 0, 0], [0, 0, -1]);
    // Smooth chest and hip volumes, shaped into the torso mesh to avoid seams.
    const chestW = 0.045;
    const hipW = 0.052;
    for (const v of t.verts) {
      const y = v[1], z = v[2];
      const front = smoothstep(0.020, 0.075, z);
      if (front > 0) {
        const amp = smoothstep(1.235, 1.305, y) * (1 - smoothstep(1.405, 1.458, y));
        if (amp > 0) {
          const g1 = Math.exp(-((v[0] - 0.085) * (v[0] - 0.085)) / (2 * chestW * chestW));
          const g2 = Math.exp(-((v[0] + 0.085) * (v[0] + 0.085)) / (2 * chestW * chestW));
          const dip = 0.014 * Math.exp(-(v[0] * v[0]) / (2 * 0.020 * 0.020));
          v[2] += amp * front * (0.064 * (g1 + g2) - dip);
        }
      }
      const back = smoothstep(0.015, 0.065, -z);
      if (back > 0) {
        const amp = smoothstep(0.795, 0.845, y) * (1 - smoothstep(0.985, 1.035, y));
        if (amp > 0) {
          const g1 = Math.exp(-((v[0] - 0.080) * (v[0] - 0.080)) / (2 * hipW * hipW));
          const g2 = Math.exp(-((v[0] + 0.080) * (v[0] + 0.080)) / (2 * hipW * hipW));
          v[2] -= 0.050 * amp * back * (g1 + g2);
        }
      }
    }
    const rest = {pelvis: [0, 0.98, 0], spine: [0, 1.13, 0], chest: [0, 1.33, 0]};
    const wv = t.verts.map(p => {
      const wP = 1 - smoothstep(0.98, 1.13, p[1]);
      const wC = smoothstep(1.15, 1.32, p[1]);
      const wS = Math.max(0, 1 - wP - wC);
      const weights = [['pelvis', wP], ['spine', wS], ['chest', wC]];
      const out = [0, 0, 0];
      for (const [id, w] of weights) {
        if (w <= 0.0001) continue;
        const j = world[id], rp = rest[id];
        const q = rotVec(j.rot, [p[0] - rp[0], p[1] - rp[1], p[2] - rp[2]]);
        out[0] += w * (j.pos[0] + q[0]);
        out[1] += w * (j.pos[1] + q[1]);
        out[2] += w * (j.pos[2] + q[2]);
      }
      return out;
    });
    mb.addPart(wv, calcNormals(wv, t.tris), t.tris);
  }

  function buildDummyMesh(dummy) {
    const world = computeWorld(dummy.rotations, dummy);
    const mb = new MeshBuilder();
    const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], NZ = [0, 0, -1];

    addTorso(mb, world);

    // Shoulder bridges blend the torso into each arm so no ball sticks out.
    for (const side of ['L', 'R']) {
      const sx = side === 'L' ? -1 : 1;
      const rings = [
        {c: [sx * 0.095, 0.070, 0], a: 0.036, b: 0.040},
        {c: [sx * 0.135, 0.076, 0], a: 0.056, b: 0.056},
        {c: [sx * 0.175, 0.082, 0], a: 0.064, b: 0.062},
        {c: [sx * 0.212, 0.088, 0], a: 0.058, b: 0.057},
        {c: [sx * 0.230, 0.090, 0], a: 0.034, b: 0.034},
        {c: [sx * 0.238, 0.090, 0], a: 0.005, b: 0.005}
      ];
      const part = side === 'L'
        ? rings.map(r => ({c: r.c, rx: r.b, rz: r.a}))
        : rings.map(r => ({c: r.c, rx: r.a, rz: r.b}));
      addTubePart(mb, world.chest, part, 16, side === 'L' ? Z : Y, side === 'L' ? Y : Z);
    }

    // Neck and smooth featureless head.
    addTubePart(mb, world.neck, [
      {c: [0, -0.060, 0.000], rx: 0.064, rz: 0.060},
      {c: [0, -0.010, 0.000], rx: 0.054, rz: 0.052},
      {c: [0, 0.050, 0.000], rx: 0.047, rz: 0.046},
      {c: [0, 0.110, 0.000], rx: 0.045, rz: 0.045},
      {c: [0, 0.160, 0.000], rx: 0.047, rz: 0.047}
    ], 16, X, NZ);
    addTubePart(mb, world.head, [
      {c: [0, -0.130, 0.030], rx: 0.012, rz: 0.014},
      {c: [0, -0.112, 0.026], rx: 0.036, rz: 0.044},
      {c: [0, -0.085, 0.016], rx: 0.062, rz: 0.072},
      {c: [0, -0.050, 0.006], rx: 0.082, rz: 0.092},
      {c: [0, -0.010, 0.000], rx: 0.094, rz: 0.104},
      {c: [0, 0.030, -0.002], rx: 0.099, rz: 0.110},
      {c: [0, 0.070, -0.004], rx: 0.096, rz: 0.106},
      {c: [0, 0.105, -0.004], rx: 0.080, rz: 0.090},
      {c: [0, 0.128, -0.003], rx: 0.050, rz: 0.056},
      {c: [0, 0.138, -0.002], rx: 0.010, rz: 0.012}
    ], 24, X, NZ);

    for (const side of ['L', 'R']) {
      const sh = world['shoulder' + side], el = world['elbow' + side];
      const hd = world['hand' + side];
      const hip = world['hip' + side], kn = world['knee' + side], an = world['ankle' + side];

      // Arm. Rounded tube ends blend the shoulder and elbow so the limb
      // reads as one smooth clay form instead of ball joints.
      addTubePart(mb, sh, [
        {c: [0, 0.066, 0], rx: 0.004, rz: 0.004},
        {c: [0, 0.052, 0], rx: 0.026, rz: 0.026},
        {c: [0, 0.032, 0], rx: 0.044, rz: 0.043},
        {c: [0, 0.005, 0], rx: 0.050, rz: 0.048},
        {c: [0, -0.035, 0], rx: 0.057, rz: 0.055},
        {c: [0, -0.078, 0], rx: 0.060, rz: 0.057},
        {c: [0, -0.135, 0], rx: 0.057, rz: 0.053},
        {c: [0, -0.215, 0], rx: 0.049, rz: 0.046},
        {c: [0, -0.266, 0], rx: 0.044, rz: 0.042},
        {c: [0, -0.287, 0], rx: 0.043, rz: 0.041},
        {c: [0, -0.305, 0], rx: 0.037, rz: 0.035},
        {c: [0, -0.316, 0], rx: 0.020, rz: 0.019},
        {c: [0, -0.320, 0], rx: 0.004, rz: 0.004}
      ], 16, X, Z);
      addTubePart(mb, el, [
        {c: [0, 0.016, 0], rx: 0.006, rz: 0.006},
        {c: [0, 0.006, 0], rx: 0.030, rz: 0.029},
        {c: [0, -0.012, 0], rx: 0.043, rz: 0.041},
        {c: [0, -0.045, 0], rx: 0.049, rz: 0.046},
        {c: [0, -0.110, 0], rx: 0.045, rz: 0.043},
        {c: [0, -0.195, 0], rx: 0.037, rz: 0.035},
        {c: [0, -0.248, 0], rx: 0.031, rz: 0.030},
        {c: [0, -0.266, 0], rx: 0.030, rz: 0.029},
        {c: [0, -0.278, 0], rx: 0.024, rz: 0.023},
        {c: [0, -0.284, 0], rx: 0.010, rz: 0.010},
        {c: [0, -0.286, 0], rx: 0.004, rz: 0.004}
      ], 16, X, Z);
      addEllipsoidPart(mb, hd, [0, 0.035, 0], [0.024, 0.075, 0.040], 10, 16);
      const fingerZ = [-0.031, -0.0105, 0.0105, 0.031];
      const fingerLen = [0.058, 0.070, 0.066, 0.054];
      for (let k = 0; k < 4; k++) {
        addTubePart(mb, hd, [
          {c: [0, -0.020, fingerZ[k]], rx: 0.0115, rz: 0.0105},
          {c: [0, -0.020 - fingerLen[k] * 0.45, fingerZ[k]], rx: 0.0105, rz: 0.0100},
          {c: [0, -0.020 - fingerLen[k], fingerZ[k]], rx: 0.0080, rz: 0.0080}
        ], 8, X, Z);
      }
      addTubePart(mb, hd, [
        {c: [0, 0.005, 0.034], rx: 0.014, rz: 0.013},
        {c: [0, -0.012, 0.050], rx: 0.012, rz: 0.012},
        {c: [0, -0.032, 0.060], rx: 0.0085, rz: 0.0085}
      ], 8, X, Z);

      // Leg. The upper end sits inside the torso so no ball sticks out at the hip.
      addTubePart(mb, hip, [
        {c: [0, 0.130, 0], rx: 0.022, rz: 0.030},
        {c: [0, 0.085, 0], rx: 0.068, rz: 0.078},
        {c: [0, 0.030, 0], rx: 0.096, rz: 0.098},
        {c: [0, -0.040, 0], rx: 0.106, rz: 0.104},
        {c: [0, -0.140, 0], rx: 0.099, rz: 0.097},
        {c: [0, -0.260, 0], rx: 0.084, rz: 0.081},
        {c: [0, -0.370, 0], rx: 0.068, rz: 0.066},
        {c: [0, -0.425, 0], rx: 0.059, rz: 0.058},
        {c: [0, -0.458, 0], rx: 0.058, rz: 0.057},
        {c: [0, -0.484, 0], rx: 0.050, rz: 0.049},
        {c: [0, -0.498, 0], rx: 0.028, rz: 0.028},
        {c: [0, -0.503, 0], rx: 0.005, rz: 0.005}
      ], 20, X, Z);
      addTubePart(mb, kn, [
        {c: [0, 0.020, 0.002], rx: 0.008, rz: 0.009},
        {c: [0, 0.010, 0.003], rx: 0.036, rz: 0.038},
        {c: [0, -0.012, 0.004], rx: 0.055, rz: 0.057},
        {c: [0, -0.050, -0.008], rx: 0.065, rz: 0.067},
        {c: [0, -0.130, -0.006], rx: 0.061, rz: 0.064},
        {c: [0, -0.240, 0], rx: 0.050, rz: 0.052},
        {c: [0, -0.340, 0], rx: 0.040, rz: 0.040},
        {c: [0, -0.392, 0], rx: 0.034, rz: 0.034},
        {c: [0, -0.410, 0], rx: 0.032, rz: 0.032},
        {c: [0, -0.422, 0], rx: 0.026, rz: 0.026},
        {c: [0, -0.429, 0], rx: 0.012, rz: 0.012},
        {c: [0, -0.431, 0], rx: 0.004, rz: 0.004}
      ], 20, X, Z);
      addTubePart(mb, an, [
        {c: [0, -0.035, -0.078], rx: 0.012, rz: 0.013},
        {c: [0, -0.035, -0.060], rx: 0.030, rz: 0.033},
        {c: [0, -0.035, -0.035], rx: 0.039, rz: 0.041},
        {c: [0, -0.037, 0.000], rx: 0.040, rz: 0.038},
        {c: [0, -0.043, 0.040], rx: 0.042, rz: 0.033},
        {c: [0, -0.047, 0.085], rx: 0.045, rz: 0.029},
        {c: [0, -0.049, 0.130], rx: 0.043, rz: 0.026},
        {c: [0, -0.049, 0.160], rx: 0.036, rz: 0.023},
        {c: [0, -0.050, 0.176], rx: 0.012, rz: 0.013}
      ], 16, X, Y);
    }
    return mb;
  }

  function buildPoseMeshes(pose) {
    const meshes = [];
    for (const d of pose.dummies) {
      const mb = buildDummyMesh(d);
      const data = new Float32Array(mb.verts.length * 6);
      for (let i = 0; i < mb.verts.length; i++) {
        const v = mb.verts[i], n = mb.normals[i], o = i * 6;
        data[o] = v[0]; data[o + 1] = v[1]; data[o + 2] = v[2];
        data[o + 3] = n[0]; data[o + 4] = n[1]; data[o + 5] = n[2];
      }
      meshes.push({data, indices: new Uint16Array(mb.tris.flat())});
    }
    return meshes;
  }

  // WebGL state. One hidden canvas is shared by the studio, previews and
  // saved pose renders, so the page never runs out of GL contexts.
  const GL_VERT = `
attribute vec3 aPos;
attribute vec3 aNormal;
uniform vec3 uCamPos;
uniform vec3 uCamX;
uniform vec3 uCamY;
uniform vec3 uCamZ;
uniform vec2 uFocal;
uniform vec2 uOffset;
uniform float uNear;
uniform float uFar;
varying vec3 vNormal;
varying vec3 vView;
void main() {
  vec3 rel = aPos - uCamPos;
  float vz = dot(rel, uCamZ);
  float vx = dot(rel, uCamX);
  float vy = dot(rel, uCamY);
  vec2 ndc = vec2(uOffset.x + uFocal.x * vx / vz, uOffset.y + uFocal.y * vy / vz);
  float zn = (-(uFar + uNear) / (uFar - uNear)) * vz + (2.0 * uFar * uNear) / (uFar - uNear);
  gl_Position = vec4(ndc * vz, zn, vz);
  vNormal = aNormal;
  vView = uCamPos - aPos;
}`;
  const GL_FRAG = `
precision highp float;
varying vec3 vNormal;
varying vec3 vView;
uniform vec3 uColor;
uniform vec3 uKeyDir;
uniform vec3 uFillDir;
uniform vec3 uRimDir;
void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(vView);
  float NdotV = clamp(dot(N, V), 0.0, 1.0);
  vec3 base = pow(max(uColor, vec3(0.0)), vec3(2.2));
  // Studio environment: cool sky above, soft bounce from the floor below.
  float up = clamp(0.5 + 0.5 * N.y, 0.0, 1.0);
  vec3 sky = vec3(0.86, 0.93, 1.06);
  vec3 bounce = vec3(0.62, 0.64, 0.70);
  vec3 ambient = mix(bounce, sky, up) * (0.60 + 0.22 * up);
  // Soft wrapped key light for a clay-like falloff.
  float key = clamp((dot(N, uKeyDir) + 0.45) / 1.45, 0.0, 1.0);
  key = key * key * (3.0 - 2.0 * key);
  vec3 keyCol = vec3(1.10, 1.03, 0.95);
  // Cool fill light from the other side.
  float fill = clamp((dot(N, uFillDir) + 0.30) / 1.30, 0.0, 1.0);
  vec3 fillCol = vec3(0.58, 0.74, 1.00);
  // Back light picks out the silhouette.
  float rimD = clamp(dot(N, uRimDir) * 0.5 + 0.5, 0.0, 1.0);
  float rim = pow(1.0 - NdotV, 2.6);
  vec3 lit = base * (ambient + keyCol * key * 0.82 + fillCol * fill * 0.30);
  // Broad sheen plus a small glossy highlight, like painted clay.
  vec3 H = normalize(uKeyDir + V);
  float nh = max(dot(N, H), 0.0);
  float sheen = pow(nh, 20.0) * 0.16;
  float gloss = pow(nh, 96.0) * 0.34;
  vec3 Hr = normalize(uRimDir + V);
  float rimSpec = pow(max(dot(N, Hr), 0.0), 44.0) * 0.24;
  lit += keyCol * sheen * (0.30 + 0.70 * key);
  lit += mix(keyCol, vec3(1.0), 0.45) * gloss * (0.25 + 0.75 * key);
  lit += base * rim * (0.22 + 0.50 * rimD);
  lit += keyCol * rimSpec * rimD;
  // Soft tone curve keeps bright areas gentle instead of clipped.
  lit = 1.0 - exp(-lit * 1.35);
  vec3 col = pow(max(lit, 0.0), vec3(1.0 / 2.2));
  gl_FragColor = vec4(col, 1.0);
}`;

  let glState = null, glTried = false;
  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }
  function getGLState() {
    if (glTried) return glState;
    glTried = true;
    if (typeof document === 'undefined') return null;
    try {
      const canvas = document.createElement('canvas');
      const opts = {alpha: true, antialias: true, depth: true, premultipliedAlpha: true, preserveDrawingBuffer: true};
      const gl = canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts);
      if (!gl) return null;
      const vs = compileShader(gl, gl.VERTEX_SHADER, GL_VERT);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, GL_FRAG);
      if (!vs || !fs) return null;
      const program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
      gl.useProgram(program);
      const locs = {};
      for (const name of ['uCamPos', 'uCamX', 'uCamY', 'uCamZ', 'uFocal', 'uOffset', 'uNear', 'uFar', 'uColor', 'uKeyDir', 'uFillDir', 'uRimDir']) {
        locs[name] = gl.getUniformLocation(program, name);
      }
      glState = {
        canvas, gl, program, locs,
        attrs: {pos: gl.getAttribLocation(program, 'aPos'), normal: gl.getAttribLocation(program, 'aNormal')}
      };
    } catch (e) {
      glState = null;
    }
    return glState;
  }
  function uploadMeshes(S, meshes, cache) {
    const gl = S.gl;
    for (let i = 0; i < meshes.length; i++) {
      let c = cache[i];
      if (!c) {
        c = {vbo: gl.createBuffer(), ibo: gl.createBuffer(), count: 0};
        cache[i] = c;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, c.vbo);
      gl.bufferData(gl.ARRAY_BUFFER, meshes[i].data, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, c.ibo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, meshes[i].indices, gl.STATIC_DRAW);
      c.count = meshes[i].indices.length;
    }
    for (let i = meshes.length; i < cache.length; i++) {
      if (cache[i]) { gl.deleteBuffer(cache[i].vbo); gl.deleteBuffer(cache[i].ibo); }
    }
    cache.length = meshes.length;
  }
  function freeGLBuffers(S, cache) {
    if (!S || !cache || !cache.buffers) return;
    const gl = S.gl;
    for (const b of cache.buffers) {
      if (!b) continue;
      try { gl.deleteBuffer(b.vbo); gl.deleteBuffer(b.ibo); } catch (e) {}
    }
    cache.buffers.length = 0;
    if (cache.sigs) cache.sigs.length = 0;
    cache.sig = '';
  }
  function drawSceneGL(ctx, w, h, pw, ph, pose, cache) {
    const S = getGLState();
    if (!S) return false;
    const gl = S.gl;
    function dropCache(c) { if (!c) return; c.sig = ''; if (c.sigs) c.sigs.length = 0; }
    if (gl.isContextLost && gl.isContextLost()) {
      dropCache(cache);
      return false;
    }
    const temp = !cache;
    if (temp) cache = {sig: '', sigs: [], buffers: []};
    try {
      // Rebuild a dummy mesh only when that dummy changed. Camera moves and
      // active-dummy switches reuse the uploaded buffers.
      if (!cache.sigs) cache.sigs = [];
      const sigs = pose.dummies.map(d => JSON.stringify([d.rotations, d.offset, d.yaw]));
      const toBuild = [];
      for (let i = 0; i < sigs.length; i++) {
        if (!cache.buffers[i] || cache.sigs[i] !== sigs[i]) toBuild.push(i);
      }
      if (cache.buffers.length !== sigs.length) {
        for (let i = sigs.length; i < cache.buffers.length; i++) {
          const old = cache.buffers[i];
          if (old) { try { gl.deleteBuffer(old.vbo); gl.deleteBuffer(old.ibo); } catch (e) {} }
        }
        cache.buffers.length = sigs.length;
        cache.sigs.length = sigs.length;
      }
      for (const i of toBuild) {
        const mb = buildDummyMesh(pose.dummies[i]);
        const data = new Float32Array(mb.verts.length * 6);
        for (let k = 0; k < mb.verts.length; k++) {
          const v = mb.verts[k], n = mb.normals[k], o = k * 6;
          data[o] = v[0]; data[o + 1] = v[1]; data[o + 2] = v[2];
          data[o + 3] = n[0]; data[o + 4] = n[1]; data[o + 5] = n[2];
        }
        const indices = new Uint16Array(mb.tris.flat());
        let b = cache.buffers[i];
        if (!b) { b = {vbo: gl.createBuffer(), ibo: gl.createBuffer(), count: 0}; cache.buffers[i] = b; }
        gl.bindBuffer(gl.ARRAY_BUFFER, b.vbo);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.ibo);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
        b.count = indices.length;
        cache.sigs[i] = sigs[i];
      }
      cache.sig = 'v2';
      pw = clamp(Math.round(pw), 1, 2048);
      ph = clamp(Math.round(ph), 1, 2048);
      if (S.canvas.width !== pw || S.canvas.height !== ph) {
        S.canvas.width = pw;
        S.canvas.height = ph;
      }
      gl.viewport(0, 0, pw, ph);
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(true);
      gl.disable(gl.CULL_FACE);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(S.program);
      const cam = buildCamera(pose.camera, pw, ph);
      const L = S.locs;
      gl.uniform3f(L.uCamPos, cam.pos[0], cam.pos[1], cam.pos[2]);
      gl.uniform3f(L.uCamX, cam.xAxis[0], cam.xAxis[1], cam.xAxis[2]);
      gl.uniform3f(L.uCamY, cam.yAxis[0], cam.yAxis[1], cam.yAxis[2]);
      gl.uniform3f(L.uCamZ, cam.zAxis[0], cam.zAxis[1], cam.zAxis[2]);
      gl.uniform2f(L.uFocal, cam.focal / pw, cam.focal / ph);
      gl.uniform2f(L.uOffset, 2 * cam.cx / pw - 1, 1 - 2 * cam.cy / ph);
      gl.uniform1f(L.uNear, 0.1);
      gl.uniform1f(L.uFar, 40);
      const comb = (ax, ay, az) => norm([
        cam.xAxis[0] * ax + cam.yAxis[0] * ay + cam.zAxis[0] * az,
        cam.xAxis[1] * ax + cam.yAxis[1] * ay + cam.zAxis[1] * az,
        cam.xAxis[2] * ax + cam.yAxis[2] * ay + cam.zAxis[2] * az
      ]);
      const key = comb(-0.50, 0.85, -0.55);
      const fill = comb(0.70, 0.15, -0.35);
      const rimDir = comb(0.28, 0.62, 0.86);
      gl.uniform3f(L.uKeyDir, key[0], key[1], key[2]);
      gl.uniform3f(L.uFillDir, fill[0], fill[1], fill[2]);
      gl.uniform3f(L.uRimDir, rimDir[0], rimDir[1], rimDir[2]);
      gl.enableVertexAttribArray(S.attrs.pos);
      gl.enableVertexAttribArray(S.attrs.normal);
      for (let i = 0; i < pose.dummies.length; i++) {
        const b = cache.buffers[i];
        if (!b || !b.count) continue;
        const theme = DUMMY_THEMES[i % DUMMY_THEMES.length];
        const col = hexToRgb(theme.body.base);
        gl.uniform3f(L.uColor, col[0], col[1], col[2]);
        gl.bindBuffer(gl.ARRAY_BUFFER, b.vbo);
        gl.vertexAttribPointer(S.attrs.pos, 3, gl.FLOAT, false, 24, 0);
        gl.vertexAttribPointer(S.attrs.normal, 3, gl.FLOAT, false, 24, 12);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.ibo);
        gl.drawElements(gl.TRIANGLES, b.count, gl.UNSIGNED_SHORT, 0);
      }
      gl.flush();
      ctx.drawImage(S.canvas, 0, 0, w, h);
      return true;
    } catch (e) {
      dropCache(cache);
      return false;
    } finally {
      if (temp) freeGLBuffers(S, cache);
    }
  }

  // Soft floor shadow drawn below the modeled figure.
  function drawShadowEllipse(ctx, x, y, rx, ry, rgb, alpha) {
    if (!(rx > 0.5) || !(ry > 0.5) || alpha <= 0.001) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, rx * 0.05, 0, 0, rx);
    g.addColorStop(0, 'rgba(' + rgb + ',' + alpha.toFixed(3) + ')');
    g.addColorStop(0.45, 'rgba(' + rgb + ',' + (alpha * 0.55).toFixed(3) + ')');
    g.addColorStop(0.75, 'rgba(' + rgb + ',' + (alpha * 0.16).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(' + rgb + ',0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  const SHADOW_JOINTS = [
    ['pelvis', 0.52, 1.0], ['hipL', 0.34, 0.9], ['hipR', 0.34, 0.9],
    ['kneeL', 0.24, 0.9], ['kneeR', 0.24, 0.9],
    ['ankleL', 0.21, 1.0], ['ankleR', 0.21, 1.0],
    ['toeL', 0.20, 1.0], ['toeR', 0.20, 1.0],
    ['handL', 0.16, 0.8], ['handR', 0.16, 0.8]
  ];
  function drawShadows(ctx, pose, opts, layers, cam) {
    if (opts.showShadow === false) return;
    const isLight = !!opts.isLight;
    const ratio = clamp(0.24 + 0.55 * Math.sin(Math.min(1.25, Math.abs(pose.camera.pitch))), 0.24, 0.9);
    const rgb = isLight ? '20,26,36' : '0,0,0';
    const strength = isLight ? 0.30 : 0.50;
    for (const l of layers) {
      const pel = l.world.pelvis.pos;
      const base = projectPoint([pel[0], 0.002, pel[2]], cam);
      if (base.z > 0.15) {
        const rx = 0.72 * base.s;
        drawShadowEllipse(ctx, base.x, base.y, rx, rx * ratio, rgb, strength * 0.45);
      }
      for (const [id, radius, weight] of SHADOW_JOINTS) {
        const wp = l.world[id].pos;
        const height = Math.max(0, wp[1]);
        const p = projectPoint([wp[0], 0.002, wp[2]], cam);
        if (p.z < 0.15) continue;
        const contact = Math.exp(-height * 1.7);
        const a = strength * weight * (0.14 + 0.86 * contact);
        const rx = radius * p.s * (1 + 0.35 * contact);
        drawShadowEllipse(ctx, p.x, p.y, rx, rx * ratio, rgb, a);
      }
    }
  }

  function drawBackdrop(ctx, w, h, pose, opts, layers, cam) {
    const isLight = !!opts.isLight;
    const activeLayer = layers[clamp(pose.active, 0, layers.length - 1)];
    if (isLight && !opts.showGrid) {
      // Soft studio pool under the figure on the saved white backdrop.
      const pool = ctx.createRadialGradient(w / 2, h * 0.80, Math.min(w, h) * 0.05, w / 2, h * 0.80, Math.min(w, h) * 0.62);
      pool.addColorStop(0, 'rgba(148,170,190,0.16)');
      pool.addColorStop(0.55, 'rgba(160,180,198,0.06)');
      pool.addColorStop(1, 'rgba(170,188,204,0)');
      ctx.fillStyle = pool;
      ctx.fillRect(0, 0, w, h);
    }
    if (opts.showGrid) {
      let spread = 0;
      for (const l of layers) spread = Math.max(spread, Math.abs(l.dummy.offset[0]), Math.abs(l.dummy.offset[2]));
      const step = 0.3;
      const ext = clamp(Math.ceil((spread + 1.0) / step) * step, 1.5, 4.5);
      const n = Math.round(ext / step);
      ctx.save();
      ctx.lineWidth = 1;
      ctx.strokeStyle = isLight ? 'rgba(25,45,54,.10)' : 'rgba(153,235,202,.13)';
      for (let i = -n; i <= n; i++) {
        const v = round1(i * step);
        const a1 = projectPoint([-ext, 0, v], cam), b1 = projectPoint([ext, 0, v], cam);
        ctx.beginPath(); ctx.moveTo(a1.x, a1.y); ctx.lineTo(b1.x, b1.y); ctx.stroke();
        const a2 = projectPoint([v, 0, -ext], cam), b2 = projectPoint([v, 0, ext], cam);
        ctx.beginPath(); ctx.moveTo(a2.x, a2.y); ctx.lineTo(b2.x, b2.y); ctx.stroke();
      }
      ctx.restore();
    }
    drawShadows(ctx, pose, opts, layers, cam);
    if (opts.activeRing) {
      const pel = activeLayer.world.pelvis.pos;
      const dotP = projectPoint([pel[0], 0.002, pel[2]], cam);
      if (dotP.z >= 0.15) {
        const rx = 0.46 * dotP.s, ry = rx * 0.34;
        ctx.save();
        ctx.translate(dotP.x, dotP.y);
        ctx.scale(1, ry / Math.max(1, rx));
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, TAU);
        ctx.lineWidth = Math.max(2, 0.022 * dotP.s);
        ctx.strokeStyle = isLight ? 'rgba(15,122,90,.85)' : activeLayer.theme.left.base;
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  // Fallback drawing for browsers without WebGL.
  function drawFlatModel(ctx, w, h, pose, opts, layers, cam) {
    const isLight = !!opts.isLight;
    const outline = isLight ? 'rgba(25,45,54,.28)' : 'rgba(4,14,18,.38)';
    function drawCapsule(a, b, rA, rB, pal) {
      rA = Math.max(0.4, rA); rB = Math.max(0.4, rB);
      const dx = b.x - a.x, dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      let nx = -uy, ny = ux;
      if (nx + ny < 0) { nx = -nx; ny = -ny; }
      const R = Math.max(rA, rB) + 1;
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const g = ctx.createLinearGradient(mx - nx * R, my - ny * R, mx + nx * R, my + ny * R);
      g.addColorStop(0, pal.hi);
      g.addColorStop(0.42, pal.base);
      g.addColorStop(1, pal.lo);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(a.x + nx * rA, a.y + ny * rA);
      ctx.lineTo(b.x + nx * rB, b.y + ny * rB);
      ctx.lineTo(b.x - nx * rB, b.y - ny * rB);
      ctx.lineTo(a.x - nx * rA, a.y - ny * rA);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath(); ctx.arc(a.x, a.y, rA, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(b.x, b.y, rB, 0, TAU); ctx.fill();
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(a.x, a.y, rA, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(b.x, b.y, rB, 0, TAU); ctx.stroke();
    }
    function drawSphere(p, r, pal) {
      r = Math.max(0.5, r);
      const g = ctx.createRadialGradient(p.x - r * 0.35, p.y - r * 0.4, r * 0.08, p.x, p.y, r * 1.05);
      g.addColorStop(0, pal.hi);
      g.addColorStop(0.55, pal.base);
      g.addColorStop(1, pal.lo);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.stroke();
    }
    const items = [];
    for (const l of layers) {
      const pal = {body: l.theme.body, left: l.theme.left, right: l.theme.right};
      for (const b of BONES) {
        const wa = l.world[b.a], wb = l.world[b.b];
        const pa = projectPoint(wa.pos, cam), pb = projectPoint(wb.pos, cam);
        if (pa.z < 0.15 || pb.z < 0.15) continue;
        items.push({type: 'bone', a: pa, b: pb, rA: b.r1 * pa.s, rB: b.r2 * pb.s, pal: pal[b.group], depth: (pa.z + pb.z) / 2});
      }
      for (const s of SPHERES) {
        const p = projectPoint(l.world[s.j].pos, cam);
        if (p.z < 0.15) continue;
        items.push({type: 'sphere', p, r: s.r * p.s, pal: pal[s.group], depth: p.z});
      }
    }
    items.sort((a, b) => b.depth - a.depth);
    for (const it of items) {
      if (it.type === 'bone') drawCapsule(it.a, it.b, it.rA, it.rB, it.pal);
      else drawSphere(it.p, it.r, it.pal);
    }
  }

  function computeHits(world, cam) {
    const hits = {};
    for (const j of SELECTABLE) {
      const p = projectPoint(world[j.id].pos, cam);
      if (p.z < 0.15) continue;
      hits[j.id] = {x: p.x, y: p.y, r: j.radius * p.s, z: p.z};
    }
    return hits;
  }

  function drawOverlay(ctx, w, h, pose, opts, layers, cam, hits) {
    const isLight = !!opts.isLight;
    const activeLayer = layers[clamp(pose.active, 0, layers.length - 1)];
    const hover = opts.hover, selected = opts.selected;
    if (opts.showLocks) {
      for (const id of activeLayer.dummy.locks) {
        const h = hits[id];
        if (!h || id === selected) continue;
        ctx.lineWidth = 2;
        ctx.strokeStyle = isLight ? 'rgba(25,45,54,.55)' : 'rgba(255,129,92,.85)';
        ctx.setLineDash([4, 3]);
        ctx.beginPath(); ctx.arc(h.x, h.y, Math.max(10, h.r + 4), 0, TAU); ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    if (hover && hover !== selected && hits[hover]) {
      const h = hits[hover];
      ctx.strokeStyle = isLight ? 'rgba(18,122,90,.6)' : 'rgba(153,235,202,.65)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(h.x, h.y, Math.max(11, h.r + 6), 0, TAU); ctx.stroke();
    }
    if (selected && hits[selected]) {
      const h = hits[selected];
      const ringR = Math.max(12, h.r + 7);
      ctx.lineWidth = 5;
      ctx.strokeStyle = isLight ? 'rgba(255,255,255,.85)' : 'rgba(9,24,29,.8)';
      ctx.beginPath(); ctx.arc(h.x, h.y, ringR, 0, TAU); ctx.stroke();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = isLight ? '#0f7a5a' : '#99ebca';
      ctx.beginPath(); ctx.arc(h.x, h.y, ringR, 0, TAU); ctx.stroke();
      const meta = JOINT_BY_ID[selected];
      if (meta) {
        const locked = activeLayer.dummy.locks.includes(selected);
        const label = meta.name + (locked ? ' (locked)' : '');
        ctx.font = 'bold 12px Arial, sans-serif';
        const tw = ctx.measureText(label).width;
        const padX = 7, bw = tw + padX * 2, bh = 22;
        let lx = h.x + ringR + 8, ly = h.y - bh / 2;
        if (lx + bw > w - 4) lx = h.x - ringR - 8 - bw;
        lx = clamp(lx, 4, Math.max(4, w - bw - 4));
        ly = clamp(ly, 4, Math.max(4, h - bh - 4));
        roundRectPath(ctx, lx, ly, bw, bh, 6);
        ctx.fillStyle = isLight ? '#192d36' : '#99ebca';
        ctx.fill();
        ctx.fillStyle = isLight ? '#ffffff' : '#10262b';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, lx + padX, ly + bh / 2 + 0.5);
      }
    }
  }

  function drawScene(ctx, w, h, pose, opts) {
    opts = opts || {};
    const cam = buildCamera(pose.camera, w, h);
    const layers = pose.dummies.map((d, i) => ({
      dummy: d, index: i, theme: DUMMY_THEMES[i % DUMMY_THEMES.length],
      world: computeWorld(d.rotations, d)
    }));
    drawBackdrop(ctx, w, h, pose, opts, layers, cam);
    const pw = opts.pixelW || w, ph = opts.pixelH || h;
    let drawn = false;
    try {
      drawn = drawSceneGL(ctx, w, h, pw, ph, pose, opts.glCache || null);
    } catch (e) {
      drawn = false;
      if (opts.glCache) opts.glCache.sig = '';
    }
    if (!drawn) drawFlatModel(ctx, w, h, pose, opts, layers, cam);
    const activeLayer = layers[clamp(pose.active, 0, layers.length - 1)];
    const hits = computeHits(activeLayer.world, cam);
    drawOverlay(ctx, w, h, pose, opts, layers, cam, hits);
    return {hits, world: activeLayer.world, cam};
  }

  function mount(canvas, options) {
    if (!canvas || typeof canvas.getContext !== 'function') throw new Error('A canvas is needed for the 3D view.');
    const opts = Object.assign({
      interactive: false, showFloor: true, selected: null, pose: null,
      onChange: null, onSelect: null, onCamera: null, onEditStart: null
    }, options || {});
    const ctx = canvas.getContext('2d');
    let pose = normalizePose(opts.pose);
    let selected = SELECTABLE.some(j => j.id === opts.selected) ? opts.selected : null;
    let hover = null;
    let hitMap = {};
    let cssW = 0, cssH = 0, dpr = 1;
    let drag = null;
    let destroyed = false;
    const glCache = {sig: '', buffers: []};

    function resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return false;
      dpr = Math.min(2, global.devicePixelRatio || 1);
      const pw = Math.max(1, Math.round(w * dpr)), ph = Math.max(1, Math.round(h * dpr));
      if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
      cssW = w; cssH = h;
      return true;
    }
    function activeDummy() {
      return pose.dummies[pose.active] || pose.dummies[0];
    }
    function render() {
      if (destroyed) return;
      if (!resize()) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      const res = drawScene(ctx, cssW, cssH, pose, {
        selected, hover, showGrid: opts.showFloor !== false, showShadow: true, isLight,
        activeRing: !!opts.interactive,
        showLocks: !!opts.interactive,
        pixelW: Math.round(cssW * dpr), pixelH: Math.round(cssH * dpr), glCache
      });
      hitMap = res.hits;
    }
    function localPoint(e) {
      const r = canvas.getBoundingClientRect();
      return {
        x: (e.clientX - r.left) * (cssW / (r.width || 1)),
        y: (e.clientY - r.top) * (cssH / (r.height || 1))
      };
    }
    function hitJoint(x, y) {
      let best = null, bestD = Infinity;
      for (const j of SELECTABLE) {
        const h = hitMap[j.id];
        if (!h) continue;
        const d = Math.hypot(x - h.x, y - h.y);
        const limit = Math.max(24, h.r + 12);
        if (d <= limit && d < bestD) { best = j.id; bestD = d; }
      }
      return best;
    }

    const listeners = [];
    function on(el, type, fn, opt) {
      el.addEventListener(type, fn, opt);
      listeners.push([el, type, fn, opt]);
    }

    if (opts.interactive) {
      canvas.style.touchAction = 'none';
      canvas.style.cursor = 'grab';
      on(canvas, 'pointerdown', e => {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();
        const pt = localPoint(e);
        const hit = hitJoint(pt.x, pt.y);
        if (hit) {
          selected = hit;
          if (opts.onSelect) opts.onSelect(hit);
          hover = hit;
          const dummy = activeDummy();
          if (dummy.locks.includes(hit)) {
            // Locked joints can be selected, but they do not rotate.
            hover = hit;
            canvas.style.cursor = 'pointer';
            render();
            return;
          }
          try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
          drag = {
            mode: 'joint', id: hit, pointerId: e.pointerId, sx: pt.x, sy: pt.y,
            rot: (dummy.rotations[hit] || [0, 0, 0]).slice(), shift: !!e.shiftKey,
            snapshot: clonePose(pose), started: false
          };
          canvas.style.cursor = 'grabbing';
          render();
        } else {
          try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
          drag = {
            mode: 'orbit', pointerId: e.pointerId, sx: pt.x, sy: pt.y,
            yaw: pose.camera.yaw, pitch: pose.camera.pitch,
            snapshot: clonePose(pose), started: false
          };
          canvas.style.cursor = 'grabbing';
        }
      });
      on(canvas, 'pointermove', e => {
        const pt = localPoint(e);
        if (!drag) {
          const hit = hitJoint(pt.x, pt.y);
          if (hit !== hover) {
            hover = hit;
            canvas.style.cursor = hit ? 'pointer' : 'grab';
            render();
          }
          return;
        }
        if (drag.pointerId !== e.pointerId) return;
        const dx = pt.x - drag.sx, dy = pt.y - drag.sy;
        if (Math.abs(dx) + Math.abs(dy) < 0.5) return;
        if (!drag.started) {
          drag.started = true;
          if (opts.onEditStart && drag.snapshot) opts.onEditStart(drag.snapshot);
        }
        if (drag.mode === 'joint') {
          const meta = JOINT_BY_ID[drag.id];
          const r = drag.rot.slice();
          const dummy = activeDummy();
          const body = meta && meta.group === 'body';
          if (body) {
            if (drag.shift) r[2] = clamp(drag.rot[2] + dx * 0.4, -180, 180);
            else {
              r[1] = clamp(drag.rot[1] + dx * 0.4, -180, 180);
              r[0] = clamp(drag.rot[0] + dy * 0.4, -180, 180);
            }
          } else {
            if (drag.shift) r[1] = clamp(drag.rot[1] + dx * 0.4, -180, 180);
            else {
              r[2] = clamp(drag.rot[2] + dx * 0.4, -180, 180);
              r[0] = clamp(drag.rot[0] + dy * 0.4, -180, 180);
            }
          }
          dummy.rotations[drag.id] = r.map(round1);
          hover = drag.id;
          render();
          if (opts.onChange) opts.onChange(clonePose(pose));
        } else {
          pose.camera.yaw = drag.yaw - dx * 0.008;
          pose.camera.pitch = clamp(drag.pitch + dy * 0.006, -1.25, 1.25);
          render();
          if (opts.onCamera) opts.onCamera(Object.assign({}, pose.camera));
          if (opts.onChange) opts.onChange(clonePose(pose));
        }
      });
      const endDrag = e => {
        if (!drag || drag.pointerId !== e.pointerId) return;
        drag = null;
        try { canvas.releasePointerCapture(e.pointerId); } catch (err) {}
        const pt = localPoint(e);
        hover = hitJoint(pt.x, pt.y);
        canvas.style.cursor = hover ? 'pointer' : 'grab';
        render();
      };
      on(canvas, 'pointerup', endDrag);
      on(canvas, 'pointercancel', endDrag);
      on(canvas, 'pointerleave', () => {
        if (drag) return;
        if (hover) { hover = null; canvas.style.cursor = 'grab'; render(); }
      });
      on(canvas, 'wheel', e => {
        // Plain wheel events scroll the page. Hold Ctrl (or Cmd) to zoom.
        if (!(e.ctrlKey || e.metaKey)) return;
        e.preventDefault();
        const factor = Math.exp((e.deltaY || 0) * 0.0012);
        pose.camera.distance = clamp(pose.camera.distance * factor, MIN_DISTANCE, MAX_DISTANCE);
        render();
        if (opts.onCamera) opts.onCamera(Object.assign({}, pose.camera));
        if (opts.onChange) opts.onChange(clonePose(pose));
      }, {passive: false});
    }

    let ro = null;
    if (typeof global.ResizeObserver === 'function') {
      ro = new global.ResizeObserver(() => render());
      ro.observe(canvas);
    } else {
      on(global, 'resize', render);
    }
    render();

    return {
      render,
      getPose() { return clonePose(pose); },
      setPose(next) { pose = normalizePose(next); render(); },
      setSelected(id) {
        selected = SELECTABLE.some(j => j.id === id) ? id : null;
        render();
      },
      setCamera(cam) {
        pose.camera = cleanCamera(Object.assign({}, pose.camera, cam));
        render();
      },
      getSelected() { return selected; },
      destroy() {
        destroyed = true;
        if (ro) ro.disconnect();
        for (const [el, type, fn, opt] of listeners) el.removeEventListener(type, fn, opt);
        listeners.length = 0;
        freeGLBuffers(getGLState(), glCache);
      }
    };
  }

  // Draw one pose into a plain canvas at a fixed size. It uses the saved
  // stage camera, with a white studio backdrop and a soft floor shadow.
  function renderToCanvas(canvas, pose, options) {
    if (!canvas || typeof canvas.getContext !== 'function') throw new Error('A canvas is needed for the 3D view.');
    const opts = Object.assign({isLight: true, showFloor: false, background: '#ffffff', width: 0, height: 0, showShadow: true}, options || {});
    const w = Math.max(1, Math.round(opts.width || canvas.width));
    const h = Math.max(1, Math.round(opts.height || canvas.height));
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (opts.background) {
      ctx.fillStyle = opts.background;
      ctx.fillRect(0, 0, w, h);
    }
    drawScene(ctx, w, h, normalizePose(pose), {
      selected: null, hover: null, showGrid: false, showShadow: opts.showShadow !== false,
      isLight: !!opts.isLight, activeRing: false, showLocks: false, pixelW: w, pixelH: h
    });
    return canvas;
  }

  global.Pose3D = {
    JOINTS,
    SELECTABLE,
    PRESETS: PRESET_DEFS,
    PRESET_LABELS,
    DEFAULT_CAMERA,
    MAX_DUMMIES,
    DUMMY_THEMES,
    normalizePose,
    clonePose,
    poseFromPreset,
    hasPreset,
    dummyCount,
    computeWorld,
    buildCamera,
    renderToCanvas,
    mount
  };
})(typeof window !== 'undefined' ? window : this);
