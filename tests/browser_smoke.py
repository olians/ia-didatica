"""Optional browser regression checks. Install playwright + Chromium, serve the repo,
then run python3 tests/browser_smoke.py. BROWSER_EXECUTABLE can override Chromium.
No real student data, external services, or device camera are used.
"""
import base64
import csv
import io
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get("SITE_URL", "http://127.0.0.1:8765")
ROUTES = [
    "/", "/ferramentas/", "/professores/", "/conferir/", "/estudio/",
    "/ferramentas/corrige-facil/", "/ferramentas/limpa-xerox/",
    "/ferramentas/diploma-em-massa/", "/ferramentas/caca-palavras/",
    "/ferramentas/caligrafia-magica/", "/ferramentas/fotos-em-pdf/",
    "/ferramentas/cobrir-dados/", "/ferramentas/quanto-rende/",
    "/ferramentas/derrote-o-chefe/", "/ferramentas/quanto-custa-em-vida/",
]
def open_page(page, route):
    response = page.goto(BASE + route)
    assert response.ok, route
    page.wait_for_load_state("load")

def check_width(page):
    assert page.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1"), page.url

def test_corrige(page):
    open_page(page, "/ferramentas/corrige-facil/")
    expect(page.locator("#followResult")).to_be_hidden()
    expect(page.get_by_role("link", name="imprima o cartão-resposta")).to_be_visible()
    page.locator("#sample").click()
    expect(page.locator("#review select")).to_have_count(10)
    selects = page.locator("#review select")
    selects.nth(8).select_option("*")
    selects.nth(9).select_option("-")
    expect(page.locator("#score")).to_contain_text("Nota 7,00")
    expect(page.locator("#save")).to_be_disabled()
    page.locator("#checked").check()
    page.locator("#save").click()
    expect(page.locator("#followResult")).to_be_visible()
    expect(page.locator("footer .ia-share")).to_be_hidden()
    expect(page.locator(".ia-result-share")).to_be_visible()
    with page.expect_download() as dl:
        page.locator("#csv").click()
    rows = list(csv.reader(io.StringIO(Path(dl.value.path()).read_text(encoding="utf-8-sig")), delimiter=";"))
    assert rows[1][1:6] == ["Teste 01", "7", "3", "7,00", "10,00"], rows
    check_width(page)
    page.once("dialog", lambda d: d.accept())
    page.locator("#back").click()
    expect(page.locator("#followResult")).to_be_hidden()

    # Independent, fictitious exercise: use actual image-upload handler, not demo path.
    page.locator("#titleField").fill("Teste automatizado")
    page.locator("#qty").fill("5")
    page.locator("#valueField").fill("10")
    for i, letter in enumerate("ABCDE", 1):
        page.get_by_role("button", name=f"Questão {i}, {letter}", exact=True).click()
    page.locator("#sharedMode").check()
    page.evaluate("window.print = () => { window.printRequested = true; }")
    page.locator("#print").click()
    page.wait_for_function("window.printRequested === true")
    assert page.locator("#printable").get_attribute("src").startswith("data:image/png")
    page.locator("#start").click()
    # Add intentional incorrect answer; serialize a marked card as a JPEG file.
    data = page.evaluate("() => { draw(['A','B','C','D','A']); return document.getElementById('paper').toDataURL('image/jpeg', .82).split(',')[1]; }")
    page.locator("#upload").set_input_files({"name": "cartao-sintetico.jpg", "mimeType": "image/jpeg", "buffer": base64.b64decode(data)})
    expect(page.locator("#review select")).to_have_count(5)
    assert page.locator("#review select").evaluate_all("els => els.map(el=>el.value)") == list("ABCDA")
    page.locator("#student").fill("SIM-01")
    expect(page.locator("#score")).to_contain_text("Nota 8,00")
    page.locator("#checked").check()
    page.locator("#save").click()
    expect(page.locator("#followResult")).to_be_visible()
    assert page.evaluate("sessionStorage.getItem('ia-correcao')") is None
    with page.expect_download() as dl:
        page.locator("#csv").click()
    rows = list(csv.reader(io.StringIO(Path(dl.value.path()).read_text(encoding="utf-8-sig")), delimiter=";"))
    assert rows[1][1:6] == ["SIM-01", "4", "1", "8,00", "10,00"], rows
    assert rows[1][6:] == list("ABCDA")
    page.once("dialog", lambda d: d.accept())
    page.locator("#endSession").click()
    expect(page.locator("#setup")).to_be_visible()
    assert page.evaluate("sessionStorage.getItem('ia-correcao')") is None
    print("Corrige Fácil: exemplo, impressão simulada, upload JPEG sintético, revisão, CSV, modo compartilhado e limpeza OK")

def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get("BROWSER_EXECUTABLE"), args=["--no-sandbox"])
        errors = []
        for width in (320, 390, 768, 1280):
            context = browser.new_context(viewport={"width": width,"height": 844}, is_mobile=width<768, has_touch=width<768, service_workers="block")
            page = context.new_page()
            page.on("pageerror", lambda exc: errors.append(str(exc)))
            for route in ROUTES:
                open_page(page, route)
                check_width(page)
            print(f"{len(ROUTES)} páginas sem overflow a {width}px")
            context.close()
        context = browser.new_context(viewport={"width":390,"height":844}, is_mobile=True, has_touch=True, accept_downloads=True, service_workers="block")
        page = context.new_page()
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        open_page(page, "/ferramentas/")
        expect(page.locator("#tools > a")).to_have_count(17)
        expect(page.locator('#tools a[href="/dida/"]')).to_be_visible()
        for route in ("diploma-em-massa", "limpa-xerox"):
            expect(page.locator(f'#tools a[href="/ferramentas/{route}/"] svg')).to_be_visible()
        page.locator("#term").fill("PDF")
        assert page.locator("#tools > a:visible").count() < 17
        open_page(page, "/professores/")
        expect(page.get_by_role("link", name="Siga @didatica.ia no Instagram")).to_be_visible()
        test_corrige(page)
        open_page(page, "/conferir/")
        assert page.locator("#practice input:invalid").count() == 0
        page.locator("#practice button[type=submit]").click()
        expect(page.locator("#score")).to_contain_text("Responda a todas")
        for i, answer in enumerate([0,1,2,1,2]):
            page.locator(f'#practice input[name=q{i}][value="{answer}"]').check()
        page.locator("#practice button[type=submit]").click()
        expect(page.locator("#score")).to_contain_text("5 de 5")
        open_page(page, "/ferramentas/limpa-xerox/")
        for name in ("Fundo branco", "Nitidez das letras", "Redução de manchas"):
            expect(page.get_by_role("slider", name=name, exact=True)).to_be_visible()
        open_page(page, "/estudio/")
        page.locator("#sample").click()
        expect(page.locator("#scenes")).not_to_be_empty()
        check_width(page)
        open_page(page, "/")
        expect(page.locator("#title")).to_have_text("Personalizar atividade")
        assert not errors, errors
        context.close()
        desktop = browser.new_page(viewport={"width":1280,"height":900},service_workers="block")
        open_page(desktop, "/professores/")
        desktop.locator("header a.ia-saved-link").click()
        expect(desktop.locator("#saved")).to_have_attribute("aria-pressed","true")
        print("Busca, Salvos, quiz 5/5, sliders, Estúdio e cabeçalho do diálogo OK")
        browser.close()

if __name__ == "__main__":
    main()
