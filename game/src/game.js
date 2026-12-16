// Wrong Wiring game state: five scenes, seven re-routed links in each.
// Nothing moves and nothing changes color between the panels — the hunt is
// purely "what is connected to what", so a find is a click on the changed
// link (its middle or its swapped end) in either panel.
import { SCENES, TOTAL_DIFFS, PANEL_W, PANEL_H } from "./scenes.js";
import { paintScene, diffSpots } from "./paint.js";

const $ = (id) => document.getElementById(id);
const panels = { A: $("panelA"), B: $("panelB") };
const ctxs = { A: panels.A.getContext("2d"), B: panels.B.getContext("2d") };
const params = new URLSearchParams(location.search);
const demo = params.has("demo");

const state = {
  sceneIndex: 0,
  found: SCENES.map(() => new Set()),
  hintsLeft: SCENES.map(() => 3),
  wrong: SCENES.map(() => 0),
  score: 0,
  streak: 0,
  timeLeft: SCENES[0].seconds,
  playing: true,
  sound: true,
  hintSpot: null,
  flash: null,
  cross: { x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  timer: null,
};
const scene = () => SCENES[state.sceneIndex];
const foundHere = () => state.found[state.sceneIndex];
const remaining = () => scene().diffs.length - foundHere().size;
const totalFound = () => state.found.reduce((sum, set) => sum + set.size, 0);

// ---- sound: tiny WebAudio blips, no files ----------------------------------
let audio = null;
function tone(freq, at, dur, type = "sine", gain = 0.12) {
  if (!state.sound) return;
  audio = audio || new (window.AudioContext || window.webkitAudioContext)();
  const osc = audio.createOscillator(), amp = audio.createGain();
  osc.type = type; osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, audio.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + at + dur);
  osc.connect(amp).connect(audio.destination);
  osc.start(audio.currentTime + at); osc.stop(audio.currentTime + at + dur);
}
const soundFind = () => { tone(660, 0, 0.14); tone(880, 0.09, 0.18); tone(1320, 0.18, 0.22); };
const soundWrong = () => tone(150, 0, 0.25, "sawtooth", 0.06);
const soundWin = () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.13, 0.32));

// ---- painting the panels and their markers ---------------------------------
function ring(ctx, x, y, r, color, width, dash = []) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash);
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
}
function drawMarkers(ctx, variant) {
  let order = 0;
  for (const index of [...foundHere()].sort((a, b) => a - b)) {
    order++;
    const spots = diffSpots(scene(), scene().diffs[index], variant);
    for (const spot of [spots.mid, spots.end]) {
      ring(ctx, spot.x, spot.y, 30, "rgba(255,255,255,0.95)", 7);
      ring(ctx, spot.x, spot.y, 30, "#1db954", 4);
    }
    ctx.fillStyle = "#1db954";
    ctx.beginPath(); ctx.arc(spots.mid.x + 26, spots.mid.y - 26, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.font = "800 14px system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(String(order), spots.mid.x + 26, spots.mid.y - 25);
  }
  if (state.hintSpot && variant === "B") {
    const { x, y } = state.hintSpot;
    ring(ctx, x, y, 52, "#ffd166", 5, [10, 8]);
    ring(ctx, x, y, 40, "rgba(255,209,102,0.7)", 3, [6, 8]);
    ctx.fillStyle = "#ffd166";
    ctx.beginPath(); ctx.roundRect(x - 30, y - 78, 60, 22, 11); ctx.fill();
    ctx.fillStyle = "#241a3d"; ctx.font = "800 13px system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("HINT", x, y - 66);
  }
  if (state.flash && state.flash.variant === variant) {
    const { x, y } = state.flash;
    ctx.strokeStyle = "#ef476f"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 16); ctx.lineTo(x + 16, y + 16);
    ctx.moveTo(x + 16, y - 16); ctx.lineTo(x - 16, y + 16);
    ctx.stroke();
  }
  if (state.cross.visible && variant === "B") {
    ring(ctx, state.cross.x, state.cross.y, 26, "#ffffff", 3, [7, 6]);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(state.cross.x, state.cross.y, 3.5, 0, Math.PI * 2); ctx.fill();
  }
}
function repaint() {
  for (const variant of ["A", "B"]) {
    paintScene(ctxs[variant], scene(), variant);
    drawMarkers(ctxs[variant], variant);
  }
}

