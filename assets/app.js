/* =====================================================================
   OSAMA ANWAR — الصفحة الرئيسية
   بلا مكتبات. المحتوى والترتيب كله في data.js
   ===================================================================== */
(() => {
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = () => innerWidth <= 640;
const work = slug => WORK.find(w => w.slug === slug);
const play = v => { const p = v.play(); if (p) p.catch(() => {}); };

/* وضع توفير الطاقة في الآيفون (وبعض المتصفحات) يمنع التشغيل التلقائي حتى يلمس الزائر الشاشة.
   نعيد المحاولة مع كل لمسة أو ضغطة؛ والفيديو الشغّال أصلًا لا يتأثر */
const retry = [];
for (const e of ['touchend', 'click', 'keydown']) addEventListener(e, () => retry.forEach(f => f()), { passive: true });

/* يستدعي cb(ظاهر؟) كلما دخل العنصر الشاشة أو خرج منها */
const watch = (el, cb) => new IntersectionObserver(es => cb(es[es.length - 1].isIntersecting)).observe(el);

/* حلقة حركة واحدة لكل الأقسام */
const loops = [];
if (!CALM) {
  let last = performance.now();
  requestAnimationFrame(function tick(now) {
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    for (const f of loops) f(dt);
    requestAnimationFrame(tick);
  });
}

const box = $('#lightbox'), boxVid = $('video', box);

/* ═══════════════ الواجهة ═══════════════ */
{
  const vids = [...document.querySelectorAll('.panels video')];
  let on = true;
  const sync = () => vids.forEach(v => { if (!on || document.hidden || !box.hidden) v.pause(); else if (v.paused) play(v); });
  watch($('.screen'), v => { on = v; sync(); });
  document.addEventListener('visibilitychange', sync);
  retry.push(sync);
}

/* ═══════════════ الافتتاحية: النفق ═══════════════
   طيران داخل نفق جدرانه الأعمال، والموقع نفسه هو الضوء في آخره. صور الجدران من INTRO في data.js.
   تُتخطّى بأي لمسة، ولا تعمل عند الرجوع من صفحة مشروع أو مع تقليل الحركة. */
const root = document.documentElement;
if (root.classList.contains('intro')) {
  const END = 4.1, LENS = 1.6;
  const site = $('.frame'), h1 = $('.title h1'), sub = $('.title p');
  const cv = document.createElement('canvas');
  cv.className = 'tunnel'; cv.setAttribute('aria-hidden', 'true');
  const asp = innerWidth / innerHeight, dpr = Math.min(devicePixelRatio || 1, 1.5);
  cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
  document.body.append(cv);
  scrollTo(0, 0);

  const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  const rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  const g = cv.getContext('webgl', { antialias: true });
  let done = false, begin = 0, stale = false;

  const SKIP = ['pointerdown', 'keydown', 'wheel'];
  function finish() {
    if (done) return; done = true;
    for (const e of SKIP) removeEventListener(e, finish);
    h1.style.animation = sub.style.animation = 'none';       // الاسم ظاهر أصلًا، فلا يدخل مرة ثانية
    root.classList.remove('intro');
    site.style.transform = site.style.opacity = site.style.borderRadius = '';
    cv.remove();
    if (g) g.getExtension('WEBGL_lose_context')?.loseContext();
  }
  for (const e of SKIP) addEventListener(e, finish, { passive: true });

  function setup() {
    // أطلس 4×3: صور الواجهة الثلاث ثم صور INTRO التسع
    const cw = 289, ch = 432, atlas = document.createElement('canvas'), ac = atlas.getContext('2d');
    atlas.width = cw * 4; atlas.height = ch * 3; ac.fillStyle = '#2a261b'; ac.fillRect(0, 0, atlas.width, atlas.height);
    const urls = [...[...document.querySelectorAll('.panels video')].map(v => v.poster), ...INTRO.map(s => `assets/posters/${s}.jpg`)];
    const loads = urls.map(async (src, i) => {
      const m = new Image(); m.src = src; await m.decode();
      const s = Math.max(cw / m.naturalWidth, ch / m.naturalHeight), w = cw / s, h = ch / s;
      ac.drawImage(m, (m.naturalWidth - w) / 2, (m.naturalHeight - h) * .4, w, h, i % 4 * cw, (i >> 2) * ch, cw, ch);
      stale = true;
    });

    const p = g.createProgram();
    const add = (type, src) => { const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s); g.attachShader(p, s); };
    add(g.VERTEX_SHADER, `attribute vec3 p;attribute vec2 l;attribute vec3 d;varying vec2 L;varying vec3 D;varying float Z;
      void main(){L=l;D=d;Z=-p.z;gl_Position=vec4(p.x*${LENS}/${asp.toFixed(5)},p.y*${LENS},Z*1.0025-.1,Z);}`);
    add(g.FRAGMENT_SHADER, `precision highp float;varying vec2 L;varying vec3 D;varying float Z;uniform sampler2D T;
      void main(){
        vec2 e=abs(L-.5)-vec2(.475,.485)+.05;if(length(max(e,0.))+min(max(e.x,e.y),0.)>.05)discard;
        float i=floor(D.x+.5);vec2 u=clamp(L,.008,.992);
        vec3 c=texture2D(T,(vec2(mod(i,4.),floor(i/4.))+vec2(u.x,1.-u.y))/vec2(4.,3.)).rgb;
        c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,D.z);
        gl_FragColor=vec4(mix(vec3(.078),c,clamp(exp(-Z*.075)*D.y*1.5,0.,1.)),1.);}`);
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error('tunnel');
    g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    for (const [name, n, at] of [['p', 3, 0], ['l', 2, 12], ['d', 3, 20]]) { const a = g.getAttribLocation(p, name); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, n, g.FLOAT, false, 32, at); }
    g.bindTexture(g.TEXTURE_2D, g.createTexture());
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
    g.enable(g.DEPTH_TEST); g.viewport(0, 0, cv.width, cv.height); g.clearColor(.078, .078, .078, 1);
    stale = true;

    const R = Math.hypot(1, asp) * 1.12, COLS = asp > 1 ? 12 : 8, STEP = 2 * Math.PI * R / COLS * 1.5, RINGS = 13, DEPTH = STEP * RINGS + .6;
    return { loads, draw(t) {
      if (stale) { stale = false; g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, atlas); }
      const k = seg(t, .1, 4), cam = (DEPTH - LENS) * (.12 * k + .88 * k ** 2.7), roll = (.9 * k * k + .15 * k) * 1.1, color = seg(t, 1, 2.2), o = [];
      for (let r = 0; r < RINGS; r++) {
        const z0 = cam - r * STEP - 1, z1 = z0 - STEP * .97;
        if (z1 > -.11) continue;
        for (let i = 0; i < COLS; i++) {
          const a = .1 + r * .09 + rnd(r * 31 + i) * .25, lit = 1 - (1 - seg(t, a, a + .4)) ** 4;
          for (let q = 0; q < 3; q++) {                        // كل صورة ثلاث شرائح حتى تنحني مع الجدار
            const turn = j => (i + (q + j) / 3) / COLS * 2 * Math.PI + roll + (r % 2 ? 1 : -1) * t * .09 + r * .26, A = turn(0), B = turn(1);
            const v = [[A, z0, q / 3, 0], [B, z0, (q + 1) / 3, 0], [B, z1, (q + 1) / 3, 1], [A, z1, q / 3, 1]];
            for (const n of [0, 1, 2, 0, 2, 3]) { const [w, z, x, y] = v[n]; o.push(Math.cos(w) * R, Math.sin(w) * R, Math.min(z, -.11), x, y, (r * 5 + i * 7) % 12, lit, color); }
          }
        }
      }
      g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
      g.bufferData(g.ARRAY_BUFFER, new Float32Array(o), g.DYNAMIC_DRAW); g.drawArrays(g.TRIANGLES, 0, o.length / 8);
      site.style.transform = `scale(${LENS / (DEPTH - cam)})`;
      site.style.borderRadius = 40 * (1 - k) + 'px';
      site.style.opacity = seg(t, .2, .8);
    } };
  }
  try {
    if (!g) throw new Error('no webgl');
    const tunnel = setup();
    const frame = now => {
      if (done) return;
      begin ||= now;
      const t = (now - begin) / 1000;
      if (t >= END) return finish();
      tunnel.draw(t);
      requestAnimationFrame(frame);
    };
    // ننتظر الصور والخط، لكن ليس أكثر من ثانية ونصف؛ والمتأخر منها يظهر أثناء الطيران
    Promise.race([Promise.allSettled([...tunnel.loads, document.fonts.load('700 40px "Thmanyah Display"', 'أ')]), new Promise(r => setTimeout(r, 1500))])
      .then(() => { if (done) return; tunnel.draw(0); requestAnimationFrame(frame); });
    setTimeout(finish, 8000);   // ضمان: لا يعلق الموقع أبدًا
  } catch { finish(); }          // جهاز بلا WebGL يفتح الموقع مباشرة
}

