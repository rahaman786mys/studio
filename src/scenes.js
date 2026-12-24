/* Studio 3D scenes (Three.js r188, MIT). Bundled to ../vendor/scenes.js by esbuild.
 * Two scenes share one module: the hero "sealed core" stage and the sealed-round chamber.
 * Both pause offscreen/hidden, cap DPR at 2, render a designed still under reduced motion,
 * re-read CSS tokens on theme change and fall back to the static poster when WebGL2 is missing. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Group, Mesh,
  IcosahedronGeometry, EdgesGeometry, LineSegments, Line, LineBasicMaterial,
  MeshPhysicalMaterial, MeshBasicMaterial, SphereGeometry, BufferGeometry,
  Float32BufferAttribute, Points, PointsMaterial, AdditiveBlending,
  NormalBlending, DirectionalLight, AmbientLight, PointLight, PMREMGenerator,
  GridHelper, SRGBColorSpace, ACESFilmicToneMapping, Vector3, MathUtils
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* ---------- shared helpers ---------- */
var colorCanvas = null, colorCtx = null;

function resolveColor(value, fallback) {
  if (!colorCanvas) {
    colorCanvas = document.createElement('canvas');
    colorCanvas.width = colorCanvas.height = 1;
    colorCtx = colorCanvas.getContext('2d', { willReadFrequently: true });
  }
  colorCtx.clearRect(0, 0, 1, 1);
  colorCtx.fillStyle = fallback || '#2b5ff0';
  if (value) colorCtx.fillStyle = value;
  colorCtx.fillRect(0, 0, 1, 1);
  var d = colorCtx.getImageData(0, 0, 1, 1).data;
  return new Color().setRGB(d[0] / 255, d[1] / 255, d[2] / 255, SRGBColorSpace);
}

function token(name, fallback) {
  var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return resolveColor(v, fallback);
}

function modeIsDark() {
  var root = document.documentElement;
  if (root.dataset.mode === 'dark') return true;
  if (root.dataset.mode === 'light') return false;
  return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
}

function hasWebGL2() {
  try {
    var c = document.createElement('canvas');
    return !!c.getContext('webgl2');
  } catch (e) { return false; }
}

function makeRenderer(canvas) {
  var renderer;
  try {
    renderer = new WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch (e) { return null; }
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  return renderer;
}

function makeEnvironment(renderer, intensity) {
  try {
    var pmrem = new PMREMGenerator(renderer);
    var room = new RoomEnvironment();
    var rt = pmrem.fromScene(room, 0.04);
    if (room.dispose) room.dispose();
    pmrem.dispose();
    return rt;
  } catch (e) {
    if (intensity) { /* keep the light rig as fallback */ }
    return null;
  }
}

function ringGeometry(radius, segments) {
  var pts = [];
  for (var i = 0; i < segments; i++) {
    var a = (i / segments) * Math.PI * 2;
    pts.push(new Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
  }
  pts.push(pts[0].clone());
  var g = new BufferGeometry();
  g.setFromPoints(pts);
  return g;
}

function boxPoints(count, seed) {
  var s = seed || 7;
  function rnd() { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }
  var pos = new Float32Array(count * 3);
  for (var i = 0; i < count; i++) {
    pos[i * 3] = (rnd() * 2 - 1);
    pos[i * 3 + 1] = (rnd() * 2 - 1);
    pos[i * 3 + 2] = (rnd() * 2 - 1);
  }
  var g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  return g;
}

function makeRings(group, defs, palette) {
  return defs.map(function (def) {
    var tilt = new Group();
    tilt.rotation.set(def.tiltX, 0, def.tiltZ);
    var spin = new Group();
    tilt.add(spin);
    var line = new Line(ringGeometry(def.r, 128), new LineBasicMaterial({
      color: palette.accent2, transparent: true, opacity: def.op, depthWrite: false
    }));
    spin.add(line);
    var node = new Mesh(new SphereGeometry(def.node, 14, 14), new MeshBasicMaterial({ color: palette.accent2 }));
    var halo = new Mesh(new SphereGeometry(def.node * 2.3, 14, 14), new MeshBasicMaterial({
      color: palette.accent2, transparent: true, opacity: 0.16, blending: AdditiveBlending, depthWrite: false
    }));
    node.add(halo);
    node.position.set(def.r, 0, 0);
    spin.add(node);
    group.add(tilt);
    return { def: def, tilt: tilt, spin: spin, line: line, node: node, halo: halo };
  });
}

function setMaterialBlending(materials, dark) {
  materials.forEach(function (m) {
    if (m && m.blending !== undefined) {
      m.blending = dark ? AdditiveBlending : NormalBlending;
      m.needsUpdate = true;
    }
  });
}

function watchLifecycle(canvas, host, api) {
  var visible = true;
  var running = false;
  function shouldRun() { return visible && !document.hidden && !api.reduce; }
  function sync() {
    var run = shouldRun();
    if (run && !running) {
      running = true;
      api.start();
    } else if (!run && running) {
      running = false;
      api.stop();
    }
    if (api.reduce) api.still();
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      sync();
    }, { threshold: 0.02 });
    io.observe(host);
  }
  document.addEventListener('visibilitychange', sync);
  if (api.reduceQuery && api.reduceQuery.addEventListener) {
    api.reduceQuery.addEventListener('change', function (e) {
      api.reduce = e.matches;
      sync();
    });
  }
  canvas.addEventListener('webglcontextlost', function (e) {
    e.preventDefault();
    running = false;
    api.lost();
  }, false);
  return { sync: sync, startVisible: function () { visible = true; sync(); } };
}

