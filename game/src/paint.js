// Canvas painting for Wrong Wiring: one painter per background theme, one
// per link kind (rope, bridge, pipe, cable, light string...) and one per
// node kind (boat, island, tank, cabin, stall...). Both panels call the same
// paintScene; the only difference is which endpoint each diff link uses.
import { PANEL_W, PANEL_H, diffEndpoints } from "./scenes.js";

const TAU = Math.PI * 2;
// Deterministic scatter so both panels (and every repaint) match exactly.
const scatter = (seed, count, w, h) => {
  const pts = [];
  let s = seed * 2654435761 % 4294967296;
  for (let i = 0; i < count; i++) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    const x = (s / 4294967296) * w;
    s = (s * 1664525 + 1013904223) % 4294967296;
    pts.push([x, (s / 4294967296) * h]);
  }
  return pts;
};
const grad = (ctx, stops) => {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
};
const disc = (ctx, x, y, r, color) => {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
};
const blob = (ctx, x, y, rx, ry, color) => {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill();
};
const quadAt = (p0, pc, p1, t) => {
  const u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * pc[0] + t * t * p1[0],
          u * u * p0[1] + 2 * u * t * pc[1] + t * t * p1[1]];
};
const sagControl = (a, b, sag) => [(a.x + b.x) / 2, (a.y + b.y) / 2 + sag];
const strokeCurve = (ctx, a, b, sag, width, color, dash = []) => {
  const c = sagControl(a, b, sag);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash);
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(a.x, a.y);
  ctx.quadraticCurveTo(c[0], c[1], b.x, b.y); ctx.stroke();
  ctx.setLineDash([]);
  return c;
};

