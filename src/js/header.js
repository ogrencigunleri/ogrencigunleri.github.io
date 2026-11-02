// Üst çubuk: kaydırınca zemin, aktif bölüm vurgusu, mobil menü, kayıt çubuğu.
export function initHeader() {
  const header = document.querySelector('[data-header]');
  const hero = document.querySelector('.hero');
  if (!header) return;

  if (hero) {
    const sentinel = document.createElement('div');
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:72px;pointer-events:none';
    hero.prepend(sentinel);
    new IntersectionObserver(([e]) => header.classList.toggle('is-scrolled', !e.isIntersecting)).observe(sentinel);

    // Mobil kayıt çubuğu: hero'daki düğme geçilince görünür; kayıt bölümündeyken gizlenir
    // (formun gönder düğmesini örtmesin)
    const regBar = document.querySelector('[data-reg-bar]');
    const actions = hero.querySelector('.hero__actions');
    const regSection = document.getElementById('kayit');
    if (regBar && actions) {
      const state = { pastHero: false, inForm: false };
      const sync = () => regBar.classList.toggle('is-visible', state.pastHero && !state.inForm);
      new IntersectionObserver(([e]) => {
        state.pastHero = !e.isIntersecting && e.boundingClientRect.top < 0;
        sync();
      }).observe(actions);
      if (regSection)
        new IntersectionObserver(([e]) => {
          state.inForm = e.isIntersecting;
          sync();
        }).observe(regSection);
    }
  }

  const toggle = header.querySelector('[data-nav-toggle]');
  if (toggle) {
    const setOpen = (open) => {
      header.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    };
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    header.querySelector('.site-nav').addEventListener('click', (e) => e.target.closest('a') && setOpen(false));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && header.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  const links = [...header.querySelectorAll('.site-nav a')];
  if (links.length) {
    const byId = new Map(links.map((a) => [a.hash.slice(1), a]));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          for (const l of links) l.removeAttribute('aria-current');
          byId.get(e.target.id)?.setAttribute('aria-current', 'true');
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    for (const id of byId.keys()) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
  }

  // Lenis (yumuşak kaydırma) açıksa sayfa içi linkleri onunla kaydır
  document.addEventListener('click', (e) => {
    const lenis = window.__lenis;
    const a = e.target.closest?.('a[href^="#"]');
    if (!lenis || !a) return;
    const hash = a.getAttribute('href');
    const target = hash === '#top' ? 0 : document.querySelector(hash);
    if (target === null) return;
    e.preventDefault();
    lenis.scrollTo(target, { offset: -(header.offsetHeight + 16) });
    history.pushState(null, '', hash);
    if (target) (target.querySelector('h2[tabindex]') || target).focus?.({ preventScroll: true });
  });
}
