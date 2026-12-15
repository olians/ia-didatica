"""Execute python3 gerar.py na raiz depois de editar site/atividades.js."""
from pathlib import Path
from html import escape, unescape
import re
import json

SITE = 'https://iadidatica.app'
IMAGE = SITE + '/site/assets/compartilhar.png'
BRAND = 'IA Didática'


def metadata(page, path, kind):
    url = SITE + '/' + str(path).removesuffix('index.html')
    title = re.search(r'<title>(.*?)</title>', page).group(1)
    description = re.search(r'<meta name="description" content="([^"]+)"', page).group(1)
    page = re.sub(r'<(?:meta (?:property="og:|name="twitter:)|link rel="canonical")[^>]*>\s*', '', page)
    tags = [f'<link rel="canonical" href="{url}">']
    properties = {
        'type': 'article' if kind in ('LearningResource', 'NewsArticle') else 'website',
        'site_name': BRAND, 'locale': 'pt_BR', 'title': title,
        'description': description, 'url': url, 'image': IMAGE,
        'image:width': '1200', 'image:height': '630',
        'image:alt': 'IA Didática — Aprenda IA na prática'
    }
    for key, value in properties.items():
        tags.append(f'<meta property="og:{key}" content="{value}">')
    tags.append('<meta name="twitter:card" content="summary_large_image">')
    for key in ('title','description','image'):
        tags.append(f'<meta name="twitter:{key}" content="{properties[key]}">')
    if kind in ('WebSite', 'LearningResource', 'WebApplication'):
        item = {'@type': kind, 'name': BRAND if kind == 'WebSite' else unescape(title.split(' — ')[0]),
                'url': url, 'inLanguage': 'pt-BR', 'description': unescape(description)}
        graph = [item]
        if kind == 'WebSite':
            graph.append({'@type':'Organization', 'name':BRAND, 'url':url, 'logo':SITE+'/site/assets/simbolo.svg'})
        elif kind == 'WebApplication':
            item.update(applicationCategory='UtilitiesApplication', operatingSystem='All',
                        isAccessibleForFree=True, offers={'@type':'Offer','price':0,'priceCurrency':'BRL'})
        else:
            crumbs = [('Início',SITE+'/'), ('Prompts',SITE+'/#prompts'), (item['name'],url)]
            graph.append({'@type':'BreadcrumbList','itemListElement':[
                {'@type':'ListItem','position':i,'name':name,'item':link}
                for i,(name,link) in enumerate(crumbs,1)]})
        data = json.dumps({'@context':'https://schema.org','@graph':graph},ensure_ascii=False).replace('<',r'\u003c')
        page = re.sub(r'<script type="application/ld\+json">.*?</script>\s*','',page,flags=re.S)
        tags.append(f'<script type="application/ld+json">{data}</script>')
    return page.replace('</head>', '\n'.join(tags)+'\n</head>')


def generate():
    source = Path('site/atividades.js').read_text()
    activities = json.loads(source.partition('=')[2].strip().removesuffix(';'))
    cards = []
    urls = []
    for activity in activities:
        key = activity['id']
        if not re.fullmatch('[a-z0-9-]+',key) or key in urls:
            raise ValueError(key)
        urls.append(key)
        path = Path('prompts') / key / 'index.html'
        path.parent.mkdir(parents=True, exist_ok=True)
        name, category, why, template, check, follow = [
            escape(activity[field]) for field in ('title','category','why','template','check','next')]
        examples = iter(activity['examples'])
        example = escape(re.sub(r'\[[^\]]+\]',lambda _:next(examples),activity['template']))
        cards.append(f'''<article><span class="tag">{category}</span>
<h3><a href="/prompts/{key}/">{name}</a></h3><p>{why}</p></article>''')
        page = f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{name} — Prompt | IA Didática</title>
<meta name="description" content="{why}">
<link rel="icon" href="/site/assets/simbolo.svg">
<link rel="stylesheet" href="/site/style.css?v=radar3">
<script defer src="/site/copiar.js"></script>
</head>
<body>
<a href="#conteudo" class="skip">Pular para o conteúdo</a>
<header><div class="wrap bar"><a href="/" class="brand"><img src="/site/assets/simbolo.svg" width="40" height="30" alt="">IA Didática</a><a href="/#ferramentas">Ferramentas</a></div></header>
<main id="conteudo" class="wrap lesson">
<nav aria-label="Caminho"><a href="/">Início</a> › <a href="/#prompts">Prompts</a> › <span aria-current="page">{name}</span></nav>
<h1>{name}</h1>
<p>{why}</p>
<h2>Modelo de prompt</h2>
<p class="preview" id="modelo">{template}</p>
<button hidden class="primary" data-copy="modelo">Copiar modelo</button>
<a href="/#atividade/{key}">Personalizar →</a>
<h2>Exemplo preenchido</h2>
<p class="preview" id="exemplo">{example}</p>
<button hidden data-copy="exemplo">Copiar exemplo</button>
<h2>Como conferir</h2><p>{check}</p>
<h2>Continue a conversa</h2><p id="proxima">{follow}</p>
<button hidden data-copy="proxima">Copiar próxima pergunta</button>
<noscript>Selecione o modelo e copie o texto. Substitua os trechos entre colchetes antes de enviar.</noscript>
</main>
<footer><div class="wrap"><a href="/#prompts">Ver todas as atividades</a> · <a href="https://github.com/olians/ia-didatica/blob/main/CONTEUDO.md">Conteúdo CC BY 4.0</a></div></footer>
</body></html>
'''
        path.write_text(metadata(page,path,'LearningResource'))
    home = Path('index.html')
    block = '<!-- biblioteca -->\n'+'\n'.join(cards)+'\n<!-- fim biblioteca -->'
    home.write_text(re.sub('<!-- biblioteca -->.*?<!-- fim biblioteca -->',lambda _:block,home.read_text(),flags=re.S))
    sitemap = Path('sitemap.xml')
    xml = re.sub(r'  <url><loc>https://iadidatica.app/prompts/[^\n]+\n','',sitemap.read_text())
    entries = ''.join(f'  <url><loc>{SITE}/prompts/{key}/</loc></url>\n' for key in urls)
    sitemap.write_text(xml.replace('</urlset>', entries+'</urlset>'))


if __name__ == '__main__':
    generate()