/* ═══════════════ مشغل الفيديو ═══════════════ */
let lastFocus = null;
function openVideo(slug) {
  const w = work(slug); if (!w) return;
  lastFocus = document.activeElement;
  boxVid.poster = `assets/posters/${slug}.jpg`;
  boxVid.src = `assets/video/${slug}.mp4`;
  $('b', box).textContent = w.title;
  $('figcaption span', box).textContent = `${w.client} · ${w.tag}`;
  box.classList.toggle('wide', w.orient === 'h');
  box.hidden = false;
  document.body.style.overflow = 'hidden';
  $('main').inert = true;
  syncStage();
  $('.close', box).focus({ preventScroll: true });
  boxVid.muted = false;
  // إن منع المتصفح الصوت (فتح من رابط مباشر) نشغّله صامتًا بدل أن يبقى واقفًا
  const p = boxVid.play();
  if (p) p.catch(err => { if (err.name === 'NotAllowedError') { boxVid.muted = true; play(boxVid); } });
}
function closeVideo() {
  if (box.hidden) return;
  boxVid.pause(); boxVid.removeAttribute('src'); boxVid.load();
  box.hidden = true;
  document.body.style.overflow = '';
  $('main').inert = false;
  syncStage();
  if (lastFocus) lastFocus.focus({ preventScroll: true });
}
boxVid.addEventListener('error', () => { if (boxVid.getAttribute('src')) $('figcaption span', box).textContent = 'تعذّر تشغيل الفيديو — حدّث الصفحة وجرّب مرة ثانية'; });
$('.close', box).addEventListener('click', closeVideo);
box.addEventListener('click', e => { if (e.target === box) closeVideo(); });

