# Como colaborar

Você pode [relatar uma dificuldade ou sugerir uma atividade](https://github.com/olians/ia-didatica/issues/new/choose) sem editar código. Use situações fictícias e remova dados pessoais de capturas de tela.

## Para propor alterações

Crie uma branch feature/ com um nome curto e envie um pull request para main. Explique o problema, a mudança e o que conseguiu conferir. Use material original ou com direitos compatíveis com as [licenças do projeto](CONTEUDO.md).

## Nova atividade

Em site/atividades.js, copie um objeto existente. Mantenha um id único, minúsculo e estável para preservar links de aulas e vídeos. Use uma categoria existente quando possível.

- title descreve uma tarefa com um verbo. template traz um campo entre colchetes para cada informação necessária.
- examples contém um exemplo por campo na ordem em que aparece, inclusive repetições.
- why explica uma escolha do pedido. check ensina a avaliar a resposta. next traz uma pergunta para continuar.
- tags inclui sinônimos de busca. Use linguagem simples, exemplos brasileiros e dados fictícios.

Para revisar a experiência, abra a atividade pelo link direto, observe o preenchimento dos campos e compare o texto copiado ao esperado. Considere a navegação com teclado e telas estreitas.

### Exemplos e cenários de verificação

Edite `dados/raio-x.json` (um exemplo por ID de atividade, três notas) ou `dados/cenarios.json` (schema em `dados/cenarios.schema.json`). Use apenas casos fictícios, fontes simuladas e explicações que permitam verificar a resposta. Execute `python gerar.py` e `python gerar_cenarios.py`, depois `python verificar_site.py` e `python tests/etapa1_smoke.py` com o site servido localmente e Playwright/Chromium.
