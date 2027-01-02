window.Games = window.Games || {};

// Carta a los Reyes: rellenar los huecos eligiendo entre opciones (todas valen) y enviarla.
window.Games.letter = function (body, content, done) {
  const cfg = content.letter;
  body.innerHTML = "";
  const intro = document.createElement("p");
  intro.className = "muted";
  intro.textContent = cfg.intro;

  const paper = document.createElement("div");
  paper.className = "letter";
  const hello = document.createElement("p");
  hello.className = "letter-hello";
  hello.textContent = cfg.saludo;
  const text = document.createElement("p");
  text.className = "letter-text";
  paper.append(hello, text);

  const picker = document.createElement("div");
  picker.className = "letter-picker hidden";

  const blanks = [];
  cfg.parts.forEach(part => {
    if (typeof part === "string") {
      part.split("\n").forEach((chunk, i) => {
        if (i > 0) text.appendChild(document.createElement("br"));
        if (chunk) text.appendChild(document.createTextNode(chunk));
      });
      return;
    }
    const b = document.createElement("button");
    b.type = "button";
    b.className = "letter-blank";
    b.textContent = "…………";
    b.onclick = () => openPicker(b, part);
    blanks.push(b);
    text.appendChild(b);
  });

  const sign = document.createElement("p");
  sign.className = "letter-sign";
  sign.textContent = cfg.firma;
  paper.appendChild(sign);

  const send = document.createElement("button");
  send.type = "button";
  send.className = "btn hidden";
  send.innerHTML = "<span>Enviar la carta ✉️</span>";
  const reply = document.createElement("p");
  reply.className = "letter-reply hidden";
  reply.textContent = cfg.respuesta;

  body.append(intro, paper, picker, send, reply);

  let current = null;
  function openPicker(blank, options) {
    blanks.forEach(x => x.classList.remove("active"));
    blank.classList.add("active");
    current = blank;
    picker.innerHTML = "";
    options.forEach((o, i) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "letter-chip";
      chip.style.animationDelay = i * 70 + "ms";
      chip.textContent = o;
      chip.onclick = () => choose(o);
      picker.appendChild(chip);
    });
    picker.classList.remove("hidden");
  }

  function choose(o) {
    if (!current) return;
    current.textContent = o;
    current.classList.remove("active");
    current.classList.add("filled", "ink");
    current = null;
    picker.classList.add("hidden");
    const next = blanks.find(b => !b.classList.contains("filled"));
    if (next) setTimeout(() => next.click(), 350);
    else send.classList.remove("hidden");
  }

  send.onclick = () => {
    send.classList.add("hidden");
    blanks.forEach(b => (b.disabled = true));
    paper.classList.add("fly");
    if (navigator.vibrate) navigator.vibrate([20, 40, 20]);
    setTimeout(() => { reply.classList.remove("hidden"); }, 1100);
    setTimeout(done, 3200);
  };

  setTimeout(() => blanks[0] && blanks[0].click(), 600);
};
