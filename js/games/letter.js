window.Games = window.Games || {};

// Carta a los Reyes: ella escribe lo que quiera en cada línea y la envía.
window.Games.letter = function (body, content, done) {
  const cfg = content.letter;
  body.innerHTML = "";
  const intro = document.createElement("p");
  intro.className = "muted";
  intro.textContent = cfg.intro;

  const paper = document.createElement("form");
  paper.className = "letter";
  paper.autocomplete = "off";
  const hello = document.createElement("p");
  hello.className = "letter-hello";
  hello.textContent = cfg.saludo;
  paper.appendChild(hello);

  const inputs = cfg.lines.map((l, i) => {
    const wrap = document.createElement("label");
    wrap.className = "letter-line";
    const lead = document.createElement("span");
    lead.className = "letter-lead";
    lead.textContent = l.text;
    const input = document.createElement("input");
    input.type = "text";
    input.className = "letter-input";
    input.placeholder = l.placeholder || "";
    input.maxLength = 80;
    input.enterKeyHint = i === cfg.lines.length - 1 ? "done" : "next";
    input.addEventListener("keydown", e => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      const next = inputs[i + 1];
      if (next) next.focus(); else input.blur();
    });
    input.addEventListener("input", check);
    wrap.append(lead, input);
    paper.appendChild(wrap);
    return input;
  });

  const sign = document.createElement("p");
  sign.className = "letter-sign";
  sign.textContent = cfg.firma;
  paper.appendChild(sign);

  const send = document.createElement("button");
  send.type = "button";
  send.className = "btn";
  send.disabled = true;
  send.innerHTML = "<span>Enviar la carta ✉️</span>";
  const reply = document.createElement("div");
  reply.className = "letter-reply hidden";
  const rt = document.createElement("p");
  rt.textContent = cfg.respuesta;
  const rs = document.createElement("p");
  rs.className = "letter-reply-sign";
  rs.textContent = "Melchor, Gaspar y Baltasar";
  reply.append(rt, rs);
  body.append(intro, paper, send, reply);

  function check() { send.disabled = !inputs.every(x => x.value.trim().length >= 2); }

  send.onclick = () => {
    if (send.disabled) return;
    send.classList.add("hidden");
    // La carta se pasa a limpio: cada respuesta queda escrita a mano
    inputs.forEach(x => {
      x.blur();
      const w = document.createElement("span");
      w.className = "letter-written";
      w.textContent = x.value.trim();
      x.replaceWith(w);
    });
    paper.classList.add("sent");
    const seal = document.createElement("span");
    seal.className = "letter-seal";
    seal.textContent = "✦";
    paper.appendChild(seal);
    if (navigator.vibrate) navigator.vibrate([20, 40, 20]);
    setTimeout(() => {
      reply.classList.remove("hidden");
      reply.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 1400);
    setTimeout(() => { go.classList.remove("hidden"); }, 3000);
  };
  const go = document.createElement("button");
  go.type = "button";
  go.className = "btn hidden";
  go.innerHTML = "<span>Seguir ✨</span>";
  go.onclick = () => done();
  body.appendChild(go);
  paper.onsubmit = e => e.preventDefault();
};
