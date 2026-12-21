"""Execute python3 gerar.py na raiz depois de editar site/atividades.js."""
from pathlib import Path
from html import escape, unescape
import re
import json
from temas import TOPICS

SITE = 'https://iadidatica.app'
IMAGE = SITE + '/site/assets/compartilhar.png'
BRAND = 'IA Didática'


def save(path, text):
    path.write_text(text, encoding='utf-8')


def metadata(page, path, kind):
    url = SITE + '/' + path.as_posix().removesuffix('index.html')
    title = re.search(r'<title>(.*?)</title>', page).group(1)
    description = re.search(r'<meta name="description" content="([^"]+)"', page).group(1)
    card = Path("site/assets/cards") / (path.parent.name + ".png")
    image = SITE + "/" + card.as_posix() if card.is_file() and path.parent == Path('conferir') else IMAGE
    page = re.sub(r'<(?:meta (?:property="og:|name="twitter:)|link rel="canonical")[^>]*>\s*', '', page)
    tags = [f'<link rel="canonical" href="{url}">']
    properties = {
        'type': 'article' if kind in ('LearningResource', 'NewsArticle') else 'website',
        'site_name': BRAND, 'locale': 'pt_BR', 'title': title,
        'description': description, 'url': url, 'image': image,
        'image:width': '1200', 'image:height': '630',
        'image:alt': 'IA Didática — Aprenda IA na prática' if image == IMAGE else 'Conferir Resposta • Aprenda a reconhecer erros nas respostas da IA.'
    }
    for key, value in properties.items():
        tags.append(f'<meta property="og:{key}" content="{value}">')
    tags.append('<meta name="twitter:card" content="summary_large_image">')
    for key in ('title','description','image'):
        tags.append(f'<meta name="twitter:{key}" content="{properties[key]}">')
    if kind in ('WebSite', 'LearningResource', 'WebApplication', 'CollectionPage', 'AboutPage', 'WebPage'):
        item = {'@type': kind, 'name': BRAND if kind == 'WebSite' else unescape(title.split(' | ')[0].split(' — ')[0]),
                'url': url, 'inLanguage': 'pt-BR', 'description': unescape(description)}
        graph = [item]
        if kind == 'CollectionPage':
            urls = re.findall(r'<a href="(/prompts/[^/"]+/)"',page) if path.parts[0]=='prompts' else re.findall(r'<a href="([^"]+)" data-group=', page)
            if not urls or len(set(urls)) != len(urls):
                raise ValueError(f'Confira os links de {path}')
            item['mainEntity'] = {'@type':'ItemList','numberOfItems':len(urls),
                'itemListElement':[{'@type':'ListItem','position':i,'url':SITE+link}
                                   for i,link in enumerate(urls,1)]}
        if kind == 'WebSite':
            graph.append({'@type':'Organization', 'name':BRAND, 'url':url, 'logo':SITE+'/site/assets/simbolo.svg'})
        elif kind == 'WebApplication':
            item.update(applicationCategory='UtilitiesApplication', operatingSystem='All',
                        isAccessibleForFree=True, offers={'@type':'Offer','price':0,'priceCurrency':'BRL'})
        elif kind == 'LearningResource' and path.parts[0] == 'prompts':
            crumbs = [('Início',SITE+'/'), ('Prompts',SITE+'/prompts/'), (item['name'],url)]
            graph.append({'@type':'BreadcrumbList','itemListElement':[
                {'@type':'ListItem','position':i,'name':name,'item':link}
                for i,(name,link) in enumerate(crumbs,1)]})
        data = json.dumps({'@context':'https://schema.org','@graph':graph},ensure_ascii=False).replace('<',r'\u003c')
        page = re.sub(r'<script type="application/ld\+json">.*?</script>\s*','',page,flags=re.S)
        tags.append(f'<script type="application/ld+json">{data}</script>')
    return page.replace('</head>', '\n'.join(tags)+'\n</head>')


