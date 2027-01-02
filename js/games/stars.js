window.Games = window.Games || {};

// Constelación: atrapar estrellas fugaces; cada una enciende un punto de una constelación en forma de corazón.
window.Games.stars = function (body, content, done) {
  const N = 12;
  let caught = 0, spawnT = null, finished = false;

  body.innerHTML = "";
  const intro = document.createElement("p");
  intro.className = "muted";
  intro.textContent = `Toca las estrellas que caen. Cada una que atrapes se quedará en el cielo… atrapa ${N} y mira lo que dibujan ✨`;
  const count = document.createElement("p");
  count.className = "sky-count";
  const field = document.createElement("div");
  field.className = "sky-field";
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.classList.add("sky-svg");
  field.appendChild(svg);
  const start = document.createElement("div");
  start.className = "sky-start";
  start.innerHTML = '<button type="button" class="btn"><span>Empezar</span></button>';
  field.appendChild(start);
  body.append(intro, field, count);

  // Puntos del corazón en coordenadas del campo
  let W, H, pts;
  function layout() {
    W = field.clientWidth; H = field.clientHeight;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const cx = W / 2, cy = H * 0.42, s = Math.min(W, H) / 38;
    pts = Array.from({ length: N }, (_, i) => {
      const t = Math.PI * 2 * i / N;
      return { x: cx + s * 16 * Math.sin(t) ** 3, y: cy - s * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) };
    });
    svg.innerHTML = "";
    pts.forEach((p, i) => {
      const c = document.createElementNS(NS, "circle");
      c.setAttribute("cx", p.x); c.setAttribute("cy", p.y); c.setAttribute("r", 2.2);
      c.setAttribute("class", "sky-pt" + (i < caught ? " on" : ""));
      c.id = "sky-pt-" + i;
      svg.appendChild(c);
    });
  }
  updateCount();
  requestAnimationFrame(layout);

  start.querySelector("button").onclick = () => {
    start.remove();
    spawn();
    spawnT = setInterval(spawn, 750);
  };

  const starSVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 8.7l7.1-.6z"/></svg>';

  function spawn() {
    if (finished) return;
    const el = document.createElement("button");
    el.type = "button";
    el.className = "sky-star";
    el.setAttribute("aria-label", "Estrella");
    el.innerHTML = '<span class="sky-tail"></span>' + starSVG;
    const x = 8 + Math.random() * 76;
    const drift = (Math.random() * 40 - 20);
    el.style.left = x + "%";
    el.style.setProperty("--drift", drift + "px");
    el.style.setProperty("--tilt", (-drift * 0.9) + "deg");
    el.style.animationDuration = (3.4 + Math.random() * 1.4) + "s";
    el.addEventListener("pointerdown", e => { e.preventDefault(); catchStar(el); });
    el.addEventListener("animationend", e => { if (e.animationName === "skyFall") el.remove(); });
    field.appendChild(el);
  }

  function catchStar(el) {
    if (finished || el.classList.contains("got") || caught >= N) return;
    el.classList.add("got");
    const f = field.getBoundingClientRect(), r = el.getBoundingClientRect();
    const x0 = r.left - f.left + r.width / 2, y0 = r.top - f.top + r.height / 2;
    el.remove();
    sparkle(x0, y0);
    if (navigator.vibrate) navigator.vibrate(10);

    const i = caught++;
    updateCount();
    const target = pts[i];
    const fly = document.createElement("span");
    fly.className = "sky-fly";
    fly.style.transform = `translate(${x0}px, ${y0}px)`;
    field.appendChild(fly);
    requestAnimationFrame(() => requestAnimationFrame(() => { fly.style.transform = `translate(${target.x}px, ${target.y}px) scale(.5)`; }));
    setTimeout(() => {
      fly.remove();
      const c = svg.querySelector("#sky-pt-" + i);
      if (c) c.classList.add("on");
      if (i > 0) line(pts[i - 1], target);
      if (caught === N) finish();
    }, 650);
  }

  function line(a, b) {
    const l = document.createElementNS(NS, "line");
    l.setAttribute("x1", a.x); l.setAttribute("y1", a.y); l.setAttribute("x2", b.x); l.setAttribute("y2", b.y);
    l.setAttribute("class", "sky-line");
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    l.style.strokeDasharray = len; l.style.strokeDashoffset = len;
    svg.insertBefore(l, svg.firstChild);
    requestAnimationFrame(() => requestAnimationFrame(() => { l.style.strokeDashoffset = 0; }));
  }

  function sparkle(x, y) {
    for (let k = 0; k < 8; k++) {
      const s = document.createElement("span");
      s.className = "sky-spark";
      const a = Math.PI * 2 * k / 8, d = 22 + Math.random() * 14;
      s.style.left = x + "px"; s.style.top = y + "px";
      s.style.setProperty("--dx", Math.cos(a) * d + "px");
      s.style.setProperty("--dy", Math.sin(a) * d + "px");
      field.appendChild(s);
      setTimeout(() => s.remove(), 700);
    }
  }

  function updateCount() { count.textContent = `${caught} de ${N} estrellas`; }

  function finish() {
    finished = true;
    clearInterval(spawnT);
    field.querySelectorAll(".sky-star").forEach(s => s.classList.add("fade"));
    setTimeout(() => {
      line(pts[N - 1], pts[0]);
      field.classList.add("complete");
      count.textContent = "Un corazón en el cielo ✨";
    }, 300);
    setTimeout(done, 2800);
  }
};
