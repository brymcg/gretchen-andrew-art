// Honor explicit start times on the existing conversation players.
document.addEventListener('click', event => {
  const button = event.target.closest('.yt-play');
  const unit = button && button.closest('[data-youtube-start]');
  if (!unit) return;
  const id = unit.dataset.youtube;
  const start = Number(unit.dataset.youtubeStart);
  if (!/^[\w-]{11}$/.test(id) || !Number.isInteger(start) || start < 0) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if (unit.querySelector('.yt-live-frame')) return;
  const frame = document.createElement('iframe');
  frame.id = `player-${id}`;
  frame.title = button.getAttribute('aria-label').replace(/^Play /, '');
  frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0&start=${start}`;
  frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.allowFullscreen = true;
  frame.className = 'yt-live-frame';
  const target = unit.querySelector('.watch-image') || unit;
  unit.classList.add('yt-playing');
  button.hidden = true;
  target.classList.add('yt-screen');
  target.append(frame);
  frame.focus();
}, true);
