# Como colaborar

Você pode [relatar uma dificuldade ou sugerir uma atividade](https://github.com/olians/ia-didatica/issues/new/choose) sem editar código. Use situações fictícias e remova dados pessoais de capturas de tela.

## Para propor alterações

Crie uma branch feature/ com um nome curto e envie um pull request para main. Explique o problema, a mudança e o que conseguiu conferir. Use material original ou com direitos compatíveis com as [licenças do projeto](CONTEUDO.md).

## Testar o jogo

Com Playwright e Chromium instalados, sirva o projeto na porta 8765 e execute `python3 tests/dida_smoke.py`. Ao relatar um erro, informe o modo, a missão, o navegador, o que você tentou e o resultado esperado. Evite imagens ou nomes de alunos. As regras de classificação e os dados das missões ficam em `dida/missions.js`, a interação em `dida/game.js` e a cena em `dida/world.js`. Rode também `node tests/etapa4_unit.cjs` e `python3 tests/etapa4_smoke.py` para avaliar o mapa, os atalhos e a compatibilidade com o diário local.

## Nova atividade

Em site/atividades.js, copie um objeto existente. Mantenha um id único, minúsculo e estável para preservar links de aulas e vídeos. Use uma categoria existente quando possível.

- title descreve uma tarefa com um verbo. template traz um campo entre colchetes para cada informação necessária.
- examples contém um exemplo por campo na ordem em que aparece, inclusive repetições.
- why explica uma escolha do pedido. check ensina a avaliar a resposta. next traz uma pergunta para continuar.
- tags inclui sinônimos de busca. Use linguagem simples, exemplos brasileiros e dados fictícios.

Para revisar a experiência, abra a atividade pelo link direto, observe o preenchimento dos campos e compare o texto copiado ao esperado. Considere a navegação com teclado e telas estreitas.

### Exemplos e cenários de verificação

Edite `dados/raio-x.json` (um exemplo por ID de atividade, três notas) ou `dados/cenarios.json` (schema em `dados/cenarios.schema.json`). Use apenas casos fictícios, fontes simuladas e explicações que permitam verificar a resposta. Execute `python gerar.py` e `python gerar_cenarios.py`, depois `python verificar_site.py` e `python tests/etapa1_smoke.py` com o site servido localmente e Playwright/Chromium.

### Ferramentas de uso responsável

O HTML de cada ferramenta fica em ferramentas/{escudo,socratico,recibo}/index.html. O atributo data-mode ativa o comportamento de site/oficina.js. Os estilos compartilhados ficam em site/oficina.css. Mantenha o catálogo, a busca em site/busca.js, os atalhos de site/base.js e o cache de sw.js em sincronia.

1. Use dados fictícios e inclua um caso de teste para cada padrão novo. Teste também repetições, pontuação e possíveis falsos positivos. O Escudo reconhece formatos e não valida identidades.
2. Nunca envie entradas para APIs, parâmetros de URL, logs ou armazenamento persistente. Preencha saídas com textContent ou value. Mantenha a revisão manual e o botão Limpar.
3. Rode `python3 gerar.py` e `python3 verificar_site.py`. Sirva a raiz com `python3 -m http.server 8765 --bind 127.0.0.1`. Em outro terminal com Playwright e Chromium, rode `python3 tests/etapa2_smoke.py`. Configure BROWSER_EXECUTABLE se usar um Chromium externo.
4. No pull request, descreva o problema, os passos para reproduzir e os testes feitos. Confira teclado, foco, zoom e impressão. Não anexe capturas com dados pessoais.

### Contributing in English

Use synthetic examples only. Keep user input on device and out of URLs, logs and persistent storage. Run the generation, validation and browser commands above. Include reproduction steps, keyboard and mobile checks, and privacy considerations in your pull request. Code is MIT, educational content is CC BY 4.0, and branding is reserved.
