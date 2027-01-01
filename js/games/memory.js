window.Games = window.Games || {};

// Memory: encuentra las parejas.
window.Games.memory = function (body, content, done) {
  const icons = content.memoryIcons.slice(0, 8);
  const deck = shuffle([...icons, ...icons]);
  let open = [], lock = false, moves = 0, pairs = 0;

  body.innerHTML = '<p class="muted">Encuentra todas las parejas. Cada una es un trocito de lo nuestro…</p>';
  const grid = document.createElement("div");
  grid.className = "mem-grid";
  const stats = document.createElement("p");
  stats.className = "mem-stats";

  deck.forEach(icon => {
    const c = document.createElement("div");
    c.className = "mem-card";
    c.innerHTML = '<div class="mem-face mem-back">✦</div><div class="mem-face mem-front"></div>';
    c.querySelector(".mem-front").textContent = icon;
    c.onclick = () => {
      if (lock || c.classList.contains("flip") || c.classList.contains("done")) return;
      c.classList.add("flip");
      open.push(c);
      if (open.length < 2) return;
      moves++;
      const [a, b] = open;
      if (a.textContent === b.textContent) {
        a.classList.add("done"); b.classList.add("done");
        open = [];
        if (++pairs === icons.length) setTimeout(done, 900);
      } else {
        lock = true;
        setTimeout(() => { a.classList.remove("flip"); b.classList.remove("flip"); open = []; lock = false; }, 850);
      }
      stats.textContent = `Movimientos: ${moves} · Parejas: ${pairs}/${icons.length}`;
    };
    grid.appendChild(c);
  });

  stats.textContent = `Parejas: 0/${icons.length}`;
  body.append(grid, stats);

  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
};
