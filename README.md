# IA Didática

[**Abrir a plataforma**](https://iadidatica.app/) · [Contribuir](CONTRIBUTING.md) · [Sugerir uma atividade](https://github.com/olians/ia-didatica/issues/new/choose)

Aprenda a usar inteligência artificial na prática, em português brasileiro. O IA Didática é um projeto educacional open source que oferece **40 prompts em dez categorias e 12 ferramentas gratuitas**, sem cadastro ou chave de API. Foi pensado para iniciantes, professores, estudantes, criadores e quem quer resolver tarefas do dia a dia.

## Explore e experimente

- [Biblioteca de prompts](https://iadidatica.app/prompts/): exemplos, instruções e perguntas de revisão.
- [Área do professor](https://iadidatica.app/professores/): prompts para aulas, fichas e materiais para imprimir.
- [Corrige Fácil (beta)](https://iadidatica.app/ferramentas/corrige-facil/): configure o gabarito, imprima o cartão próprio, fotografe, revise as marcações e exporte as notas em CSV. O exemplo funciona sem impressão.
- [Catálogo de ferramentas](https://iadidatica.app/ferramentas/): Corrige Fácil, Limpa Xerox, Caça-Palavras, Diploma em Massa, Caligrafia Mágica, Fotos em PDF, Cobrir dados, Quanto rende?, Derrote o Chefe, Quanto Custa em Vida?, Estúdio de Reels e Conferir respostas da IA.
- [Desafio de 7 dias](https://iadidatica.app/desafio/) e [Radar de IA](https://iadidatica.app/noticias/): prática guiada e notícias em português.

### Em dois minutos

1. Abra [Criar um roteiro de Reel](https://iadidatica.app/#atividade/reels) e escolha **Usar exemplo**.
2. Troque o público pelo seu, copie o prompt e cole no assistente de sua preferência.
3. Leia a orientação de revisão e experimente a pergunta seguinte.

## Uso com internet limitada

Em [Usar sem internet](https://iadidatica.app/offline/) é possível preparar três pacotes de páginas e arquivos estáticos: professores (fichas, guia, seis prompts e exercício), documentos (Cobrir dados, Fotos em PDF e Limpa Xerox) e Corrige Fácil. O navegador pode remover os arquivos; confira o estado após atualizações. Não são armazenados documentos de usuários pelo Service Worker. Recursos externos exigem internet.

## Privacidade e segurança

O montador combina textos no dispositivo. O site não executa modelos generativos. As ferramentas de imagem e correção processam arquivos no navegador. Os favoritos ficam no armazenamento local. O Corrige Fácil oferece recuperação opcional na aba, modo compartilhado e limpeza explícita; prefira códigos a nomes de alunos. Revise o cartão físico antes de lançar notas. Links compartilhados contêm apenas a rota pública, sem respostas ou arquivos.

A plataforma não utiliza analytics nem rastreamento próprio. Os dados de trabalho permanecem no navegador; o provedor de hospedagem recebe solicitações normais de acesso.

## Desenvolvimento e publicação

Site estático em HTML, CSS, JavaScript e Python para geração/verificação. Sem dependências de build.

```sh
python3 -m http.server 8000
# abra http://localhost:8000/
python3 verificar_site.py
```

- GitHub Pages publica a raiz de `main`. A home está em `index.html`; `site/index.html` redireciona os links legados. `_headers` é configuração alternativa para hospedagens compatíveis, como Cloudflare Pages; não é aplicada automaticamente pelo GitHub Pages.
- `site/atividades.js`: dados dos prompts. `site/app.js`: montagem, busca e favoritos. `site/base.js`: navegação, compartilhamento e métricas.
- `ferramentas/`, `estudio/` e `conferir/`: ferramentas independentes. `gerar.py`: geração das páginas de prompts e atualização de metadados e sitemap.
- Ao criar uma atividade, acrescente os metadados de tema em `temas.py`, execute `python3 -B gerar.py` e revise o diff antes de publicar. Ao adicionar uma ferramenta, inclua sua rota no catálogo e no sitemap; a geração sincroniza as rotas do catálogo, inclusive as externas ao prefixo `/ferramentas/`.
- `verificar_site.py` valida rotas do sitemap, os títulos, metadados, imagens sociais e links das ferramentas. Opcional: instale Playwright e Chromium, inicie o servidor na porta 8765 e execute `python3 tests/browser_smoke.py` para conferir navegação, layout e exportação com dados fictícios. Execute também `python3 tests/inclusao_smoke.py` (Playwright e Pillow) para validar tarjas, compartilhamento, impressão do Estúdio e pacotes offline; `python3 tests/mobile_performance.py` simula rede de 1,6 Mb/s e CPU 4× mais lenta em seis páginas. Teste também o fluxo real em aparelhos Android/iOS antes de mudanças que envolvam câmera e impressão.

## Contribua

Relatos de uso por iniciantes e professores, melhorias de acessibilidade e testes em celulares são bem-vindos. Consulte [CONTRIBUTING.md](CONTRIBUTING.md) e abra uma issue descrevendo o problema e como reproduzi-lo, sem enviar dados pessoais.

Código sob [MIT](LICENSE). Materiais sob [CC BY 4.0](CONTEUDO.md). Marca e logotipo reservados.

[Instagram](https://www.instagram.com/didatica.ia/) · [YouTube](https://www.youtube.com/@iadidatica_canal)

### Uso responsável da IA

- [Escudo de Prompt](https://iadidatica.app/ferramentas/escudo/) substitui padrões de dados brasileiros por marcadores temporários. Revise a saída antes de copiar. A detecção é parcial e não garante anonimização.
- [Modo Socrático](https://iadidatica.app/ferramentas/socratico/) prepara um pedido de tutoria para usar no assistente de sua escolha.
- [Recibo de Transparência](https://iadidatica.app/ferramentas/recibo/) organiza uma declaração pessoal editável para copiar ou imprimir em PDF.

As três ferramentas processam o conteúdo no navegador. Veja [como contribuir e testar](CONTRIBUTING.md).
