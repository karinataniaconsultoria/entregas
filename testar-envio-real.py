# UM envio de verdade pela página publicada: grava uma linha na planilha e manda e-mail
import sys
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome"); pg = b.new_page()
    pg.goto("https://karinataniaconsultoria.github.io/entregas/evania/")
    s = pg.locator("[data-id=formulario-sofa]"); s.locator("[value=ajustes]").click()
    s.locator("textarea").fill("TESTE da Karina, pode apagar esta linha. Acentuação: ação, você, é."); s.locator(".enviar").click()
    pg.wait_for_function("!document.querySelector('[data-id=formulario-sofa] .enviar').textContent.includes('Enviando')", timeout=40000)
    print(s.locator(".salvo").inner_text(), "|", s.locator(".estado").inner_text(), "|", pg.inner_text(".conta")); b.close()
