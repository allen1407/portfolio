const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (n) => Math.max(0, Math.min(1, n));

// ---------- Entrances ----------
$$('[data-in]').forEach((el) => {
  const i = [...el.parentNode.children].filter((c) => c.hasAttribute('data-in')).indexOf(el);
  el.style.setProperty('--d', `${(i % 4) * 80}ms`);
});
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { rootMargin: '0px 0px -7% 0px' });
$$('[data-in]').forEach((el) => io.observe(el));

// ---------- Scroll: progress bar, words lighting up, squiggle, menu ----------
const statement = $('#statement');
statement.innerHTML = statement.textContent.split(' ').map((w) => `<span>${w}</span>`).join(' ');
const words = [...statement.children], squiggle = $('#squiggle'), topBtn = $('.top');
const spots = $$('.dock a').map((a) => ({ a, el: $(a.hash) }));
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  document.documentElement.style.setProperty('--p', clamp(scrollY / max));
  topBtn.classList.toggle('on', scrollY > innerHeight);
  const here = spots.filter((s) => s.el.getBoundingClientRect().top < innerHeight * 0.45)
    .sort((x, y) => y.el.offsetTop - x.el.offsetTop)[0];
  spots.forEach((s) => (s === here ? s.a.setAttribute('aria-current', 'true') : s.a.removeAttribute('aria-current')));
  if (calm) return;
  const r = statement.getBoundingClientRect();
  const lit = clamp((innerHeight * 0.88 - r.top) / (r.height + innerHeight * 0.32)) * (words.length + 3);
  words.forEach((w, i) => w.style.setProperty('--o', clamp((lit - i) / 3)));
  const q = squiggle.parentNode.getBoundingClientRect();
  squiggle.style.setProperty('--draw', clamp((innerHeight * 0.85 - q.top) / (innerHeight * 0.62)));
}
let queued = false;
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; onScroll(); }); } }, { passive: true });
addEventListener('resize', onScroll);
onScroll();

// ---------- Hero waves ----------
{
  const c = $('#waves'), g = c.getContext('2d');
  let w, h, seen = true, raf, bend = 0, aim = 0;
  const draw = (ms) => {
    const t = ms / 1000;
    bend += (aim - bend) * 0.04;
    g.clearRect(0, 0, w, h);
    g.lineWidth = 0.7;
    for (let n = 0; n < 34; n++) {
      const k = n / 33;
      g.strokeStyle = `rgba(0,0,0,${0.1 + 0.32 * Math.abs(k - 0.5) ** 1.3})`;
      g.beginPath();
      for (let x = 0; x <= w + 12; x += 12) {
        const u = x / w, swell = Math.sin(u * Math.PI);
        const y = h * 0.5 + swell * (Math.sin(u * 5.2 + t * 0.45 + k * 1.5) * h * 0.075 + Math.sin(u * 9 - t * 0.3 + k * 2.4) * h * 0.03 + bend * h * 0.09 * (k + 0.3));
        x ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.stroke();
    }
    raf = seen && !calm ? requestAnimationFrame(draw) : 0;
  };
  const fit = () => {
    const d = Math.min(devicePixelRatio, 2);
    w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; g.setTransform(d, 0, 0, d, 0, 0);
    if (!raf) draw(0);
  };
  new ResizeObserver(fit).observe(c);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf && w) raf = requestAnimationFrame(draw); }).observe(c);
  $('.hero').addEventListener('pointermove', (e) => { aim = (e.clientY / innerHeight - 0.5) * 2; });
}

