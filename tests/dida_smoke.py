"""Run against the repository root served on port 8765."""
import os
from playwright.sync_api import sync_playwright

url = os.environ.get('DIDA_URL', 'http://127.0.0.1:8765').rstrip('/')
with sync_playwright() as playwright:
    for lite in (False, True):
        browser = playwright.chromium.launch(
            executable_path=os.getenv('CHROMIUM'),
            args=['--disable-webgl'] if lite else ['--enable-unsafe-swiftshader'])
        page = browser.new_page(viewport={'width': 1280 if lite else 390, 'height': 844},
                                service_workers='block')
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.set_default_timeout(10000)
        page.goto(url + '/')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert page.locator('#demo').inner_text().strip()
        page.click('.play-dida')
        assert page.url == url + '/dida/'
        page.click('#play')
        page.locator('#game').wait_for(state='visible')
        assert page.evaluate('active3D') != lite
        page.locator('#targets button:visible').first.click()
        for label in ('Azul', '3 janelas', 'Jardim', 'Construir e conferir', 'Voltar à praça'):
            page.locator('dialog button', has_text=label).last.click()
        page.locator('#targets button:visible').nth(1).click()
        page.locator('dialog button', has_text='Papel').first.click()
        page.locator('dialog button', has_text='Papel').first.click()
        assert '✗' in page.inner_text('dialog')
        page.locator('dialog button', has_text='Lata').click()
        page.locator('dialog .go').click()
        page.click('#close')
        page.locator('#targets button:visible').last.click()
        page.locator('dialog button', has_text='Não confere').click()
        assert 'registro' in page.inner_text('#msg')
        for answer in ('△ Não confere', '✓ Confere'):
            page.locator('dialog .go').click()
            page.get_by_role('button', name=answer, exact=True).click()
        assert 'Bairro do Amanhã desbloqueado' in page.inner_text('dialog')
        page.get_by_role('button',name='Viajar ao Bairro do Amanhã').click()
        assert page.locator('#targets button:visible').count()==3
        page.locator('#targets button:visible').first.click()
        for i in (1,3): page.locator(f'[data-card="{i}"]').click()
        page.locator('dialog .go').click()
        page.locator('#close').click()
        page.locator('#targets button:visible').nth(1).click()
        for i in (0,2): page.locator(f'[data-card="{i}"]').click()
        page.locator('dialog .go').click()
        page.locator('#close').click()
        page.locator('#targets button:visible').last.click()
        for i in (0,1): page.locator(f'[data-card="{i}"]').click()
        page.check('#editor-review')
        page.check('#editor-disclosure')
        page.locator('dialog .go').click()
        assert 'Festa da Pergunta voltou' in page.inner_text('dialog')
        page.reload()
        page.click('#play')
        page.locator('#game').wait_for(state='visible')
        assert '6/6' in page.inner_text('#progress')
        page.click('#progress')
        assert page.locator('.medal.earned').count()==6
        assert 'Mestre da Festa' in page.inner_text('dialog')
        page.click('#close')
        page.click('header button')
        page.click('main a')
        page.goto(url + '/ferramentas/')
        page.fill('#term', 'jogo dida')
        assert page.locator('#tools a:visible').count() == 1
        assert page.locator('#tools a:visible').get_attribute('href') == '/dida/'
        assert not errors, errors
        print('OK', 'modo leve' if lite else 'WebGL')
        browser.close()