/* ═══════════════ عجلة اللوجوهات ═══════════════ */
{
  const wheel = $('#wheel'), rotor = $('.rotor', wheel);
  // نكرّر القائمة حتى تمتلئ الدائرة مهما كان عدد العملاء
  const list = []; while (list.length < 18) list.push(...CLIENTS);
  const STEP = 360 / list.length;
  rotor.innerHTML = list.map((c, i) => `<a class="logo" href="#works" ${i >= CLIENTS.length ? 'aria-hidden="true" tabindex="-1"' : ''}>
    <img src="assets/logos/${c.file}.webp" alt="${c.name}" decoding="sync" draggable="false"></a>`).join('');
  const items = [...rotor.children];

  let R = 1000;
  function layout() {
    const vw = document.documentElement.clientWidth, w = items[0].offsetWidth || 100;
    const peek = Math.max(56, Math.min(vw * 0.09, 100));
    const dip = Math.min(vw * 0.18, 260);
    R = Math.max((vw * vw / 4 + dip * dip) / (2 * dip), list.length * w * 1.45 / (2 * Math.PI));
    const drop = R - Math.sqrt(Math.max(R * R - vw * vw / 4, 0));
    wheel.style.height = Math.round(peek + drop + w * 0.4 + 14) + 'px';
    rotor.style.top = R + peek + 'px';
    items.forEach((it, i) => { it.style.transform = `rotate(${i * STEP}deg) translateY(${-R}px)`; });
  }
  layout(); addEventListener('resize', layout);

  let angle = 0, speed = -5, target = -5, on = true;
  watch(wheel, v => { on = v; });
  wheel.addEventListener('pointerover', e => { if (e.pointerType === 'mouse' && e.target.closest('.logo')) target = 0; });
  wheel.addEventListener('pointerout', () => { target = -5; });

  /* السحب بالماوس أو باللمس: العجلة تتبع الإصبع، وبعد الإفلات تهدأ وترجع لسرعتها */
  let drag = null, moved = false;
  const turn = () => { rotor.style.transform = `rotate(${angle}deg)`; };
  wheel.addEventListener('dragstart', e => e.preventDefault());
  wheel.addEventListener('pointerdown', e => {
    if (e.button) return;
    drag = { start: e.clientX, last: e.clientX, t: e.timeStamp }; moved = false;
  });
  addEventListener('pointermove', e => {
    if (!drag) return;
    if (!moved && Math.abs(e.clientX - drag.start) > 8) { moved = true; speed = 0; wheel.classList.add('dragging'); }
    if (!moved) return;
    const deg = (e.clientX - drag.last) / R * 180 / Math.PI;
    speed = speed * 0.6 + deg / Math.max(e.timeStamp - drag.t, 1) * 1000 * 0.4;
    drag.last = e.clientX; drag.t = e.timeStamp;
    angle = (angle + deg) % 360; turn();
  });
  const end = e => {
    if (!drag) return;
    if (moved) speed = e.timeStamp - drag.t > 80 ? 0 : Math.max(-120, Math.min(120, speed));
    drag = null; wheel.classList.remove('dragging');
    setTimeout(() => { moved = false; }, 0);
  };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  wheel.addEventListener('click', e => { if (moved) e.preventDefault(); }, true);

  loops.push(dt => {
    if (!on || (drag && moved)) return;
    speed += (target - speed) * Math.min(1, dt * (Math.abs(speed) > 8 ? 3 : 5));
    angle = (angle + speed * dt) % 360; turn();
  });
}

