// YouTube Shorts inside the phone mockups (home, games list, game pages).
// Markup: <div class="yt-short" data-yt-short="VIDEO_ID" data-yt-title="..."><img poster></div>
// The privacy-enhanced iframe loads when the phone comes near the screen, plays muted on a loop
// and pauses off screen. With reduced motion it stays on the poster until something asks for it
// (the game page's Sound on button calls loadShort).

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Send a command to a YouTube iframe (needs enablejsapi=1). */
export function ytCmd(frame, func, args = []) {
  frame?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), '*');
}

/** The Short's iframe in this box, or null if it hasn't loaded yet. */
export function shortFrame(box) {
  return box?.querySelector('iframe.yt-short__frame') || null;
}

/** Load the Short into its box (once). Starts muted unless withSound is true. */
export function loadShort(box, withSound = false) {
  if (!box) return null;
  const existing = shortFrame(box);
  if (existing) return existing;
  const id = encodeURIComponent(box.dataset.ytShort || '');
  const f = document.createElement('iframe');
  f.className = 'yt-short__frame';
  f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=${withSound ? 0 : 1}&loop=1&playlist=${id}&controls=0&playsinline=1&rel=0&iv_load_policy=3&disablekb=1&enablejsapi=1`;
  f.title = box.dataset.ytTitle || 'Gameplay video';
  f.allow = 'autoplay; encrypted-media';
  f.tabIndex = -1;
  f.addEventListener('load', () => f.classList.add('is-loaded'), { once: true });
  box.appendChild(f);
  return f;
}

export function setupShorts() {
  const boxes = document.querySelectorAll('[data-yt-short]');
  if (reduce || !boxes.length) return;
  if (!('IntersectionObserver' in window)) { boxes.forEach((b) => loadShort(b)); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const f = shortFrame(e.target);
      if (e.isIntersecting) { if (!f) loadShort(e.target); else ytCmd(f, 'playVideo'); }
      else ytCmd(f, 'pauseVideo');
    });
  }, { rootMargin: '200px 0px' });
  boxes.forEach((b) => io.observe(b));
}