// ---- backgrounds, one per theme -------------------------------------------
function paintHarbor(ctx) {
  ctx.fillStyle = grad(ctx, [[0, "#ffe3b3"], [0.42, "#ffb98a"], [0.43, "#2a7f9e"], [1, "#14586e"]]);
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  disc(ctx, 512, 74, 34, "#fff3c4"); disc(ctx, 512, 74, 46, "rgba(255,214,120,0.35)");
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  for (const [x, y] of [[90, 52], [300, 38], [430, 96]]) {
    blob(ctx, x, y, 42, 13, "rgba(255,255,255,0.75)");
    blob(ctx, x + 30, y + 4, 30, 10, "rgba(255,255,255,0.65)");
  }
  ctx.fillStyle = "#7a6a8a";
  ctx.beginPath(); ctx.moveTo(0, 232);
  for (const [x, y] of [[90, 196], [190, 224], [320, 190], [450, 222], [600, 198]]) ctx.lineTo(x, y);
  ctx.lineTo(600, 232); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 2;
  for (const [x, y] of scatter(7, 46, 580, 250)) {
    ctx.beginPath(); ctx.arc(x + 10, y + 258, 12, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  }
  ctx.fillStyle = "#8a5a3b"; ctx.fillRect(0, 512, PANEL_W, 28);
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  for (let x = 8; x < PANEL_W; x += 44) ctx.fillRect(x, 512, 3, 28);
}
function paintCanal(ctx) {
  ctx.fillStyle = grad(ctx, [[0, "#7fd1c0"], [1, "#1d7a8c"]]);
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.lineWidth = 2;
  for (const [x, y] of scatter(11, 40, 560, 500)) {
    ctx.beginPath(); ctx.ellipse(x + 20, y + 20, 20, 6, 0, 0, TAU); ctx.stroke();
  }
  for (const [x, y] of scatter(13, 16, 560, 500)) {
    blob(ctx, x + 20, y + 20, 11, 6, "#3d9970");
    disc(ctx, x + 24, y + 16, 3.5, "#ffb7d5");
  }
  ctx.strokeStyle = "#2d6a4f"; ctx.lineWidth = 3;
  for (const x of [14, 30, 566, 584]) for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(x + i * 4, 540);
    ctx.quadraticCurveTo(x + i * 4 - 6, 500, x + i * 4 + (i % 2 ? 8 : -8), 468); ctx.stroke();
  }
}
function paintGreenhouse(ctx) {
  ctx.fillStyle = grad(ctx, [[0, "#e8f7ee"], [0.6, "#cdeeda"], [1, "#8a5a3b"]]);
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.strokeStyle = "rgba(90,140,120,0.55)"; ctx.lineWidth = 4;
  for (const r of [170, 250, 330, 420]) {
    ctx.beginPath(); ctx.arc(300, 430, r, Math.PI, TAU); ctx.stroke();
  }
  for (const x of [60, 170, 300, 430, 540]) {
    ctx.beginPath(); ctx.moveTo(x, 430); ctx.lineTo(300 + (x - 300) * 0.35, 40); ctx.stroke();
  }
  disc(ctx, 84, 64, 26, "#fff3c4");
  ctx.fillStyle = "#6f4527"; ctx.fillRect(0, 430, PANEL_W, 110);
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  for (let y = 448; y < 540; y += 22) ctx.fillRect(0, y, PANEL_W, 5);
  for (const [x, y] of scatter(17, 60, 580, 90)) disc(ctx, x + 10, y + 440, 3, "#a9744f");
  for (const [x, y] of [[26, 120], [574, 110], [40, 250], [562, 260]]) {
    blob(ctx, x, y, 26, 40, "rgba(45,106,79,0.8)");
    blob(ctx, x + (x < 300 ? 16 : -16), y + 26, 18, 28, "rgba(64,145,108,0.8)");
  }
}
function paintMountain(ctx) {
  ctx.fillStyle = grad(ctx, [[0, "#bfe3f5"], [0.55, "#eaf6fb"], [0.56, "#7fb069"], [1, "#3d7a4a"]]);
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  disc(ctx, 66, 58, 26, "#fff3c4");
  ctx.fillStyle = "#8d99ae";
  for (const [x, w, h] of [[-40, 260, 240], [180, 300, 290], [400, 280, 250]]) {
    ctx.beginPath(); ctx.moveTo(x, 310); ctx.lineTo(x + w / 2, 310 - h); ctx.lineTo(x + w, 310);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.moveTo(x + w / 2 - 34, 310 - h + 58); ctx.lineTo(x + w / 2, 310 - h);
    ctx.lineTo(x + w / 2 + 34, 310 - h + 58); ctx.lineTo(x + w / 2 + 12, 310 - h + 44);
    ctx.lineTo(x + w / 2 - 8, 310 - h + 56); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#8d99ae";
  }
  blob(ctx, 300, 512, 150, 24, "#7fd1e8");
  blob(ctx, 300, 508, 120, 16, "#a8e3f2");
  for (const [x, y] of scatter(19, 26, 580, 170)) paintPine(ctx, x + 10, y + 350, 0.55, "#2d6a4f");
}
function paintFestival(ctx) {
  ctx.fillStyle = grad(ctx, [[0, "#1b1b3a"], [0.7, "#3a2a5e"], [1, "#241a3d"]]);
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  for (const [x, y] of scatter(23, 90, 590, 300)) disc(ctx, x + 5, y + 6, 1.8, "rgba(255,255,255,0.9)");
  disc(ctx, 540, 58, 24, "#f7ead1"); disc(ctx, 528, 50, 21, "#23234a");
  ctx.fillStyle = "#17122b";
  for (const [x, w, h] of [[0, 120, 90], [130, 90, 64], [400, 110, 78], [505, 95, 100]]) {
    ctx.fillRect(x, 540 - h, w, h);
    ctx.fillStyle = "#ffd166";
    for (let wy = 540 - h + 14; wy < 528; wy += 20)
      for (let wx = x + 12; wx < x + w - 12; wx += 24) ctx.fillRect(wx, wy, 8, 10);
    ctx.fillStyle = "#17122b";
  }
  ctx.fillStyle = "rgba(255,209,102,0.14)"; ctx.fillRect(0, 492, PANEL_W, 48);
}
const BACKGROUNDS = { harbor: paintHarbor, canal: paintCanal, greenhouse: paintGreenhouse,
                      mountain: paintMountain, festival: paintFestival };

