window.Games = window.Games || {};

// Atrapa las estrellas: toca estrellas y regalos antes de que caigan; evita el carbón.
window.Games.stars = function (body, content, done) {
  const GOAL = 12, TIME = 25;
  const KINDS = [
    { cls: "fs-star", txt: "★", pts: 1, w: 6 },
    { cls: "fs-gift", txt: "🎁", pts: 2, w: 2 },
    { cls: "fs-coal", txt: "", pts: -2, w: 3 },
  ];
  let score, left, spawnT, clockT, running = false;

  body.innerHTML = "";
  const intro = document.createElement("p");
  intro.className = "muted";
  intro.textContent = `Toca las estrellas (+1) y los regalos (+2) antes de que caigan. ¡Cuidado con el carbón (−2)! Consigue ${GOAL} puntos en ${TIME} segundos.`;
  const hud = document.createElement("div");
  hud.className = "fs-hud";
  hud.innerHTML = `<span>⭐ <b class="fs-score">0</b> / ${GOAL}</span><span>⏳ <b class="fs-time">${TIME}</b> s</span>`;
  const bar = document.createElement("div");
  bar.className = "fs-bar";
  bar.innerHTML = "<i></i>";
  const field = document.createElement("div");
  field.className = "fs-field";
  const overlay = document.createElement("div");
  overlay.className = "fs-overlay";
  overlay.innerHTML = '<button type="button" class="btn"><span>¡Empezar!</span></button>';
  field.appendChild(overlay);
  body.append(intro, hud, bar, field);

  const $score = hud.querySelector(".fs-score"), $time = hud.querySelector(".fs-time"), $fill = bar.querySelector("i");
  overlay.querySelector("button").onclick = start;

  function pick() {
    const total = KINDS.reduce((a, k) => a + k.w, 0);
    let r = Math.random() * total;
    for (const k of KINDS) { if ((r -= k.w) < 0) return k; }
    return KINDS[0];
  }

  function start() {
    score = 0; left = TIME; running = true;
    overlay.classList.add("hidden");
    field.querySelectorAll(".fs-item").forEach(n => n.remove());
    update();
    spawn();
    spawnT = setInterval(spawn, 560);
    clockT = setInterval(() => { left--; update(); if (left <= 0) finish(false); }, 1000);
  }

  function spawn() {
    if (!running) return;
    const k = pick();
    const el = document.createElement("button");
    el.type = "button";
    el.className = "fs-item " + k.cls;
    el.textContent = k.txt;
    el.style.left = (6 + Math.random() * 78) + "%";
    el.style.animationDuration = (2.6 + Math.random() * 1.6) + "s";
    el.style.setProperty("--rot", (Math.random() * 60 - 30) + "deg");
    el.addEventListener("pointerdown", e => {
      e.preventDefault();
      if (!running || el.classList.contains("hit")) return;
      score = Math.max(0, score + k.pts);
      el.classList.add("hit");
      popText(el, k.pts);
      if (k.pts < 0) { field.classList.remove("shake"); void field.offsetWidth; field.classList.add("shake"); if (navigator.vibrate) navigator.vibrate(90); }
      else if (navigator.vibrate) navigator.vibrate(10);
      update();
      setTimeout(() => el.remove(), 300);
      if (score >= GOAL) finish(true);
    });
    el.addEventListener("animationend", e => { if (e.animationName === "fsFall") el.remove(); });
    field.appendChild(el);
  }

  function popText(el, pts) {
    const p = document.createElement("span");
    p.className = "fs-pop" + (pts < 0 ? " bad" : "");
    p.textContent = (pts > 0 ? "+" : "") + pts;
    const r = el.getBoundingClientRect(), f = field.getBoundingClientRect();
    p.style.left = (r.left - f.left + r.width / 2) + "px";
    p.style.top = (r.top - f.top) + "px";
    field.appendChild(p);
    setTimeout(() => p.remove(), 800);
  }

  function update() {
    $score.textContent = score;
    $time.textContent = Math.max(0, left);
    $fill.style.width = Math.min(100, score / GOAL * 100) + "%";
  }

  function finish(win) {
    if (!running) return;
    running = false;
    clearInterval(spawnT); clearInterval(clockT);
    field.querySelectorAll(".fs-item").forEach(n => n.classList.add("hit"));
    overlay.classList.remove("hidden");
    if (win) {
      overlay.innerHTML = '<p class="fs-msg">¡Conseguido! ⭐</p>';
      setTimeout(done, 1300);
    } else {
      overlay.innerHTML = `<p class="fs-msg">¡Casi! Te has quedado en ${score} 😅</p><button type="button" class="btn"><span>Otra vez</span></button>`;
      overlay.querySelector("button").onclick = start;
    }
  }
};