// ---- HUD --------------------------------------------------------------------
function fmtClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
function refreshHud(message) {
  $("sceneName").textContent = `${state.sceneIndex + 1}. ${scene().name}`;
  $("sceneIntro").textContent = scene().intro;
  $("counter").textContent = `${foundHere().size} found · ${remaining()} to go`;
  $("totalCounter").textContent = `${totalFound()} / ${TOTAL_DIFFS} links re-traced`;
  $("score").textContent = `Score ${state.score}`;
  $("clock").textContent = fmtClock(state.timeLeft);
  $("clock").classList.toggle("urgent", state.timeLeft <= 30 && state.playing);
  $("timeBar").style.width = `${Math.max(0, (state.timeLeft / scene().seconds) * 100)}%`;
  $("hintBtn").textContent = `Hint (${state.hintsLeft[state.sceneIndex]} left)`;
  $("hintBtn").disabled = state.hintsLeft[state.sceneIndex] === 0 || !state.playing;
  document.querySelectorAll(".sceneTab").forEach((tab, i) => {
    tab.classList.toggle("active", i === state.sceneIndex);
    tab.classList.toggle("done", state.found[i].size === SCENES[i].diffs.length);
    tab.textContent = `${i + 1}${state.found[i].size === SCENES[i].diffs.length ? " ✓" : ""}`;
  });
  if (message !== undefined) $("message").textContent = message;
}

// ---- flow -------------------------------------------------------------------
function startScene(index, keepMessage = false) {
  state.sceneIndex = index;
  state.timeLeft = scene().seconds;
  state.playing = remaining() > 0;
  state.hintSpot = null; state.flash = null; state.streak = 0;
  $("overlay").hidden = true;
  repaint();
  refreshHud(keepMessage ? undefined
    : `Same ${scene().place}, wrong wiring. Click a link that joins the wrong thing.`);
  restartTimer();
}
function restartTimer() {
  clearInterval(state.timer);
  if (demo) return;
  state.timer = setInterval(() => {
    if (!state.playing) return;
    state.timeLeft -= 0.25;
    if (state.timeLeft <= 0) { state.timeLeft = 0; timeUp(); }
    refreshHud();
  }, 250);
}
function starsFor(index) {
  const used = state.hintsLeft[index] < 3 || state.wrong[index] > 2;
  const clean = state.hintsLeft[index] === 3 && state.wrong[index] === 0;
  return clean ? "★★★" : used ? "★☆☆" : "★★☆";
}
function sceneCleared() {
  state.playing = false;
  soundWin();
  const bonus = Math.round(state.timeLeft) * 2;
  state.score += bonus;
  const allDone = totalFound() === TOTAL_DIFFS;
  $("overlayTitle").textContent = allDone ? "Every link re-traced!" : `${scene().name} rewired!`;
  $("overlayStars").textContent = starsFor(state.sceneIndex);
  $("overlayText").textContent = allDone
    ? `All ${TOTAL_DIFFS} connections across five places are back where they belong. Final score ${state.score}.`
    : `All ${scene().diffs.length} wrong connections found, with ${fmtClock(state.timeLeft)} to spare (+${bonus} time bonus).`;
  $("nextBtn").textContent = allDone ? "Play again" : "Next scene →";
  $("overlay").hidden = false;
  refreshHud();
}
function timeUp() {
  state.playing = false;
  soundWrong();
  $("overlayTitle").textContent = "Time's up!";
  $("overlayStars").textContent = "☆☆☆";
  $("overlayText").textContent =
    `${remaining()} wrong connection${remaining() === 1 ? "" : "s"} still hide in ${scene().place}. Trace the links again — follow each one end to end.`;
  $("nextBtn").textContent = "Try this scene again";
  $("overlay").hidden = false;
  refreshHud();
}
function resetScene(index) {
  state.found[index] = new Set();
  state.hintsLeft[index] = 3;
  state.wrong[index] = 0;
}

// ---- guessing ---------------------------------------------------------------
function guess(variant, x, y) {
  if (!state.playing) return;
  let best = null;
  scene().diffs.forEach((diff, index) => {
    if (foundHere().has(index)) return;
    const spots = diffSpots(scene(), diff, variant);
    const dist = Math.min(Math.hypot(x - spots.mid.x, y - spots.mid.y),
                          Math.hypot(x - spots.end.x, y - spots.end.y) + 6);
    if (dist < 52 && (!best || dist < best.dist)) best = { index, dist };
  });
  if (best) {
    foundHere().add(best.index);
    state.streak++;
    const points = 100 + (state.streak - 1) * 25;
    state.score += points;
    state.hintSpot = null;
    soundFind();
    repaint();
    refreshHud(`✓ ${scene().diffs[best.index].label} (+${points})`);
    if (remaining() === 0) sceneCleared();
  } else {
    state.streak = 0;
    state.wrong[state.sceneIndex]++;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.flash = { variant, x, y };
    soundWrong();
    panels[variant].classList.remove("shake");
    void panels[variant].offsetWidth;
    panels[variant].classList.add("shake");
    repaint();
    refreshHud("✗ That link joins the same thing in both pictures. −5 seconds.");
    setTimeout(() => { state.flash = null; repaint(); }, 550);
    if (state.timeLeft <= 0) timeUp();
  }
}
function useHint() {
  if (!state.playing || state.hintsLeft[state.sceneIndex] === 0) return;
  const open = scene().diffs.map((d, i) => i).filter((i) => !foundHere().has(i));
  if (!open.length) return;
  const index = open[Math.floor(Math.random() * open.length)];
  state.hintsLeft[state.sceneIndex]--;
  state.score = Math.max(0, state.score - 40);
  state.hintSpot = diffSpots(scene(), scene().diffs[index], "B").mid;
  tone(980, 0, 0.16);
  repaint();
  refreshHud("Hint: one wrong connection glows in the right-hand picture. (−40)");
  setTimeout(() => { state.hintSpot = null; repaint(); }, 3200);
}

