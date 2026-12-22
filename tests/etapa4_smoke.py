"""Run against the repository root served at 127.0.0.1:8765."""
import os
from playwright.sync_api import sync_playwright, expect

base = os.getenv('SITE_URL', 'http://127.0.0.1:8765').rstrip('/')
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('BROWSER_EXECUTABLE'),
                                  args=['--no-sandbox', '--enable-unsafe-swiftshader'])
    context = browser.new_context(viewport={'width': 320, 'height': 760},
                                  service_workers='block', reduced_motion='reduce')
    p = context.new_page()
    errors, external, requests = [], [], []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('request', lambda r: (requests.append(r.url), external.append(r.url) if not r.url.startswith(base+'/') else None))
    p.set_default_timeout(10000)
    def width():
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), p.url
    p.goto(base+'/laboratorio/#competencias')
    width()
    p.locator('#diagnostico summary').click()
    expect(p.locator('#diagnostico-perguntas fieldset')).to_have_count(6)
    for group, answer in zip(p.locator('#diagnostico-perguntas fieldset').all(), (1, 0, 2, 1, 3, 0)):
        group.locator('input').nth(answer).check()
    p.locator('#diagnostico-form button').click()
    expect(p.locator('#diagnostico-total')).to_contain_text('5 de 6')
    expect(p.locator('#diagnostico-recomendacoes article').first).to_contain_text('Proteger dados')
    expect(p.locator('#diagnostico-resultado h3')).to_be_focused()
    assert p.evaluate("!Object.keys(localStorage).some(k=>/diagn[oó]stico|compet[eê]ncia/i.test(k))")
    width()
    p.locator('#diagnostico-refazer').click()
    expect(p.locator('#diagnostico-resultado')).to_be_hidden()
    assert p.locator('#diagnostico-perguntas input:checked').count() == 0
    p.locator('a[href="/dida/#reciclagem"]').first.click()
    expect(p.locator('#recommended')).to_contain_text('Reciclagem')
    p.get_by_role('button', name='Inventor', exact=True).click()
    p.locator('#lite').click()
    expect(p.locator('#game')).to_be_visible()
    expect(p.locator('#district-1')).to_be_disabled()
    expect(p.locator('#mission-title')).to_have_text('Treine o robô')
    assert not any(url.endswith('/three.min.js') for url in requests)
    for mat in ('Papel', 'Papel', 'Papel', 'Metal'):
        p.locator('dialog button', has_text=mat).first.click()
    expect(p.locator('dialog')).to_contain_text('Colher → Papel ✗')
    p.locator('dialog button', has_text='Lata').click()
    expect(p.locator('dialog')).to_contain_text('Colher → Metal ✓')
    p.locator('dialog .go').click()
    p.locator('#close').click()
    p.locator('#progress').click()
    expect(p.locator('dialog')).to_contain_text('✓ Reciclagem')
    p.locator('#close').click()
    p.goto(base+'/laboratorio/#competencias')
    expect(p.locator('#dida-progresso')).to_contain_text('Inventor 1/6')
    # Invalid/duplicate save values must not inflate counts; existing IDs remain.
    p.evaluate("localStorage.removeItem('dida-v2');localStorage.setItem('dida-v1', JSON.stringify([[0,0,99,'2'],[1],[2]]))")
    p.goto(base+'/dida/')
    expect(p.locator('#mode-summary')).to_have_text('1 de 6 missões neste modo')
    p.locator('#lite').click()
    for mode in range(3):
        if mode:
            p.locator('header button').first.click()
            p.locator('#modes button').nth(mode).click()
            p.locator('#lite').click()
        p.locator('#targets button:visible').first.press('Enter')
        for label in ('Azul','3 janelas','Jardim','Leitura','Rampa')[:3+mode]:
            p.locator('dialog button', has_text=label).last.click()
        p.locator('dialog .go').click()
        p.locator('#close').click()
        p.locator('#targets button:visible').nth(1).click()
        for i in range(2+2*mode):
            p.locator('dialog button', has_text=('Papel' if i%2==0 else 'Metal')).first.click()
        p.locator('dialog .go').click()
        p.locator('#close').click()
        p.locator('#targets button:visible').nth(2).click()
        for answer in ('△ Não confere','✓ Confere','⬡ Sem prova','△ Não confere')[:2+mode]:
            p.locator('dialog .go').first.click()
            p.get_by_role('button', name=answer, exact=True).click()
        # A migration may unlock the second district before the third mission in this loop.
        # Replaying an already-completed mission must not re-award it.
        p.locator('#close').click()
        expect(p.locator('#district-1')).to_be_enabled()
        p.locator('#district-1').click()
        expect(p.locator('#district-1')).to_have_attribute('aria-pressed','true')
        expect(p.locator('#progress')).to_contain_text('3/6')
        # Context: incorrect cards consume spaces; correct set unlocks mission.
        p.locator('#targets button:visible').first.click()
        p.locator('dialog .go').click()
        expect(p.locator('#msg')).not_to_be_empty()
        correct_context=([1,3],[0,1,3,4],[0,1,3,4,5])[mode]
        for i in correct_context:
            p.locator(f'[data-card="{i}"]').click()
        p.locator('dialog .go').click()
        expect(p.locator('#mission-title')).to_have_text('Missão cumprida!')
        p.locator('#close').click()
        # Privacy: keep useful context, omit fictional personal fields.
        p.locator('#targets button:visible').nth(1).click()
        p.locator('[data-card="1"]').click()
        p.locator('dialog .go').click()
        expect(p.locator('#msg')).to_contain_text('desnecessárias')
        p.locator('[data-card="1"]').click()
        correct_privacy=([0,2],[0,2,4],[0,2,4,6])[mode]
        for i in correct_privacy:
            p.locator(f'[data-card="{i}"]').click()
        p.locator('dialog .go').click()
        expect(p.locator('#mission-title')).to_have_text('Missão cumprida!')
        p.locator('#close').click()
        # Authorship: select source-backed claims and verify responsibility.
        p.locator('#targets button:visible').last.click()
        correct_editorial=([0,1],[1,2],[0,2,3])[mode]
        for i in correct_editorial:
            p.locator(f'[data-card="{i}"]').click()
        p.locator('dialog .go').click()
        expect(p.locator('#msg')).to_contain_text('revisão humana')
        p.check('#editor-review')
        p.check('#editor-disclosure')
        p.locator('dialog .go').click()
        expect(p.locator('#mission-title')).to_have_text('A Festa da Pergunta voltou!')
        p.locator('#close').click()
        expect(p.locator('#progress')).to_contain_text('6/6')
        width()
    p.locator('#progress').click()
    p.once('dialog', lambda d: d.accept())
    p.get_by_role('button', name='Limpar progresso deste modo').click()
    expect(p.locator('#progress')).to_contain_text('0/6')
    assert p.evaluate("JSON.parse(localStorage.getItem('dida-v2')).map(x=>x.length)") == [6,6,0]
    p.locator('#close').click()
    p.get_by_role('button', name='Como jogar').click()
    expect(p.locator('dialog input[type=checkbox]')).to_be_checked()
    p.locator('#close').click()
    p.goto(base+'/laboratorio/#competencias')
    expect(p.locator('#dida-progresso')).to_contain_text('Explorador 6/6')
    expect(p.locator('#dida-progresso')).to_contain_text('Arquiteto 0/6')
    # Um acesso pedagógico direto libera prática livre, sem marcar as missões anteriores.
    p.locator('a[href="/dida/#privacidade"]').first.click()
    p.get_by_role('button',name='Arquiteto',exact=True).click()
    p.locator('#lite').click()
    expect(p.locator('#mission-title')).to_have_text('Prepare o pacote seguro')
    expect(p.locator('#district-1')).to_have_attribute('aria-pressed','true')
    expect(p.locator('#progress')).to_contain_text('0/6')
    assert not external, external
    assert not errors, errors
    print('OK · diagnóstico, navegação, três modos, migração, privacidade e modo leve')
    context.close()
    browser.close()
