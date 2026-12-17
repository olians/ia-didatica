"""Regressão da etapa 1. Servir a raiz na porta 8765 e executar com Playwright."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get("SITE_URL", "http://127.0.0.1:8765")
rx = json.loads(Path("dados/raio-x.json").read_text())
cases = json.loads(Path("dados/cenarios.json").read_text())
assert len(rx) == 40 and len(cases) == 14
assert all(len(v["notas"]) == 3 for v in rx.values())
assert all(len(c["questoes"]) >= 3 and all(q["resposta"] in (0,1,2) for q in c["questoes"]) for c in cases)
assert "simpleanalyticscdn" not in Path("site/base.js").read_text()
assert "simpleanalyticscdn" not in Path("_headers").read_text()

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("BROWSER_EXECUTABLE"),args=["--no-sandbox"])
    c = b.new_context(viewport={"width":320,"height":844},is_mobile=True,service_workers="block")
    q = c.new_page()
    errors, requests = [], []
    q.on("pageerror",lambda e:errors.append(str(e)))
    q.on("request",lambda r:requests.append(r.url))
    def go(path):
        assert q.goto(BASE+path).ok
        assert q.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth+1"),path
    for slug in rx:
        go("/prompts/"+slug+"/")
        expect(q.locator(".raio-x")).to_be_visible()
        expect(q.locator(".raio-x li")).to_have_count(3)
        expect(q.locator("[data-favorite]")).to_be_visible()
    go("/#salvos")
    home=q
    detail=c.new_page()
    detail.goto(BASE+"/prompts/reels/")
    button=detail.locator("[data-favorite]")
    button.click()
    expect(button).to_have_attribute("aria-pressed","true")
    expect(home.locator("#saved")).to_contain_text("(1)")
    detail.reload()
    expect(button).to_have_attribute("aria-pressed","true")
    home.evaluate("v=>localStorage.setItem('ia-etapas-v1',JSON.stringify(v))", ["1"])
    home.once("dialog",lambda d:d.accept())
    home.locator("#clearSaved").click()
    expect(button).to_have_attribute("aria-pressed","false")
    assert home.evaluate("localStorage.getItem('ia-etapas-v1')") == '["1"]'
    detail.close()
    go("/conferir/")
    expect(q.locator("#scenario option")).to_have_count(15)
    for item in q.locator("#verify select").all():
        item.select_option("na")
    expect(q.locator("#pending")).to_contain_text("Nenhuma etapa pendente")
    q.locator("#verify button[type=reset]").click()
    expect(q.locator("#pending")).to_contain_text("Falta conferir")
    for i,case in enumerate(cases,1):
        q.locator("#scenario").select_option(str(i))
        expect(q.locator("#scenario-source")).to_contain_text(case["titulo"])
        for j,question in enumerate(case["questoes"]):
            q.locator(f'#practice input[name=q{j}][value="{question["resposta"]}"]').check()
        q.locator("#practice button[type=submit]").click()
        expect(q.locator("#score")).to_contain_text(f'{len(case["questoes"])} de {len(case["questoes"])}')
    q.locator("#scenario").select_option("0")
    expect(q.locator("#practice fieldset")).to_have_count(5)
    go("/prompts/reels/")
    q.locator('a[href="/estudio/#novo"]').first.click()
    expect(q.locator("dialog:has(#form)")).to_be_visible()
    old=q.evaluate("localStorage.getItem('ia-reel-v1')")
    q.locator('textarea[name=raw]').fill("Fala 1 | Tela 1\nFala 2 | Tela 2")
    q.once("dialog",lambda d:d.dismiss())
    q.locator("#form button.blue").click()
    assert q.evaluate("localStorage.getItem('ia-reel-v1')") == old
    q.once("dialog",lambda d:d.accept())
    q.locator("#form button.blue").click()
    expect(q.locator("#scenes article")).to_have_count(2)
    assert q.evaluate("JSON.parse(localStorage.getItem('ia-reel-v1')).scenes.map(s=>s.tela)") == ["Tela 1","Tela 2"]
    assert not errors,errors
    assert all(r.startswith(BASE) or r.startswith("data:") or r.startswith("blob:") for r in requests),requests
    print("40 Raio-X a 320 px; favoritos entre abas e limpeza preservando progresso; 15 cenários; checklist; importação local sem perda involuntária: OK")
    c.close()
    n=b.new_context(java_script_enabled=False,viewport={"width":390,"height":844})
    q=n.new_page()
    q.goto(BASE+"/prompts/reels/")
    expect(q.locator(".raio-x")).to_be_visible()
    q.goto(BASE+"/conferir/")
    expect(q.locator("noscript details")).to_be_visible()
    print("Fallback sem JavaScript: OK")
    b.close()
