/* صفحة المشروع: project.html?p=<slug> — كل المحتوى من data.js */
(() => {
'use strict';
const slug = new URLSearchParams(location.search).get('p');
const p = PRODUCTIONS.includes(slug) && WORK.find(w => w.slug === slug);
if (!p) { location.replace('index.html#prod'); return; }

document.title = `${p.title} — أسامة أنور`;
document.getElementById('dEn').textContent = p.en;
document.getElementById('dSub').textContent = `${p.year} · ${p.dur}`;

const bg = document.querySelector('.bg');
bg.poster = `assets/posters/${slug}.jpg`;
if (matchMedia('(prefers-reduced-motion: reduce)').matches) bg.removeAttribute('autoplay');
bg.src = `assets/preview/${slug}.mp4`;

const next = PRODUCTIONS[(PRODUCTIONS.indexOf(slug) + 1) % PRODUCTIONS.length];
const nextP = WORK.find(w => w.slug === next);

document.getElementById('detail').innerHTML = `
  <article class="info">
    <img src="assets/covers/${slug}.webp" alt="غلاف ${p.title}" width="800" height="1132">
    <div>
      <h1>${p.title}</h1>
      <p class="genre">${p.tag}</p>
      <p class="meta">${p.client} • ${p.year} • <bdi dir="ltr">${p.dur}</bdi></p>
      <h2>الفكرة</h2><p>${p.idea}</p>
      <h2>التنفيذ</h2><p>${p.exec}</p>
      <ul>${p.craft.map(c => `<li>${c}</li>`).join('')}</ul>
    </div>
  </article>
  <div class="film ${p.orient}">
    <video controls playsinline preload="none" poster="assets/posters/${slug}.jpg" src="assets/video/${slug}.mp4"></video>
  </div>
  <div class="shots">
    ${[1, 2, 3].map(i => `<img src="assets/covers/${slug}-${i}.webp" alt="لقطة من ${p.title}" loading="lazy" decoding="async">`).join('')}
  </div>
  <a class="next" href="project.html?p=${next}"><span>المشروع التالي</span><b>${nextP.title}</b></a>`;

/* خلفية الصفحة تتوقف أثناء مشاهدة الفيلم */
const film = document.querySelector('.film video');
film.addEventListener('play', () => bg.pause());
film.addEventListener('pause', () => bg.play().catch(() => {}));
film.addEventListener('error', () => film.insertAdjacentHTML('afterend', '<p>تعذّر تشغيل الفيديو — حدّث الصفحة وجرّب مرة ثانية</p>'), { once: true });
})();
