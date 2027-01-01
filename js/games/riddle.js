window.Games = window.Games || {};

// Acertijo: la respuesta es la llave que descifra el regalo final.
window.Games.riddle = function (body, content, done, ctx) {
  let fails = 0;
  body.innerHTML = "";
  const p = document.createElement("p");
  p.className = "riddle-text";
  p.textContent = content.riddle.text;
  const form = document.createElement("form");
  form.autocomplete = "off";
  form.innerHTML = '<input type="text" placeholder="Tu respuesta" aria-label="Respuesta"><button class="btn" type="submit">Comprobar</button>';
  const hint = document.createElement("p");
  hint.className = "hint";
  const err = document.createElement("p");
  err.className = "error";
  body.append(p, form, hint, err);

  const input = form.querySelector("input");
  form.onsubmit = async e => {
    e.preventDefault();
    if (!input.value.trim()) return;
    err.textContent = "Comprobando…";
    const raw = input.value.trim();
    const sinArticulo = raw.replace(/^(un|una|el|la|los|las|unos|unas)\s+/i, "");
    if ((await ctx.unlockFinal(raw)) || (sinArticulo !== raw && (await ctx.unlockFinal(sinArticulo)))) { err.textContent = ""; done(); return; }
    fails++;
    err.textContent = "Mmm… no es eso. Inténtalo otra vez.";
    form.classList.remove("shake"); void form.offsetWidth; form.classList.add("shake");
    if (fails >= 2) hint.textContent = "Pista: " + content.riddle.hint;
  };
};
