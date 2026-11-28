(() => {
  const images = [...document.querySelectorAll('a[data-image-viewer]')];
  if (!images.length) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'image-viewer';
  dialog.setAttribute('aria-label', 'Image viewer');
  const toolbar = document.createElement('div');
  toolbar.className = 'image-viewer-toolbar';
  const count = document.createElement('span');
  count.setAttribute('aria-live', 'polite');
  const stage = document.createElement('div');
  stage.className = 'image-viewer-stage';
  stage.tabIndex = 0;
  stage.setAttribute('aria-label', 'Image area; scroll to explore while zoomed');
  const picture = document.createElement('img');
  const caption = document.createElement('p');
  caption.className = 'image-viewer-caption';
  stage.append(picture);
  let index = 0, zoom = 1, baseWidth = 1, lastTrigger;
  function button(label, action) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label; b.addEventListener('click', action);
    toolbar.append(b); return b;
  }
  button('Previous image', () => show((index - 1 + images.length) % images.length));
  button('Next image', () => show((index + 1) % images.length));
  toolbar.append(count);
  const out = button('Zoom out', () => resize(zoom / 1.4));
  const inside = button('Zoom in', () => resize(zoom * 1.4));
  button('Fit to screen', fit);
  button('Close viewer', () => dialog.close());
  dialog.append(toolbar, stage, caption);
  document.body.append(dialog);
  function resize(value) {
    zoom = Math.max(1, Math.min(5, value));
    picture.style.width = `${Math.round(baseWidth * zoom)}px`;
    out.disabled = zoom === 1; inside.disabled = zoom === 5;
  }
  function fit() {
    baseWidth = Math.min(picture.naturalWidth || 1100, stage.clientWidth - 32,
      (stage.clientHeight - 32) * ((picture.naturalWidth || 1) / (picture.naturalHeight || 1)));
    resize(1); stage.scrollTop = 0; stage.scrollLeft = 0;
  }
  function show(next) {
    index = next; const a = images[index];
    caption.textContent = a.dataset.caption || a.querySelector('img')?.alt || '';
    picture.alt = a.querySelector('img')?.alt || caption.textContent;
    inside.disabled = true; out.disabled = true;
    picture.onload = fit; picture.src = a.href;
    count.textContent = `${index + 1} of ${images.length}`;
    if (picture.complete) fit();
  }
  images.forEach((a, n) => a.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault(); lastTrigger = a; dialog.showModal(); show(n);
  }));
  dialog.addEventListener('close', () => lastTrigger?.focus());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') {event.preventDefault(); show((index + 1) % images.length);}
    if (event.key === 'ArrowLeft') {event.preventDefault(); show((index - 1 + images.length) % images.length);}
    if (event.key === '+' || event.key === '=') {event.preventDefault(); resize(zoom * 1.4);}
    if (event.key === '-') {event.preventDefault(); resize(zoom / 1.4);}
  });
  window.addEventListener('resize', () => {if (dialog.open) fit();});
})();
