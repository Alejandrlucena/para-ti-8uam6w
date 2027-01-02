window.Games = window.Games || {};

// Cofre con cerradura de rodillos (día, mes, año) y pistas que aparecen con cada fallo.
window.Games.safe = function (body, content, done) {
  const cfg = content.safe;
  const wheels = [
    { label: "Día", min: 1, max: 31, v: 1 },
    { label: "Mes", min: 1, max: 12, v: 1 },
    { label: "Año", min: 24, max: 27, v: 27 },
  ];
  let fails = 0, opened = false;
  const pad = n => String(n).padStart(2, "0");
  const wrap = (w, n) => (n > w.max ? w.min : n < w.min ? w.max : n);
  const chevron = d => `<svg viewBox="0 0 24 12" aria-hidden="true"><path d="${d === "up" ? "M3 10 L12 3 L21 10" : "M3 2 L12 9 L21 2"}"/></svg>`;

  body.innerHTML = "";
  const intro = document.createElement("p");
  intro.className = "muted";
  intro.textContent = cfg.intro;

  const chest = document.createElement("div");
  chest.className = "chest";
  chest.innerHTML = `
    <div class="chest-rays"></div>
    <div class="chest-lid"><span class="chest-band"></span><span class="chest-band r"></span><span class="chest-gem">✦</span></div>
    <div class="chest-body">
      <span class="chest-band"></span><span class="chest-band r"></span>
      <div class="chest-plate"><div class="chest-drums"></div></div>
    </div>`;
  const drums = chest.querySelector(".chest-drums");

  wheels.forEach(w => {
    const col = document.createElement("div");
    col.className = "drum-col";
    col.innerHTML = `<button type="button" class="drum-btn" aria-label="Subir ${w.label}">${chevron("up")}</button>
      <div class="drum"><div class="drum-strip"><span></span><span></span><span></span></div></div>
      <button type="button" class="drum-btn" aria-label="Bajar ${w.label}">${chevron("down")}</button>
      <small>${w.label}</small>`;
    const drum = col.querySelector(".drum"), strip = col.querySelector(".drum-strip"), cells = strip.querySelectorAll("span");
    const render = dir => {
      cells[0].textContent = pad(wrap(w, w.v - 1));
      cells[1].textContent = pad(w.v);
      cells[2].textContent = pad(wrap(w, w.v + 1));
      strip.classList.remove("up", "down"); void strip.offsetWidth;
      if (dir) strip.classList.add(dir > 0 ? "up" : "down");
    };
    const step = dir => { w.v = wrap(w, w.v + dir); render(dir); if (navigator.vibrate) navigator.vibrate(6); };
    const [up, down] = col.querySelectorAll(".drum-btn");
    hold(up, () => step(1));
    hold(down, () => step(-1));
    // Tocar el número de arriba/abajo o deslizar el dedo también gira el rodillo
    let y0 = null, moved = false;
    drum.addEventListener("pointerdown", e => { y0 = e.clientY; moved = false; drum.setPointerCapture(e.pointerId); });
    drum.addEventListener("pointermove", e => {
      if (y0 === null) return;
      const dy = e.clientY - y0;
      if (Math.abs(dy) > 20) { step(dy < 0 ? 1 : -1); y0 = e.clientY; moved = true; }
    });
    drum.addEventListener("pointerup", e => {
      if (!moved && y0 !== null) {
        const r = drum.getBoundingClientRect();
        if (e.clientY < r.top + r.height / 3) step(-1);
        else if (e.clientY > r.bottom - r.height / 3) step(1);
      }
      y0 = null;
    });
    render(0);
    drums.appendChild(col);
  });

  function hold(btn, fn) {
    let t1, t2;
    const stop = () => { clearTimeout(t1); clearInterval(t2); };
    btn.addEventListener("pointerdown", e => { e.preventDefault(); fn(); t1 = setTimeout(() => { t2 = setInterval(fn, 110); }, 380); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(ev => btn.addEventListener(ev, stop));
  }

  const open = document.createElement("button");
  open.className = "btn chest-open";
  open.type = "button";
  open.innerHTML = "<span>Abrir el cofre</span>";
  const err = document.createElement("p");
  err.className = "error center";
  const hints = document.createElement("div");
  hints.className = "chest-hints";
  body.append(intro, chest, open, err, hints);

  open.onclick = () => {
    if (opened) return;
    if (wheels.every((w, i) => w.v === cfg.code[i])) {
      opened = true;
      err.textContent = "";
      open.classList.add("hidden");
      chest.classList.add("unlocked");
      if (navigator.vibrate) navigator.vibrate([30, 40, 80]);
      setTimeout(() => chest.classList.add("open"), 500);
      setTimeout(done, 3000);
      return;
    }
    fails++;
    err.textContent = "Clonc… esa no es la combinación.";
    chest.classList.remove("rattle"); void chest.offsetWidth; chest.classList.add("rattle");
    if (navigator.vibrate) navigator.vibrate(120);
    const h = cfg.hints[fails - 1];
    if (h) {
      const p = document.createElement("p");
      p.className = "chest-hint";
      p.textContent = h;
      hints.appendChild(p);
    }
  };
};
