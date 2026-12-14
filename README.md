# IA Didática

[**Abrir a plataforma**](https://olians.github.io/ia-didatica/) · [Contribuir](CONTRIBUTING.md) · [Sugerir uma atividade](https://github.com/olians/ia-didatica/issues/new/choose)

Aprenda a escrever pedidos para IA, experimentar variações e conferir as respostas. O site oferece 12 atividades em português brasileiro, em cinco categorias, sem cadastro ou chave de API.

## Experimente em dois minutos

1. Abra [Criar um roteiro de Reel](https://olians.github.io/ia-didatica/site/#atividade/reels) e escolha **Usar exemplo**.
2. Troque o público pelo seu, copie o prompt e cole no assistente de sua preferência.
3. Leia a orientação de revisão e experimente a pergunta seguinte.

Outros caminhos incluem [melhorar um pedido](https://olians.github.io/ia-didatica/site/#atividade/prompt), [praticar com perguntas](https://olians.github.io/ia-didatica/site/#atividade/quiz) e [conferir afirmações](https://olians.github.io/ia-didatica/site/#atividade/verificar).

## Privacidade

O montador combina textos no dispositivo. O site não executa modelos de IA. Os favoritos usam armazenamento local e podem ser removidos pelo coração. Links de atividades contêm apenas o identificador. Ao colar um pedido em outro serviço, valem as práticas desse serviço.

## Desenvolvimento e publicação

Execute `python -m http.server 8000` na raiz e abra http://localhost:8000/. Não há instalação de pacotes.

- O GitHub Pages publica a raiz de main. O index da raiz encaminha para site/ preservando os links com #.
- Para Cloudflare Pages, publique a pasta site sem comando de build. O arquivo _headers se destina a essa hospedagem.
- site/atividades.js reúne os materiais. site/app.js controla busca, montagem e favoritos. site/style.css contém o visual.

## Próximos passos

Priorizar relatos de iniciantes sobre campos confusos e uso no celular. Ampliar as atividades com exemplos enviados pela comunidade. Criar guias de ferramentas conforme surgirem dúvidas recorrentes.

Código sob [MIT](LICENSE). Materiais sob [CC BY 4.0](CONTEUDO.md). Marca e logotipo reservados.
