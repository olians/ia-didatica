# IA Didática

**IA Didática is a free, open-source platform for learning AI in Brazilian Portuguese.** Students, teachers, and first-time users can practice writing prompts, test how a classifier learns from examples, and check AI-generated claims against sources. The activities run in the browser without an account, an API key, or analytics.

[**Play Dida (beta)**](https://iadidatica.app/dida/) · [Explore 40 prompts](https://iadidatica.app/prompts/) · [Browse the teaching materials](https://iadidatica.app/professores/)

## Em português

[**Abrir a plataforma**](https://iadidatica.app/) · [Contribuir](CONTRIBUTING.md) · [Sugerir uma atividade](https://github.com/olians/ia-didatica/issues/new/choose)

Aprenda a usar inteligência artificial na prática, em português brasileiro. O IA Didática é um projeto educacional open source que oferece **40 prompts em dez categorias e 17 recursos no catálogo**, sem cadastro ou chave de API. Foi pensado para iniciantes, professores, estudantes, criadores e quem quer resolver tarefas do dia a dia.

## [Jogue Dida — A Cidade que Aprende](https://iadidatica.app/dida/) · beta

Em seis missões, você monta um pedido, treina um classificador por exemplos, confere fontes fictícias, organiza instruções na janela de contexto, seleciona dados pertinentes e revisa um jornal. As três primeiras missões liberam o Bairro do Amanhã; a prática livre abre qualquer atividade. O jogo roda no navegador, com controles de toque e teclado e um modo leve para aparelhos sem WebGL.

**Para experimentar o aprendizado de máquina**, escolha Inventor → Reciclagem. Marque a lata como papel e classifique os outros exemplos corretamente. Observe o resultado para a colher. Troque o rótulo da lata e compare a nova previsão. O classificador usa rigidez e brilho simulados, sem reconhecimento de imagens ou API externa.

- [Código e limites do protótipo](dida/README.md) · [Dados e classificador](dida/missions.js) · [Interação](dida/game.js) · [Cenário 3D](dida/world.js) · [Teste de regressão](tests/dida_smoke.py)
- [Atividade para professores](https://iadidatica.app/professores/) · [Relatar um problema](https://github.com/olians/ia-didatica/issues/new/choose)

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

Em [Usar sem internet](https://iadidatica.app/offline/) é possível preparar quatro pacotes de páginas e arquivos estáticos: DIDA (jogo completo), professores (fichas, guia, seis prompts e exercício), documentos (Cobrir dados, Fotos em PDF e Limpa Xerox) e Corrige Fácil. O navegador pode remover os arquivos; confira o estado após atualizações. Não são armazenados documentos de usuários pelo Service Worker. Recursos externos exigem internet.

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
- `site/atividades.js`: dados dos prompts. `site/app.js`: montagem, busca e favoritos. `site/base.js`: navegação e compartilhamento.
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

### Laboratório e desafio

O [Laboratório de IA](https://iadidatica.app/laboratorio/) demonstra segmentação com vocabulário limitado, amostragem com pesos fictícios elevados a 1/T e janela de três mensagens. As simulações não reproduzem um modelo comercial. A trilha combina experiência, objetivo e tempo. O [mapa de competências](https://iadidatica.app/laboratorio/#competencias) conecta seis habilidades a atividades existentes, com avaliação inicial de seis perguntas em memória e recomendações locais; a pontuação não é certificação. Prepare o pacote de professores para acessar o laboratório offline. Algumas atividades vinculadas exigem acesso separado.

O [desafio](https://iadidatica.app/desafio/) preserva as conclusões anteriores pelo número do dia. Textos são opcionais para quem já concluiu a missão. O armazenamento persistente dos registros é optativo. O PDF inclui os textos atuais e o certificado de participação. O backup JSON transfere favoritos e progresso da trilha. O diário do jogo fica separado no navegador. O formato v2 guarda apenas IDs das seis missões por dificuldade; importa o diário v1 sem sobrescrevê-lo.

Para validar localmente, execute tests/etapa3_smoke.py com Playwright, Chromium e PyMuPDF, seguindo a configuração de servidor em CONTRIBUTING.md. A sexta ficha da área de professores propõe uma aplicação de 25 minutos e feedback voluntário sem dados pessoais.
