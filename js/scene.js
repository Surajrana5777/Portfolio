// Interactive 3D bar chart (three.js). Bar height is proportional to the value.
(() => {
  const canvas = document.querySelector("#scene"), tip = document.querySelector("#tip");
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
  catch { document.querySelector("figure").hidden = true; return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scene = new THREE.Scene(), chart = new THREE.Group();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  scene.add(chart, new THREE.AmbientLight(0xffffff, 0.65));
  const sun = new THREE.DirectionalLight(0xffffff, 0.6);
  sun.position.set(3, 8, 5);
  scene.add(sun);

  function label(text, x, y, z) {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 64;
    const g = c.getContext("2d");
    g.font = "600 32px sans-serif"; g.fillStyle = "#9aa1ad";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(text, 128, 32);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c) }));
    s.material.transparent = true;
    s.scale.set(2, 0.5, 1);
    s.position.set(x, y, z);
    chart.add(s);
    return s;
  }

  const H = 3.2, at = i => (i - 1.5) * 1.2;
  const floor = new THREE.GridHelper(4.8, 4, 0x282b32, 0x282b32);
  chart.add(floor);
  CHART.quarters.forEach((q, i) => label(q, at(i), -0.1, 2.9));
  CHART.regions.forEach((r, i) => label(r, -3.1, 0.05, at(i)));

  const colors = [0x1d4ed8, 0x2563eb, 0x3b82f6, 0x60a5fa];
  const box = new THREE.BoxGeometry(0.6, 1, 0.6).translate(0, 0.5, 0);
  const bars = [];
  CHART.regions.forEach((region, r) => CHART.quarters.forEach((quarter, q) => {
    const bar = new THREE.Mesh(box, new THREE.MeshLambertMaterial({ color: colors[r] }));
    bar.position.set(at(q), 0, at(r));
    bar.scale.y = 0.001;
    bar.userData = { r, q, name: `${region}, ${quarter}`, goal: 0 };
    chart.add(bar);
    bars.push(bar);
  }));

  const names = Object.keys(CHART.metrics);
  function select(name) {
    const rows = CHART.metrics[name], max = Math.max(...rows.flat());
    bars.forEach(b => {
      b.userData.value = rows[b.userData.r][b.userData.q];
      b.userData.goal = (b.userData.value / max) * H;
    });
    document.querySelector("#chart-title").textContent = name;
    document.querySelectorAll("#metrics button").forEach(x => {
      x.classList.toggle("on", x.textContent === name);
      x.setAttribute("aria-pressed", x.textContent === name);
    });
    tip.hidden = true;
  }
  names.forEach(name => {
    const b = Object.assign(document.createElement("button"), { textContent: name, onclick: () => select(name) });
    document.querySelector("#metrics").append(b);
  });
  select(names[0]);

  let angle = 0.6, dragX = null;
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  function inspect(e) {
    const rect = canvas.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top;
    mouse.set((x / rect.width) * 2 - 1, 1 - (y / rect.height) * 2);
    ray.setFromCamera(mouse, camera);
    const hit = ray.intersectObjects(bars)[0];
    bars.forEach(b => b.material.emissive.setHex(hit && hit.object === b ? 0x333333 : 0));
    tip.hidden = !hit;
    if (hit) {
      tip.textContent = `${hit.object.userData.name}: ${hit.object.userData.value}`;
      tip.style.left = `${x}px`;
      tip.style.top = `${y}px`;
    }
  }
  canvas.addEventListener("pointerdown", e => { dragX = e.clientX; inspect(e); });
  canvas.addEventListener("pointermove", e => {
    if (dragX !== null) {
      angle = Math.min(Math.max(angle + (e.clientX - dragX) * 0.008, -0.2), 1.4);
      dragX = e.clientX;
    }
    inspect(e);
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach(t => canvas.addEventListener(t, e => {
    dragX = null;
    if (e.pointerType === "mouse" && t === "pointerleave") tip.hidden = true;
  }));

  new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const d = Math.max(11.5, 15 / camera.aspect);
    camera.position.set(0, d * 0.55, d * 0.85);
    camera.lookAt(0, 1, 0);
  }).observe(canvas);

  renderer.setAnimationLoop(() => {
    bars.forEach(b => b.scale.y += (b.userData.goal - b.scale.y) * (still ? 1 : 0.08));
    chart.rotation.y += (angle - chart.rotation.y) * 0.1;
    renderer.render(scene, camera);
  });
})();
