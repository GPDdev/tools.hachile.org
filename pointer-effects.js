const enabled = matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)');
const root = document.documentElement;
const sky = document.createElement('canvas');
sky.className = 'pointer-sky';
sky.setAttribute('aria-hidden', 'true');
const ctx = sky.getContext('2d');
const star = new Path2D('M0 -1 Q.1 -.12 .88 0 Q.1 .12 0 1 Q-.1 .12 -.88 0 Q-.1 -.12 0 -1Z');
const cool = ['#8465ff', '#13c7e0', '#ff81b1', '#ffbc39'];
const gold = ['#ffac19', '#ff7950', '#ffcf42', '#ff9958'];
const trail = [];
const sparks = [];
let frame = 0;
let distance = 0;
let glint;

function mount() {
  const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(4_000_000 / (innerWidth * innerHeight)));
  sky.width = Math.round(innerWidth * ratio);
  sky.height = Math.round(innerHeight * ratio);
  ctx.scale(ratio, ratio);
  ctx.lineCap = 'round';
  document.body.append(sky);
  root.classList.add('stardust');
}

function reset() {
  if (!sky.isConnected) return;
  cancelAnimationFrame(frame);
  frame = 0;
  distance = 0;
  trail.length = 0;
  sparks.length = 0;
  glint = null;
  sky.remove();
  sky.width = 0;
  root.classList.remove('stardust');
}

// Fade by age and by distance, so a fast flick never draws across the page.
function paintTrail(now) {
  let length = 0;
  for (let i = trail.length - 1; i > 0; i--) {
    const a = trail[i - 1], b = trail[i];
    length += Math.hypot(b.x - a.x, b.y - a.y);
    const weight = 1 - Math.max((now - a.time) / 165, length / 160);
    if (weight <= 0) {
      trail.splice(0, i);
      break;
    }
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.strokeStyle = `hsl(${297 - 113 * weight} 92% 65%)`;
    ctx.lineWidth = 8 * weight;
    ctx.globalAlpha = .16 * weight;
    ctx.stroke();
    ctx.lineWidth = 3 * weight;
    ctx.globalAlpha = .85 * weight;
    ctx.stroke();
  }
  if (trail.length === 1 && now - trail[0].time >= 165) trail.length = 0;
  ctx.globalAlpha = 1;
}

function paint(now) {
  if (glint) {
    const { card, x, y } = glint;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--glint', `${x - rect.left}px ${y - rect.top}px`);
    glint = null;
  }
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  paintTrail(now);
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
  frame = trail.length || sparks.length ? requestAnimationFrame(paint) : 0;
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

function trace(x, y, time) {
  const last = trail.at(-1);
  const step = last ? Math.hypot(x - last.x, y - last.y) : 0;
  if (step > 100) trail.length = 0;
  else distance += step;
  if (distance > 24) {
    distance = 0;
    sparks.push({
      x, y, time, dx: Math.random() * 24 - 12, dy: -9 - Math.random() * 12,
      life: 340, spin: 1, size: 3 + Math.random() * 3, color: cool[Math.floor(Math.random() * cool.length)]
    });
  }
  trail.push({ x, y, time });
  if (trail.length > 32) trail.shift();
}

function onPointer(event) {
  if (!ctx || !enabled.matches || event.pointerType !== 'mouse') return reset();
  const click = event.type === 'pointerdown';
  if (click ? event.button !== 0 : event.buttons) return;
  if (!sky.isConnected) mount();
  if (event.target.closest('input, textarea, [contenteditable]')) {
    trail.length = 0;
    return;
  }
  const { clientX: x, clientY: y } = event;
  const time = performance.now();
  const card = event.target.closest('.tool-card');
  glint = card ? { card, x, y } : null;

  if (click) burst(x, y, time, event.target.closest('.save-star') ? gold : cool);
  else trace(x, y, time);
  if (sparks.length > 72) sparks.splice(0, sparks.length - 72);
  if (!frame) frame = requestAnimationFrame(paint);
}

window.addEventListener('pointermove', onPointer, { passive: true });
window.addEventListener('pointerdown', onPointer, { passive: true });
window.addEventListener('pointerout', event => { if (!event.relatedTarget) reset(); });
window.addEventListener('pointercancel', reset);
window.addEventListener('resize', reset);
window.addEventListener('blur', reset);
document.addEventListener('visibilitychange', reset);
enabled.addEventListener('change', () => { if (!enabled.matches) reset(); });
