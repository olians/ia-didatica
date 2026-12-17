import os
from playwright.sync_api import sync_playwright, expect

base = os.environ.get('SITE_URL','http://127.0.0.1:8765')
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv('BROWSER_EXECUTABLE'),args=['--no-sandbox'])
    p = b.new_page(viewport={'width':320,'height':850}, service_workers='block')
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('request',lambda r:errors.append(r.url) if not r.url.startswith(base+'/') else None)
    p.set_default_timeout(3000)
    def width():
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),p.url
    p.goto(base+'/laboratorio/')
    width()
    p.fill('#frase','livraria')
    assert p.locator('#pieces span').count()==2
    p.locator('#heat').press('ArrowRight')
    p.click('#draw')
    expect(p.locator('#answer')).to_contain_text('feira')
    p.click('#add')
    p.click('#add')
    expect(p.locator('.lost')).to_have_count(1)
    p.click('#reset')
    for level in range(3):
        for goal in range(4):
            for time in range(3):
                for key,val in [('level',level),('goal',goal),('time',time)]:
                    p.select_option('#'+key,str(val))
                p.click('#recommend')
                assert p.locator('#route li').count()==2+time
                width()
    print('Laboratório e 36 trilhas OK')
    p.goto(base+'/desafio/')
    width()
    p.locator('.record textarea').first.fill('Exemplo privado')
    assert 'Exemplo privado' not in p.evaluate('JSON.stringify(localStorage)')
    p.check('#keep')
    p.reload()
    expect(p.locator('.record textarea').first).to_have_value('Exemplo privado')
    for i,l in enumerate(p.locator('.mission').all()):
        l.locator('input[value=ok]').check()
        l.locator('textarea').fill('Minha prática '+str(i))
        l.locator('button').click()
    expect(p.locator('#portfolio')).to_be_visible()
    width()
    p.emulate_media(media='print')
    expect(p.locator('#portfolio')).to_be_visible()
    expect(p.locator('#certificate')).to_be_visible()
    import fitz
    pdf=fitz.open(stream=p.pdf(),filetype='pdf')
    text=''.join(page.get_text() for page in pdf)
    assert all('Minha prática '+str(i) in text for i in range(7)),text[:350]
    p.emulate_media(media='screen')
    p.once('dialog',lambda d:d.accept())
    p.click('#erase')
    assert p.evaluate("localStorage.getItem('ia-portfolio-v1')")==None
    p.reload()
    expect(p.locator('#certificate')).to_be_visible()
    p.goto(base+'/professores/')
    p.select_option('#sheetChoice','5')
    expect(p.locator('.worksheet:visible')).to_have_count(1)
    expect(p.locator('#ficha-lab')).to_be_visible()
    assert not errors,errors
    print('Portfólio local, PDF, progresso e ficha OK')
    b.close()
