(() => {
  const $ = id => document.getElementById(id);
  const STORE = "para-ti-state";
  const GAMES = [
    { key: "quiz", eyebrow: "Prueba 1 de 4", title: "Rebobinemos un poco… ⏪" },
    { key: "memory", eyebrow: "Prueba 2 de 4", title: "Parejas con pista" },
    { key: "wordsearch", eyebrow: "Prueba 3 de 4", title: "Sopa de letras" },
    { key: "riddle", eyebrow: "Prueba 4 de 4 · la última", title: "El acertijo que abre tu regalo" },
  ];
  const BETWEEN = [
    "No se te escapa ni un detalle… eso es que lo nuestro te importa 😌",
    "Buena memoria… vamos a por la siguiente 😏",
    "Ya casi. Queda la última, y es la que abre la caja.",
  ];

  let content = null, finalBox = null, finalData = null;
  let state = load();

  // Cada vez que se carga la web se empieza de cero.
  localStorage.removeItem(STORE);

  // ---------- Cripto ----------
  const norm = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

  async function decrypt(box, secret) {
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(norm(secret)), "PBKDF2", false, ["deriveKey"]);
    const key = await crypto.subtle.deriveKey(
      { name: "PBKDF2", salt: unb64(box.salt), iterations: window.GIFT.iter, hash: "SHA-256" },
      base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(box.iv) }, key, unb64(box.ct));
    return JSON.parse(new TextDecoder().decode(plain));
  }
  async function tryDecrypt(box, secret) { try { return await decrypt(box, secret); } catch { return null; } }

  function load() { return {}; }
  function save() {}

  // ---------- Pantallas ----------
  function show(id) {
    document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
    $(id).classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function hearts(n) {
    const p = $("progress");
    p.classList.remove("hidden");
    p.innerHTML = "";
    for (let i = 0; i < 5; i++) { const s = document.createElement("span"); s.textContent = "❤️"; if (i < n) s.className = "on"; p.appendChild(s); }
  }

  // stage: 0 bienvenida, 1-4 juegos, 5 final 1, 6 final 2
  function go(stage) {
    state.stage = stage; save();
    hearts(Math.min(stage - 1, 4) + (stage >= 6 ? 1 : 0));
    if (stage === 0) return showWelcome();
    if (stage <= 4) return playGame(stage - 1);
    if (stage === 5) return showActA();
    return showActB();
  }

  function showWelcome() {
    $("progress").classList.add("hidden");
    $("welcome-title").textContent = `Hola, ${content.name} ✨`;
    $("welcome-text").textContent = content.welcome;
    $("welcome-go").onclick = () => go(1);
    show("welcome");
  }

  function playGame(i) {
    const g = GAMES[i];
    $("game-eyebrow").textContent = g.eyebrow;
    $("game-title").textContent = g.title;
    const body = $("game-body");
    body.innerHTML = "";
    show("game");
    window.Games[g.key](body, content, () => {
      if (i === GAMES.length - 1) { confetti(60); return go(5); }
      hearts(i + 1);
      $("between-text").textContent = BETWEEN[i];
      $("between-go").onclick = () => go(i + 2);
      show("between");
      confetti(40);
    }, { unlockFinal });
  }

  async function unlockFinal(answer) {
    const data = await tryDecrypt(finalBox, answer);
    if (!data) return false;
    finalData = data; state.key = answer; save();
    return true;
  }

  function showActA() {
    const m = finalData.acto1;
    $("m-kicker").textContent = m.emisor;
    $("stamp").textContent = m.sello;
    $("m-exp").textContent = m.expediente;
    $("m-title").textContent = m.titulo;
    $("m-name").textContent = content.name;
    $("m-motivo").textContent = m.motivo;
    $("m-importe").textContent = m.importe;
    $("m-res").textContent = m.resolucion;
    $("m-sign").textContent = "— " + m.firma;
    if (m.vale) { $("m-vale-k").textContent = m.vale.kicker; $("m-vale-t").textContent = m.vale.titulo; $("m-vale-d").textContent = m.vale.detalle; }
    show("final-a");
    $("stamp-btn").onclick = () => {
      $("stamp").classList.add("on");
      $("stamp-btn").classList.add("hidden");
      if (navigator.vibrate) navigator.vibrate(60);
      setTimeout(() => { $("m-res").classList.remove("hidden"); if (m.vale) $("m-vale").classList.remove("hidden"); $("m-sign").classList.remove("hidden"); }, 500);
      setTimeout(() => $("more-btn").classList.remove("hidden"), 1800);
    };
    $("more-btn").onclick = () => go(6);
  }

  function showActB() {
    const s = finalData.acto2;
    $("s-title").textContent = s.titulo;
    $("s-icon").textContent = s.icono;
    $("s-main").textContent = s.regalo;
    $("s-mensaje").textContent = s.mensaje;
    $("s-lugar").textContent = "📍 " + s.lugar;
    $("s-fecha").textContent = "🗓️ " + s.fecha;
    $("s-cierre").textContent = s.cierre || "";
    $("s-nota").textContent = finalData.nota;
    show("final-b");
    confetti(140);
    setTimeout(() => confetti(80), 1200);
  }

  // ---------- Candado ----------
  async function unlock(pass) {
    const data = await tryDecrypt(window.GIFT.box, pass);
    if (!data) return false;
    content = data.content; finalBox = data.final;
    state.pass = pass; save();
    return true;
  }

  let lockFails = 0;
  $("lock-hint").textContent = window.GIFT.hint ? "Pista: " + window.GIFT.hint : "";
  $("lock-form").onsubmit = async e => {
    e.preventDefault();
    const v = $("lock-input").value;
    if (!v.trim()) return;
    $("lock-error").textContent = "Abriendo…";
    if (await unlock(v)) { $("lock-error").textContent = ""; go(state.stage || 0); return; }
    lockFails++;
    const MAX = 3;
    if (lockFails < MAX) {
      $("lock-error").textContent = `Esa no es… prueba otra vez 💭 (intento ${lockFails} de ${MAX})`;
    } else {
      $("lock-error").textContent = "Esa no es… prueba otra vez 💭";
      if (window.GIFT.hint2) { $("lock-hint2").textContent = window.GIFT.hint2; $("lock-hint2").classList.remove("hidden"); }
    }
    const card = $("lock").querySelector(".card");
    card.classList.remove("shake"); void card.offsetWidth; card.classList.add("shake");
  };


  // ---------- Decoración ----------
  const petals = $("petals");
  for (let i = 0; i < 14; i++) {
    const p = document.createElement("div");
    p.className = "petal";
    p.style.left = Math.random() * 100 + "vw";
    p.style.animationDuration = 9 + Math.random() * 10 + "s";
    p.style.animationDelay = -Math.random() * 18 + "s";
    p.style.setProperty("--dx", (Math.random() * 160 - 80) + "px");
    p.style.transform = `scale(${0.6 + Math.random() * 0.8})`;
    if (Math.random() < .35) p.style.background = "#e9d8b4";
    petals.appendChild(p);
  }

  function confetti(n) {
    const box = $("confetti");
    const colors = ["#e8b4b8", "#c97b84", "#c9a96e", "#e9d8b4", "#7a3e48", "#ffffff"];
    for (let i = 0; i < n; i++) {
      const c = document.createElement("div");
      c.className = "conf";
      c.style.left = Math.random() * 100 + "vw";
      c.style.background = colors[i % colors.length];
      c.style.animationDelay = Math.random() * .6 + "s";
      c.style.setProperty("--dx", (Math.random() * 200 - 100) + "px");
      c.style.setProperty("--rot", Math.random() * 900 + "deg");
      box.appendChild(c);
      setTimeout(() => c.remove(), 4200);
    }
  }
})();