// ---- links -----------------------------------------------------------------
function paintLink(ctx, link, a, b) {
  const kind = link.kind;
  if (kind === "rope") {
    strokeCurve(ctx, a, b, 26, 5, "rgba(60,40,20,0.55)");
    strokeCurve(ctx, a, b, 26, 3, link.color);
  } else if (kind === "chain") {
    strokeCurve(ctx, a, b, 20, 4, "rgba(40,50,60,0.6)");
    strokeCurve(ctx, a, b, 20, 3, link.color, [7, 5]);
  } else if (kind === "cable") {
    strokeCurve(ctx, a, b, 14, 3, link.color);
  } else if (kind === "plank" || kind === "bridge") {
    const c = strokeCurve(ctx, a, b, 10, 15, "#8a5a3b");
    strokeCurve(ctx, a, b, 10, 11, link.color);
    ctx.strokeStyle = "rgba(90,55,25,0.8)"; ctx.lineWidth = 2;
    for (let t = 0.08; t < 0.96; t += 0.11) {
      const [x, y] = quadAt([a.x, a.y], c, [b.x, b.y], t);
      ctx.beginPath(); ctx.moveTo(x - 5, y - 6); ctx.lineTo(x + 5, y + 6); ctx.stroke();
    }
    strokeCurve(ctx, { x: a.x, y: a.y - 9 }, { x: b.x, y: b.y - 9 }, 10, 3, "#6f4527");
  } else if (kind === "pipe") {
    const c = strokeCurve(ctx, a, b, 18, 11, "rgba(40,50,60,0.45)");
    strokeCurve(ctx, a, b, 18, 8, link.color);
    strokeCurve(ctx, { x: a.x, y: a.y - 2 }, { x: b.x, y: b.y - 2 }, 18, 2.5, "rgba(255,255,255,0.75)");
    const [mx, my] = quadAt([a.x, a.y], c, [b.x, b.y], 0.5);
    disc(ctx, mx, my, 8, "#ffffff"); disc(ctx, mx, my, 5.5, link.color);
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(mx - 5, my); ctx.lineTo(mx + 5, my);
    ctx.moveTo(mx, my - 5); ctx.lineTo(mx, my + 5); ctx.stroke();
  } else if (kind === "lights") {
    const c = strokeCurve(ctx, a, b, 34, 2.5, "rgba(20,16,30,0.85)");
    const bulbColors = ["#ffd166", "#ff8fa3", "#90e0a8", "#4cc9f0", "#f7ead1"];
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    const count = Math.max(4, Math.round(dist / 34));
    for (let i = 1; i < count; i++) {
      const [x, y] = quadAt([a.x, a.y], c, [b.x, b.y], i / count);
      disc(ctx, x, y + 5, 7, "rgba(255,220,150,0.35)");
      disc(ctx, x, y + 5, 4.2, bulbColors[i % bulbColors.length]);
    }
  } else if (kind === "ferry") {
    const c = strokeCurve(ctx, a, b, 16, 3.5, link.color, [9, 7]);
    const [mx, my] = quadAt([a.x, a.y], c, [b.x, b.y], 0.5);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.moveTo(mx - 13, my + 4); ctx.lineTo(mx + 13, my + 4);
    ctx.lineTo(mx + 7, my + 11); ctx.lineTo(mx - 7, my + 11); ctx.closePath(); ctx.fill();
    ctx.fillRect(mx - 2, my - 9, 4, 13);
    ctx.fillStyle = "#e4572e";
    ctx.beginPath(); ctx.moveTo(mx + 2, my - 9); ctx.lineTo(mx + 13, my - 3); ctx.lineTo(mx + 2, my - 3);
    ctx.closePath(); ctx.fill();
  } else if (kind === "path") {
    strokeCurve(ctx, a, b, 12, 7, "rgba(120,90,50,0.5)", [2, 9]);
    strokeCurve(ctx, a, b, 12, 4, link.color, [2, 9]);
  }
  disc(ctx, a.x, a.y, 5, "#ffffff"); disc(ctx, b.x, b.y, 5, "#ffffff");
  disc(ctx, a.x, a.y, 3, "#2e2a33"); disc(ctx, b.x, b.y, 3, "#2e2a33");
}