/* ═══════════════ كاروسيل الأعمال ═══════════════ */
const stage = $('#stage'), N = REELS.length;
let current = 0, cardW = 280, stageOn = false, swiped = false, settle = 0;
const cards = REELS.map(slug => {
  const w = work(slug), el = document.createElement('button');
  el.className = w.fit ? 'reel fit' : 'reel'; el.type = 'button';
  el.setAttribute('aria-label', `تشغيل ${w.title} — ${w.client}`);
  el.innerHTML = `<span><video muted loop playsinline preload="none" tabindex="-1" poster="assets/posters/${slug}.jpg" data-src="assets/preview/${slug}.mp4"></video></span>`;
  el.addEventListener('click', () => { if (!swiped) openVideo(slug); });
  stage.append(el);
  return el;
});
const dist = i => { const d = (i - current + N) % N; return d > N / 2 ? d - N : d; };
const reach = () => Math.ceil((innerWidth / 2) / (cardW * 0.55)) + 1;

function render() {
  const max = reach();
  cards.forEach((c, i) => {
    const d = dist(i), a = Math.abs(d), off = a > max;
    c.style.zIndex = 60 - a;
    c.style.opacity = off ? 0 : 1;
    c.style.pointerEvents = off ? 'none' : 'auto';
    c.tabIndex = d === 0 ? 0 : -1;
    c.style.transform = `translateY(-50%) translateX(${d * cardW * 0.55}px) scale(${0.9 ** a}) rotateY(${d ? (d > 0 ? -13 : 13) : 0}deg)`;
  });
}
/* المعاينات تعمل فقط والقسم ظاهر، وللبطاقات التي على الشاشة */
function syncStage() {
  const max = reach();
  cards.forEach((c, i) => {
    const v = $('video', c);
    if (stageOn && box.hidden && !document.hidden && Math.abs(dist(i)) <= max) {
      if (!v.src) v.src = v.dataset.src;
      if (v.paused) play(v);
    } else if (!v.paused) v.pause();
  });
}
function go(dir) {
  current = (current + dir + N) % N;
  render(); clearTimeout(settle); settle = setTimeout(syncStage, 260);
}
function layoutStage() {
  const h = stage.clientHeight * 0.86 * 9 / 16;
  cardW = Math.max(phone() ? 120 : 160, Math.min(h, innerWidth * (phone() ? 0.42 : 0.62), 330));
  stage.style.setProperty('--card-w', cardW + 'px');
  render(); syncStage();
}
$('#nextBtn').addEventListener('click', () => go(1));
$('#prevBtn').addEventListener('click', () => go(-1));
layoutStage(); addEventListener('resize', layoutStage);
watch(stage, v => { stageOn = v; syncStage(); });
retry.push(syncStage);
document.addEventListener('visibilitychange', syncStage);

let startX = null;
stage.addEventListener('pointerdown', e => { startX = e.clientX; });
addEventListener('pointerup', e => {
  if (startX === null) return;
  const dx = e.clientX - startX; startX = null;
  if (Math.abs(dx) > 40) { swiped = true; go(dx < 0 ? 1 : -1); setTimeout(() => { swiped = false; }, 100); }
});
addEventListener('pointercancel', () => { startX = null; });
addEventListener('keydown', e => {
  if (!box.hidden) { if (e.key === 'Escape') closeVideo(); return; }
  if (!stageOn) return;
  if (e.key === 'ArrowRight') go(1);
  if (e.key === 'ArrowLeft') go(-1);
});

