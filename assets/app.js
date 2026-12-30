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

/* ═══════════════ الواجهة ═══════════════ */
{
  const vids = [...document.querySelectorAll('.panels video')];
  if (CALM) vids.forEach(v => { v.removeAttribute('autoplay'); v.pause(); });
  else {
    let on = true;
    const sync = () => vids.forEach(v => (on && !document.hidden) ? play(v) : v.pause());
    watch($('.screen'), v => { on = v; sync(); });
    document.addEventListener('visibilitychange', sync);
    // وضع توفير الطاقة في iOS يمنع التشغيل حتى أول لمسة
    addEventListener('pointerdown', sync, { once: true, passive: true });
  }
}

/* ═══════════════ مشغل الفيديو ═══════════════ */
const box = $('#lightbox'), boxVid = $('video', box);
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
  play(boxVid);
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
    if (!CALM && stageOn && box.hidden && !document.hidden && Math.abs(dist(i)) <= max) {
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
    <span class="cap"><small>${w.client}</small><b>${w.title}</b></span></a>`;
}).join(''), () => 55);

/* زر الواتساب العائم يختفي عند الختام لأن الزر الكبير موجود هناك */
watch($('.final-foot'), v => $('.wa').classList.toggle('away', v));

/* روابط قديمة بصيغة #/slug ما زالت تعمل */
{
  const m = location.hash.match(/^#\/([\w-]+)$/);
  if (m && PRODUCTIONS.includes(m[1])) location.replace('project.html?p=' + m[1]);
  else if (m) openVideo(m[1]);
}
})();