/* ---------- hero stage: a faceted sealed core inside a wire cage, orbit rings and a constellation ---------- */
function initCore(canvas, reduceQuery) {
  var stage = canvas.parentElement;
  if (!stage) return null;
  var renderer = makeRenderer(canvas);
  if (!renderer) return null;

  var scene = new Scene();
  var camera = new PerspectiveCamera(34, 1, 0.1, 60);
  var baseCam = new Vector3(0, 0.06, 6.8);
  camera.position.copy(baseCam);

  var envRT = makeEnvironment(renderer);
  if (envRT) {
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.62;
  }

  var pal = { accent: new Color('#2b5ff0'), accent2: new Color('#7da9ff'), dark: false };
  var materials = { lines: [], points: [], basic: [], halo: [] };

  var ambient = new AmbientLight(0xffffff, 0.4);
  var key = new DirectionalLight(0xffffff, 2.35);
  key.position.set(4.5, 5.5, 6);
  var rim = new DirectionalLight(0x7da9ff, 1.8);
  rim.position.set(-5.2, -1.6, -3.6);
  var glow = new PointLight(0x2b5ff0, 10, 7, 2);
  glow.position.set(0, 0, 1.1);
  scene.add(ambient, key, rim, glow);

  var root = new Group();
  scene.add(root);

  var crystalGeo = new IcosahedronGeometry(0.62, 0);
  var crystalMat = new MeshPhysicalMaterial({
    color: 0x3f6df0, metalness: 0.55, roughness: 0.2, clearcoat: 0.9, clearcoatRoughness: 0.16,
    flatShading: true, envMapIntensity: 1.15, emissive: 0x17336f, emissiveIntensity: 0.3
  });
  var crystal = new Mesh(crystalGeo, crystalMat);
  crystal.rotation.set(0.34, 0.2, 0.08);
  root.add(crystal);

  var cageGeo = new EdgesGeometry(new IcosahedronGeometry(1.02, 1), 1);
  var cageMat = new LineBasicMaterial({ color: 0x7da9ff, transparent: true, opacity: 0.6, depthWrite: false });
  var cage = new LineSegments(cageGeo, cageMat);
  cage.rotation.set(0.16, 0.4, 0.05);
  root.add(cage);
  materials.lines.push(cageMat);

  var ringGroup = new Group();
  root.add(ringGroup);
  var rings = makeRings(ringGroup, [
    { r: 1.18, tiltX: 1.15, tiltZ: 0.38, speed: 0.26, phase: 0.4, node: 0.038, op: 0.55 },
    { r: 1.42, tiltX: 1.42, tiltZ: -0.55, speed: -0.2, phase: 2.2, node: 0.046, op: 0.72 },
    { r: 1.66, tiltX: 0.94, tiltZ: 0.88, speed: 0.13, phase: 4.1, node: 0.034, op: 0.34 }
  ], pal);
  rings.forEach(function (r) {
    materials.lines.push(r.line.material);
    materials.basic.push(r.node.material);
    materials.halo.push(r.halo.material);
    r.halo.material.blending = AdditiveBlending;
  });

  var cloudGeo = boxPoints(520, 19);
  var cloudMat = new PointsMaterial({
    color: 0x7da9ff, size: 0.055, sizeAttenuation: true, transparent: true, opacity: 0.72,
    depthWrite: false, blending: NormalBlending
  });
  var cloud = new Points(cloudGeo, cloudMat);
  scene.add(cloud);
  materials.points.push(cloudMat);

  function applyPalette() {
    pal.accent = token('--color-accent', '#2b5ff0');
    pal.accent2 = token('--color-accent-2', '#7da9ff');
    pal.dark = modeIsDark();
    crystalMat.color.copy(pal.accent);
    crystalMat.emissive.copy(pal.accent);
    crystalMat.emissiveIntensity = pal.dark ? 0.24 : 0.14;
    cageMat.color.copy(pal.accent);
    cageMat.opacity = pal.dark ? 0.55 : 0.42;
    cloudMat.color.copy(pal.accent2);
    cloudMat.opacity = pal.dark ? 0.72 : 0.56;
    rings.forEach(function (r, i) {
      r.line.material.color.copy(i === 1 ? pal.accent : pal.accent2);
      r.line.material.opacity = r.def.op * (pal.dark ? 1 : 0.85);
      r.node.material.color.copy(pal.accent2);
      r.halo.material.color.copy(pal.accent2);
    });
    rim.color.copy(pal.accent2);
    glow.color.copy(pal.accent);
    setMaterialBlending(materials.lines, pal.dark);
    setMaterialBlending(materials.points, pal.dark);
    if (envRT) scene.environmentIntensity = pal.dark ? 0.42 : 0.62;
  }

  var w = 1, h = 1;
  function resize() {
    w = Math.max(1, Math.round(stage.clientWidth));
    h = Math.max(1, Math.round(stage.clientHeight));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    var halfH = Math.tan(MathUtils.degToRad(camera.fov / 2)) * baseCam.z;
    var halfW = halfH * camera.aspect;
    cloud.scale.set(halfW * 0.94, halfH * 0.86, 2.35);
    root.scale.setScalar(1.06);
  }

  var reduce = reduceQuery.matches;
  var dark = modeIsDark();
  var smooth = { x: 0, y: 0 }, target = { x: 0, y: 0 };
  var elapsed = 0, last = 0, running = false;

  function onPointer(e) {
    if (e.pointerType === 'touch' || reduce) return;
    target.x = MathUtils.clamp((e.clientX / Math.max(1, window.innerWidth)) * 2 - 1, -1, 1);
    target.y = MathUtils.clamp((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1, -1, 1);
  }
  function resetPointer() { target.x = 0; target.y = 0; }
  window.addEventListener('pointermove', onPointer, { passive: true });
  document.addEventListener('pointerleave', resetPointer);

  function update(dt, t) {
    if (reduce) {
      smooth.x = 0.18; smooth.y = -0.08;
    } else {
      var a = 1 - Math.pow(1 - 0.055, dt * 60);
      smooth.x += (target.x - smooth.x) * a;
      smooth.y += (target.y - smooth.y) * a;
    }
    var sx = Math.round(smooth.x * 1000) / 1000;
    var sy = Math.round(smooth.y * 1000) / 1000;

    camera.position.set(baseCam.x - sx * 0.45, baseCam.y + sy * 0.28, baseCam.z);
    camera.lookAt(sx * 0.18, sy * 0.1, 0);

    crystal.rotation.y = 0.25 + t * 0.16 + sx * 0.22;
    crystal.rotation.x = 0.34 + Math.sin(t * 0.36) * 0.08 + sy * 0.12;
    crystal.position.y = Math.sin(t * 0.85) * 0.055;

    cage.rotation.y = 0.4 - t * 0.085 - sx * 0.14;
    cage.rotation.x = 0.16 + Math.sin(t * 0.27) * 0.06 + sy * 0.08;

    ringGroup.rotation.y = sx * 0.16;
    ringGroup.rotation.x = sy * 0.09;
    rings.forEach(function (r) { r.spin.rotation.y = t * r.def.speed + r.def.phase; });

    cloud.rotation.y = sx * 0.05;
    cloud.rotation.x = sy * 0.035;
  }

  function frame(now) {
    if (!running) return;
    if (!last) last = now;
    var dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    elapsed += dt;
    update(dt, elapsed);
    renderer.render(scene, camera);
  }

  function start() {
    if (running) return;
    running = true;
    last = 0;
    renderer.setAnimationLoop(frame);
  }
  function stop() {
    running = false;
    renderer.setAnimationLoop(null);
  }
  function still() {
    update(0.016, 5.4);
    renderer.render(scene, camera);
  }

  function onTheme() {
    applyPalette();
    if (reduce) still();
  }

  resize();
  applyPalette();
  stage.classList.add('has-webgl');

  var ro = 'ResizeObserver' in window ? new ResizeObserver(function () {
    resize();
    if (reduce) still();
  }) : null;
  if (ro) ro.observe(stage);
  window.addEventListener('resize', function () { resize(); if (reduce) still(); });
  window.addEventListener('studio:mode', onTheme);

  var life = watchLifecycle(canvas, stage, {
    reduceQuery: reduceQuery,
    get reduce() { return reduce; },
    set reduce(v) { reduce = v; },
    start: start,
    stop: stop,
    still: still,
    lost: function () {
      stop();
      stage.classList.remove('has-webgl');
    }
  });
  if (reduce) still();
  life.startVisible();

  return function destroy() {
    stop();
    window.removeEventListener('pointermove', onPointer);
    document.removeEventListener('pointerleave', resetPointer);
    window.removeEventListener('studio:mode', onTheme);
    if (ro) ro.disconnect();
    crystalGeo.dispose(); crystalMat.dispose(); cageGeo.dispose(); cageMat.dispose();
    cloudGeo.dispose(); cloudMat.dispose();
    rings.forEach(function (r) { r.line.geometry.dispose(); r.line.material.dispose(); r.node.geometry.dispose(); r.node.material.dispose(); r.halo.geometry.dispose(); r.halo.material.dispose(); });
    if (envRT) { envRT.dispose(); }
    renderer.dispose();
  };
}

/* ---------- demo band: a dark 3D vault behind the sealed round ---------- */
function initChamber(canvas, reduceQuery) {
  var sec = canvas.parentElement;
  if (!sec) return null;
  var renderer = makeRenderer(canvas);
  if (!renderer) return null;
  renderer.toneMappingExposure = 0.94;

  var scene = new Scene();
  var camera = new PerspectiveCamera(38, 1, 0.1, 90);
  var baseCam = new Vector3(0, 0.35, 9.7);
  camera.position.copy(baseCam);

  var envRT = makeEnvironment(renderer);
  if (envRT) {
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.26;
  }

  var pal = { accent: new Color('#3b6cf0'), accent2: new Color('#8bb4ff') };
  var materials = { lines: [], points: [], basic: [], halo: [] };

  var ambient = new AmbientLight(0xdfe9ff, 0.3);
  var key = new DirectionalLight(0xe6efff, 1.6);
  key.position.set(5, 6, 5.5);
  var rim = new DirectionalLight(0x7da9ff, 1.25);
  rim.position.set(-6, -1.5, -4.5);
  var glow = new PointLight(0x3b6cf0, 14, 14, 2);
  glow.position.set(0, 0, 1.8);
  scene.add(ambient, key, rim, glow);

  var vault = new Group();
  scene.add(vault);

  var crystalGeo = new IcosahedronGeometry(1.45, 1);
  var crystalMat = new MeshPhysicalMaterial({
    color: 0x345fd6, metalness: 0.62, roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.24,
    flatShading: true, envMapIntensity: 0.85, emissive: 0x16306e, emissiveIntensity: 0.12
  });
  var crystal = new Mesh(crystalGeo, crystalMat);
  crystal.rotation.set(0.3, 0.1, 0.05);
  vault.add(crystal);

  var cageGeo = new EdgesGeometry(new IcosahedronGeometry(2.35, 1), 1);
  var cageMat = new LineBasicMaterial({ color: 0x8bb4ff, transparent: true, opacity: 0.27, blending: AdditiveBlending, depthWrite: false });
  var cage = new LineSegments(cageGeo, cageMat);
  vault.add(cage);
  materials.lines.push(cageMat);

  var ringGroup = new Group();
  vault.add(ringGroup);
  var rings = makeRings(ringGroup, [
    { r: 2.95, tiltX: 1.12, tiltZ: 0.36, speed: 0.17, phase: 0.2, node: 0.075, op: 0.36 },
    { r: 3.55, tiltX: 1.4, tiltZ: -0.5, speed: -0.13, phase: 2.0, node: 0.09, op: 0.4 },
    { r: 4.3, tiltX: 0.95, tiltZ: 0.8, speed: 0.09, phase: 3.7, node: 0.065, op: 0.18 }
  ], pal);
  rings.forEach(function (r) {
    materials.lines.push(r.line.material);
    materials.basic.push(r.node.material);
    materials.halo.push(r.halo.material);
  });

  var grid = new GridHelper(30, 30, 0x7da9ff, 0x9fb4d8);
  grid.position.set(0, -3.15, -2.2);
  grid.scale.set(1.5, 1, 1.25);
  if (grid.material) {
    grid.material.transparent = true;
    grid.material.opacity = 0.16;
    grid.material.depthWrite = false;
  }
  vault.add(grid);

  var cloudGeo = boxPoints(900, 23);
  var cloudMat = new PointsMaterial({
    color: 0x8bb4ff, size: 0.055, sizeAttenuation: true, transparent: true, opacity: 0.45,
    depthWrite: false, blending: AdditiveBlending
  });
  var cloud = new Points(cloudGeo, cloudMat);
  scene.add(cloud);
  materials.points.push(cloudMat);

  function applyPalette() {
    pal.accent = token('--color-accent', '#3b6cf0');
    pal.accent2 = token('--color-accent-2', '#8bb4ff');
    crystalMat.color.copy(pal.accent);
    crystalMat.emissive.copy(pal.accent);
    cageMat.color.copy(pal.accent2);
    cloudMat.color.copy(pal.accent2);
    rings.forEach(function (r, i) {
      r.line.material.color.copy(i === 1 ? pal.accent : pal.accent2);
      r.node.material.color.copy(pal.accent2);
      r.halo.material.color.copy(pal.accent2);
    });
    rim.color.copy(pal.accent2);
    glow.color.copy(pal.accent);
  }

  var w = 1, h = 1;
  function layout() {
    var aspect = w / h;
    var wide = w >= 900;
    if (wide) {
      camera.position.set(0, 0.35, 9.7);
      camera.lookAt(0.45, 0.3, 0);
      vault.position.set(3.35, 0.95, -2.6);
      vault.scale.setScalar(0.96);
    } else {
      camera.position.set(0, 0.2, 10.4);
      camera.lookAt(0, 0.35, 0);
      vault.position.set(0, 0.9, -1.2);
      vault.scale.setScalar(0.8);
    }
    return { wide: wide, aspect: aspect };
  }
  var view = { wide: true, aspect: 1 };

  function resize() {
    w = Math.max(1, Math.round(sec.clientWidth));
    h = Math.max(1, Math.round(sec.clientHeight));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    view = layout();
    var halfH = Math.tan(MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    var halfW = halfH * camera.aspect;
    cloud.scale.set(Math.max(1.6, halfW * 0.94), halfH * 0.95, 3.1);
  }

  var reduce = reduceQuery.matches;
  var smooth = { x: 0, y: 0 }, target = { x: 0, y: 0 };
  var elapsed = 0, last = 0, running = false;

  function onPointer(e) {
    if (e.pointerType === 'touch' || reduce) return;
    target.x = MathUtils.clamp((e.clientX / Math.max(1, window.innerWidth)) * 2 - 1, -1, 1);
    target.y = MathUtils.clamp((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1, -1, 1);
  }
  function resetPointer() { target.x = 0; target.y = 0; }
  window.addEventListener('pointermove', onPointer, { passive: true });
  document.addEventListener('pointerleave', resetPointer);

  function update(dt, t) {
    if (reduce) {
      smooth.x = 0.24; smooth.y = -0.1;
    } else {
      var a = 1 - Math.pow(1 - 0.055, dt * 60);
      smooth.x += (target.x - smooth.x) * a;
      smooth.y += (target.y - smooth.y) * a;
    }
    var sx = Math.round(smooth.x * 1000) / 1000;
    var sy = Math.round(smooth.y * 1000) / 1000;

    camera.position.x = -sx * 0.5;
    camera.position.y = (view.wide ? 0.35 : 0.2) + sy * 0.34;
    camera.lookAt(view.wide ? 0.45 : 0, view.wide ? 0.3 : 0.35, 0);

    vault.rotation.y = sx * 0.11 + Math.sin(t * 0.05) * 0.04;
    vault.rotation.x = sy * 0.065;

    crystal.rotation.y = 0.1 + t * 0.1 + sx * 0.2;
    crystal.rotation.x = 0.3 + Math.sin(t * 0.31) * 0.06 + sy * 0.08;
    crystal.position.y = Math.sin(t * 0.72) * 0.08;

    cage.rotation.y = -t * 0.055 - sx * 0.1;
    cage.rotation.x = Math.sin(t * 0.22) * 0.06;
    rings.forEach(function (r) { r.spin.rotation.y = t * r.def.speed + r.def.phase; });

    cloud.rotation.y = sx * 0.04;
    cloud.rotation.x = sy * 0.03;
  }

  function frame(now) {
    if (!running) return;
    if (!last) last = now;
    var dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    elapsed += dt;
    update(dt, elapsed);
    renderer.render(scene, camera);
  }
  function start() {
    if (running) return;
    running = true;
    last = 0;
    renderer.setAnimationLoop(frame);
  }
  function stop() {
    running = false;
    renderer.setAnimationLoop(null);
  }
  function still() {
    update(0.016, 6.1);
    renderer.render(scene, camera);
  }
  function onTheme() {
    applyPalette();
    if (reduce) still();
  }

  resize();
  applyPalette();
  sec.classList.add('has-webgl');

  var ro = 'ResizeObserver' in window ? new ResizeObserver(function () {
    resize();
    if (reduce) still();
  }) : null;
  if (ro) ro.observe(sec);
  window.addEventListener('resize', function () { resize(); if (reduce) still(); });
  window.addEventListener('studio:mode', onTheme);

  var life = watchLifecycle(canvas, sec, {
    reduceQuery: reduceQuery,
    get reduce() { return reduce; },
    set reduce(v) { reduce = v; },
    start: start,
    stop: stop,
    still: still,
    lost: function () {
      stop();
      sec.classList.remove('has-webgl');
    }
  });
  if (reduce) still();
  life.startVisible();

  return function destroy() {
    stop();
    window.removeEventListener('pointermove', onPointer);
    document.removeEventListener('pointerleave', resetPointer);
    window.removeEventListener('studio:mode', onTheme);
    if (ro) ro.disconnect();
    crystalGeo.dispose(); crystalMat.dispose(); cageGeo.dispose(); cageMat.dispose();
    cloudGeo.dispose(); cloudMat.dispose(); grid.geometry.dispose(); if (grid.material) grid.material.dispose();
    rings.forEach(function (r) { r.line.geometry.dispose(); r.line.material.dispose(); r.node.geometry.dispose(); r.node.material.dispose(); r.halo.geometry.dispose(); r.halo.material.dispose(); });
    if (envRT) envRT.dispose();
    renderer.dispose();
  };
}

/* ---------- boot ---------- */
function boot() {
  if (!hasWebGL2()) return;
  var reduceQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var coreCanvas = document.getElementById('core-canvas');
  var chamberCanvas = document.getElementById('chamber-canvas');
  if (coreCanvas) {
    try { initCore(coreCanvas, reduceQuery); } catch (e) { /* static poster stays */ }
  }
  if (chamberCanvas) {
    try { initChamber(chamberCanvas, reduceQuery); } catch (e) { /* section background stays */ }
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