def layout(path):
    home = path == Path('index.html')
    text = path.read_text(encoding='utf-8')
    target = re.search(r'<main id="([^"]+)"',text)
    anchor = target.group(1) if target else 'conteudo'
    text = text.replace('<main>', '<main id="conteudo">')
    links = [('Ferramentas','/ferramentas/'),('Estúdio','/estudio/'),('Prompts','/#prompts'),
             ('Professores','/professores/'),('Aprender','/#aprender'),('Desafio','/desafio/'),('Radar','/noticias/')]
    menu = ''.join(f'<a href="{url}">{label}</a>' for label,url in links)
    actions = '<button id="saved">♡ Salvos</button>' if home else ''
    if path == Path('estudio/index.html'):
        actions = '<small id="saved" role="status"></small>'
    header = f"""<a href="#{anchor}" class="jump">Pular para o conteúdo</a>
<header class="mast"><div class="line">
<a class="logo" href="/"><img src="/site/assets/simbolo.svg" alt="" width="40" height="30">IA Didática</a>
<nav class="desktop menu" aria-label="Principal">{menu}</nav>
{actions}
<details class="mobile"><summary>Menu</summary><nav class="menu" aria-label="Principal">{menu}</nav></details>
</div></header>"""
    footer = """<footer class="foot" id="sobre"><div class="line">
<a href="/">IA Didática</a><a href="/sobre/">Sobre</a><a href="/privacidade/">Privacidade e termos</a>
<a href="/prompts/">Biblioteca de prompts</a><a href="/conferir/">Conferir resposta</a>
<a href="/feed.xml">RSS</a><a href="https://github.com/olians/ia-didatica">GitHub ↗</a>
<a href="https://github.com/olians/ia-didatica/issues/new/choose">Sugerir melhoria ↗</a>
<button hidden id="install">Instalar aplicativo</button>
<p>Atividades sem cadastro. Favoritos e progresso ficam neste navegador. Sem rastreamento de uso.</p>
<p>Conteúdo <a href="https://github.com/olians/ia-didatica/blob/main/CONTEUDO.md">CC BY 4.0</a> · Código MIT · Marca e logotipo reservados.</p>
</div></footer>"""
    text = re.sub(r'<body>.*?</header>', '<body>\n'+header,text,count=1,flags=re.S)
    if '<footer' in text:
        text = re.sub(r'<footer.*?</footer>',footer,text,count=1,flags=re.S)
    else:
        text = text.replace('</main>','</main>\n'+footer)
    if '/site/base.css' not in text:
        text = text.replace('</head>',"""<link rel="manifest" href="/manifest.webmanifest">
<link rel="stylesheet" href="/site/base.css">
<script defer src="/site/base.js"></script>
</head>""")
    save(path, text.replace('radar3','radar4'))



def directory(groups, count):
    path = Path('prompts/index.html')
    jumps = []
    sections = []
    for number, (category, links) in enumerate(groups.items(), 1):
        jumps.append(f'<a href="#tema-{number}">{category}</a>')
        sections.append(f'<h2 id="tema-{number}">{category}</h2><div class="pathways">{"".join(links)}</div>')
    page = f"""<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{count} prompts prontos em português | IA Didática</title>
<meta name="description" content="Escolha um prompt grátis em português para estudar, preparar aulas, criar Reels ou trabalhar. Veja o exemplo preenchido e personalize sem cadastro.">
<link rel="icon" href="/site/assets/simbolo.svg">
<link rel="stylesheet" href="/site/style.css?v=radar4">
</head>
<body>
<header></header>
<main id="conteudo" class="wrap lesson">
<a href="/">← IA Didática</a>
<h1>{count} prompts prontos em português</h1>
<p>Escolha uma tarefa, abra o exemplo e troque os dados pelos seus. Copie o pedido para o ChatGPT, Gemini, Claude ou outro assistente de IA.</p>
<a class="primary" href="/#prompts">Buscar e filtrar prompts</a>
<h2>Escolha um tema</h2>
<div class="pathways">{''.join(jumps)}</div>
<h2>Como adaptar um prompt</h2>
<p>Imagine que você quer divulgar uma feira de livros da escola. Em vez de pedir apenas “Crie um vídeo”, explique quem vai assistir e o que precisa aparecer.</p>
<p class="preview">Crie um roteiro de Reels de 30 segundos para convidar as famílias para a feira de livros da escola. Abra com uma criança escolhendo um livro. Separe imagem e fala em duas colunas. Reserve a última cena para [data], [horário] e [local].</p>
<p>Leia as falas em voz alta com um cronômetro. Se passar de 30 segundos, peça uma versão mais curta que preserve o convite. Confira as informações do evento antes de publicar.</p>
{''.join(sections)}
<h2>Como conferir o resultado</h2>
<p>Compare nomes, números e prazos com a fonte original. Se a resposta incluir um dado que você não forneceu, marque-o para revisão. <a href="/conferir/">Revise uma afirmação de cada vez</a>.</p>
</main>
</body></html>
"""
    save(path, metadata(page, path, 'CollectionPage'))


