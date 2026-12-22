"""Regression test for the accessibility, public sharing and offline packs.
Use a local server, Chromium and playwright; synthetic images only.
"""
import io
import os
from pathlib import Path
from urllib.parse import parse_qs, urlparse
from PIL import Image
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get("SITE_URL", "http://127.0.0.1:8765")


def go(page, path):
    response = page.goto(BASE + path)
    assert response is None or response.ok, path
    assert page.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth+1"), path


def export(page, selector):
    with page.expect_download() as download:
        page.locator(selector).click()
    return Path(download.value.path()).read_bytes()


def cover(page, sample):
    go(page, "/ferramentas/cobrir-dados/")
    page.locator("#cover-example").click()
    expect(page.locator("#editor")).to_be_visible()
    canvas = page.locator("canvas")
    canvas.scroll_into_view_if_needed()
    box = canvas.bounding_box()
    x, y, w, h = (box[k] for k in ("x", "y", "width", "height"))
    page.mouse.move(x+w*.1, y+h*.2)
    page.mouse.down()
    page.mouse.move(x+w*.8, y+h*.3, steps=4)
    page.mouse.up()
    expect(page.locator("#info")).to_contain_text("1")
    page.locator("#cover-mode").select_option("tap")
    canvas.tap(position={"x":w*.1,"y":h*.4})
    expect(page.locator("#export")).to_be_disabled()
    page.keyboard.press("Escape")
    expect(page.locator("#export")).to_be_enabled()
    canvas.tap(position={"x":w*.1,"y":h*.4})
    canvas.tap(position={"x":w*.8,"y":h*.5})
    expect(page.locator("#info")).to_contain_text("2")
    page.locator(".cover-coordinates summary").click()
    for field, value in {"x":"10","y":"60","w":"80","h":"10"}.items():
        page.locator("#cover-"+field).fill(value)
    page.locator("#cover-h").press("Enter")
    expect(page.locator("#info")).to_contain_text("3")
    page.locator("#cover-w").fill("99")
    page.locator("#cover-h").press("Enter")
    expect(page.locator("#cover-form-status")).to_contain_text("dentro da imagem")
    expect(page.locator("#info")).to_contain_text("3")
    im = Image.open(io.BytesIO(export(page, "#export"))).convert("RGBA")
    for frac in (.25,.45,.65):
        assert im.getpixel((im.width//2,int(im.height*frac))) == (0,0,0,255), frac
    page.locator("#undo").click()
    expect(page.locator("#info")).to_contain_text("2")
    page.locator("#reset").click()
    expect(page.locator("#export")).to_be_disabled()
    page.locator("#files").set_input_files({"name":"sintetico.png","mimeType":"image/png","buffer":sample})
    expect(page.locator("#editor")).to_be_visible()
    assert canvas.evaluate("c=>c.width") == 320
    print("Cobrir dados: arraste, toque, Escape, teclado, validação, PNG opaco, desfazer, limpar e upload OK", flush=True)


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get("BROWSER_EXECUTABLE"), args=["--no-sandbox"])
        context = browser.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True,accept_downloads=True)
        page = context.new_page()
        errors, requests = [], []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("request", lambda r: requests.append(r.url))
        go(page, "/professores/?campanha=privado#segredo")
        guide = page.locator("#uso-responsavel")
        expect(guide).to_be_visible()
        guide.locator("summary").first.click()
        expect(guide).to_contain_text("Anos Iniciais")
        assert guide.locator('a[href^="https://www.gov.br/mec"]').count() == 2
        guide.locator("summary").last.click()
        for path in ("/professores/", "/ferramentas/", "/prompts/aula/", "/ferramentas/cobrir-dados/", "/estudio/"):
            go(page,path+"?campanha=privado#segredo")
            link = page.locator("footer .ia-whatsapp").first
            expect(link).to_be_visible()
            assert parse_qs(urlparse(link.get_attribute("href")).query)["text"] == ["IA Didática — https://iadidatica.app"+path]
            assert link.get_attribute("rel") == "noopener noreferrer"
        assert not any("wa.me" in r for r in requests)
        print("Guia responsável e compartilhamento de URL pública sem dados de usuário OK", flush=True)
        # Print must load reference images even when scenes are collapsed.
        page.evaluate("""window.print=()=>{window.printCheck=[...document.querySelectorAll('#scenes .thumb img:not([hidden])')].map(i=>i.naturalWidth)}""")
        page.locator("#pdf").click()
        page.wait_for_function("Array.isArray(window.printCheck)")
        widths = page.evaluate("window.printCheck")
        assert len(widths) >= 3 and all(widths), widths
        expect(page.locator("#pdf")).to_be_enabled()
        print("Estúdio: imagens disponíveis na impressão e botão restaurado OK", flush=True)
        go(page, "/offline/")
        expect(page.locator("#offline-status")).to_contain_text("Escolha os recursos", timeout=15000)
        for pack in ("professores","documentos","corrige","dida"):
            row = page.locator("[data-pack="+pack+"]")
            if "Salvo neste navegador." not in row.locator("[data-state]").inner_text():
                row.locator("[data-save]").click()
            expect(row.locator("[data-state]")).to_have_text("Salvo neste navegador.",timeout=30000)
        # Verify status is based on real cache entries, not a saved boolean.
        page.evaluate("async()=>{for(const k of await caches.keys()){if(k.startsWith('ia-didatica-'))await (await caches.open(k)).delete('/ferramentas/tools.js')}}")
        page.reload()
        docs=page.locator("[data-pack=documentos]")
        expect(docs.locator("[data-state]")).to_contain_text("Ainda não")
        docs.locator("[data-save]").click()
        expect(docs.locator("[data-state]")).to_have_text("Salvo neste navegador.",timeout=30000)
        context.set_offline(True)
        expect(page.locator("#offline-status")).to_contain_text("Sem conexão")
        go(page,"/dida/")
        page.click("#lite")
        expect(page.locator("#targets button:visible")).to_have_count(3)
        page.click("#music")
        expect(page.locator("#music")).to_have_attribute("aria-pressed","true")
        page.click("#music")
        expect(page.locator("#music")).to_have_attribute("aria-pressed","false")
        page.click("#progress")
        expect(page.locator(".medal")).to_have_count(6)
        page.reload()
        page.click("#play")
        expect(page.locator("#game")).to_be_visible()
        assert page.evaluate("!!window.THREE")
        go(page,"/professores/")
        expect(page.locator("#uso-responsavel")).to_be_visible()
        page.evaluate("window.print=()=>{window.printed=true}")
        page.locator("#sheetPrint").click()
        page.wait_for_function("window.printed===true")
        go(page,"/laboratorio/")
        page.locator("#diagnostico summary").click()
        expect(page.locator("#diagnostico-perguntas fieldset")).to_have_count(6)
        for group in page.locator("#diagnostico-perguntas fieldset").all():
            group.locator("input").last.check()
        page.locator("#diagnostico-form button").click()
        expect(page.locator("#diagnostico-total")).to_contain_text("0 de 6")
        page.locator("#draw").click()
        expect(page.locator("#answer")).to_contain_text("feira")
        go(page,"/desafio/")
        expect(page.locator(".record textarea")).to_have_count(7)
        go(page,"/conferir/")
        for i,answer in enumerate([0,1,2,1,2]):
            page.locator(f'#practice input[name=q{i}][value="{answer}"]').check()
        page.locator("#practice button[type=submit]").click()
        expect(page.locator("#score")).to_contain_text("5 de 5")
        for slug in ("aula","rubrica","adaptar","debate","experimento","saida"):
            go(page,"/prompts/"+slug+"/")
            expect(page.locator("h1")).to_be_visible()
        sample=io.BytesIO()
        Image.new("RGB",(320,240),"#d0daf4").save(sample,"PNG")
        cover(page,sample.getvalue())
        go(page,"/ferramentas/fotos-em-pdf/")
        page.locator("#files").set_input_files({"name":"sintetico.png","mimeType":"image/png","buffer":sample.getvalue()})
        expect(page.locator("#export")).to_be_visible()
        assert export(page,"#export").startswith(b"%PDF")
        go(page,"/ferramentas/limpa-xerox/")
        expect(page.locator("#save")).to_be_enabled(timeout=20000)
        assert export(page,"#save").startswith(b"%PDF")
        go(page,"/ferramentas/corrige-facil/")
        page.locator("#sample").click()
        expect(page.locator("#review select")).to_have_count(10)
        page.locator("#review select").nth(8).select_option("*")
        page.locator("#review select").nth(9).select_option("-")
        page.locator("#checked").check()
        page.locator("#save").click()
        assert len(export(page,"#csv"))>30
        assert not errors, errors
        print("Quatro pacotes salvos, estado após exclusão real do cache, fichas/prompts/quiz, PNG/PDF/CSV offline OK", flush=True)
        context.close()
        browser.close()


if __name__ == "__main__":
    main()
