"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { StreakBadge, type BadgeKind, type BadgeState } from "./streak-badge";

const COL: Record<BadgeKind, { face: number; rim: number; deep: number; ink: number }> = {
  ember: { face: 0xf59e0b, rim: 0xfde68a, deep: 0x92400e, ink: 0xfff7ed },
  blaze: { face: 0xea580c, rim: 0xfdba74, deep: 0x7f1d1d, ink: 0xfff1e6 },
  comet: { face: 0xeab308, rim: 0xfef08a, deep: 0x854d0e, ink: 0xfffbeb },
  crown: { face: 0x9333ea, rim: 0xe9d5ff, deep: 0x581c87, ink: 0xfaf5ff },
  diamond: { face: 0x22d3ee, rim: 0xcffafe, deep: 0x075985, ink: 0xffffff },
};

function material(color: number, locked: boolean, extra: THREE.MeshPhysicalMaterialParameters = {}) {
  return new THREE.MeshPhysicalMaterial({
    color: locked ? 0x6b7280 : color,
    metalness: locked ? 0.55 : 0.9,
    roughness: locked ? 0.5 : 0.26,
    clearcoat: locked ? 0 : 0.7,
    clearcoatRoughness: 0.18,
    envMapIntensity: 1.25,
    ...extra,
  });
}

function extrude(shape: THREE.Shape, depth: number, bevel: number, mat: THREE.Material, z = 0) {
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 6, curveSegments: 56 });
  geo.translate(0, 0, -depth / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.z = z;
  return mesh;
}

const circle = (r: number) => {
  const s = new THREE.Shape();
  s.absarc(0, 0, r, 0, Math.PI * 2, false);
  return s;
};

const starShape = (points: number, outer: number, inner: number) => {
  const s = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const a = (i * Math.PI) / points + Math.PI / 2;
    const r = i % 2 === 0 ? outer : inner;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return s;
};

const flameShape = (k: number) => {
  const s = new THREE.Shape();
  s.moveTo(0, 0.68 * k);
  s.bezierCurveTo(0.05 * k, 0.36 * k, 0.52 * k, 0.2 * k, 0.5 * k, -0.2 * k);
  s.bezierCurveTo(0.48 * k, -0.5 * k, 0.28 * k, -0.66 * k, 0, -0.66 * k);
  s.bezierCurveTo(-0.28 * k, -0.66 * k, -0.5 * k, -0.5 * k, -0.5 * k, -0.2 * k);
  s.bezierCurveTo(-0.5 * k, 0.05 * k, -0.3 * k, 0.2 * k, -0.2 * k, 0.32 * k);
  s.bezierCurveTo(-0.12 * k, 0.2 * k, -0.05 * k, 0.42 * k, 0, 0.68 * k);
  return s;
};

const shieldShape = (k: number) => {
  const s = new THREE.Shape();
  s.moveTo(0, 1.08 * k);
  s.lineTo(0.92 * k, 0.74 * k);
  s.lineTo(0.92 * k, -0.08 * k);
  s.bezierCurveTo(0.92 * k, -0.7 * k, 0.48 * k, -1.08 * k, 0, -1.3 * k);
  s.bezierCurveTo(-0.48 * k, -1.08 * k, -0.92 * k, -0.7 * k, -0.92 * k, -0.08 * k);
  s.lineTo(-0.92 * k, 0.74 * k);
  s.closePath();
  return s;
};

function disc(r: number, mat: THREE.Material, z: number) {
  return extrude(circle(r), 0.05, 0.025, mat, z);
}

function ring(r: number, tube: number, mat: THREE.Material, z: number) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 16, 96), mat);
  m.position.z = z;
  return m;
}

type Line = { t: string; y: number; s: number; ls?: number };

