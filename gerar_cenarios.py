"""Gera HTML estático a partir dos casos fictícios CC BY 4.0."""
from pathlib import Path
from html import escape
import json
import re

def generate():
    path = Path('conferir/index.html')
    cases = json.loads(Path('dados/cenarios.json').read_text())
    assert len(cases) >= 14
    page = path.read_text()
    options = ['<option value="0">Biblioteca escolar</option>']
    templates = []
    for i, case in enumerate(cases, 1):
        options.append(f'<option value="{i}">{escape(case["titulo"])}</option>')
        assert len(case['questoes']) >= 3
        items = []
        for j, q in enumerate(case['questoes']):
            assert q['resposta'] in (0, 1, 2)
            labels = ''.join(f'<label><input type="radio" name="q{j}" value="{n}">{label}</label>' for n, label in enumerate(('Confere', 'Contradiz', 'Falta evidência')))
            items.append(f'<fieldset data-answer="{q["resposta"]}"><legend>{j+1}. “{escape(q["frase"])}”</legend>{labels}<p hidden>{escape(q["explicacao"])}</p></fieldset>')
        templates.append(f'<template id="cenario-{i}"><p class="preview"><strong>Fonte fictícia: {escape(case["titulo"])}</strong><br>{escape(case["fonte"])}</p>{"".join(items)}</template>')
    content = '<!-- cenarios -->\n<label for="scenario" id="scenario-label" hidden>Cenário de prática <select id="scenario">' + ''.join(options) + '</select></label>\n' + '\n'.join(templates) + '\n<!-- fim cenarios -->'
    if '<!-- cenarios -->' in page:
        page = re.sub(r'<!-- cenarios -->.*?<!-- fim cenarios -->', lambda _: content, page, flags=re.S)
    else:
        page = page.replace('<p class="preview"><strong>Aviso da escola', content+'\n<p id="scenario-source" class="preview"><strong>Aviso da escola',1)
    path.write_text(page)
if __name__ == '__main__':
    generate()
