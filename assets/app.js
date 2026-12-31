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

/* ═══════════════ الافتتاحية: قصّ ← تلوين ← تسليم ═══════════════
   الموقع «يتمنتج» أمام الزائر على الواجهة نفسها. INTRO في data.js يحدد اللقطات.
   تُتخطّى بأي لمسة، ولا تعمل عند الرجوع من صفحة مشروع أو مع تقليل الحركة. */
const root = document.documentElement;
if (root.classList.contains('intro')) {
  const screen = $('.screen'), panels = [...document.querySelectorAll('.panels div')], h1 = $('.title h1');
  const CUTS = [.12, .4, .65, .87, 1.06, 1.22, 1.36, 1.48, 1.58, 1.72, 1.8, 1.88];   // إيقاع يتسارع
  const COL = [0, 2, 1, 2, 0, 1, 0, 1, 2, 0, 1, 2];
  const GRADE = [2.05, 2.9], SPAN = 2.05;
  const poster = i => i < INTRO.length ? `assets/posters/${INTRO[i]}.jpg` : `assets/hero/${COL[i] + 1}.jpg?v=5`;
  const make = (cls, parent, tag = 'div') => { const e = document.createElement(tag); e.className = cls; parent.append(e); return e; };

  const temp = panels.map(p => make('dark', p));
  const raw = make('raw', screen), wipe = make('wipe', screen);
  const dock = make('dock', document.body); dock.setAttribute('aria-hidden', 'true');
  dock.innerHTML = '<div class="dock-top"><span class="steps"><i>CUT</i><i>COLOR</i><i>DELIVER</i></span><span class="tc">00:00:00:00</span></div><div class="tracks"><div></div><div></div><div></div><b class="head-line"></b></div>';
  const skip = make('skip', document.body, 'button'); skip.type = 'button'; skip.textContent = 'تخطّي';
  const steps = [...dock.querySelectorAll('.steps i')], tc = $('.tc', dock), rows = [...dock.querySelectorAll('.tracks>div')], line = $('.head-line', dock);
  const size = () => dock.style.setProperty('--dock', Math.max(innerHeight - screen.getBoundingClientRect().bottom, Math.min(innerHeight * .27, 230)) + 'px');
  scrollTo(0, 0); size(); addEventListener('resize', size);

  let done = false, next = 0, start = 0;
  const clips = [];
  function cut(i) {
    const c = COL[i], from = CUTS[i], to = CUTS[CUTS.findIndex((t, k) => k > i && COL[k] === c)] || SPAN;
    if (i < INTRO.length) {
      const img = make('shot', panels[c], 'img'); img.alt = ''; img.src = poster(i); img.style.zIndex = 1; temp.push(img);
      img.animate([{ transform: 'scale(1.09)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
    } else panels[c].querySelectorAll('.shot,.dark').forEach(e => e.remove());        // تحته فيديو الواجهة الحي
    const clip = make('clip', rows[c]);
    clip.style.cssText = `left:${from / SPAN * 100}%;width:calc(${(to - from) / SPAN * 100}% - 3px);background-image:url(${poster(i)})`;
    clip.animate([{ transform: 'translateY(-60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 160, easing: 'ease-out' });
    clips.push(clip);
  }
  function snapName() {
    const name = h1.textContent;
    h1.classList.add('cutting');
    const a = make('half a', h1, 'span'), b = make('half b', h1, 'span'), blade = make('blade', h1, 'span');
    for (const e of [a, b, blade]) e.setAttribute('aria-hidden', 'true');
    a.textContent = b.textContent = name;
    const o = { duration: 620, easing: 'cubic-bezier(.7,0,.15,1)', fill: 'both' };
    a.animate([{ transform: 'translateX(9%)', opacity: 0 }, { transform: 'translateX(9%)', opacity: 1, offset: .25 }, { transform: 'none', opacity: 1 }], o);
    b.animate([{ transform: 'translateX(-9%)', opacity: 0 }, { transform: 'translateX(-9%)', opacity: 1, offset: .25 }, { transform: 'none', opacity: 1 }], o);
    blade.animate([{ clipPath: 'inset(-20px 0 -20px 100%)' }, { clipPath: 'inset(-20px 0)', offset: .45 }, { clipPath: 'inset(-20px 0)', opacity: 1, offset: .75 }, { clipPath: 'inset(-20px 0)', opacity: 0 }], { duration: 900, fill: 'both' });
    setTimeout(() => { for (const e of [a, b, blade]) e.remove(); h1.classList.remove('cutting'); }, 920);
  }
  function deliver() {
    if (done) return; done = true;
    removeEventListener('resize', size);
    for (const e of [...temp, raw, wipe, skip]) e.remove();
    dock.animate([{ transform: 'none' }, { transform: 'translateY(100%)' }], { duration: 520, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'both' }).onfinish = () => dock.remove();
    h1.style.animation = 'none'; snapName();
    root.classList.remove('intro');
    for (const [e, f] of EVENTS_OUT) removeEventListener(e, f);
  }
  const EVENTS_OUT = [['pointerdown', deliver], ['keydown', deliver], ['wheel', deliver]];
  for (const [e, f] of EVENTS_OUT) addEventListener(e, f, { passive: true });

  function frame(now) {
    if (done) return;
    start ||= now;
    const t = (now - start) / 1000;
    while (next < CUTS.length && t >= CUTS[next]) cut(next++);
    const f = Math.floor(t * 25), two = n => String(n).padStart(2, '0');
    tc.textContent = `00:00:${two(Math.floor(f / 25))}:${two(f % 25)}`;
    line.style.left = Math.min(t / SPAN, 1) * 100 + '%';
    const g = Math.max(0, Math.min(1, (t - GRADE[0]) / (GRADE[1] - GRADE[0]))), e = g * g * (3 - 2 * g), left = (1 - e) * 100;
    if (g > 0) {
      raw.style.clipPath = `inset(0 ${100 - left}% 0 0)`; wipe.style.left = left + '%'; wipe.style.opacity = g < 1 ? 1 : 0;
      clips.forEach(c => { if (!c.graded && c.offsetLeft / rows[0].offsetWidth * 100 >= left - 4) { c.graded = true; c.classList.add('graded'); } });
    }
    const s = t < GRADE[0] ? 0 : t < GRADE[1] ? 1 : 2;
    steps.forEach((x, i) => x.classList.toggle('on', i === s));
    if (t >= GRADE[1] + .18) return deliver();
    requestAnimationFrame(frame);
  }
  // لا ننتظر الصور أكثر من ثانية وربع
  Promise.race([Promise.all(CUTS.map((_, i) => { const m = new Image(); m.src = poster(i); return m.decode().catch(() => {}); })), new Promise(r => setTimeout(r, 1250))])
    .then(() => requestAnimationFrame(frame));
  setTimeout(deliver, 7000);   // ضمان: لا يعلق الموقع أبدًا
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
