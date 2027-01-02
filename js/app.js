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

  const BONUS = [
    { key: "safe", eyebrow: "Prueba 5 de 7", title: "El cofre de los Reyes" },
    { key: "stars", eyebrow: "Prueba 6 de 7", title: "Una constelación para ti" },
    { key: "letter", eyebrow: "Prueba 7 de 7 · ahora sí, la última", title: "Carta a los Reyes" },
  ];
  const BONUS_BETWEEN = [
    "¡Clic! Sabía que te acordarías… (con un poquito de ayuda 😌)",
    "Has dibujado un corazón en el cielo… ✨ Ya solo queda una.",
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

  // Hasta el primer regalo solo se ven las 4 pruebas; las extra se desbloquean después.
  let bonusUnlocked = false, shownTotal = 0;
  function hearts(n, total = GAMES.length + (bonusUnlocked ? BONUS.length : 0)) {
    const p = $("progress");
    p.classList.remove("hidden");
    p.classList.toggle("many", total > 5);
    p.innerHTML = "";
    for (let i = 0; i < total; i++) {
      const s = document.createElement("span");
      s.textContent = "★";
      if (i < n) s.className = "on";
      else if (shownTotal && i >= shownTotal) { s.className = "new"; s.style.animationDelay = (i - shownTotal) * 0.35 + "s"; }
      p.appendChild(s);
    }
    shownTotal = total;
  }

  // stage: 0 bienvenida, 1-4 juegos, 5 final 1 (luego pruebas extra y caja), 6 final 2
  function go(stage) {
    state.stage = stage; save();
    if (stage <= 5) hearts(Math.min(stage - 1, GAMES.length));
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

  function runGame(g, onDone) {
    $("game-eyebrow").textContent = g.eyebrow;
    $("game-title").textContent = g.title;
    const body = $("game-body");
    body.innerHTML = "";
    show("game");
    window.Games[g.key](body, content, onDone, { unlockFinal });
  }

  function between(title, text, btn, next) {
    $("between-title").textContent = title;
    $("between-text").textContent = text;
    $("between-go").innerHTML = `<span>${btn}</span>`;
    $("between-go").onclick = next;
    show("between");
  }

  function playGame(i) {
    runGame(GAMES[i], () => {
      if (i === GAMES.length - 1) { confetti(60); return go(5); }
      hearts(i + 1);
      between("¡Prueba superada!", BETWEEN[i], "Siguiente prueba", () => go(i + 2));
      confetti(40);
    });
  }

  // Pruebas extra, entre el primer regalo y la caja sorpresa
  function playBonus(i) {
    hearts(GAMES.length + i);
    runGame(BONUS[i], () => {
      hearts(GAMES.length + i + 1);
      if (i === BONUS.length - 1) { confetti(60); return showGiftbox(); }
      between("¡Prueba superada!", BONUS_BETWEEN[i], "Siguiente prueba", () => playBonus(i + 1));
      confetti(40);
    });
  }

  function showGiftbox() {
    show("giftbox");
    const box = $("gift-box");
    box.classList.remove("open");
    box.onclick = () => {
      if (box.classList.contains("open")) return;
      box.classList.add("open");
      if (navigator.vibrate) navigator.vibrate([40, 60, 40]);
      flash(); starBurst(80);
      setTimeout(() => go(6), 1500);
    };
  }

  async function unlockFinal(answer) {
    const data = await tryDecrypt(finalBox, answer);
    if (!data) return false;
    finalData = data; state.key = answer; save();
    return true;
  }

  // Final 1: regalo para los dos
  function showActA() {
    const s = finalData.acto2;
    $("s-title").textContent = s.titulo;
    $("s-icon").textContent = s.icono;
    $("s-main").textContent = s.regalo;
    $("s-mensaje").textContent = s.mensaje;
    $("s-lugar").textContent = "📍 " + s.lugar;
    $("s-fecha").textContent = "🗓️ " + s.fecha;
    $("s-cierre").textContent = s.cierre || "";
    show("final-b");
    confetti(120);
    setTimeout(() => starBurst(50), 1200);
    $("more-btn").classList.add("hidden");
    setTimeout(() => $("more-btn").classList.remove("hidden"), 3500);
    $("more-btn").onclick = () => {
      bonusUnlocked = true;
      hearts(GAMES.length);
      starBurst(30);
      between("Aún no…", "Los Reyes dicen que el siguiente paquete hay que ganárselo 😏 Se acaban de desbloquear tres pruebas más ✨ ¿Lista?", "Vamos allá", () => playBonus(0));
    };
  }

  // Reduce la letra hasta que el texto quepa en una sola línea
  function fitLine(el) {
    el.style.fontSize = "";
    const box = el.parentElement, cs = getComputedStyle(box);
    const max = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    el.style.display = "inline-block";
    let fs = parseFloat(getComputedStyle(el).fontSize);
    while (el.scrollWidth > max && fs > 12) { fs -= 0.5; el.style.fontSize = fs + "px"; }
  }

  // Final 2: la sorpresa
  function showActB() {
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
    $("s-nota").textContent = finalData.nota;
    if (m.vale) { $("m-vale-k").textContent = m.vale.kicker; $("m-vale-t").textContent = m.vale.titulo; $("m-vale-d").textContent = m.vale.detalle; }
    hearts(GAMES.length + BONUS.length);
    show("final-a");
    $("stamp-btn").onclick = () => {
      $("stamp").classList.add("on");
      document.querySelector("#final-a .doc").classList.add("thud");
      setTimeout(() => starBurst(40), 350);
      $("stamp-btn").classList.add("hidden");
      if (navigator.vibrate) navigator.vibrate(60);
      setTimeout(() => { $("m-res").classList.remove("hidden"); if (m.vale) { $("m-vale").classList.remove("hidden"); fitLine($("m-vale-t")); } $("m-sign").classList.remove("hidden"); }, 500);
      setTimeout(() => { $("s-nota").classList.remove("hidden"); confetti(140); }, 1800);
      setTimeout(() => confetti(90), 3000);
      setTimeout(() => starBurst(60), 4200);
    };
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
    if (await unlock(v)) { $("lock-error").textContent = ""; flash(); starBurst(50); go(state.stage || 0); return; }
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


  // ---------- Decoración: cielo de Reyes ----------
  const canvas = $("sky"), ctx = canvas.getContext("2d");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W, H, stars = [], snow = [], shooting = null;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = Array.from({ length: Math.round(W * H / 5000) }, () => ({
      x: Math.random() * W, y: Math.random() * H * .85, r: Math.random() * 1.3 + .2,
      p: Math.random() * Math.PI * 2, s: .6 + Math.random() * 1.8, gold: Math.random() < .18,
    }));
    snow = Array.from({ length: Math.round(W / 7) }, () => newFlake(true));
  }
  function newFlake(anywhere) {
    return { x: Math.random() * W, y: anywhere ? Math.random() * H : -10, r: Math.random() * 2.4 + .6,
             v: .3 + Math.random() * .8, d: Math.random() * Math.PI * 2, a: .35 + Math.random() * .5 };
  }
  function frame(t) {
    ctx.clearRect(0, 0, W, H);
    for (const st of stars) {
      const a = .35 + .65 * Math.abs(Math.sin(st.p + t / 1000 * st.s));
      ctx.globalAlpha = a;
      ctx.fillStyle = st.gold ? "#ffe3a0" : "#ffffff";
      ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, 7); ctx.fill();
      if (st.r > 1.2 && a > .85) { // destello en cruz
        ctx.globalAlpha = a * .5; ctx.fillRect(st.x - st.r * 3, st.y - .3, st.r * 6, .6); ctx.fillRect(st.x - .3, st.y - st.r * 3, .6, st.r * 6);
      }
    }
    for (const f of snow) {
      f.y += f.v; f.d += .01; f.x += Math.sin(f.d) * .4;
      if (f.y > H + 10) Object.assign(f, newFlake(false));
      ctx.globalAlpha = f.a; ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill();
    }
    if (!shooting && Math.random() < .004) {
      shooting = { x: Math.random() * W * .7 + W * .2, y: Math.random() * H * .3, vx: -(6 + Math.random() * 4), vy: 2.5 + Math.random() * 2, life: 1 };
    }
    if (shooting) {
      const sh = shooting, g = ctx.createLinearGradient(sh.x, sh.y, sh.x - sh.vx * 14, sh.y - sh.vy * 14);
      g.addColorStop(0, "rgba(255,240,200," + sh.life + ")"); g.addColorStop(1, "rgba(255,240,200,0)");
      ctx.globalAlpha = 1; ctx.strokeStyle = g; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sh.x, sh.y); ctx.lineTo(sh.x - sh.vx * 14, sh.y - sh.vy * 14); ctx.stroke();
      sh.x += sh.vx; sh.y += sh.vy; sh.life -= .012;
      if (sh.life <= 0 || sh.x < -100) shooting = null;
    }
    ctx.globalAlpha = 1;
    if (!reduce) requestAnimationFrame(frame);
  }
  addEventListener("resize", resize);
  resize(); requestAnimationFrame(frame);

  function flash() {
    const f = document.createElement("div");
    f.className = "flash"; document.body.appendChild(f);
    setTimeout(() => f.remove(), 1100);
  }

  function starBurst(n) {
    const box = $("confetti");
    for (let i = 0; i < n; i++) {
      const c = document.createElement("div");
      c.className = "conf star";
      c.textContent = Math.random() < .5 ? "✦" : "★";
      c.style.left = Math.random() * 100 + "vw";
      c.style.fontSize = 10 + Math.random() * 16 + "px";
      c.style.animationDelay = Math.random() * .8 + "s";
      c.style.setProperty("--dx", (Math.random() * 160 - 80) + "px");
      c.style.setProperty("--rot", Math.random() * 720 + "deg");
      box.appendChild(c);
      setTimeout(() => c.remove(), 4500);
    }
  }

  function confetti(n) {
    const box = $("confetti");
    const colors = ["#d9b870", "#f3e2b0", "#a8323a", "#ffffff", "#c9a45a", "#2f6b4f"];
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
