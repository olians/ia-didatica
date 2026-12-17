"""Execute na raiz do repositório com python3 verificar_site.py."""
import json
import re
from pathlib import Path
from xml.etree import ElementTree as ET
from urllib.parse import urlsplit

site = 'https://iadidatica.app'
urls = [node.text for node in ET.parse('sitemap.xml').iterfind('.//{*}loc')]
assert len(set(urls)) == len(urls), 'Endereço duplicado no sitemap'
assert 'Sitemap: '+site+'/sitemap.xml' in Path('robots.txt').read_text()
assert site+'/ferramentas/' in urls
catalog = Path('ferramentas/index.html').read_text(encoding='utf-8')
tool_routes = re.findall(r'<a href="([^"]+)" data-group=', catalog)
assert tool_routes and len(tool_routes) == len(set(tool_routes)), 'Catálogo vazio ou duplicado'
for route in tool_routes:
    assert site+route in urls, ('Ferramenta ausente do sitemap', route)
# Verifique a associação semântica, não o prefixo da rota.
assert site+'/estudio/' in urls and site+'/conferir/' in urls

for folder in ('ferramentas', 'prompts', 'noticias'):
    for page in Path(folder).rglob('*.html'):
        if 'rel="canonical"' in page.read_text():
            assert site+'/'+page.as_posix().removesuffix('index.html') in urls, page
titles, descriptions = set(), set()
for url in urls:
    assert url.startswith(site+'/'), url
    file = Path(urlsplit(url).path[1:]+('index.html' if url.endswith('/') else ''))
    html = file.read_text(encoding='utf-8')
    assert f'rel="canonical" href="{url}"' in html, file
    for marker in ('og:title','og:description','og:image','twitter:card','twitter:image','rel="icon"'):
        assert marker in html, (file, marker)
    for pattern,seen in [(r'<title>(.*?)</title>',titles),(r'name="description" content="([^"]+)"',descriptions)]:
        value = re.search(pattern,html)[1].strip()
        assert value and value not in seen, (file,value)
        seen.add(value)
    title = re.search(r'<title>(.*?)</title>', html)[1]
    assert title.endswith(' | IA Didática'), (file, title)
    assert html.count('/site/base.js') == 1 and 'scripts.simpleanalyticscdn.com' not in html, file
    for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>',html,re.S):
        json.loads(block)
    image = re.search(r'property="og:image" content="([^"]+)"',html)[1]
    if '/site/assets/cards/' in image:
        assert f'name="twitter:image" content="{image}"' in html, file
        data = Path(urlsplit(image).path[1:]).read_bytes()
        assert data[:4] == b'\x89PNG' and int.from_bytes(data[16:20],'big') == 1200 and int.from_bytes(data[20:24],'big') == 630, file
print(f'{len(urls)} páginas e {len(tool_routes)} rotas de ferramentas verificadas.')