def generate():
    source = Path('site/atividades.js').read_text(encoding='utf-8')
    activities = json.loads(source.partition('=')[2].strip().removesuffix(';'))
    labels = {a['id']: escape(a['title']) for a in activities}
    comparisons = json.loads(Path('dados/raio-x.json').read_text())
    assert set(comparisons) == set(labels)
    tools = {
        'aula': ('/ferramentas/corrige-facil/', 'Corrige Fácil'),
        'quiz': ('/ferramentas/corrige-facil/', 'Corrige Fácil'),
        'rubrica': ('/ferramentas/corrige-facil/', 'Corrige Fácil'),
        'saida': ('/ferramentas/corrige-facil/', 'Corrige Fácil'),
        'cartoes': ('/ferramentas/derrote-o-chefe/', 'Derrote o Chefe'),
        'rotina': ('/ferramentas/derrote-o-chefe/', 'Derrote o Chefe'),
        'revisao': ('/ferramentas/derrote-o-chefe/', 'Derrote o Chefe'),
        'gancho': ('/ferramentas/cobrir-dados/', 'Cobrir dados'),
        'ata': ('/ferramentas/cobrir-dados/', 'Cobrir dados'),
        'orcamento': ('/ferramentas/quanto-custa-em-vida/', 'Quanto custa em vida?'),
    }
    groups = {}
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
        task, benefit, related = TOPICS.get(key, (activity['title'], activity['why'], ''))
        heading = escape('Prompt para ' + task)
        description = escape(benefit + ' Copie o modelo ou personalize o exemplo em português.')
        groups.setdefault(category, []).append(f'<a href="/prompts/{key}/">{name}</a>')
        links = [f'<a href="/prompts/{other}/">{labels[other]}</a>' for other in related.split()]
        if category == 'Professores':
            links.append('<a href="/professores/">Fichas para a turma</a>')
        if key in ('reels','planos','narracao','gancho'):
            links.append('<a href="/estudio/">Planejar cenas no Estúdio de Reels</a>')
        if key in ('verificar','fontes'):
            links.append('<a href="/conferir/">Conferir uma resposta passo a passo</a>')
        if key == 'compras':
            links.append('<a href="/ferramentas/quanto-custa-em-vida/">Converter preço em horas de trabalho</a>')
        if key in tools:
            url, label = tools[key]
            links.append(f'<a href="{url}">{label}</a>')
        if key in ('reels','planos','narracao','gancho','publicacao'):
            links.append('<a href="/estudio/#novo">Colar roteiro como cenas no Estúdio</a>')
        links.append('<a href="/prompts/">Todos os prompts por tema</a>')
        examples = iter(activity['examples'])
        example = escape(re.sub(r'\[[^\]]+\]',lambda _:next(examples),activity['template']))
        rx = comparisons[key]
        assert len(rx['notas']) == 3
        annotations = ''.join(f'<li>{escape(note)}</li>' for note in rx['notas'])
        studio_tip = ''
        if key in ('reels','planos','narracao','gancho','publicacao'):
            studio_tip = '<p id="studio-format" class="preview">Formate o roteiro com uma cena por linha: fala | texto na tela. Sem cabeçalho nem numeração.</p><button hidden data-copy="studio-format">Copiar instrução de formato</button><p>Envie essa instrução junto ao pedido, copie a resposta e abra <a href="/estudio/#novo">Novo roteiro no Estúdio</a>. Cole o texto e revise as cenas antes de salvar.</p>'
        cards.append(f'''<article><span class="tag">{category}</span>
<h3><a href="/prompts/{key}/">{name}</a></h3><p>{why}</p></article>''')
        page = f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{heading} | IA Didática</title>
