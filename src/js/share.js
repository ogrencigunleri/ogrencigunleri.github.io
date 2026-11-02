// "Arkadaşına gönder": telefonun paylaşım menüsü (WhatsApp, Instagram DM…); yoksa linki kopyalar.
// Düğme aslında WhatsApp linki (build: lib.js > shareButton): ikisi de yoksa (ör. https olmayan adres)
// tıklama olduğu gibi WhatsApp'a gider.
export function initShare() {
  for (const b of document.querySelectorAll('[data-share]')) {
    const label = b.querySelector('[data-share-label]');
    const idle = label.textContent;
    const flash = (text) => {
      label.textContent = text;
      setTimeout(() => (label.textContent = idle), 2200);
    };
    b.addEventListener('click', async (e) => {
      if (!navigator.share && !navigator.clipboard) return;
      e.preventDefault();
      const url = b.dataset.shareUrl || location.origin + location.pathname;
      const data = { title: b.dataset.shareTitle, text: b.dataset.shareText, url };
      if (navigator.share) {
        try {
          await navigator.share(data);
          return;
        } catch (err) {
          if (err.name === 'AbortError') return; // kullanıcı vazgeçti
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