// ---------- Cards tilt toward the pointer ----------
if (!calm && matchMedia('(hover:hover)').matches) {
  for (const el of $$('.card')) {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      const k = 5;
      el.style.transform = `perspective(1000px) rotateX(${-y * k}deg) rotateY(${x * k}deg)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transition = 'transform .6s cubic-bezier(.16,1,.3,1)'; el.style.transform = ''; });
    el.addEventListener('pointerenter', () => { el.style.transition = 'transform .12s linear'; });
  }
}

// ---------- Talking avatar ----------
{
  const stage = $('#stage'), input = $('#word'), track = $('#track'), chips = $$('.chips button');
  const HEIGHT = { A: 100, B: 82, C: 56, D: 66, E: 46, F: 60, G: 30, H: 40, X: 14 };
  let lib, avatar, said, turn = 0;
  const load = async () => {
    lib = await import('./avatar/avatar.js');
    build();
    try {
      avatar = await lib.createAvatar(stage.querySelector('canvas'), {
        calm,
        onShape: (i) => [...track.children].forEach((li, n) => li.classList.toggle('on', n === i)),
      });
      stage.classList.add('live');
    } catch (err) { console.warn('3D avatar unavailable, showing the picture', err); }
  };
  async function build() {
    const mine = ++turn, text = input.value.trim();
    chips.forEach((c) => c.setAttribute('aria-pressed', c.dataset.word === text));
    said = null;
    if (!lib) return;
    const f = text ? await lib.framesFor(text) : { kfs: [], duration: 0 };
    if (mine !== turn) return;
    said = f;
    track.replaceChildren(...f.kfs.map((k, i) => {
      const li = document.createElement('li');
      li.style.setProperty('--d', 100 * Math.max(0.02, (f.kfs[i + 1]?.t ?? f.duration) - k.t));
      li.style.setProperty('--h', `${HEIGHT[k.v.slice(-1)] * 0.84}%`);
      return li;
    }));
  }
  async function speak(aloud) {
    await build();
    if (!avatar || !said?.kfs.length) return;
    const clip = said, seconds = Math.max(0.9, clip.duration * 1.35);
    if (calm) avatar.hold(clip.kfs.find((k) => /[ABCF]$/.test(k.v))?.v ?? clip.kfs[0].v);
    if (!window.speechSynthesis || !aloud) return calm || avatar.speak(clip, seconds);
    // Only voices installed on the device, so what people type never leaves it
    const lang = document.activeElement?.lang || lib.languageOf(input.value);
    const find = (l) => speechSynthesis.getVoices().find((v) => v.localService && v.lang.toLowerCase().startsWith(l));
    const voice = find(lang) || find(lib.languageOf(input.value));
    speechSynthesis.cancel();
    if (!voice) return calm || avatar.speak(clip, seconds);
    const u = new SpeechSynthesisUtterance(input.value);
    u.voice = voice; u.lang = voice.lang; u.rate = 0.85;
    if (!calm) {
      let begun = false;
      const go = () => { if (!begun) { begun = true; avatar.speak(clip, seconds); } };
      u.onstart = go; setTimeout(go, 600);
    }
    speechSynthesis.speak(u);
  }
  window.speechSynthesis?.getVoices();
  let wait;
  input.addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(() => speak(false), 450); });
  $('#sayForm').addEventListener('submit', (e) => { e.preventDefault(); clearTimeout(wait); speak(true); });
  chips.forEach((c) => c.addEventListener('click', () => { input.value = c.dataset.word; c.focus(); speak(true); }));
  build();
  let ready;
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); ready = load(); } }, { rootMargin: '900px' }).observe(stage);
  new IntersectionObserver(async ([e], o) => { if (e.isIntersecting) { o.disconnect(); await ready; speak(false); } }, { threshold: 0.55 }).observe(stage);
}

// ---------- Skills fall into a pile you can throw around ----------
if (!calm) new IntersectionObserver(async ([e], o) => {
  if (!e.isIntersecting) return;
  o.disconnect();
  const { default: M } = await import('./vendor/matter.js');
  await document.fonts.ready;
  const pit = $('#pit'), items = [...pit.children].map((el) => ({ el, w: el.offsetWidth, h: el.offsetHeight }));
  pit.classList.add('falling');
  const engine = M.Engine.create({ enableSleeping: true }), W = () => pit.clientWidth, H = () => pit.clientHeight;
  let walls = [];
  const wall = () => {
    M.Composite.remove(engine.world, walls);
    const o = { isStatic: true };
    walls = [M.Bodies.rectangle(W() / 2, H() + 50, W() * 3, 100, o), M.Bodies.rectangle(-50, 0, 100, H() * 8, o), M.Bodies.rectangle(W() + 50, 0, 100, H() * 8, o)];
    M.Composite.add(engine.world, walls);
    items.forEach(({ body }) => { if (body) { M.Sleeping.set(body, false); if (body.position.x > W()) M.Body.setPosition(body, { x: W() - 80, y: 0 }); } });
  };
  items.forEach((it, i) => {
    it.body = M.Bodies.rectangle(it.w / 2 + Math.random() * (W() - it.w), -60 - i * 48, it.w, it.h, { chamfer: { radius: it.h / 2 - 1 }, restitution: 0.35, friction: 0.25, angle: Math.random() - 0.5 });
    it.el.style.transform = 'translateY(-200px)';
  });
  wall();
  M.Composite.add(engine.world, items.map((i) => i.body));
  new ResizeObserver(wall).observe(pit);
  let held;
  const at = (ev) => { const r = pit.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; };
  pit.addEventListener('pointerdown', (ev) => {
    const it = ev.pointerType === 'mouse' && items.find((i) => i.el === ev.target);
    if (!it) return;
    M.Sleeping.set(it.body, false);
    held = M.Constraint.create({ pointA: at(ev), bodyB: it.body, stiffness: 0.12, damping: 0.1, length: 0 });
    M.Composite.add(engine.world, held);
  });
  addEventListener('pointermove', (ev) => { if (held) { held.pointA = at(ev); M.Sleeping.set(held.bodyB, false); } });
  addEventListener('pointerup', () => { if (held) { M.Composite.remove(engine.world, held); held = null; } });
  let on = false, last = 0, owed = 0;
  const step = (t) => {
    if (!on) return;
    owed = Math.min(owed + t - last, 50); last = t;
    for (; owed >= 16.6; owed -= 16.6) M.Engine.update(engine, 16.6);
    for (const { el, body, w, h } of items) el.style.transform = `translate(${body.position.x - w / 2}px,${body.position.y - h / 2}px) rotate(${body.angle}rad)`;
    requestAnimationFrame(step);
  };
  new IntersectionObserver(([x]) => { if (x.isIntersecting && !on) { on = true; last = performance.now(); requestAnimationFrame(step); } else if (!x.isIntersecting) on = false; }).observe(pit);
}, { threshold: 0.15 }).observe($('#pit'));
