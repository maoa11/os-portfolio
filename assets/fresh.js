/* المتصفح يحتفظ بالصفحة القديمة بعد النشر. هنا نسأل الموقع عن رقم النسخة (?v=)،
   فإن كان أحدث من المفتوح نحدّث الصفحة تلقائيًا، مرة واحدة لكل نسخة */
(() => {
const ver = html => (html.match(/app\.css\?v=(\d+)/) || [])[1];
const mine = ver(document.querySelector('link[href*="app.css"]').getAttribute('href'));
let last = 0;
async function check() {
  if (document.hidden || Date.now() - last < 30000) return;
  last = Date.now();
  try {
    const now = ver(await (await fetch(location.pathname, { cache: 'no-store' })).text());
    if (!now || +now <= +mine || sessionStorage.getItem('fresh') === now) return;
    if ([...document.querySelectorAll('video')].some(v => v.controls && !v.paused)) return;   // لا نقطع فيديو يُشاهَد
    sessionStorage.setItem('fresh', now);
    await fetch(location.href, { cache: 'reload' });
    location.reload();
  } catch {}
}
check();
document.addEventListener('visibilitychange', check);
addEventListener('pageshow', e => { if (e.persisted) check(); });
})();