function engraving(w: number, h: number, lines: Line[], ring: boolean) {
  const cw = 512;
  const ch = Math.max(64, Math.round((512 * h) / w));
  const make = (bg: string, fg: string) => {
    const c = document.createElement("canvas");
    c.width = cw;
    c.height = ch;
    const x = c.getContext("2d")!;
    x.fillStyle = bg;
    x.fillRect(0, 0, cw, ch);
    x.fillStyle = fg;
    x.strokeStyle = fg;
    x.textAlign = "center";
    x.textBaseline = "middle";
    if (ring) {
      x.lineWidth = 9;
      x.beginPath();
      x.ellipse(cw / 2, ch / 2, cw * 0.45, ch * 0.45, 0, 0, Math.PI * 2);
      x.stroke();
      x.lineWidth = 3;
      x.beginPath();
      x.ellipse(cw / 2, ch / 2, cw * 0.4, ch * 0.4, 0, 0, Math.PI * 2);
      x.stroke();
    }
    lines.forEach((l) => {
      const px = Math.round(l.s * Math.min(cw, ch * (w / h)));
      x.font = `800 ${px}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
      (x as unknown as { letterSpacing: string }).letterSpacing = `${Math.round(px * (l.ls ?? 0.05))}px`;
      x.fillText(l.t, cw / 2, ch * l.y);
    });
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    return tex;
  };
  return { bump: make("#ffffff", "#000000"), rough: make("#3a3a3a", "#d4d4d4"), tone: make("#ffffff", "#5c4a1c") };
}

function normalizeUV(geo: THREE.BufferGeometry) {
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const pos = geo.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  const w = bb.max.x - bb.min.x;
  const h = bb.max.y - bb.min.y;
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) - bb.min.x) / w;
    uv[i * 2 + 1] = (pos.getY(i) - bb.min.y) / h;
  }
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  return { w, h };
}

const PLATE_LINES: Line[] = [
  { t: "ASK SENIOR", y: 0.47, s: 0.112, ls: 0.045 },
  { t: "STREAK BADGE", y: 0.63, s: 0.05, ls: 0.14 },
];

function plateMaterial(color: number, locked: boolean, w: number, h: number, ring: boolean, lines: Line[] = PLATE_LINES) {
  const { bump, rough, tone } = engraving(w, h, lines, ring);
  return new THREE.MeshPhysicalMaterial({
    color: locked ? 0x6b7280 : color,
    map: tone,
    metalness: 0.92,
    roughness: 1,
    roughnessMap: rough,
    bumpMap: bump,
    bumpScale: 4,
    clearcoat: 0.4,
    envMapIntensity: 1.4,
  });
}

// A thin plate sitting on the back face of a badge, with "Ask Senior" engraved into it.
function backPlate(shape: THREE.Shape, z: number, locked: boolean, color: number, kind: "circle" | "shield") {
  const geo = new THREE.ShapeGeometry(shape, 64);
  const { w, h } = normalizeUV(geo);
  const mesh = new THREE.Mesh(geo, plateMaterial(color, locked, w, h, kind === "circle"));
  mesh.rotation.y = Math.PI;
  mesh.position.z = z;
  return mesh;
}

type V3 = [number, number, number];

function gemGeometry() {
  const pos: number[] = [];
  const T: V3[] = [];
  const B: V3[] = [];
  const G: V3[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    T.push([Math.cos(a) * 0.52, 0.64, Math.sin(a) * 0.52]);
  }
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) * Math.PI) / 4;
    B.push([Math.cos(a) * 0.8, 0.42, Math.sin(a) * 0.8]);
  }
  for (let j = 0; j < 16; j++) {
    const a = (j * Math.PI) / 8;
    G.push([Math.cos(a) * 0.98, 0.14 + (j % 2 ? -0.015 : 0.015), Math.sin(a) * 0.98]);
  }
  const C: V3 = [0, -1.22, 0];
  const tri = (p: V3, q: V3, r: V3) => {
    const cen = [(p[0] + q[0] + r[0]) / 3, (p[1] + q[1] + r[1]) / 3 + 0.2, (p[2] + q[2] + r[2]) / 3];
    const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
    const v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const out = n[0] * cen[0] + n[1] * cen[1] + n[2] * cen[2];
    (out >= 0 ? [p, q, r] : [p, r, q]).forEach((x) => pos.push(...x));
  };
  for (let i = 1; i < 7; i++) tri(T[0], T[i], T[i + 1]);
  for (let i = 0; i < 8; i++) {
    tri(T[i], T[(i + 1) % 8], B[i]);
    tri(T[i], B[(i + 7) % 8], G[2 * i]);
    tri(T[i], G[2 * i], B[i]);
    tri(B[i], G[2 * i], G[2 * i + 1]);
    tri(B[i], G[2 * i + 1], G[(2 * i + 2) % 16]);
  }
  for (let j = 0; j < 16; j++) tri(G[j], G[(j + 1) % 16], C);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  return geo;
}

function sparkleTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.16, "rgba(210,247,255,0.9)");
  g.addColorStop(0.5, "rgba(120,220,255,0.16)");
  g.addColorStop(1, "rgba(120,220,255,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  x.fillStyle = "rgba(255,255,255,0.95)";
  x.beginPath();
  x.moveTo(64, 2);
  x.lineTo(70, 58);
  x.lineTo(126, 64);
  x.lineTo(70, 70);
  x.lineTo(64, 126);
  x.lineTo(58, 70);
  x.lineTo(2, 64);
  x.lineTo(58, 58);
  x.closePath();
  x.fill();
  return new THREE.CanvasTexture(c);
}

function buildDiamond(locked: boolean): THREE.Group {
  const g = new THREE.Group();
  const geo = gemGeometry();
  const gem = new THREE.Mesh(
    geo,
    locked
      ? new THREE.MeshStandardMaterial({ color: 0x6b7280, metalness: 0.6, roughness: 0.4, flatShading: true })
      : new THREE.MeshPhysicalMaterial({
          color: 0xb8f4ff,
          metalness: 1,
          roughness: 0.035,
          iridescence: 1,
          iridescenceIOR: 1.7,
          iridescenceThicknessRange: [180, 620],
          clearcoat: 1,
          clearcoatRoughness: 0.02,
          envMapIntensity: 2.8,
          flatShading: true,
          side: THREE.DoubleSide,
        }),
  );
  gem.position.y = 0.3;
  g.add(gem);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 8), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.28 }));
  edges.position.y = 0.3;
  g.add(edges);
  {
    const geoPlate = new THREE.CircleGeometry(0.47, 8);
    const { w, h } = normalizeUV(geoPlate);
    const plate = new THREE.Mesh(geoPlate, plateMaterial(0xd9f7ff, locked, w, h, false, [{ t: "ASK", y: 0.38, s: 0.21, ls: 0.1 }, { t: "SENIOR", y: 0.62, s: 0.165, ls: 0.07 }]));
    plate.rotation.x = -Math.PI / 2;
    plate.rotation.z = Math.PI / 8;
    plate.position.y = 0.945;
    g.add(plate);
  }
  g.userData.tilt = 0.78;
  if (locked) return g;

  const tex = sparkleTexture();
  const spots: V3[] = [[-0.7, 0.95, 0.5], [0.8, 0.7, 0.55], [0.1, 1.0, 0.65], [-0.5, 0.15, 0.85], [0.6, -0.1, 0.75], [0.0, -0.7, 0.4], [-0.85, 0.4, -0.3], [0.9, 0.2, -0.4]];
  const sprites = spots.map(([x, y, z]) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    sp.position.set(x, y, z);
    sp.scale.setScalar(0.01);
    g.add(sp);
    return sp;
  });
  const l1 = new THREE.PointLight(0xffffff, 55, 0, 2);
  const l2 = new THREE.PointLight(0x7dd3fc, 40, 0, 2);
  const l3 = new THREE.PointLight(0xf0abfc, 30, 0, 2);
  g.userData.extra = [l1, l2, l3];
  g.userData.update = (t: number) => {
    [l1, l2, l3].forEach((l, i) => {
      const a = t / 1500 + (i * 2 * Math.PI) / 3;
      l.position.set(Math.cos(a) * 3.2, 1.2 + Math.sin(a * 1.4) * 1.4, Math.sin(a) * 3.2 + 1.5);
    });
    sprites.forEach((s, i) => {
      const k = Math.max(0, Math.sin(t / 420 + i * 1.9));
      const kk = k * k * k;
      s.scale.setScalar(0.02 + 0.5 * kk);
      (s.material as THREE.SpriteMaterial).opacity = 0.1 + 0.9 * kk;
    });
  };
  return g;
}

const crownOutline = (k: number) => {
  const pts: [number, number][] = [[-1, -0.62], [1, -0.62], [1, 0.55], [0.75, 0.02], [0.5, 0.78], [0.25, 0.06], [0, 0.98], [-0.25, 0.06], [-0.5, 0.78], [-0.75, 0.02], [-1, 0.55]];
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => (i === 0 ? s.moveTo(x * k, (y - 0.18) * k) : s.lineTo(x * k, (y - 0.18) * k)));
  s.closePath();
  return s;
};

function buildCrownBadge(locked: boolean): THREE.Group {
  const g = new THREE.Group();
  const gold = new THREE.MeshPhysicalMaterial({ color: locked ? 0x6b7280 : 0xf6c445, metalness: 1, roughness: 0.2, clearcoat: 0.6, clearcoatRoughness: 0.15, envMapIntensity: 1.8 });
  const goldRim = new THREE.MeshPhysicalMaterial({ color: locked ? 0x6b7280 : 0xfde68a, metalness: 1, roughness: 0.16, clearcoat: 0.7, envMapIntensity: 1.9 });
  const velvet = new THREE.MeshPhysicalMaterial({ color: locked ? 0x4b5563 : 0x7e22ce, metalness: 0.5, roughness: 0.4, clearcoat: 0.5, envMapIntensity: 1.3 });
  const pearl = new THREE.MeshPhysicalMaterial({ color: locked ? 0x9ca3af : 0xfff7ed, metalness: 0.1, roughness: 0.2, clearcoat: 1, envMapIntensity: 1.6 });
  const gemMat = (c: number) => new THREE.MeshPhysicalMaterial({ color: locked ? 0x6b7280 : c, metalness: 0.1, roughness: 0.05, clearcoat: 1, envMapIntensity: 2.4, emissive: locked ? 0x000000 : c, emissiveIntensity: 0.45 });

  g.add(extrude(crownOutline(1), 0.26, 0.07, goldRim));
  g.add(extrude(crownOutline(0.8), 0.1, 0.03, velvet, 0.2));

  // base band
  const band = new THREE.Shape();
  band.moveTo(-0.92, -0.8);
  band.lineTo(0.92, -0.8);
  band.lineTo(0.92, -0.52);
  band.lineTo(-0.92, -0.52);
  band.closePath();
  g.add(extrude(band, 0.05, 0.02, gold, 0.25));

  // pearls on the tips
  ([[-1, 0.37], [-0.5, 0.6], [0, 0.8], [0.5, 0.6], [1, 0.37]] as const).forEach(([x, y]) => {
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.095, 28, 28), pearl);
    o.position.set(x, y + 0.05, 0);
    g.add(o);
  });

  // gems on the band, big one in the middle
  ([[-0.66, 0x38bdf8], [-0.33, 0xfb7185], [0.33, 0xfb7185], [0.66, 0x38bdf8]] as const).forEach(([x, c]) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 24, 24), gemMat(c));
    m.scale.z = 0.6;
    m.position.set(x, -0.66, 0.3);
    g.add(m);
  });
  const big = new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 0), gemMat(0xe11d48));
  big.scale.set(0.9, 1.15, 0.7);
  big.position.set(0, -0.66, 0.32);
  g.add(big);

  // engraved back
  const back = new THREE.ShapeGeometry(crownOutline(0.9), 4);
  const { w, h } = normalizeUV(back);
  const plate = new THREE.Mesh(back, plateMaterial(0xf6c445, locked, w, h, false, [{ t: "ASK SENIOR", y: 0.74, s: 0.105, ls: 0.06 }]));
  plate.rotation.y = Math.PI;
  plate.position.z = -0.215;
  g.add(plate);
  g.userData.tilt = 0.1;

  if (!locked) {
    const tex = sparkleTexture();
    const spots: V3[] = [[0.5, 0.45, 0.5], [-0.6, 0.55, 0.5], [0.0, 0.72, 0.5], [-0.8, -0.3, 0.5], [0.8, -0.4, 0.5]];
    const sprites = spots.map(([x, y, z]) => {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: 0xfff1b8, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      sp.position.set(x, y, z);
      sp.scale.setScalar(0.01);
      g.add(sp);
      return sp;
    });
    const l1 = new THREE.PointLight(0xfff0c2, 45, 0, 2);
    const l2 = new THREE.PointLight(0xc4b5fd, 35, 0, 2);
    g.userData.extra = [l1, l2];
    g.userData.update = (t: number) => {
      [l1, l2].forEach((l, i) => {
        const a = t / 1700 + i * Math.PI;
        l.position.set(Math.cos(a) * 3.2, 1.4 + Math.sin(a * 1.3) * 1.2, Math.sin(a) * 3.2 + 1.5);
      });
      sprites.forEach((sp, i) => {
        const k = Math.max(0, Math.sin(t / 480 + i * 2.1));
        const kk = k * k * k;
        sp.scale.setScalar(0.02 + 0.45 * kk);
        (sp.material as THREE.SpriteMaterial).opacity = 0.1 + 0.9 * kk;
      });
    };
  }
  return g;
}

function build(kind: BadgeKind, locked: boolean): THREE.Group {
  if (kind === "crown") return buildCrownBadge(locked);
  const c = COL[kind];
  const g = new THREE.Group();
  const face = material(c.face, locked);
  const rim = material(c.rim, locked, { metalness: 0.95, roughness: 0.18 });
  const deep = material(c.deep, locked, { roughness: 0.42 });
  const ink = material(c.ink, locked, { metalness: 0.25, roughness: 0.28, emissive: locked ? 0x000000 : c.face, emissiveIntensity: locked ? 0 : 0.14 });

  if (kind === "ember") {
    const y = 0.25;
    const medal = new THREE.Group();
    medal.position.y = y;
    medal.add(extrude(circle(1), 0.26, 0.07, rim));
    medal.add(disc(0.84, face, 0.23));
    medal.add(ring(0.68, 0.017, rim, 0.27));
    medal.add(extrude(flameShape(0.62), 0.05, 0.02, ink, 0.31));
    const inner = extrude(flameShape(0.26), 0.04, 0.015, material(0xfdba74, locked), 0.36);
    inner.position.y = -0.2;
    medal.add(inner);
    medal.add(backPlate(circle(0.84), -0.205, locked, c.face, "circle"));
    g.add(medal);
    {
      const tail = new THREE.Shape();
      tail.moveTo(-0.24, 0);
      tail.lineTo(0.24, 0);
      tail.lineTo(0.32, -0.95);
      tail.lineTo(0, -0.72);
      tail.lineTo(-0.32, -0.95);
      tail.closePath();
      const l = extrude(tail, 0.05, 0.02, deep, -0.1);
      l.position.set(-0.4, -0.58, -0.1);
      l.rotation.z = 0.2;
      const r = extrude(tail, 0.05, 0.02, deep, -0.1);
      r.position.set(0.4, -0.58, -0.1);
      r.rotation.z = -0.2;
      g.add(l, r);
    }
  } else if (kind === "blaze") {
    g.add(extrude(shieldShape(1), 0.24, 0.06, rim));
    g.add(extrude(shieldShape(0.84), 0.05, 0.025, face, 0.2));
    const big = extrude(flameShape(0.78), 0.05, 0.02, ink, 0.28);
    big.position.y = 0.1;
    g.add(big);
    g.add(backPlate(shieldShape(0.84), -0.185, locked, c.face, "shield"));
    ([-0.44, 0.44] as const).forEach((x) => {
      const f = extrude(flameShape(0.26), 0.04, 0.015, ink, 0.28);
      f.position.set(x, -0.1, 0);
      g.add(f);
    });
  } else if (kind === "comet") {
    g.add(extrude(starShape(12, 1.06, 0.88), 0.22, 0.05, rim));
    g.add(disc(0.7, face, 0.2));
    g.add(ring(0.55, 0.015, rim, 0.24));
    g.add(extrude(starShape(5, 0.4, 0.17), 0.05, 0.02, ink, 0.27));
    g.add(backPlate(circle(0.7), -0.165, locked, c.face, "circle"));
  } else {
    return buildDiamond(locked);
  }
  return g;
}

function supportsWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function Badge3D({ kind, state, rollSignal = 0, className }: { kind: BadgeKind; state: BadgeState; rollSignal?: number; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const roll = useRef<() => void>(() => {});
  const ok = useSyncExternalStore(() => () => {}, supportsWebGL, () => true);

  useEffect(() => {
    const el = host.current;
    if (!el || !ok) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.style.cssText = "width:100%;height:100%;display:block;touch-action:none;cursor:grab";
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
    camera.position.set(0, 0, 6.6);

    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(3, 4, 5);
    const back = new THREE.DirectionalLight(0xffffff, 1.2);
    back.position.set(-4, -2, -3);
    scene.add(key, back, new THREE.AmbientLight(0xffffff, 0.25));

    const pivot = new THREE.Group();
    const model = build(kind, state === "locked");
    pivot.add(model);
    scene.add(pivot);
    ((model.userData.extra as THREE.Object3D[] | undefined) ?? []).forEach((o) => scene.add(o));
    const tick = model.userData.update as ((t: number) => void) | undefined;

    const resize = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    // motion state
    let angle = 0;
    const baseTilt = (model.userData.tilt as number | undefined) ?? 0.12;
    let tilt = baseTilt;
    let vel = 0;
    const idle = reduced ? 0 : 0.5;
    let rolling = false;
    let rollT0 = 0;
    let rollFrom = 0;
    const ROLL_MS = 1900;
    let dragging = false;
    let moved = 0;
    let lastX = 0;
    let lastY = 0;
    let lastT = 0;

    const startRoll = () => {
      if (reduced) return;
      rolling = true;
      rollT0 = performance.now();
      rollFrom = angle;
      vel = 0;
    };
    roll.current = startRoll;
    startRoll();

    const dom = renderer.domElement;
    const down = (e: PointerEvent) => {
      dragging = true;
      moved = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = performance.now();
      rolling = false;
      dom.setPointerCapture(e.pointerId);
      dom.style.cursor = "grabbing";
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      const now = performance.now();
      moved += Math.abs(dx) + Math.abs(dy);
      angle += dx * 0.011;
      tilt = Math.max(-0.7, Math.min(0.7, tilt + dy * 0.006));
      vel = (dx * 0.011) / Math.max(0.008, (now - lastT) / 1000);
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = now;
    };
    const up = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      dom.style.cursor = "grab";
      if (dom.hasPointerCapture(e.pointerId)) dom.releasePointerCapture(e.pointerId);
      if (moved < 5) startRoll();
      else vel = Math.max(-14, Math.min(14, vel));
    };
    dom.addEventListener("pointerdown", down);
    dom.addEventListener("pointermove", move);
    dom.addEventListener("pointerup", up);
    dom.addEventListener("pointercancel", up);

    let raf = 0;
    let prev = performance.now();
    const frame = (t: number) => {
      const dt = Math.min(0.05, (t - prev) / 1000);
      prev = t;
      if (rolling) {
        const p = Math.min(1, (t - rollT0) / ROLL_MS);
        const eased = 1 - Math.pow(1 - p, 3);
        angle = rollFrom + eased * Math.PI * 6;
        if (p >= 1) rolling = false;
      } else if (!dragging) {
        angle += vel * dt;
        vel += (idle - vel) * Math.min(1, dt * 1.6);
        tilt += (baseTilt - tilt) * Math.min(1, dt * 2);
      }
      tick?.(t);
      pivot.rotation.y = angle;
      pivot.rotation.x = tilt;
      pivot.position.y = reduced ? 0 : Math.sin(t / 700) * 0.05;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      dom.removeEventListener("pointerdown", down);
      dom.removeEventListener("pointermove", move);
      dom.removeEventListener("pointerup", up);
      dom.removeEventListener("pointercancel", up);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mt = m.material as THREE.Material | THREE.Material[] | undefined;
        const killMat = (x: THREE.Material) => {
          const m2 = x as THREE.MeshPhysicalMaterial;
          m2.map?.dispose();
          m2.bumpMap?.dispose();
          m2.roughnessMap?.dispose();
          x.dispose();
        };
        if (Array.isArray(mt)) mt.forEach(killMat);
        else if (mt) killMat(mt);
      });
      scene.environment?.dispose();
      pmrem.dispose();
      renderer.dispose();
      el.removeChild(dom);
    };
  }, [kind, state, ok]);

  useEffect(() => {
    if (rollSignal > 0) roll.current();
  }, [rollSignal]);

  if (!ok) {
    return (
      <div className={className} style={{ display: "grid", placeItems: "center" }}>
        <StreakBadge kind={kind} state={state} size={200} />
      </div>
    );
  }
  return <div ref={host} className={className} role="img" aria-label={`3D ${kind} streak badge. Drag to spin, click to roll.`} />;
}