// ---- input ------------------------------------------------------------------
for (const variant of ["A", "B"]) {
  panels[variant].addEventListener("pointerdown", (event) => {
    const rect = panels[variant].getBoundingClientRect();
    guess(variant,
      (event.clientX - rect.left) * (PANEL_W / rect.width),
      (event.clientY - rect.top) * (PANEL_H / rect.height));
  });
}
$("hintBtn").addEventListener("click", useHint);
$("restartBtn").addEventListener("click", () => { resetScene(state.sceneIndex); startScene(state.sceneIndex); });
$("soundBtn").addEventListener("click", () => {
  state.sound = !state.sound;
  $("soundBtn").textContent = state.sound ? "Sound on" : "Sound off";
});
$("nextBtn").addEventListener("click", () => {
  if (totalFound() === TOTAL_DIFFS) SCENES.forEach((_, i) => resetScene(i));
  else if (remaining() > 0) resetScene(state.sceneIndex);
  else if (state.sceneIndex < SCENES.length - 1) { startScene(state.sceneIndex + 1); return; }
  startScene(totalFound() === TOTAL_DIFFS ? 0 : state.sceneIndex);
});
document.querySelectorAll(".sceneTab").forEach((tab, i) =>
  tab.addEventListener("click", () => startScene(i)));
document.addEventListener("keydown", (event) => {
  const step = event.shiftKey ? 42 : 18;
  const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0],
                  ArrowUp: [0, -step], ArrowDown: [0, step],
                  a: [-step, 0], d: [step, 0], w: [0, -step], s: [0, step] };
  if (moves[event.key]) {
    state.cross.visible = true;
    state.cross.x = Math.max(0, Math.min(PANEL_W, state.cross.x + moves[event.key][0]));
    state.cross.y = Math.max(0, Math.min(PANEL_H, state.cross.y + moves[event.key][1]));
    repaint(); event.preventDefault();
  } else if (event.key === "Enter" || event.key === " ") {
    state.cross.visible = true;
    guess("B", state.cross.x, state.cross.y); event.preventDefault();
  } else if (event.key.toLowerCase() === "h") useHint();
  else if (event.key.toLowerCase() === "r") { resetScene(state.sceneIndex); startScene(state.sceneIndex); }
  else if (/^[1-5]$/.test(event.key)) startScene(Number(event.key) - 1);
});

// ---- boot, with shareable practice links (?scene=3&found=2) -----------------
(function boot() {
  const startAt = Math.max(0, Math.min(SCENES.length - 1, Number(params.get("scene") || 1) - 1));
  state.sceneIndex = startAt;
  const preset = Math.max(0, Math.min(scene().diffs.length, Number(params.get("found") || 0)));
  for (let i = 0; i < preset; i++) foundHere().add(i);
  state.score = preset * 100;
  if (params.has("time")) state.timeLeft = Number(params.get("time"));
  startScene(startAt, true);
  if (params.has("time")) state.timeLeft = Number(params.get("time"));
  if (params.has("hint")) {
    const open = scene().diffs.map((d, i) => i).filter((i) => !foundHere().has(i));
    if (open.length) {
      state.hintsLeft[state.sceneIndex]--;
      state.hintSpot = diffSpots(scene(), scene().diffs[open[0]], "B").mid;
      repaint();
    }
  }
  if (params.has("win")) {
    scene().diffs.forEach((_, i) => foundHere().add(i));
    state.score = Math.max(state.score, scene().diffs.length * 125);
    repaint(); sceneCleared();
  }
  refreshHud(preset
    ? `✓ ${preset} wrong connection${preset === 1 ? "" : "s"} already traced — ${remaining()} still hide in ${scene().place}.`
    : undefined);
})();
