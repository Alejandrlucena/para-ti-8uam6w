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
  const reply = document.createElement("p");
  reply.className = "letter-reply hidden";
  reply.textContent = cfg.respuesta;
  body.append(intro, paper, send, reply);

  function check() { send.disabled = !inputs.every(x => x.value.trim().length >= 2); }

  send.onclick = () => {
    if (send.disabled) return;
    inputs.forEach(x => { x.blur(); x.readOnly = true; });
    send.classList.add("hidden");
    paper.classList.add("fly");
    if (navigator.vibrate) navigator.vibrate([20, 40, 20]);
    setTimeout(() => reply.classList.remove("hidden"), 1100);
    setTimeout(done, 3300);
  };
  paper.onsubmit = e => e.preventDefault();
};
