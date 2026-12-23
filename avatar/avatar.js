// The talking avatar: the character, language rules and mouth tuning from the Bhashini contribution (indic-viseme).
import { WebGLRenderer, Scene, PerspectiveCamera, HemisphereLight, DirectionalLight, ACESFilmicToneMapping, Clock, Vector3, Quaternion, GLTFLoader, MeshoptDecoder } from '../vendor/three.js';

// First letter of each script's Unicode block, and the language rules to use for it
const SCRIPTS = [[0x900, 'hi'], [0x980, 'bn'], [0xa00, 'pa'], [0xa80, 'gu'], [0xb80, 'ta'], [0xc00, 'te'], [0xc80, 'kn'], [0xd00, 'ml']];
export const languageOf = (text) => {
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    const hit = SCRIPTS.find(([start]) => cp >= start && cp < start + 0x80);
    if (hit) return hit[1];
  }
  return 'en';
};

const LATIN = [
  [/^(sh|ch|th)/, 'H'], [/^ph/, 'G'], [/^(ee|ea|ai|ay|ei)/, 'C'], [/^(oo|ou)/, 'F'], [/^(aa|ah|au|aw)/, 'A'],
  [/^a/, 'A'], [/^[eiy]/, 'C'], [/^o/, 'B'], [/^[uw]/, 'F'], [/^[bmp]/, 'X'], [/^[fv]/, 'G'], [/^[kgqhx]/, 'E'], [/^[a-z]/, 'H'],
];
function latinFrames(text) {
  const kfs = [];
  let t = 0.05;
  for (const word of text.normalize('NFD').toLowerCase().replace(/[^a-z\s]/g, '').split(/\s+/)) {
    for (let i = 0; i < word.length;) {
      const [re, v] = LATIN.find(([r]) => r.test(word.slice(i)));
      kfs.push({ t, v: `viseme_${v}`, w: 0.95 });
      t += 'ABCF'.includes(v) ? 0.13 : 0.08;
      i += word.slice(i).match(re)[0].length;
    }
    kfs.push({ t, v: 'viseme_X', w: 0.6 });
    t += 0.08;
  }
  return { kfs, duration: t };
}
export async function framesFor(text, lang = languageOf(text)) {
  if (lang === 'en') return latinFrames(text);
  const { textToKeyframes } = await import(`./visemes/${lang}.js`);
  return textToKeyframes(text);
}

// The rules name shapes A to H and X; the character's face uses the Oculus set. [face shape, jaw drop]
const FACE = {
  X: ['sil', 0], A: ['aa', 0.34], B: ['O', 0.22], C: ['I', 0.11], D: ['E', 0.2],
  E: ['kk', 0.15], F: ['U', 0.13], G: ['FF', 0.05], H: ['nn', 0.09],
};
const JAW_SCALE = 2, GAIN = 1.2;

