# IA Didática

[**Abrir a plataforma**](https://iadidatica.app/) · [Contribuir](CONTRIBUTING.md) · [Sugerir uma atividade](https://github.com/olians/ia-didatica/issues/new/choose)

Aprenda a escrever pedidos para IA, experimentar variações e conferir as respostas. O site oferece 40 atividades em português brasileiro, em dez categorias, sem cadastro ou chave de API.

[Buscar ferramentas](https://iadidatica.app/ferramentas/) · [Imprimir atividades para a turma](https://iadidatica.app/professores/) · [Treinar verificação de respostas](https://iadidatica.app/conferir/#treino)

## Experimente em dois minutos

1. Abra [Criar um roteiro de Reel](https://iadidatica.app/#atividade/reels) e escolha **Usar exemplo**.
2. Troque o público pelo seu, copie o prompt e cole no assistente de sua preferência.
3. Leia a orientação de revisão e experimente a pergunta seguinte.

Outros caminhos incluem [melhorar um pedido](https://iadidatica.app/#atividade/prompt), [praticar com perguntas](https://iadidatica.app/#atividade/quiz) e [conferir afirmações](https://iadidatica.app/#atividade/verificar).

## Privacidade

O montador combina textos no dispositivo. O site não executa modelos de IA. Os favoritos usam armazenamento local e podem ser removidos pelo coração. Links de atividades contêm apenas o identificador. Ao colar um pedido em outro serviço, valem as práticas desse serviço.

## Desenvolvimento e publicação

Execute `python -m http.server 8000` na raiz e abra http://localhost:8000/. Não há instalação de pacotes.

- O GitHub Pages publica a raiz de main. A página principal está em index.html. Os links antigos em site/ redirecionam para a raiz e preservam o identificador da atividade.
- Para Cloudflare Pages, publique a raiz do repositório sem comando de build. O arquivo _headers se destina a essa hospedagem.
- site/atividades.js reúne os materiais. site/app.js controla busca, montagem e favoritos. site/style.css contém o visual.

## Próximos passos

Priorizar relatos de iniciantes sobre campos confusos e uso no celular. Ampliar as atividades com exemplos enviados pela comunidade. Criar guias de ferramentas conforme surgirem dúvidas recorrentes.

Código sob [MIT](LICENSE). Materiais sob [CC BY 4.0](CONTEUDO.md). Marca e logotipo reservados.

## Biblioteca por tema

Ao criar uma atividade em `site/atividades.js`, adicione em `temas.py` o objetivo no infinitivo, uma descrição da tarefa e os IDs de atividades relacionadas. Execute `python -B gerar.py` na raiz e confira o índice em `/prompts/`, os exemplos e o sitemap antes de publicar.
