// THE ONE PROMPT:
// "Build a tiny 2D canvas game: a basket slides along the bottom of the screen,
// catch falling stars for points, dodge falling meteors, 3 lives, 60-second round,
// show the score and a game-over screen. Make it fun to watch."
//
// Star Catcher — self-contained, no network, no external assets.
// Deterministic: fixed seed (20261201) + fixed 1/60s timestep, so the same
// run always produces the same spawns and the same score when auto-playing.
// Controls: ← → arrow keys (or A/D) to move the basket. By default the basket
// auto-plays: it steers toward the nearest falling star.
"use strict";

const SEED = 20261201;
const W = 480, H = 720;
const DT = 1 / 60;
const ROUND_SECONDS = 60;

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const rng = mulberry32(SEED);
let basket = { x: W / 2, w: 96, h: 22, y: H - 48, speed: 420 };
let items = []; // {x, y, vy, kind: 'star'|'meteor', r, spin}
let score = 0, lives = 3, caught = 0, dodged = 0;
let elapsed = 0; // seconds, fixed-step accumulated
let spawnTimer = 0;
let over = false;
let manual = false; // becomes true when the player presses a key
let keys = {};

addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "a" || e.key === "d") {
    manual = true;
    keys[e.key] = true;
  }
});
addEventListener("keyup", (e) => { keys[e.key] = false; });

function spawn() {
  const kind = rng() < 0.72 ? "star" : "meteor";
  items.push({
    x: 24 + rng() * (W - 48),
    y: -20,
    vy: 150 + rng() * 130,
    kind,
    r: kind === "star" ? 14 : 17,
    spin: rng() * Math.PI * 2,
  });
}

function nearestStar() {
  let best = null, bestY = -Infinity;
  for (const it of items) {
    if (it.kind === "star" && it.y > bestY) { best = it; bestY = it.y; }
  }
  return best;
}

function step() {
  if (over) return;
  elapsed += DT;

  // Auto-play: steer toward the nearest (lowest) falling star.
  let dir = 0;
  if (!manual) {
    const target = nearestStar();
    if (target) {
      const dx = target.x - basket.x;
      if (Math.abs(dx) > 4) dir = dx > 0 ? 1 : -1;
    }
  } else {
    if (keys["ArrowLeft"] || keys["a"]) dir -= 1;
    if (keys["ArrowRight"] || keys["d"]) dir += 1;
  }
  basket.x += dir * basket.speed * DT;
  basket.x = Math.max(basket.w / 2, Math.min(W - basket.w / 2, basket.x));

  spawnTimer -= DT;
  if (spawnTimer <= 0) {
    spawn();
    spawnTimer = 0.55 + rng() * 0.35; // a new item every ~0.55–0.9s
  }

  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i];
    it.y += it.vy * DT;
    it.spin += DT * 2;
    // Caught by the basket?
    if (it.y + it.r >= basket.y && it.y - it.r <= basket.y + basket.h &&
        Math.abs(it.x - basket.x) <= basket.w / 2 + it.r * 0.6) {
      if (it.kind === "star") { score += 10; caught++; }
      else { lives--; }
      items.splice(i, 1);
      continue;
    }
    if (it.y > H + 30) { if (it.kind === "meteor") dodged++; items.splice(i, 1); }
  }

  const timeLeft = ROUND_SECONDS - elapsed;
  if (lives <= 0 || timeLeft <= 0) over = true;
}

function drawStar(x, y, r, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = "#ffd54a";
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    ctx[i === 0 ? "moveTo" : "lineTo"](Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMeteor(x, y, r, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = "#ff5a4e";
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c22e24";
  ctx.beginPath();
  ctx.arc(-r * 0.3, -r * 0.25, r * 0.35, 0, Math.PI * 2);
  ctx.arc(r * 0.35, r * 0.3, r * 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function draw() {
  ctx.clearRect(0, 0, W, H);

  // Background stars (fixed positions from the same seeded rng stream is
  // overkill — draw a static field from a second seeded rng).
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  const bg = mulberry32(SEED + 7);
  for (let i = 0; i < 60; i++) {
    const bx = bg() * W, by = bg() * H;
    ctx.fillRect(bx, by, 2, 2);
  }

  for (const it of items) {
    if (it.kind === "star") drawStar(it.x, it.y, it.r, it.spin);
    else drawMeteor(it.x, it.y, it.r, it.spin);
  }

  // Basket
  ctx.fillStyle = "#7ee081";
  ctx.beginPath();
  ctx.moveTo(basket.x - basket.w / 2, basket.y);
  ctx.lineTo(basket.x + basket.w / 2, basket.y);
  ctx.lineTo(basket.x + basket.w / 2 - 10, basket.y + basket.h);
  ctx.lineTo(basket.x - basket.w / 2 + 10, basket.y + basket.h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#3e9e4d";
  ctx.fillRect(basket.x - basket.w / 2, basket.y, basket.w, 5);

  // HUD
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 28px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("SCORE " + score, 16, 40);
  ctx.textAlign = "right";
  ctx.fillText("♥".repeat(Math.max(0, lives)), W - 16, 40);
  const timeLeft = Math.max(0, Math.ceil(ROUND_SECONDS - elapsed));
  ctx.textAlign = "center";
  ctx.fillText(timeLeft + "s", W / 2, 40);
  ctx.font = "16px sans-serif";
  ctx.fillStyle = "#aab4ff";
  ctx.fillText(manual ? "← → to move" : "AUTO-PLAY • built from one prompt", W / 2, H - 12);

  if (over) {
    ctx.fillStyle = "rgba(5,8,30,0.78)";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 44px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("GAME OVER", W / 2, H / 2 - 40);
    ctx.font = "bold 32px sans-serif";
    ctx.fillStyle = "#ffd54a";
    ctx.fillText("SCORE " + score, W / 2, H / 2 + 16);
    ctx.font = "20px sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("Stars caught: " + caught + "  •  Meteors dodged: " + dodged, W / 2, H / 2 + 56);
    ctx.fillStyle = "#aab4ff";
    ctx.fillText("Built from one prompt — come build on make.fun", W / 2, H / 2 + 96);
  }
}

let acc = 0, last = performance.now();
// Debug/test hook (read-only): lets automation check score/lives/over.
window.__starCatcher = {
  get score() { return score; },
  get lives() { return lives; },
  get caught() { return caught; },
  get over() { return over; },
  get elapsed() { return elapsed; },
};
function frame(now) {
  acc += Math.min(0.1, (now - last) / 1000);
  last = now;
  while (acc >= DT) { step(); acc -= DT; }
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
