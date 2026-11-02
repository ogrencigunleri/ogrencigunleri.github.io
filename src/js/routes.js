// Ulaşım güzergâh sekmeleri (WAI-ARIA tabs: tıklama, ok tuşları, Home/End).
// JS yoksa bütün güzergâhlar alt alta görünür (CSS: .no-js .route[hidden]).
export function initRoutes() {
  for (const root of document.querySelectorAll('[data-routes]')) {
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const select = (tab, focus) => {
      for (const t of tabs) {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      }
      if (focus) tab.focus();
      // Sayfa yüksekliği değişti: kaydırma animasyonlarının konumları yenilensin (motion.js)
      window.dispatchEvent(new Event('content:resize'));
    };
    root.addEventListener('click', (e) => {
      const t = e.target.closest('[role="tab"]');
      if (t) select(t);
    });
    root.querySelector('[role="tablist"]').addEventListener('keydown', (e) => {
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      const to = {
        ArrowRight: tabs[(i + 1) % tabs.length],
        ArrowDown: tabs[(i + 1) % tabs.length],
        ArrowLeft: tabs[(i - 1 + tabs.length) % tabs.length],
        ArrowUp: tabs[(i - 1 + tabs.length) % tabs.length],
        Home: tabs[0],
        End: tabs[tabs.length - 1],
      }[e.key];
      if (!to) return;
      e.preventDefault();
      select(to, true);
    });
  }
}
