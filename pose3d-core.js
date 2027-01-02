/* Character Roll - 3D mannequin pose engine.
   No dependencies. Used by pose3d.html and admin.html. */
(function (global) {
  'use strict';
  const DEG = Math.PI / 180;
  const TAU = Math.PI * 2;
  const DEFAULT_CAMERA = {yaw: 0.55, pitch: 0.14, distance: 3.9};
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

  // Color themes for dummies A to H. Each one keeps the shading style of the
  // original mint and coral mannequin renders, with its own color pair.
  const FACE = {hi: '#9bc3ce', base: '#365562', lo: '#12242b'};
  const DUMMY_THEMES = [
    {name: 'Mint & Coral', body: {hi: '#ffffff', base: '#dbe7ea', lo: '#7b929a'}, left: {hi: '#f0fff9', base: '#99ebca', lo: '#3c7a6b'}, right: {hi: '#fff0ea', base: '#ff9a7d', lo: '#8f4634'}},
    {name: 'Sky & Indigo', body: {hi: '#ffffff', base: '#d6e6f5', lo: '#7189a0'}, left: {hi: '#eef8ff', base: '#78c6ff', lo: '#2c5f88'}, right: {hi: '#f0f1ff', base: '#8f9cff', lo: '#3d468f'}},
    {name: 'Sun & Amber', body: {hi: '#ffffff', base: '#f0e8cf', lo: '#96875a'}, left: {hi: '#fffbe0', base: '#ffd75e', lo: '#8a6a12'}, right: {hi: '#fff3e3', base: '#ffab45', lo: '#8a5316'}},
    {name: 'Leaf & Teal', body: {hi: '#ffffff', base: '#d8ecdf', lo: '#6f947c'}, left: {hi: '#ecfff2', base: '#6fd98a', lo: '#2c6b3a'}, right: {hi: '#e8fcf8', base: '#49c7b8', lo: '#25635c'}},
    {name: 'Rose & Violet', body: {hi: '#ffffff', base: '#f0dfe9', lo: '#9a7a8c'}, left: {hi: '#ffeaf4', base: '#ff8fc2', lo: '#8a3a62'}, right: {hi: '#f7ecff', base: '#cf8cff', lo: '#5c3a8a'}},
    {name: 'Ember & Ruby', body: {hi: '#ffffff', base: '#f0e0d8', lo: '#9c7c6c'}, left: {hi: '#fff1e8', base: '#ff9a5e', lo: '#8a4a1f'}, right: {hi: '#ffe9e9', base: '#ff7373', lo: '#8a2d2d'}},
    {name: 'Aqua & Blue', body: {hi: '#ffffff', base: '#d8eaf0', lo: '#6f8f9c'}, left: {hi: '#e8feff', base: '#5fd9e8', lo: '#246a75'}, right: {hi: '#eaf1ff', base: '#6ea8ff', lo: '#2b4f8a'}},
    {name: 'Violet & Plum', body: {hi: '#ffffff', base: '#e6dff0', lo: '#847a9c'}, left: {hi: '#f3edff', base: '#b294ff', lo: '#4f3a8a'}, right: {hi: '#ffecfc', base: '#e58cff', lo: '#6b2d7a'}}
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

  function drawCapsule(ctx, a, b, rA, rB, pal, outline) {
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
    ctx.beginPath();
    ctx.moveTo(a.x + nx * rA, a.y + ny * rA);
    ctx.lineTo(b.x + nx * rB, b.y + ny * rB);
    ctx.moveTo(a.x - nx * rA, a.y - ny * rA);
    ctx.lineTo(b.x - nx * rB, b.y - ny * rB);
    ctx.stroke();
  }
  function drawSphere(ctx, p, r, pal, outline) {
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

  function drawScene(ctx, w, h, pose, opts) {
    const isLight = !!(opts && opts.isLight);
    const cam = buildCamera(pose.camera, w, h);
    const layers = pose.dummies.map((d, i) => {
      const theme = DUMMY_THEMES[i % DUMMY_THEMES.length];
      return {
        dummy: d,
        index: i,
        theme,
        world: computeWorld(d.rotations, d),
        pal: {body: theme.body, left: theme.left, right: theme.right, face: FACE}
      };
    });
    const activeLayer = layers[clamp(pose.active, 0, layers.length - 1)];
    const outline = isLight ? 'rgba(25,45,54,.28)' : 'rgba(4,14,18,.38)';

    // Grid floor, soft shadows and the active dummy marker.
    if (opts && opts.showFloor) {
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
      for (const l of layers) {
        const pel = l.world.pelvis.pos;
        const sh = projectPoint([pel[0], 0, pel[2]], cam);
        if (sh.z < 0.15) continue;
        const rx = 0.52 * sh.s, ry = rx * 0.34;
        ctx.save();
        ctx.translate(sh.x, sh.y);
        ctx.scale(1, ry / Math.max(1, rx));
        const sg = ctx.createRadialGradient(0, 0, rx * 0.1, 0, 0, rx);
        sg.addColorStop(0, isLight ? 'rgba(25,45,54,.22)' : 'rgba(0,0,0,.42)');
        sg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill();
        ctx.restore();
      }
      if (opts.activeRing) {
        const pel = activeLayer.world.pelvis.pos;
        const dotP = projectPoint([pel[0], 0.002, pel[2]], cam);
        if (dotP.z >= 0.15) {
          const rx = 0.46 * dotP.s, ry = rx * 0.34;
          ctx.save();
          ctx.translate(dotP.x, dotP.y);
          ctx.scale(1, ry / Math.max(1, rx));
          ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU);
          ctx.lineWidth = Math.max(2, 0.022 * dotP.s);
          ctx.strokeStyle = isLight ? 'rgba(15,122,90,.85)' : activeLayer.theme.left.base;
          ctx.stroke();
          ctx.restore();
        }
      }
      ctx.restore();
    }

    const items = [];
    for (const l of layers) {
      for (const b of BONES) {
        const wa = l.world[b.a], wb = l.world[b.b];
        const pa = projectPoint(wa.pos, cam), pb = projectPoint(wb.pos, cam);
        if (pa.z < 0.15 || pb.z < 0.15) continue;
        items.push({type: 'bone', a: pa, b: pb, rA: b.r1 * pa.s, rB: b.r2 * pb.s, pal: l.pal[b.group], depth: (pa.z + pb.z) / 2});
      }
      for (const s of SPHERES) {
        const p = projectPoint(l.world[s.j].pos, cam);
        if (p.z < 0.15) continue;
        items.push({type: 'sphere', p, r: s.r * p.s, pal: l.pal[s.group], depth: p.z});
      }
      const headW = l.world.head;
      const faceOff = mulVec(headW.rot, [0, -0.012, 0.128]);
      const faceP = projectPoint([headW.pos[0] + faceOff[0], headW.pos[1] + faceOff[1], headW.pos[2] + faceOff[2]], cam);
      if (faceP.z >= 0.15) items.push({type: 'sphere', p: faceP, r: 0.03 * faceP.s, pal: l.pal.face, depth: faceP.z - 0.01});
    }
    items.sort((a, b) => b.depth - a.depth);

    for (const it of items) {
      if (it.type === 'bone') drawCapsule(ctx, it.a, it.b, it.rA, it.rB, it.pal, outline);
      else drawSphere(ctx, it.p, it.r, it.pal, outline);
    }

    const world = activeLayer.world;
    const hits = {};
    for (const j of SELECTABLE) {
      const p = projectPoint(world[j.id].pos, cam);
      if (p.z < 0.15) continue;
      hits[j.id] = {x: p.x, y: p.y, r: j.radius * p.s, z: p.z};
    }
    const hover = opts && opts.hover, selected = opts && opts.selected;
    if (opts && opts.showLocks) {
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
    return {hits, world, cam};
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
        selected, hover, showFloor: opts.showFloor, isLight,
        activeRing: !!opts.interactive,
        showLocks: !!opts.interactive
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
      }
    };
  }

  // Draw one pose into a plain canvas at a fixed size, with no input handlers.
  // It uses the saved stage camera, so the image matches the studio view.
  function renderToCanvas(canvas, pose, options) {
    if (!canvas || typeof canvas.getContext !== 'function') throw new Error('A canvas is needed for the 3D view.');
    const opts = Object.assign({isLight: true, showFloor: true, background: '#ffffff', width: 0, height: 0}, options || {});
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
      selected: null, hover: null, showFloor: !!opts.showFloor, isLight: !!opts.isLight,
      activeRing: false, showLocks: false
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
