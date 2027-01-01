window.Games = window.Games || {};

// Sopa de letras: tocar primera y última letra de cada palabra.
window.Games.wordsearch = function (body, content, done) {
  const clean = w => w.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/[^A-Z]/g, "");
  const words = content.wordsearch.words.map(clean).filter(Boolean);
  const size = Math.max(9, ...words.map(w => w.length));
  const dirs = [[0, 1], [1, 0], [1, 1], [-1, 1]]; // horizontal, vertical y diagonales, siempre legibles
  const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  let grid, placed;
  for (let attempt = 0; attempt < 200; attempt++) {
    grid = Array.from({ length: size }, () => Array(size).fill(""));
    placed = {};
    if (words.every(place)) break;
  }
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (!grid[r][c]) grid[r][c] = ABC[Math.floor(Math.random() * 26)];

  function place(w) {
    for (let t = 0; t < 300; t++) {
      const [dr, dc] = dirs[Math.floor(Math.random() * dirs.length)];
      const r0 = Math.floor(Math.random() * size), c0 = Math.floor(Math.random() * size);
      const rEnd = r0 + dr * (w.length - 1), cEnd = c0 + dc * (w.length - 1);
      if (rEnd < 0 || rEnd >= size || cEnd >= size) continue;
      let ok = true;
      for (let k = 0; k < w.length; k++) { const ch = grid[r0 + dr * k][c0 + dc * k]; if (ch && ch !== w[k]) { ok = false; break; } }
      if (!ok) continue;
      const cells = [];
      for (let k = 0; k < w.length; k++) { grid[r0 + dr * k][c0 + dc * k] = w[k]; cells.push(`${r0 + dr * k},${c0 + dc * k}`); }
      placed[w] = cells;
      return true;
    }
    return false;
  }

  body.innerHTML = "";
  const intro = document.createElement("p");
  intro.className = "muted";
  intro.textContent = content.wordsearch.intro;
  const g = document.createElement("div");
  g.className = "ws-grid";
  g.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
  const list = document.createElement("div");
  list.className = "ws-words";
  const cellEls = {};

  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) {
    const d = document.createElement("div");
    d.className = "ws-cell";
    d.textContent = grid[r][c];
    d.onclick = () => pick(r, c);
    cellEls[`${r},${c}`] = d;
    g.appendChild(d);
  }
  const tags = {};
  words.forEach(w => { const s = document.createElement("span"); s.textContent = w; tags[w] = s; list.appendChild(s); });
  body.append(intro, g, list);

  let start = null;
  const found = new Set();

  function pick(r, c) {
    const key = `${r},${c}`;
    if (!start) { start = [r, c]; cellEls[key].classList.add("sel"); return; }
    const [r0, c0] = start;
    cellEls[`${r0},${c0}`].classList.remove("sel");
    start = null;
    if (r0 === r && c0 === c) return;
    const a = `${r0},${c0}`, b = key;
    for (const w of words) {
      if (found.has(w)) continue;
      const cells = placed[w];
      const first = cells[0], last = cells[cells.length - 1];
      if ((a === first && b === last) || (a === last && b === first)) {
        found.add(w);
        cells.forEach(k => cellEls[k].classList.add("found"));
        tags[w].classList.add("found");
        if (found.size === words.length) setTimeout(done, 900);
        return;
      }
    }
    g.classList.remove("shake"); void g.offsetWidth; g.classList.add("shake");
  }
};
