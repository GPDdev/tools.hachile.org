const enabled = matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)');
const sky = document.createElement('canvas');
sky.className = 'click-sparks';
sky.setAttribute('aria-hidden', 'true');
const ctx = sky.getContext('2d');
const star = new Path2D('M0 -1 Q.1 -.12 .88 0 Q.1 .12 0 1 Q-.1 .12 -.88 0 Q-.1 -.12 0 -1Z');
const cool = ['#8465ff', '#13c7e0', '#ff81b1', '#ffbc39'];
const gold = ['#ffac19', '#ff7950', '#ffcf42', '#ff9958'];
const sparks = [];
let frame = 0;

function mount() {
  const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(4_000_000 / (innerWidth * innerHeight)));
  sky.width = Math.round(innerWidth * ratio);
  sky.height = Math.round(innerHeight * ratio);
  ctx.scale(ratio, ratio);
  document.body.append(sky);
}

function reset() {
  if (!sky.isConnected) return;
  cancelAnimationFrame(frame);
  frame = 0;
  sparks.length = 0;
  sky.remove();
  sky.width = 0;
}

function paint(now) {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    const t = Math.max(0, (now - s.time) / s.life);
    if (t >= 1) {
      sparks.splice(i, 1);
      continue;
    }
    const travel = 1 - (1 - t) ** 3;
    const radius = s.size * (1 - t * t);
    ctx.save();
    ctx.translate(s.x + travel * s.dx, s.y + travel * s.dy + 12 * t * t);
    ctx.rotate(s.spin * t);
    ctx.globalAlpha = 1 - t ** 3;
    ctx.fillStyle = s.color;
    ctx.scale(radius, radius);
    ctx.fill(star);
    ctx.scale(.42, .42);
    ctx.fillStyle = '#fff';
    ctx.fill(star);
    ctx.restore();
  }
  if (sparks.length) frame = requestAnimationFrame(paint);
  else reset();
}

function burst(x, y, time, colors) {
  const offset = Math.random() * Math.PI;
  for (let i = 0; i < 14; i++) {
    const angle = offset + i * Math.PI / 7;
    const length = (i % 2 ? 26 : 45) + Math.random() * 19;
    sparks.push({
      x, y, time, dx: Math.cos(angle) * length, dy: Math.sin(angle) * length,
      life: 410 + Math.random() * 250, spin: Math.sin(angle) * 2,
      size: i % 2 ? 3 : 6 + Math.random() * 3, color: colors[Math.floor(i / 2) % colors.length]
    });
  }
}

window.addEventListener('pointerdown', event => {
  if (!ctx || !enabled.matches || event.pointerType !== 'mouse' || event.button !== 0) return;
  if (event.target.closest('input, textarea, [contenteditable]')) return;
  if (!sky.isConnected) mount();
  burst(event.clientX, event.clientY, performance.now(), event.target.closest('.save-star') ? gold : cool);
  if (sparks.length > 72) sparks.splice(0, sparks.length - 72);
  if (!frame) frame = requestAnimationFrame(paint);
}, { passive: true });
window.addEventListener('pointerout', event => { if (!event.relatedTarget) reset(); });
window.addEventListener('pointercancel', reset);
window.addEventListener('resize', reset);
window.addEventListener('blur', reset);
document.addEventListener('visibilitychange', reset);
enabled.addEventListener('change', () => { if (!enabled.matches) reset(); });