<meta name="description" content="{description}">
<link rel="icon" href="/site/assets/simbolo.svg">
<link rel="stylesheet" href="/site/style.css?v=radar3">
<script defer src="/site/copiar.js"></script>
</head>
<body>
<a href="#conteudo" class="skip">Pular para o conteúdo</a>
<header><div class="wrap bar"><a href="/" class="brand"><img src="/site/assets/simbolo.svg" width="40" height="30" alt="">IA Didática</a><a href="/#ferramentas">Ferramentas</a></div></header>
<main id="conteudo" class="wrap lesson">
<nav aria-label="Caminho"><a href="/">Início</a> › <a href="/prompts/">Prompts</a> › <span aria-current="page">{name}</span></nav>
<h1>{heading}</h1>
<p>{why}</p>
<button hidden type="button" data-favorite="{key}" aria-pressed="false">♡ Salvar prompt</button><span class="favorite-status" role="status"></span>
<h2>Modelo de prompt</h2>
<p>Substitua os trechos entre colchetes antes de enviar o pedido à IA.</p>
<p class="preview" id="modelo">{template}</p>
<button hidden class="primary" data-copy="modelo">Copiar modelo</button>
<a href="/#atividade/{key}">Personalizar →</a>
<h2>Exemplo preenchido</h2>
<p class="preview" id="exemplo">{example}</p>
<button hidden data-copy="exemplo">Copiar exemplo</button>
<section class="raio-x"><h2>Raio-X de Respostas</h2><p>Exemplos didáticos simulados (trechos), não respostas obtidas de um modelo real. Um pedido estruturado ajuda, mas não garante acerto.</p>
<div class="raio-grid"><article><h3>Pedido vago</h3><p class="preview">{escape(rx['pedido'])}</p><h4>Possível resposta</h4><p>{escape(rx['resposta_vaga'])}</p></article>
<article><h3>Pedido estruturado</h3><p class="preview">{example}</p><h4>Possível resposta</h4><p>{escape(rx['resposta_estruturada'])}</p></article></div>
<ul>{annotations}</ul></section>
<h2>Como conferir</h2><p>{check}</p>{studio_tip}
<h2>Continue a conversa</h2><p id="proxima">{follow}</p>
<button hidden data-copy="proxima">Copiar próxima pergunta</button>
<h2>Próximos passos</h2>
<div class="pathways">{''.join(links)}</div>
</main>
<footer><div class="wrap"><a href="/#prompts">Ver todas as atividades</a> · <a href="https://github.com/olians/ia-didatica/blob/main/CONTEUDO.md">Conteúdo CC BY 4.0</a></div></footer>
</body></html>
'''
        save(path, metadata(page,path,'LearningResource'))
    directory(groups, len(activities))
    sections = {
        'ferramentas': 'CollectionPage',
        'conferir': 'WebApplication',
        'professores': 'LearningResource',
        'desafio': 'LearningResource',
        'laboratorio': 'LearningResource',
        'sobre': 'AboutPage',
        'privacidade': 'WebPage',
    }
    for folder, kind in sections.items():
        path = Path(folder) / 'index.html'
        save(path, metadata(path.read_text(encoding='utf-8'), path, kind))
    for file in Path('.').rglob('*.html'):
        # Preserve páginas com navegação própria e evite duplicar o script comum.
        source = file.read_text(encoding='utf-8')
        if '/site/mobile.css' in source and '/site/base.js' in source:
            continue
        if file not in (Path('site/index.html'), Path('dida/index.html')) and '<header' in file.read_text(encoding='utf-8'):
            layout(file)
    home = Path('index.html')
    block = '<!-- biblioteca -->\n'+'\n'.join(cards)+'\n<!-- fim biblioteca -->'
    save(home, re.sub('<!-- biblioteca -->.*?<!-- fim biblioteca -->',lambda _:block,home.read_text(encoding='utf-8'),flags=re.S))
    sitemap = Path('sitemap.xml')
    xml = re.sub(r'  <url><loc>https://iadidatica.app/prompts/[^\n]+\n','',sitemap.read_text(encoding='utf-8'))
    entries = f'  <url><loc>{SITE}/prompts/</loc></url>\n'
    entries += ''.join(f'  <url><loc>{SITE}/prompts/{key}/</loc></url>\n' for key in urls)
    for folder in sections:
        url = f'{SITE}/{folder}/'
        if f"<loc>{url}</loc>" not in xml:
            xml = xml.replace('</urlset>', f'  <url><loc>{url}</loc></url>\n</urlset>')
    # Use the catalog as source of truth, including tools outside /ferramentas/.
    catalog = Path('ferramentas/index.html').read_text(encoding='utf-8')
    tool_routes = re.findall(r'<a href="([^"]+)" data-group=', catalog)
    if not tool_routes or len(set(tool_routes)) != len(tool_routes):
        raise ValueError('Confira os caminhos das ferramentas')
    for route in tool_routes:
        if not route.startswith('/') or not Path(route.lstrip('/') + 'index.html').is_file():
            raise ValueError(f'Ferramenta sem página: {route}')
        url = SITE + route
        if f'<loc>{url}</loc>' not in xml:
            xml = xml.replace('</urlset>', f'  <url><loc>{url}</loc></url>\n</urlset>')
    save(sitemap, xml.replace('</urlset>', entries+'</urlset>'))


if __name__ == '__main__':
    generate()
    import runpy
    runpy.run_path('verificar_site.py')
