"""Serve the repository root locally before running this Playwright test."""
import os
from playwright.sync_api import sync_playwright, expect

base = os.getenv('SITE_URL', 'http://127.0.0.1:8765')
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('BROWSER_EXECUTABLE'), args=['--no-sandbox'])
    for width in [320, 390, 1280]:
        page = browser.new_page(viewport=dict(width=width,height=800), service_workers='block')
        errors, external = [], []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('request',lambda r: external.append(r.url) if not r.url.startswith(base+'/') else None)
        page.set_default_timeout(3500)
        for slug, fields in [
            ('escudo',['Ana+ 123.456.789-00 00.000.000/0000-00 teste@example.org (31) 99999-0000 00000-000 Ana+','Ana+']),
            ('socratico',['Geometria','Conheço triângulos','Calcular áreas']),
            ('recibo',['Trabalho fictício','Modelo X','Sugestões','Verificação manual'])]:
            page.goto(base+'/ferramentas/')
            page.locator('#term').fill(slug)
            page.locator('#tools a[href="/ferramentas/'+slug+'/"]').click()
            for i, value in enumerate(fields):
                page.locator('form textarea').nth(i).fill(value)
            page.locator('form .primary').click()
            result = page.locator('#result').input_value()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
            if slug=='escudo':
                assert result=='[TRECHO_1] [CPF_2] [CNPJ_3] [EMAIL_4] [TELEFONE_5] [CEP_6] [TRECHO_1]', result
                page.locator('#output summary').click()
                page.locator('#reply').fill(result)
                page.locator('#restore-text').click()
                expect(page.locator('#restored')).to_have_text(fields[0])
            else:
                assert all(value in result for value in fields)
                if slug=='recibo':
                    page.evaluate('window.print=()=>{}')
                    page.locator('#print').click()
                    page.emulate_media(media='print')
                    expect(page.locator('.receipt-print')).to_be_visible()
                    expect(page.locator('.oficina form')).to_be_hidden()
                    assert page.pdf().startswith(b'%PDF')
                    page.evaluate("dispatchEvent(new Event('afterprint'))")
                    page.emulate_media(media='screen')
            assert fields[0] not in page.evaluate('JSON.stringify([localStorage,sessionStorage])')
            page.locator('form button[type=reset]').click()
            assert not page.locator('#result').input_value()
        assert not errors and not external,(errors,external)
        print(width,'px OK')
        page.close()
    browser.close()