export async function createAvatar(canvas, { onShape = () => {}, calm = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = ACESFilmicToneMapping;
  const scene = new Scene(), camera = new PerspectiveCamera(24, 1, 0.05, 50);
  scene.add(new HemisphereLight(0xffffff, 0x8a8f98, 1.7));
  const key = new DirectionalLight(0xfff4e6, 2.4); key.position.set(1.4, 2.6, 3); scene.add(key);
  const rim = new DirectionalLight(0xffc2ad, 1.6); rim.position.set(-2.5, 2.2, -3.5); scene.add(rim);

  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(new URL('./avatar.glb', import.meta.url).href);
  const body = gltf.scene, faces = [], bone = {};
  scene.add(body);
  body.traverse((o) => {
    o.frustumCulled = false;
    if (o.isBone) bone[o.name] = o;
    if (o.morphTargetDictionary) faces.push(o);
  });
  const morph = (name, to, ease = 1) => faces.forEach((m) => {
    const i = m.morphTargetDictionary[name];
    if (i !== undefined) m.morphTargetInfluences[i] += (to - m.morphTargetInfluences[i]) * ease;
  });

  // The file has no animations, so lower the arms by hand and move him in code
  body.updateMatrixWorld(true);
  const at = (b) => b.getWorldPosition(new Vector3());
  const turnBy = (b, q) => {
    const parent = b.parent.getWorldQuaternion(new Quaternion());
    b.quaternion.premultiply(parent.clone().invert().multiply(q).multiply(parent));
    b.updateMatrixWorld(true);
  };
  for (const side of ['Left', 'Right']) {
    const x = Math.sign(at(bone[side + 'Arm']).x);
    const aim = (a, b, dir) => turnBy(bone[a], new Quaternion().setFromUnitVectors(at(bone[b]).sub(at(bone[a])).normalize(), dir.normalize()));
    aim(side + 'Arm', side + 'ForeArm', new Vector3(x * 0.2, -1, -0.04));
    aim(side + 'ForeArm', side + 'Hand', new Vector3(x * 0.06, -1, 0.16));
  }
  const moving = ['Spine2', 'Neck', 'Head'].map((n) => bone[n]);
  const rest = moving.map((b) => b.quaternion.clone());
  const pose = (b, yaw, pitch, roll) => {
    turnBy(b, new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), yaw)
      .multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), pitch))
      .multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), roll)));
  };
  morph('mouthSmileLeft', 0.22); morph('mouthSmileRight', 0.22);

  const head = at(bone.Head);
  const size = () => {
    const { clientWidth: w, clientHeight: h } = canvas.parentElement;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const y = head.y + 0.035;
    camera.position.set(head.x, y + 0.04, head.z + Math.max(1.16, 0.8 / camera.aspect));
    camera.lookAt(head.x, y, head.z);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };
  size(); new ResizeObserver(size).observe(canvas.parentElement);

  let frames = null, start = 0, end = 0, speed = 1, talk = 0, shown = -1, visible = false, raf = 0, time = 0, blinkAt = 1.5;
  const look = { x: 0, y: 0 }, now = { x: 0, y: 0 }, clock = new Clock();
  if (!calm) addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect(), c = (n) => Math.max(-1, Math.min(1, n));
    look.x = c((e.clientX - r.left - r.width / 2) / innerWidth * 2);
    look.y = c((e.clientY - r.top - r.height * 0.4) / innerHeight * 2);
  }, { passive: true });

  // Blend from one shape into the next, since a real mouth starts the next sound early
  const mouth = (cur, next, mix, ease) => {
    const goal = {};
    let jaw = 0;
    for (const [k, part] of [[cur, 1 - mix], [next, mix]]) {
      if (!k) continue;
      const [name, drop] = FACE[k.v.slice(-1)];
      goal[name] = Math.max(goal[name] ?? 0, Math.min(k.w * GAIN, 1) * part);
      jaw += drop * k.w * part;
    }
    for (const [name] of Object.values(FACE)) morph('viseme_' + name, goal[name] ?? 0, ease);
    morph('jawOpen', Math.min(jaw * JAW_SCALE, 0.45), ease);
  };
  const tick = () => {
    raf = visible ? requestAnimationFrame(tick) : 0;
    const dt = Math.min(clock.getDelta(), 0.05), ease = (rate) => 1 - Math.exp(-dt * rate);
    time += dt;
    if (frames) {
      const t = (performance.now() - start) / 1000 * speed;
      let i = -1;
      while (i + 1 < frames.length && frames[i + 1].t <= t) i++;
      if (i !== shown) { shown = i; onShape(i); }
      if (i >= 0) {
        const cur = frames[i], next = frames[i + 1], till = next?.t ?? end;
        const fade = Math.min((till - cur.t) * 0.45, 0.09);
        mouth(cur, next, fade > 0 ? Math.max(0, Math.min(1, (t - till + fade) / fade)) : 0, ease(45));
      }
      if (t > end) { frames = null; shown = -1; onShape(-1); }
    } else mouth(null, null, 0, ease(12));
    if (!calm) {
      talk += ((frames ? 1 : 0) - talk) * ease(6);
      now.x += (look.x - now.x) * ease(5); now.y += (look.y - now.y) * ease(5);
      moving.forEach((b, i) => b.quaternion.copy(rest[i]));
      body.updateMatrixWorld(true);
      const sway = Math.sin(time * 0.8), nod = Math.sin(time * 5.2) * 0.035 * talk;
      pose(moving[0], sway * 0.015, Math.sin(time * 1.5) * 0.008, 0);
      pose(moving[1], now.x * 0.16, now.y * 0.07, sway * 0.01);
      pose(moving[2], now.x * 0.24, now.y * 0.1 + nod, Math.sin(time * 2.3) * 0.03 * talk + sway * 0.012);
      const right = Math.max(0, now.x) * 0.4, left = Math.max(0, -now.x) * 0.4;
      morph('eyeLookOutLeft', right); morph('eyeLookInRight', right); morph('eyeLookInLeft', left); morph('eyeLookOutRight', left);
      morph('browInnerUp', 0.28 * talk * (0.5 + 0.5 * Math.sin(time * 3.1)));
      const since = time - blinkAt, shut = since < 0 ? 0 : Math.max(0, 1 - Math.abs(since - 0.08) / 0.08);
      morph('eyeBlinkLeft', shut); morph('eyeBlinkRight', shut);
      if (since > 0.2) blinkAt = time + 1.8 + Math.random() * 3;
    }
    renderer.render(scene, camera);
  };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) { clock.getDelta(); tick(); }
  }).observe(canvas);

  return {
    // seconds: how long the word should take, so the mouth can match a voice
    speak({ kfs, duration }, seconds) {
      frames = kfs; end = duration; shown = -1; start = performance.now(); speed = duration / seconds;
    },
    hold(v) { frames = null; mouth({ v, w: 1 }, null, 0, 1); renderer.render(scene, camera); },
  };
}