/* ═══════════════ شريط الإنتاجات ═══════════════ */
function marquee(track, cardHTML, speed) {
  const strip = track.parentElement;
  track.innerHTML = `<div class="set">${cardHTML}</div><div class="set" aria-hidden="true">${cardHTML}</div>`;
  track.lastElementChild.querySelectorAll('a').forEach(a => { a.tabIndex = -1; });
  if (CALM) { strip.classList.add('still'); return; }

  let x = 0, loop = 0, hover = false, on = false, drag = null, moved = false;
  // نقيس بأحجام البطاقات الثابتة، لا أثناء توسّعها
  const measure = () => { if (!hover) loop = track.firstElementChild.offsetWidth; };
  const draw = () => { if (loop) { x = ((x % loop) - loop) % loop; track.style.transform = `translateX(${x}px)`; } };
  measure(); addEventListener('resize', measure); addEventListener('load', measure);
  watch(strip, v => { on = v; });

  track.addEventListener('pointerover', e => { if (e.pointerType === 'mouse' && e.target.closest('.card')) hover = true; });
  track.addEventListener('pointerleave', () => { hover = false; });
  track.addEventListener('focusin', () => { hover = true; });
  track.addEventListener('focusout', () => { hover = false; });

  /* السحب بالماوس أو باللمس، مع انزلاق خفيف بعد الإفلات */
  let v = 0;
  strip.addEventListener('dragstart', e => e.preventDefault());
  strip.addEventListener('pointerdown', e => {
    if (e.button) return;
    drag = { start: e.clientX, last: e.clientX, t: e.timeStamp }; moved = false; v = 0;
  });
  addEventListener('pointermove', e => {
    if (!drag) return;
    if (!moved && Math.abs(e.clientX - drag.start) > 8) { moved = true; strip.classList.add('dragging'); }
    if (!moved) return;
    const dx = e.clientX - drag.last, ms = Math.max(e.timeStamp - drag.t, 1);
    v = v * 0.6 + (dx / ms * 1000) * 0.4;
    drag.last = e.clientX; drag.t = e.timeStamp;
    x += dx; draw();
  });
  const end = e => {
    if (!drag) return;
    if (e.timeStamp - drag.t > 80) v = 0;      // توقّف قبل الإفلات: بلا انزلاق
    v = Math.max(-2500, Math.min(2500, v));
    drag = null; strip.classList.remove('dragging');
    setTimeout(() => { moved = false; }, 0);   // بعد حدث click مباشرة
  };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  // السحب لا يفتح الفيلم، والضغطة العادية تفتحه
  strip.addEventListener('click', e => { if (moved) e.preventDefault(); }, true);

  loops.push(dt => {
    if (drag || !loop) return;
    if (Math.abs(v) > 12) { x += v * dt; v *= Math.exp(-4 * dt); draw(); return; }
    if (hover || !on) return;
    x -= speed() * dt; draw();
  });
}

marquee($('#prodTrack'), PRODUCTIONS.map(slug => {
  const w = work(slug);
  return `<a class="card cover" href="project.html?p=${slug}" draggable="false">
    <img src="assets/covers/${slug}.webp" alt="" width="800" height="1132" decoding="async" draggable="false">
    <video data-src="assets/preview/${slug}.mp4" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>
    <span class="cap"><small>${w.client}</small><b>${w.title}</b></span></a>`;
}).join(''), () => 55);

/* كل بطاقة ظاهرة على الشاشة تعرض مقطعًا متحركًا فوق غلافها، وتتوقف حين تخرج */
{
  const vids = [...document.querySelectorAll('#prodTrack video')], seen = new Set();
  const sync = () => vids.forEach(v => {
    if (!seen.has(v) || document.hidden || !box.hidden) { v.pause(); return; }
    if (!v.src) v.src = v.dataset.src;
    if (v.paused) play(v);
  });
  const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); sync(); }, { threshold: .15 });
  vids.forEach(v => { v.muted = true; v.addEventListener('playing', () => v.classList.add('live')); io.observe(v); });
  document.addEventListener('visibilitychange', sync);
  retry.push(sync);
}

/* زر الواتساب العائم يختفي عند الختام لأن الزر الكبير موجود هناك */
watch($('.final-foot'), v => $('.wa').classList.toggle('away', v));

/* روابط قديمة بصيغة #/slug ما زالت تعمل */
{
  const m = location.hash.match(/^#\/([\w-]+)$/);
  if (m && PRODUCTIONS.includes(m[1])) location.replace('project.html?p=' + m[1]);
  else if (m) openVideo(m[1]);
}
})();
