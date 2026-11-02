// "Arkadaşına gönder": telefonun paylaşım menüsü (WhatsApp, Instagram DM…); yoksa linki kopyalar,
// o da olmazsa WhatsApp'ta açar. Düğmeler JS yokken gizli (build: lib.js > shareButton).
export function initShare() {
  const buttons = document.querySelectorAll('[data-share]');
  for (const b of buttons) {
    const label = b.querySelector('[data-share-label]');
    const idle = label.textContent;
    const flash = (text) => {
      label.textContent = text;
      setTimeout(() => (label.textContent = idle), 2200);
    };
    b.hidden = false;
    b.addEventListener('click', async () => {
      const url = b.dataset.shareUrl || location.origin + location.pathname;
      const data = { title: b.dataset.shareTitle, text: b.dataset.shareText, url };
      if (navigator.share) {
        try {
          await navigator.share(data);
          return;
        } catch (e) {
          if (e.name === 'AbortError') return; // kullanıcı vazgeçti
        }
      }
      try {
        await navigator.clipboard.writeText(`${data.text} ${url}`);
        flash('Link kopyalandı');
      } catch {
        window.open(`https://wa.me/?text=${encodeURIComponent(`${data.text} ${url}`)}`, '_blank', 'noopener');
      }
    });
  }
}
