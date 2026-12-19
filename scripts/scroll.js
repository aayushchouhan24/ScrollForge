import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// The story is a pre-extracted frame sequence drawn on a canvas. Seeking an <video> on scroll
// stalls on every keyframe gap; images decode once and then draw instantly.
const FRAME_COUNT = 250;
const FRAME_BASE = import.meta.env.VITE_FRAMES_URL || '/frames/';
const frameUrl = (i) => `${FRAME_BASE}f${String(i + 1).padStart(3, '0')}.webp`;

export function initScrollVideo({ canvas, progressBar, progressLabel, toggle, reducedMotion }) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const frames = new Array(FRAME_COUNT);
  let disposed = false;
  let syncPaused = false;
  let target = 0; // frame the scroll asks for
  let shown = 0; // frame being eased toward it
  let drawn = -1;
  let raf = 0;

  // Load coarse frames first (every 8th) so any scroll position has something close, then fill in.
  const order = [];
  for (const step of [8, 4, 2, 1]) for (let i = 0; i < FRAME_COUNT; i += step) if (!order.includes(i)) order.push(i);
  let next = 0;
  const loadMore = () => {
    if (disposed || next >= order.length) return;
    const i = order[next++];
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => img.decode().catch(() => {}).then(() => { frames[i] = img; drawn = -1; loadMore(); });
    img.onerror = loadMore;
    img.src = frameUrl(i);
  };
  for (let k = 0; k < 6; k++) loadMore(); // 6 parallel requests

  const nearest = (i) => {
    for (let d = 0; d < FRAME_COUNT; d++) {
      if (frames[i - d]) return frames[i - d];
      if (frames[i + d]) return frames[i + d];
    }
    return null;
  };

  const resize = () => {
    const dpr = Math.min(devicePixelRatio, 1.5);
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(innerHeight * dpr);
    drawn = -1;
  };

  const draw = (i) => {
    const img = nearest(i);
    if (!img) return;
    const { width: cw, height: ch } = canvas;
    const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight); // object-fit: cover
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    ctx.filter = 'brightness(0.68) contrast(1.12) saturate(0.94)';
    ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
  };

  const tick = () => {
    raf = requestAnimationFrame(tick);
    shown += (target - shown) * (reducedMotion ? 1 : 0.18);
    const i = Math.round(shown);
    if (i !== drawn) { draw(i); drawn = nearest(i) ? i : -1; }
  };

  const setHud = (progress) => {
    progressBar.style.transform = `scaleX(${progress})`;
    progressLabel.textContent = `${Math.round(progress * 100).toString().padStart(2, '0')}%`;
  };

  const trigger = ScrollTrigger.create({
    id: 'scrollforge-video-sync',
    trigger: document.documentElement,
    start: 'top top',
    end: 'bottom bottom',
    invalidateOnRefresh: true,
    onUpdate: (self) => {
      setHud(self.progress);
      if (!syncPaused) target = self.progress * (FRAME_COUNT - 1);
    },
  });
  setHud(trigger.progress);
  target = shown = trigger.progress * (FRAME_COUNT - 1);

  const handleToggle = () => {
    syncPaused = !syncPaused;
    toggle.textContent = syncPaused ? 'Resume' : 'Pause';
    toggle.setAttribute('aria-pressed', String(syncPaused));
    if (!syncPaused) target = trigger.progress * (FRAME_COUNT - 1);
  };

  resize();
  tick();
  addEventListener('resize', resize);
  toggle.addEventListener('click', handleToggle);

  return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    trigger.kill();
    removeEventListener('resize', resize);
    toggle.removeEventListener('click', handleToggle);
  };
}
