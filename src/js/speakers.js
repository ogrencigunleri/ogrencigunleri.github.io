// "Devamını oku": tıklanan konuşmacı kartının fotoğraf, ad ve özgeçmişini kopyalayıp pencerede (dialog) gösterir.
// JS yoksa ya da tarayıcı <dialog> desteklemiyorsa özgeçmişin tamamı kartta görünür.
export function initSpeakers() {
  const buttons = document.querySelectorAll('[data-bio-open]');
  const tpl = document.getElementById('bio-dialog-tpl');
  if (!buttons.length || !tpl) return;
  if (typeof HTMLDialogElement !== 'function') {
    for (const b of document.querySelectorAll('.speaker__bio--clamp')) b.classList.remove('speaker__bio--clamp');
    return;
  }

  const dialog = tpl.content.firstElementChild.cloneNode(true);
  const body = dialog.querySelector('[data-bio-body]');
  const panel = dialog.querySelector('.bio-dialog__panel');
  document.body.append(dialog);
  let trigger = null;

  function open(card) {
    const top = card.querySelector('.speaker__top').cloneNode(true);
    const bio = card.querySelector('.speaker__bio').cloneNode(true);
    bio.classList.remove('speaker__bio--clamp');
    top.querySelector('.speaker__name').id = 'bio-dialog-title';
    const links = card.querySelector('.speaker__links');
    body.replaceChildren(top, bio, ...(links ? [links.cloneNode(true)] : []));
    window.__lenis?.stop();
    document.documentElement.classList.add('has-dialog');
    dialog.showModal();
    panel.scrollTop = 0;
  }

  dialog.addEventListener('click', (e) => {
    // Panelin dışına (karartılmış alana) ya da kapat düğmesine tıklama
    if (e.target === dialog || e.target.closest('[data-bio-close]')) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('has-dialog');
    window.__lenis?.start();
    trigger?.focus();
  });

  for (const b of buttons) {
    b.hidden = false;
    b.setAttribute('aria-haspopup', 'dialog');
    b.addEventListener('click', () => {
      trigger = b;
      open(b.closest('.speaker'));
    });
  }
}
