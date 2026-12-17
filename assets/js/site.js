// Small progressive enhancements. The page works without this file.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // header border once scrolled
  const top = $('.top');
  if (top) {
    const io = new IntersectionObserver(([e]) => top.classList.toggle('is-stuck', !e.isIntersecting));
    const s = document.createElement('div'); s.style.cssText = 'position:absolute;top:0;height:1px;width:1px';
    document.body.prepend(s); io.observe(s);
  }

  // before / after sliders
  $$('.cmp').forEach((c) => {
    const r = $('input', c);
    const set = () => { c.style.setProperty('--p', r.value + '%'); r.setAttribute('aria-valuetext', `${r.value}% before`); };
    r.addEventListener('input', set); set();
  });

  // gallery lightbox
  const lb = $('#lb');
  if (lb && lb.showModal) {
    const items = $$('.grid button');
    const img = $('img', lb), cap = $('figcaption', lb);
    let i = 0;
    const show = (n) => {
      i = (n + items.length) % items.length;
      const b = items[i];
      img.src = b.dataset.full; img.width = +b.dataset.w; img.height = +b.dataset.h;
      img.alt = b.dataset.alt; cap.textContent = b.dataset.alt + ` (${i + 1} of ${items.length})`;
    };
    items.forEach((b, n) => b.addEventListener('click', () => { show(n); lb.showModal(); }));
    $('[data-prev]', lb).addEventListener('click', () => show(i - 1));
    $('[data-next]', lb).addEventListener('click', () => show(i + 1));
    $('[data-close]', lb).addEventListener('click', () => lb.close());
    lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
  }

  // office tabs swap the single map iframe + office card
  const tabs = $$('[role=tab]');
  if (tabs.length) {
    const frame = $('#map'), panels = $$('[role=tabpanel]');
    const pick = (t, focus) => {
      tabs.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; });
      panels.forEach((p) => { p.hidden = p.id !== t.getAttribute('aria-controls'); });
      frame.src = t.dataset.map; frame.title = t.dataset.title;
      if (focus) t.focus();
    };
    tabs.forEach((t, n) => {
      t.addEventListener('click', () => pick(t));
      t.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { e.preventDefault(); pick(tabs[(n + d + tabs.length) % tabs.length], true); }
      });
    });
  }

  // quote form -> email draft (no backend)
  const f = $('#quote');
  if (f) f.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!f.reportValidity()) return;
    const d = new FormData(f);
    const lines = [['Name', 'name'], ['Phone', 'phone'], ['Email', 'email'], ['Address', 'address'], ['Service', 'service'], ['Best time', 'time'], ['Details', 'message']]
      .map(([k, n]) => `${k}: ${(d.get(n) || '').toString().trim()}`);
    const subject = `Appointment request: ${d.get('service')}`;
    location.href = `mailto:${f.dataset.to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
    $('.form-status', f).textContent = 'Your email app should open with the request filled in. If it does not, call us or email ' + f.dataset.to + '.';
  });
})();