// ---- nodes -----------------------------------------------------------------
function paintPine(ctx, x, y, s, color) {
  ctx.fillStyle = "#6f4527"; ctx.fillRect(x - 3 * s, y - 8 * s, 6 * s, 12 * s);
  ctx.fillStyle = color;
  for (let i = 0; i < 3; i++) {
    const w = (30 - i * 7) * s, top = y - (44 - i * 13) * s;
    ctx.beginPath(); ctx.moveTo(x - w / 2, top + 22 * s); ctx.lineTo(x, top);
    ctx.lineTo(x + w / 2, top + 22 * s); ctx.closePath(); ctx.fill();
  }
}
function paintHouseShape(ctx, x, y, s, wall, roof) {
  ctx.fillStyle = wall; ctx.fillRect(x - 26 * s, y - 22 * s, 52 * s, 38 * s);
  ctx.fillStyle = roof;
  ctx.beginPath(); ctx.moveTo(x - 32 * s, y - 20 * s); ctx.lineTo(x, y - 46 * s);
  ctx.lineTo(x + 32 * s, y - 20 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffd166"; ctx.fillRect(x - 16 * s, y - 12 * s, 11 * s, 12 * s);
  ctx.fillRect(x + 6 * s, y - 12 * s, 11 * s, 12 * s);
  ctx.fillStyle = "#4a3220"; ctx.fillRect(x - 5 * s, y - 2 * s, 10 * s, 18 * s);
}
function paintNode(ctx, node) {
  const { x, y, kind, color } = node;
  const s = node.scale;
  blob(ctx, x, y + 24 * s, 34 * s, 8 * s, "rgba(0,0,0,0.22)");
  if (kind === "tower") {
    ctx.fillStyle = "#f7ead1";
    ctx.beginPath(); ctx.moveTo(x - 17 * s, y + 26 * s); ctx.lineTo(x - 11 * s, y - 42 * s);
    ctx.lineTo(x + 11 * s, y - 42 * s); ctx.lineTo(x + 17 * s, y + 26 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = color;
    ctx.fillRect(x - 14 * s, y - 16 * s, 28 * s, 13 * s);
    ctx.fillRect(x - 16 * s, y + 8 * s, 32 * s, 13 * s);
    disc(ctx, x, y - 50 * s, 11 * s, "#ffd166");
    ctx.fillStyle = "#2e2a33"; ctx.fillRect(x - 13 * s, y - 44 * s, 26 * s, 5 * s);
  } else if (kind === "boat") {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(x - 42 * s, y + 6 * s); ctx.lineTo(x + 42 * s, y + 6 * s);
    ctx.lineTo(x + 28 * s, y + 26 * s); ctx.lineTo(x - 28 * s, y + 26 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.fillRect(x - 42 * s, y + 2 * s, 84 * s, 5 * s);
    ctx.strokeStyle = "#4a3220"; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(x, y + 4 * s); ctx.lineTo(x, y - 62 * s); ctx.stroke();
    ctx.fillStyle = "#fff8ea";
    ctx.beginPath(); ctx.moveTo(x + 3 * s, y - 60 * s); ctx.lineTo(x + 3 * s, y - 6 * s);
    ctx.lineTo(x + 34 * s, y - 6 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(x - 3 * s, y - 52 * s); ctx.lineTo(x - 3 * s, y - 6 * s);
    ctx.lineTo(x - 26 * s, y - 6 * s); ctx.closePath(); ctx.fill();
    disc(ctx, x, y - 66 * s, 5 * s, "#ffd166");
  } else if (kind === "buoy") {
    blob(ctx, x, y + 12 * s, 26 * s, 7 * s, "rgba(255,255,255,0.4)");
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(x - 16 * s, y + 12 * s); ctx.lineTo(x, y - 26 * s);
    ctx.lineTo(x + 16 * s, y + 12 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.fillRect(x - 10 * s, y - 6 * s, 20 * s, 7 * s);
    disc(ctx, x, y - 30 * s, 6 * s, "#ffd166");
  } else if (kind === "house") {
    paintHouseShape(ctx, x, y, s, "#f7ead1", color);
  } else if (kind === "tank") {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(x, y - 26 * s, 26 * s, 10 * s, 0, Math.PI, TAU); ctx.fill();
    ctx.fillRect(x - 26 * s, y - 26 * s, 52 * s, 44 * s);
    blob(ctx, x, y + 18 * s, 26 * s, 8 * s, color);
    ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.fillRect(x - 26 * s, y - 8 * s, 52 * s, 7 * s);
    ctx.strokeStyle = "#5b6b73"; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(x - 18 * s, y + 24 * s); ctx.lineTo(x - 22 * s, y + 34 * s);
    ctx.moveTo(x + 18 * s, y + 24 * s); ctx.lineTo(x + 22 * s, y + 34 * s); ctx.stroke();
  } else if (kind === "crate") {
    for (const [dx, dy] of [[-20, 2], [14, 2], [-3, -26]]) {
      ctx.fillStyle = color; ctx.fillRect(x + dx * s, y + dy * s, 34 * s, 28 * s);
      ctx.strokeStyle = "#6f4527"; ctx.lineWidth = 2.5 * s;
      ctx.strokeRect(x + dx * s, y + dy * s, 34 * s, 28 * s);
      ctx.beginPath(); ctx.moveTo(x + dx * s, y + dy * s);
      ctx.lineTo(x + (dx + 34) * s, y + (dy + 28) * s); ctx.stroke();
    }
  } else if (kind === "island") {
    blob(ctx, x, y + 16 * s, 52 * s, 20 * s, "#3d9970");
    blob(ctx, x, y + 10 * s, 46 * s, 17 * s, "#57b47e");
    paintHouseShape(ctx, x - 8 * s, y - 2 * s, 0.72 * s, "#fff8ea", color);
    paintPine(ctx, x + 30 * s, y + 8 * s, 0.8 * s, "#2d6a4f");
    disc(ctx, x - 36 * s, y + 12 * s, 5 * s, "#ffb7d5");
    disc(ctx, x + 14 * s, y + 18 * s, 4 * s, "#ffd166");
  } else if (kind === "bed") {
    ctx.fillStyle = "#6f4527";
    ctx.beginPath(); ctx.moveTo(x - 46 * s, y + 20 * s); ctx.lineTo(x - 36 * s, y - 6 * s);
    ctx.lineTo(x + 36 * s, y - 6 * s); ctx.lineTo(x + 46 * s, y + 20 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#4a3220"; ctx.fillRect(x - 36 * s, y - 10 * s, 72 * s, 8 * s);
    for (let i = -2; i <= 2; i++) {
      blob(ctx, x + i * 15 * s, y - 18 * s, 11 * s, 9 * s, "#40916c");
      disc(ctx, x + i * 15 * s, y - 22 * s, 6 * s, color);
      disc(ctx, x + i * 15 * s - 2 * s, y - 24 * s, 2 * s, "rgba(255,255,255,0.8)");
    }
  } else if (kind === "sprinkler") {
    ctx.strokeStyle = "#5b8a72"; ctx.lineWidth = 5 * s;
    ctx.beginPath(); ctx.arc(x, y + 22 * s, 34 * s, Math.PI, TAU); ctx.stroke();
    ctx.fillStyle = color;
    for (let i = 0; i <= 4; i++) {
      const ang = Math.PI + (i / 4) * Math.PI;
      disc(ctx, x + Math.cos(ang) * 34 * s, y + 22 * s + Math.sin(ang) * 34 * s, 4.5 * s, color);
    }
    ctx.strokeStyle = "rgba(120,200,240,0.8)"; ctx.lineWidth = 2 * s; ctx.setLineDash([3, 5]);
    for (const dx of [-24, 0, 24]) {
      ctx.beginPath(); ctx.moveTo(x + dx * s, y - 8 * s); ctx.lineTo(x + dx * s, y + 20 * s); ctx.stroke();
    }
    ctx.setLineDash([]);
  } else if (kind === "peak") {
    ctx.fillStyle = "#8d99ae";
    ctx.beginPath(); ctx.moveTo(x - 48 * s, y + 30 * s); ctx.lineTo(x, y - 52 * s);
    ctx.lineTo(x + 48 * s, y + 30 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(x - 19 * s, y - 20 * s); ctx.lineTo(x, y - 52 * s);
    ctx.lineTo(x + 19 * s, y - 20 * s); ctx.lineTo(x + 6 * s, y - 28 * s);
    ctx.lineTo(x - 6 * s, y - 16 * s); ctx.closePath(); ctx.fill();
    disc(ctx, x, y - 56 * s, 5 * s, "#e4572e");
  } else if (kind === "cabin") {
    paintHouseShape(ctx, x, y, 1.05 * s, "#b07d4f", color);
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.beginPath(); ctx.moveTo(x - 30 * s, y - 24 * s); ctx.lineTo(x, y - 48 * s);
    ctx.lineTo(x + 30 * s, y - 24 * s); ctx.lineTo(x + 20 * s, y - 24 * s);
    ctx.lineTo(x, y - 40 * s); ctx.lineTo(x - 20 * s, y - 24 * s); ctx.closePath(); ctx.fill();
    paintPine(ctx, x + 40 * s, y + 18 * s, 0.9 * s, "#2d6a4f");
  } else if (kind === "tent") {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(x - 36 * s, y + 22 * s); ctx.lineTo(x, y - 30 * s);
    ctx.lineTo(x + 36 * s, y + 22 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath(); ctx.moveTo(x - 12 * s, y + 22 * s); ctx.lineTo(x, y - 8 * s);
    ctx.lineTo(x + 12 * s, y + 22 * s); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#f4ead5"; ctx.lineWidth = 2.5 * s;
    ctx.beginPath(); ctx.moveTo(x, y - 30 * s); ctx.lineTo(x, y - 44 * s); ctx.stroke();
    ctx.fillStyle = "#ffd166";
    ctx.beginPath(); ctx.moveTo(x, y - 44 * s); ctx.lineTo(x + 16 * s, y - 38 * s);
    ctx.lineTo(x, y - 32 * s); ctx.closePath(); ctx.fill();
  } else if (kind === "pole") {
    ctx.strokeStyle = "#3a3340"; ctx.lineWidth = 6 * s;
    ctx.beginPath(); ctx.moveTo(x, y + 34 * s); ctx.lineTo(x, y - 52 * s); ctx.stroke();
    ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(x - 20 * s, y - 40 * s); ctx.lineTo(x + 20 * s, y - 40 * s); ctx.stroke();
    disc(ctx, x, y - 56 * s, 9 * s, "rgba(255,220,150,0.4)");
    disc(ctx, x, y - 56 * s, 5.5 * s, color);
  } else if (kind === "stall") {
    ctx.fillStyle = "#6f4527"; ctx.fillRect(x - 34 * s, y - 2 * s, 68 * s, 28 * s);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? "#fff8ea" : color;
      ctx.beginPath();
      ctx.moveTo(x + (-38 + i * 13) * s, y - 26 * s);
      ctx.lineTo(x + (-25 + i * 13) * s, y - 26 * s);
      ctx.lineTo(x + (-19 + i * 13) * s, y - 4 * s);
      ctx.lineTo(x + (-32 + i * 13) * s, y - 4 * s);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = "#4a3220"; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(x - 34 * s, y + 26 * s); ctx.lineTo(x - 34 * s, y - 24 * s);
    ctx.moveTo(x + 34 * s, y + 26 * s); ctx.lineTo(x + 34 * s, y - 24 * s); ctx.stroke();
    for (let i = -2; i <= 2; i++) disc(ctx, x + i * 13 * s, y + 10 * s, 5.5 * s,
      ["#ffd166", "#ff8fa3", "#90e0a8", "#4cc9f0", "#f7ead1"][i + 2]);
  } else if (kind === "tree") {
    paintPine(ctx, x, y + 30 * s, 1.5 * s, color);
  } else if (kind === "lamp") {
    disc(ctx, x, y, 30 * s, "rgba(255,220,150,0.30)");
    disc(ctx, x, y, 21 * s, color);
    ctx.strokeStyle = "#e4572e"; ctx.lineWidth = 2.5 * s;
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath(); ctx.ellipse(x, y, Math.abs(dx) * s + 4 * s, 21 * s, 0, 0, TAU); ctx.stroke();
    }
    ctx.fillStyle = "#e4572e"; ctx.fillRect(x - 7 * s, y - 27 * s, 14 * s, 6 * s);
    ctx.fillRect(x - 7 * s, y + 21 * s, 14 * s, 6 * s);
  }
}
function paintLabel(ctx, node) {
  ctx.font = "700 11.5px system-ui, sans-serif";
  const w = ctx.measureText(node.label).width + 14;
  const x = Math.max(4, Math.min(PANEL_W - w - 4, node.x - w / 2));
  const y = Math.min(PANEL_H - 22, node.y + 30 * node.scale);
  ctx.fillStyle = "rgba(24,20,34,0.72)";
  ctx.beginPath(); ctx.roundRect(x, y, w, 18, 9); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(node.label, x + w / 2, y + 9.5);
}

// Panel B re-routes each diff link to its new endpoint; everything else,
// including every node, is painted identically.
export function paintScene(ctx, scene, variant) {
  BACKGROUNDS[scene.theme](ctx);
  const rerouted = new Map();
  if (variant === "B") for (const diff of scene.diffs) rerouted.set(diff.link, diff);
  scene.links.forEach((link, i) => {
    let { a, b } = link;
    const diff = rerouted.get(i);
    if (diff) { if (diff.end === "a") a = diff.to; else b = diff.to; }
    paintLink(ctx, link, scene.nodes[a], scene.nodes[b]);
  });
  for (const node of scene.nodes) paintNode(ctx, node);
  for (const node of scene.nodes) paintLabel(ctx, node);
}

// Where a difference can be clicked / ringed: the midpoint of the link as
// drawn in that panel, plus the swapped endpoint itself.
export function diffSpots(scene, diff, variant) {
  const { link, before, after } = diffEndpoints(scene, diff);
  const ends = variant === "B" ? after : before;
  const a = scene.nodes[ends.a], b = scene.nodes[ends.b];
  const sag = { rope: 26, chain: 20, plank: 10, bridge: 10, pipe: 18,
                lights: 34, ferry: 16, path: 12, cable: 14 }[link.kind] || 16;
  const c = sagControl(a, b, sag);
  const [mx, my] = quadAt([a.x, a.y], c, [b.x, b.y], 0.5);
  const swapped = scene.nodes[ends[diff.end]];
  return { mid: { x: mx, y: my }, end: { x: swapped.x, y: swapped.y } };
}
