// Space background drawn by one fragment shader: nebula, planet, stars, shooting star
(() => {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: document.querySelector("#space") }); }
  catch { return; }
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const uniforms = { res: { value: new THREE.Vector2() }, time: { value: 0 }, scroll: { value: 0 } };
  const scene = new THREE.Scene();
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms,
    vertexShader: "void main() { gl_Position = vec4(position, 1.0); }",
    fragmentShader: `
      uniform vec2 res; uniform float time, scroll;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
      }
      float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.0; a *= 0.5; } return v; }
      float stars(vec2 p, float size) {
        vec2 i = floor(p * size), f = fract(p * size) - 0.5;
        float h = hash(i);
        return step(0.94, h) * smoothstep(0.12, 0.0, length(f)) * (0.6 + 0.4 * sin(time * 2.0 + h * 90.0));
      }
      void main() {
        vec2 uv = (gl_FragCoord.xy - 0.5 * res) / res.y;
        float n = fbm(uv * 2.2 + vec2(time * 0.015, scroll * 0.4));
        vec3 col = vec3(0.025, 0.028, 0.038) + vec3(0.03, 0.12, 0.34) * smoothstep(0.42, 0.85, n);
        col += stars(uv + vec2(time * 0.004, scroll * 0.08), 22.0) * 0.8;
        col += stars(uv + vec2(time * 0.008, scroll * 0.18), 11.0);

        // planet rising from the lower right
        vec2 c = vec2(0.5 * res.x / res.y, -0.78 + scroll * 0.06);
        vec2 q = uv - c;
        float d = length(q), R = 0.48;
        if (d < R) {
          vec3 normal = vec3(q / R, sqrt(1.0 - d * d / (R * R)));
          float light = max(dot(normal, normalize(vec3(-0.7, 0.7, 0.25))), 0.0);
          float bands = fbm(vec2(q.x * 4.0 + time * 0.03, q.y * 14.0));
          col = vec3(0.015, 0.025, 0.06) + vec3(0.07, 0.22, 0.55) * light * (0.5 + bands);
        }
        col += vec3(0.15, 0.4, 1.0) * exp(-abs(d - R) * 38.0) * smoothstep(-0.4, 0.5, q.y - q.x);

        // shooting star every 7 seconds
        float k = fract(time / 7.0) * 5.0;
        vec2 head = vec2(-0.7 + hash(vec2(floor(time / 7.0))), 0.55) + vec2(k, -k * 0.45);
        vec2 dir = normalize(vec2(1.0, -0.45)), rel = uv - head;
        float along = dot(rel, -dir), across = abs(rel.x * dir.y - rel.y * dir.x);
        col += vec3(0.7, 0.85, 1.0) * step(0.0, along) * smoothstep(0.22, 0.0, along) * smoothstep(0.003, 0.0, across);
        gl_FragColor = vec4(col, 1.0);
      }`
  })));

  const camera = new THREE.Camera();
  const draw = ms => {
    uniforms.time.value = still ? 0 : ms / 1000;
    uniforms.scroll.value = scrollY / innerHeight;
    renderer.render(scene, camera);
  };
  const resize = () => {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25) * 0.8);
    renderer.setSize(innerWidth, innerHeight, false);
    renderer.getDrawingBufferSize(uniforms.res.value);
    draw(0);
  };
  addEventListener("resize", resize);
  resize();
  if (!still) renderer.setAnimationLoop(draw);
})();
