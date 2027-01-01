"""Cifra secret.json y genera js/data.js (lo único que se publica).

Uso:  .venv/bin/python tools/build.py

- Todo el contenido personal se cifra con la clave de entrada.
- La revelación final se cifra ADEMÁS con la respuesta del acertijo.
"""
import base64, json, os, re, unicodedata
from pathlib import Path
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes

ITER = 200_000
ROOT = Path(__file__).resolve().parent.parent


def norm(s: str) -> str:
    s = unicodedata.normalize("NFD", str(s))
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", s.lower())


def b64(b: bytes) -> str:
    return base64.b64encode(b).decode()


def encrypt(obj, secret: str) -> dict:
    salt, iv = os.urandom(16), os.urandom(12)
    key = PBKDF2HMAC(hashes.SHA256(), 32, salt, ITER).derive(norm(secret).encode())
    ct = AESGCM(key).encrypt(iv, json.dumps(obj, ensure_ascii=False).encode(), None)
    return {"salt": b64(salt), "iv": b64(iv), "ct": b64(ct)}


def main():
    cfg = json.loads((ROOT / "secret.json").read_text(encoding="utf-8"))
    if not norm(cfg["password"]) or not norm(cfg["riddleAnswer"]):
        raise SystemExit("La clave y la respuesta del acertijo deben tener letras o números.")
    final_box = encrypt(cfg["final"], cfg["riddleAnswer"])
    main_box = encrypt({"content": cfg["content"], "final": final_box}, cfg["password"])
    data = {"hint": cfg["passwordHint"], "hint2": cfg.get("passwordHint2", ""), "iter": ITER, "box": main_box}
    out = ROOT / "js" / "data.js"
    out.write_text("// Generado por tools/build.py. No editar a mano.\nwindow.GIFT = "
                   + json.dumps(data, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
    print(f"OK -> {out}")
    print(f"Clave de entrada (normalizada): {norm(cfg['password'])}")
    print(f"Respuesta del acertijo (normalizada): {norm(cfg['riddleAnswer'])}")


if __name__ == "__main__":
    main()
