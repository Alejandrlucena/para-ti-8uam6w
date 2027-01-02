window.Games = window.Games || {};

// Caja fuerte: tres ruedas (día, mes, año) y pistas que aparecen con cada fallo.
window.Games.safe = function (body, content, done) {
  const cfg = content.safe;
  const wheels = [
    { label: "Día", min: 1, max: 31, v: 1 },
    { label: "Mes", min: 1, max: 12, v: 1 },
    { label: "Año", min: 24, max: 27, v: 27 },
  ];
  let fails = 0, opened = false;

  body.innerHTML = "";
  const intro = document.createElement("p");
  intro.className = "muted";
  intro.textContent = cfg.intro;

  const safe = document.createElement("div");
  safe.className = "safe";
  safe.innerHTML = '<div class="safe-door"><div class="safe-bolts"><i></i><i></i><i></i><i></i></div><div class="safe-wheels"></div><div class="safe-handle"><span></span></div></div>';
  const row = safe.querySelector(".safe-wheels");

  const pad = n => String(n).padStart(2, "0");
  wheels.forEach(w => {
    const col = document.createElement("div");
    col.className = "safe-wheel";
    col.innerHTML = `<button type="button" class="safe-arrow" aria-label="Subir ${w.label}">▲</button><div class="safe-num"><span></span></div><button type="button" class="safe-arrow" aria-label="Bajar ${w.label}">▼</button><small>${w.label}</small>`;
    const num = col.querySelector(".safe-num span");
    const set = (dir) => {
      w.v = w.v + dir > w.max ? w.min : w.v + dir < w.min ? w.max : w.v + dir;
      num.textContent = pad(w.v);
      num.classList.remove("roll-up", "roll-down"); void num.offsetWidth;
      if (dir) num.classList.add(dir > 0 ? "roll-up" : "roll-down");
      if (dir && navigator.vibrate) navigator.vibrate(8);
    };
    const [up, down] = col.querySelectorAll(".safe-arrow");
    repeat(up, () => set(1));
    repeat(down, () => set(-1));
    // Deslizar el dedo sobre el número también gira la rueda
    let y0 = null;
    col.querySelector(".safe-num").addEventListener("pointerdown", e => { y0 = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); });
    col.querySelector(".safe-num").addEventListener("pointermove", e => {
      if (y0 === null) return;
      const dy = e.clientY - y0;
      if (Math.abs(dy) > 22) { set(dy < 0 ? 1 : -1); y0 = e.clientY; }
    });
    col.querySelector(".safe-num").addEventListener("pointerup", () => { y0 = null; });
    set(0);
    row.appendChild(col);
  });

  // Mantener pulsada una flecha sigue girando
  function repeat(btn, fn) {
    let t1, t2;
    const stop = () => { clearTimeout(t1); clearInterval(t2); };
    btn.addEventListener("pointerdown", e => { e.preventDefault(); fn(); t1 = setTimeout(() => { t2 = setInterval(fn, 110); }, 380); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(ev => btn.addEventListener(ev, stop));
  }

  const open = document.createElement("button");
  open.className = "btn";
  open.type = "button";
  open.innerHTML = "<span>Abrir la caja fuerte</span>";
  const hint = document.createElement("p");
  hint.className = "hint";
  const err = document.createElement("p");
  err.className = "error";
  body.append(intro, safe, open, hint, err);

  open.onclick = () => {
    if (opened) return;
    const ok = wheels.every((w, i) => w.v === cfg.code[i]);
    const handle = safe.querySelector(".safe-handle");
    handle.classList.remove("turn", "jam"); void handle.offsetWidth;
    if (ok) {
      opened = true;
      err.textContent = "";
      handle.classList.add("turn");
      if (navigator.vibrate) navigator.vibrate([30, 40, 80]);
      setTimeout(() => safe.classList.add("open"), 650);
      setTimeout(done, 2100);
      return;
    }
    handle.classList.add("jam");
    fails++;
    err.textContent = "Clonc… esa no es la combinación.";
    safe.classList.remove("shake"); void safe.offsetWidth; safe.classList.add("shake");
    if (navigator.vibrate) navigator.vibrate(120);
    const shown = cfg.hints.slice(0, Math.min(fails, cfg.hints.length));
    hint.innerHTML = "";
    shown.forEach(h => { const p = document.createElement("span"); p.textContent = h; hint.appendChild(p); });
  };
};
