# Traz para docs/ a versão atual do benchmark e refaz as miniaturas. Rodar: py -3.14 atualizar.py  (depois: commit e push)
import pathlib, shutil
from playwright.sync_api import sync_playwright
B = pathlib.Path(__file__).parent; P = B.parent; E = B/"docs/evania"; BM = E/"benchmark"
M = P/"PESQUISA CONTEUDO PARCERIAS/clientes/evania/mockup"
shutil.rmtree(BM, ignore_errors=True); BM.mkdir()
h = (M/"index.html").read_text(encoding="utf-8")
(BM/"index.html").write_text(h.replace("<head>", '<head>\n<meta name="robots" content="noindex">', 1), encoding="utf-8")
shutil.copytree(M/"capas", BM/"capas", ignore=shutil.ignore_patterns("*.py", "*.json"))
shutil.copy(P/"FORMULARIO DESAFIO EVANIA/img/evania-original.webp", E/"img/evania.webp")
ALVOS = {"benchmark": (BM/"index.html").as_uri(), "formulario-sofa": "https://poweracademy-evania.netlify.app/sofa",
         "formulario-relogio": "https://poweracademy-evania.netlify.app/relogio"}
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome"); pg = b.new_page(viewport={"width": 1280, "height": 800})
    for n, a in ALVOS.items():
        pg.goto(a); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(1200)
        pg.screenshot(path=str(E/"img"/f"{n}.jpg"), type="jpeg", quality=82)
    b.close()
