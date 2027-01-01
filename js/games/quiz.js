window.Games = window.Games || {};

// Quiz: un fallo enseña la pista y deja volver a intentarlo.
window.Games.quiz = function (body, content, done) {
  const qs = content.quiz;
  let i = 0;

  function render() {
    const q = qs[i];
    body.innerHTML = "";
    const count = el("p", "q-count", `Pregunta ${i + 1} de ${qs.length}`);
    const text = el("p", "q-text", q.q);
    const opts = el("div", "q-options");
    const hint = el("p", "hint", "");
    q.options.forEach((opt, k) => {
      const b = el("button", "q-opt", opt);
      b.type = "button";
      b.onclick = () => {
        if (b.classList.contains("wrong")) return;
        if (k === q.answer) {
          b.classList.add("right");
          opts.querySelectorAll("button").forEach(x => (x.disabled = true));
          setTimeout(() => (++i < qs.length ? render() : done()), 700);
        } else {
          b.classList.add("wrong");
          body.classList.remove("shake"); void body.offsetWidth; body.classList.add("shake");
          hint.textContent = "Pista: " + q.hint;
        }
      };
      opts.appendChild(b);
    });
    body.append(count, text, opts, hint);
  }

  function el(tag, cls, txt) { const e = document.createElement(tag); e.className = cls; e.textContent = txt || ""; return e; }
  render();
};
