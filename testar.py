# Testa a página com um envio simulado (não grava na planilha). py -3.14 testar.py [endereço publicado]
from concurrent.futures import ThreadPoolExecutor
import json, pathlib, re, sys
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
B = pathlib.Path(__file__).parent; (B/"prints").mkdir(exist_ok=True)
URL = sys.argv[1] if len(sys.argv) > 1 else (B/"docs/evania/index.html").as_uri()
FALSO = "https://script.google.com/teste/exec"
js = re.sub(r'const ENDPOINT = "[^"]*"', f'const ENDPOINT = "{FALSO}"', (B/"docs/pagina.js").read_text(encoding="utf-8"))
def roda(cfg):
    nome, w, h = cfg
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome")
        ctx = b.new_context(viewport={"width": w, "height": h}); pg = ctx.new_page(); enviados = []; modo = {"ok": False}
        pg.on("pageerror", lambda e: print("ERRO JS", e))
        pg.on("response", lambda r: r.status >= 400 and print("ERRO", r.status, r.url))
        pg.route("**/pagina.js*", lambda r: r.fulfill(body=js, content_type="text/javascript; charset=utf-8"))
        def recebe(r): enviados.append(json.loads(r.request.post_data)); r.fulfill(json={"ok": modo["ok"]}, headers={"Access-Control-Allow-Origin": "*"})
        pg.route(FALSO, recebe)
        pg.goto(URL); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(400)
        s = pg.locator("[data-id=formulario-sofa]"); r = pg.locator("[data-id=formulario-relogio]")
        s.locator(".enviar").click(); assert "Marque" in s.locator(".salvo").inner_text() and not enviados
        s.locator("[value=ajustes]").click(); s.locator("[value=aprovado]").click(); assert not s.locator("[value=ajustes]").is_checked()
        s.locator(".enviar").click(); pg.wait_for_timeout(300)
        assert "Não consegui" in s.locator(".salvo").inner_text() and "0 de 2" in pg.inner_text(".conta")
        modo["ok"] = True; s.locator(".enviar").click(); pg.wait_for_timeout(300); assert "1 de 2" in pg.inner_text(".conta")
        r.locator("[value=ajustes]").click(); r.locator("textarea").fill("Exemplo: deixar o título maior."); r.locator(".enviar").click(); pg.wait_for_timeout(300)
        assert "2 de 2" in pg.inner_text(".conta") and enviados[-1]["resposta"] == "ajustes" and enviados[-1]["obs"].startswith("Exemplo")
        pg.reload(); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(400)
        assert "2 de 2" in pg.inner_text(".conta") and r.locator("textarea").input_value().startswith("Exemplo")
        assert pg.evaluate("document.documentElement.scrollWidth") <= w, "rolagem lateral"
        assert pg.evaluate("[...document.images].every(i=>i.naturalWidth)"), "imagem quebrada"
        pg.screenshot(path=str(B/"prints"/f"{nome}-enviado.png"), full_page=True)
        for a in pg.locator("a.abrir").all():
            with pg.expect_popup() as n: a.click()
            n.value.wait_for_load_state(); print(nome, "abre:", n.value.url, "·", n.value.title()); n.value.close()
        s.locator("[value=ajustes]").click(); assert "1 de 2" in pg.inner_text(".conta") and s.locator(".enviar").is_enabled()
        b.close(); print(nome, "OK")
with ThreadPoolExecutor(2) as ex: list(ex.map(roda, [("pc", 1280, 800), ("celular", 390, 844)]))
