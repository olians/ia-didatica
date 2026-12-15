const atividades = [
  {
    "id": "estudo",
    "category": "Estudos",
    "title": "Entender um assunto",
    "template": "Explique [assunto] para uma pessoa iniciante. Comece com uma analogia do cotidiano, dê dois exemplos e termine com três perguntas para verificar se entendi. Não invente informações.",
    "examples": [
      "como funciona o Pix"
    ],
    "why": "Uma analogia aproxima o tema de algo familiar. Peça também o ponto em que a comparação deixa de funcionar.",
    "check": "Tente explicar com suas palavras e confira os termos em uma fonte de referência.",
    "next": "Onde essa analogia pode me confundir?",
    "tags": "explicar aprender aula Aprenda um assunto difícil"
  },
  {
    "id": "email",
    "category": "Trabalho",
    "title": "Escrever um e-mail",
    "template": "Escreva um e-mail para [destinatário] sobre [assunto]. Objetivo: [objetivo]. Use um tom cordial, direto e profissional. Não invente dados.",
    "examples": [
      "equipe de produção",
      "mudança de horário",
      "confirmar se todos podem chegar às 9h"
    ],
    "why": "Dizer qual resposta você espera ajuda a fechar a mensagem com um pedido claro.",
    "check": "Confira nomes, horário e se o texto inventou algum compromisso.",
    "next": "Reduza a mensagem a quatro linhas e sugira um assunto curto.",
    "tags": "email mensagem profissional Escreva um e-mail profissional"
  },
  {
    "id": "reels",
    "category": "Criatividade",
    "title": "Criar um roteiro de Reel",
    "template": "Crie um roteiro de vídeo vertical de 30 segundos sobre [tema] para [público]. Inclua gancho, desenvolvimento, conclusão e sugestões visuais.",
    "examples": [
      "como tirar fotos melhores com o celular",
      "donos de pequenos negócios"
    ],
    "why": "Definir o público muda os exemplos e o vocabulário da narração.",
    "check": "Leia em voz alta com cronômetro e veja se consegue gravar cada cena.",
    "next": "Separe em tempo, narração, texto na tela e imagem. Use apenas cenas graváveis com um celular.",
    "tags": "instagram reels vídeo edição tiktok Planeje um Reels"
  },
  {
    "id": "rotina",
    "category": "Dia a dia",
    "title": "Organizar a semana",
    "template": "Ajude-me a organizar minha semana considerando [prioridades], [compromissos] e [tempo disponível]. Crie um plano flexível com pausas.",
    "examples": [
      "estudar inglês e caminhar",
      "trabalho das 8h às 17h nos dias úteis",
      "40 minutos por noite"
    ],
    "why": "O tempo disponível impede que a lista de desejos vire uma agenda impossível.",
    "check": "Some os minutos e procure conflitos de horário.",
    "next": "Reorganize a semana deixando a quarta livre, sem aumentar o tempo diário.",
    "tags": "agenda rotina produtividade Organize sua semana"
  },
  {
    "id": "quiz",
    "category": "Estudos",
    "title": "Treinar com perguntas",
    "template": "Seja meu tutor de [tema]. Faça uma pergunta por vez, aguarde minha resposta, explique os acertos e erros e ajuste a dificuldade.",
    "examples": [
      "fotossíntese"
    ],
    "why": "Uma pergunta por vez dá espaço para você raciocinar antes de ver a resposta.",
    "check": "Confira a explicação no material de estudo e refaça as questões que errou.",
    "next": "Faça outra pergunta sobre meu último erro, com um exemplo diferente.",
    "tags": "quiz prova concurso estudar Teste seus conhecimentos"
  },
  {
    "id": "ideias",
    "category": "Criatividade",
    "title": "Encontrar ideias de conteúdo",
    "template": "Gere dez ideias de conteúdo sobre [tema] para [público]. Para cada uma, sugira um título, um formato e um diferencial.",
    "examples": [
      "receitas com sobras",
      "famílias com pouco tempo"
    ],
    "why": "Definir um público dá um critério para escolher as ideias.",
    "check": "Descarte ideias repetidas e confira se o diferencial aparece no exemplo.",
    "next": "Escolha três ideias que eu consiga gravar na mesma cozinha em uma tarde.",
    "tags": "instagram criatividade posts Encontre ideias originais"
  },
  {
    "id": "resumo",
    "category": "Trabalho",
    "title": "Resumir um texto",
    "template": "Resuma [texto] em até cinco pontos. Separe fatos, dúvidas e ações sugeridas. Não acrescente informações externas.",
    "examples": [
      "A oficina será na sexta. A sala ainda depende de confirmação. Júlia vai enviar os convites."
    ],
    "why": "Separar fatos de pendências ajuda a preservar dúvidas do original.",
    "check": "Compare cada item com uma passagem do texto. A sala continua em aberto?",
    "next": "Mostre o trecho original que sustenta cada ponto.",
    "tags": "resumo reunião ata pdf Resuma um texto"
  },
  {
    "id": "compras",
    "category": "Dia a dia",
    "title": "Comparar compras",
    "template": "Compare [opções] considerando [orçamento], [necessidades] e [critérios]. Sinalize informações que precisam de confirmação.",
    "examples": [
      "mochila A de 20 L por R$ 120 e B de 25 L por R$ 160",
      "R$ 170",
      "levar um notebook de 15 polegadas",
      "espaço e proteção"
    ],
    "why": "Separar requisitos de preferências ajuda a eliminar opções incompatíveis.",
    "check": "Confira medidas e preço na loja. A capacidade em litros não garante que o notebook caiba.",
    "next": "Liste as perguntas que ainda preciso fazer ao vendedor.",
    "tags": "preço produtos comprar Compare opções de compra"
  },
  {
    "id": "prompt",
    "category": "Primeiros passos",
    "title": "Melhorar meu prompt",
    "template": "Revise meu prompt: [prompt]. Identifique ambiguidades, contexto ausente e restrições necessárias. Sugira uma versão melhorada.",
    "examples": [
      "Me ajude a estudar inglês"
    ],
    "why": "Revisar um pedido vago revela quais detalhes mudam a resposta.",
    "check": "Veja se a revisão presumiu seu nível, objetivo ou tempo disponível.",
    "next": "Faça três perguntas antes de reescrever meu pedido. Aguarde minhas respostas.",
    "tags": "início iniciante perguntas Melhore seu próprio prompt"
  },
  {
    "id": "verificar",
    "category": "Primeiros passos",
    "title": "Conferir uma resposta da IA",
    "template": "Analise [texto]. Separe fatos verificáveis, opiniões e suposições. Indique o que deve ser conferido em fontes confiáveis.",
    "examples": [
      "A biblioteca abre aos domingos e é a melhor da cidade."
    ],
    "why": "Separar opinião de fato mostra o que pode ser verificado. A análise da IA é apenas o começo.",
    "check": "Consulte a fonte original e confira a data. Neste exemplo, procure o horário oficial da biblioteca.",
    "next": "Para cada afirmação, indique que tipo de fonte devo consultar e o que procurar nela.",
    "tags": "verificar mentira alucinação fontes checagem Confira uma resposta da IA"
  },
  {
    "id": "entrevista",
    "category": "Trabalho",
    "title": "Simular uma entrevista",
    "template": "Simule uma entrevista para [cargo]. Faça uma pergunta de cada vez, espere minha resposta e dê feedback objetivo.",
    "examples": [
      "editor de vídeo júnior"
    ],
    "why": "O cargo orienta as perguntas e a pausa permite ensaiar de verdade.",
    "check": "Use experiências reais e confira se o feedback considera o que você disse.",
    "next": "Ajude a organizar minha resposta em situação, ação e resultado sem criar experiências.",
    "tags": "emprego vaga currículo Prepare-se para uma entrevista"
  },
  {
    "id": "receita",
    "category": "Dia a dia",
    "title": "Planejar refeições",
    "template": "Sugira refeições com [ingredientes], para [número de pessoas], respeitando [restrições alimentares] e [tempo disponível]. Indique quando verificar rótulos.",
    "examples": [
      "arroz, ovos e cenoura",
      "4",
      "sem leite",
      "30 minutos"
    ],
    "why": "Informar porções e tempo ajuda a ajustar o preparo à sua rotina.",
    "check": "Revise ingredientes, quantidades e rótulos antes de cozinhar.",
    "next": "Monte uma sequência de preparo para usar uma só panela.",
    "tags": "receita comida almoço cardápio Planeje refeições simples"
  },
  {
    "id": "aula",
    "title": "Planejar uma aula",
    "category": "Professores",
    "examples": [
      "frações no 5º ano"
    ],
    "template": "Monte uma aula de 45 minutos sobre [tema e turma]. Divida o tempo entre uma pergunta inicial, demonstração com objetos da sala, prática em duplas e avaliação de saída.",
    "why": "Uma divisão de tempo ajuda a reservar espaço para avaliação.",
    "check": "Some os minutos e teste a atividade com os materiais disponíveis.",
    "next": "Como reduzir a aula para 30 minutos?",
    "tags": "Professores frações no 5º ano"
  },
  {
    "id": "rubrica",
    "title": "Criar critérios de avaliação",
    "category": "Professores",
    "examples": [
      "apresentação sobre o ciclo da água"
    ],
    "template": "Para avaliar [trabalho], monte uma tabela com três critérios observáveis e três níveis de desempenho. Exemplifique cada nível sem rotular o estudante.",
    "why": "Critérios visíveis tornam a devolutiva mais clara.",
    "check": "Veja se dois avaliadores conseguiriam identificar a mesma evidência.",
    "next": "Reescreva os critérios para a turma usar em autoavaliação.",
    "tags": "Professores apresentação sobre o ciclo da água"
  },
  {
    "id": "adaptar",
    "title": "Adaptar uma atividade",
    "category": "Professores",
    "examples": [
      "interpretar uma notícia no 7º ano"
    ],
    "template": "Proponha três maneiras de trabalhar [objetivo] com leitura guiada, apoio visual e produção independente. Preserve a habilidade avaliada e inclua uma instrução por etapa.",
    "why": "A turma pode chegar ao mesmo objetivo por caminhos diferentes.",
    "check": "Confira se a adaptação mantém o desafio central.",
    "next": "Crie uma versão para trabalhar sem internet.",
    "tags": "Professores interpretar uma notícia no 7º ano"
  },
  {
    "id": "debate",
    "title": "Mediar um debate",
    "category": "Professores",
    "examples": [
      "uso do celular na escola"
    ],
    "template": "Organize um debate de 20 minutos sobre [tema]. Distribua papéis, proponha regras de escuta e perguntas que distingam opinião de evidência. Evite inventar estatísticas.",
    "why": "Papéis claros favorecem a participação.",
    "check": "Revise a neutralidade das perguntas e o tempo de fala.",
    "next": "Sugira uma síntese individual em três linhas.",
    "tags": "Professores uso do celular na escola"
  },
  {
    "id": "experimento",
    "title": "Investigar em sala",
    "category": "Professores",
    "examples": [
      "sombras ao longo do dia"
    ],
    "template": "Planeje uma investigação escolar sobre [fenômeno] usando observação segura, hipótese e tabela de registros. Indique o que manter constante e como interpretar diferenças.",
    "why": "Uma tabela ajuda a separar previsão de observação.",
    "check": "Confira segurança, materiais e se a hipótese pode ser testada.",
    "next": "O que poderia confundir os resultados?",
    "tags": "Professores sombras ao longo do dia"
  },
  {
    "id": "saida",
    "title": "Preparar um bilhete de saída",
    "category": "Professores",
    "examples": [
      "diferença entre fato e opinião"
    ],
    "template": "Crie três perguntas de saída sobre [conteúdo], uma de lembrança, uma de aplicação e uma de dúvida aberta. Separe o gabarito comentado para o professor.",
    "why": "Uma tarefa curta revela onde retomar a explicação.",
    "check": "Resolva cada item e procure respostas alternativas válidas.",
    "next": "Como retomar a dificuldade mais comum em cinco minutos?",
    "tags": "Professores diferença entre fato e opinião"
  },
  {
    "id": "orcamento",
    "title": "Montar um orçamento",
    "category": "Pequenos negócios",
    "examples": [
      "edição de três vídeos curtos"
    ],
    "template": "Para [serviço], crie um orçamento com entregas, etapas, revisões, prazo e campos em branco para preço e validade. Pergunte pelos dados ausentes.",
    "why": "Definir o escopo ajuda a alinhar expectativas.",
    "check": "Verifique se os valores e prazos vieram de você.",
    "next": "Destaque itens que exigem aprovação do cliente.",
    "tags": "Pequenos negócios edição de três vídeos curtos"
  },
  {
    "id": "atendimento",
    "title": "Responder a uma reclamação",
    "category": "Pequenos negócios",
    "examples": [
      "pedido entregue com atraso"
    ],
    "template": "Escreva duas respostas curtas para [situação]. Reconheça o problema, peça apenas o necessário em canal privado e indique o próximo passo sem prometer compensação.",
    "why": "Uma resposta concreta mostra como continuar o atendimento.",
    "check": "Confirme se a solução está ao seu alcance.",
    "next": "Faça uma versão com até 300 caracteres.",
    "tags": "Pequenos negócios pedido entregue com atraso"
  },
  {
    "id": "catalogo",
    "title": "Descrever um produto",
    "category": "Pequenos negócios",
    "examples": [
      "caderno A5 de 80 folhas pautadas"
    ],
    "template": "Crie título, três benefícios e descrição de até 60 palavras para [produto e detalhes]. Use só características informadas e liste dúvidas para o vendedor.",
    "why": "Uma ficha objetiva ajuda quem compara produtos.",
    "check": "Compare cada afirmação com o produto real.",
    "next": "Faça uma versão para catálogo no WhatsApp.",
    "tags": "Pequenos negócios caderno A5 de 80 folhas pautadas"
  },
  {
    "id": "estoque",
    "title": "Organizar o estoque",
    "category": "Pequenos negócios",
    "examples": [
      "papelaria de bairro"
    ],
    "template": "Desenhe uma planilha de estoque para [tipo de negócio]. Inclua entradas, saídas, saldo e um exemplo fictício de duas movimentações. Explique como detectar divergências.",
    "why": "Um registro simples permite conferir o saldo.",
    "check": "Refaça a conta do exemplo e compare com a contagem física.",
    "next": "Inclua uma rotina de revisão semanal.",
    "tags": "Pequenos negócios papelaria de bairro"
  },
  {
    "id": "campanha",
    "title": "Planejar uma campanha local",
    "category": "Pequenos negócios",
    "examples": [
      "padaria lançando pão integral"
    ],
    "template": "Planeje três publicações de baixo custo para [negócio e objetivo]. Para cada uma, indique foto, texto curto, convite e forma de medir retorno. Não invente ofertas.",
    "why": "Um objetivo comum liga as publicações.",
    "check": "Verifique preços, disponibilidade e autorizações de imagem.",
    "next": "Adapte a ideia para uma única tarde de gravação.",
    "tags": "Pequenos negócios padaria lançando pão integral"
  },
  {
    "id": "aviso",
    "title": "Escrever um aviso público",
    "category": "Serviço público",
    "examples": [
      "biblioteca fechada na sexta para manutenção"
    ],
    "template": "Transforme [informação pública] em um aviso acessível. Comece pelo impacto ao cidadão. Liste o que muda e o que falta confirmar. Não invente datas, endereços ou canais.",
    "why": "Um aviso claro permite que a pessoa se programe.",
    "check": "Compare data, local e serviço com o comunicado oficial.",
    "next": "Prepare uma versão de rádio de 20 segundos.",
    "tags": "Serviço público biblioteca fechada na sexta para manutenção"
  },
  {
    "id": "servico",
    "title": "Explicar um serviço",
    "category": "Serviço público",
    "examples": [
      "empréstimo de livros com documento e cadastro presencial"
    ],
    "template": "Converta [regras publicadas] em um passo a passo para o cidadão. Separe documentos, etapas e dúvidas pendentes. Use somente o material fornecido.",
    "why": "Separar pré-requisitos evita deslocamentos desnecessários.",
    "check": "Confira os requisitos na página oficial atualizada.",
    "next": "Quais perguntas ainda exigem resposta do órgão?",
    "tags": "Serviço público empréstimo de livros com documento e cadastro presencial"
  },
  {
    "id": "ata",
    "title": "Revisar uma ata",
    "category": "Serviço público",
    "examples": [
      "o grupo decidiu revisar o calendário e não definiu prazo"
    ],
    "template": "Extraia de [trecho anonimizado] decisões, propostas e pendências em colunas separadas. Cite o trecho que sustenta cada item. Marque responsáveis ausentes como indefinidos.",
    "why": "Decisões precisam de registro verificável.",
    "check": "Confronte cada linha com a ata aprovada.",
    "next": "Quais itens podem ter sido confundidos com decisões?",
    "tags": "Serviço público o grupo decidiu revisar o calendário e não definiu prazo"
  },
  {
    "id": "acessibilidade",
    "title": "Descrever uma imagem pública",
    "category": "Serviço público",
    "examples": [
      "foto de uma rampa ao lado da entrada principal"
    ],
    "template": "Crie texto alternativo conciso para [descrição da imagem]. Priorize o que ajuda a compreender a publicação. Evite inferir identidades ou condições pessoais.",
    "why": "A descrição leva informação visual a quem usa leitor de tela.",
    "check": "Compare o texto com a imagem e o contexto da publicação.",
    "next": "Reduza a descrição a uma frase.",
    "tags": "Serviço público foto de uma rampa ao lado da entrada principal"
  },
  {
    "id": "consulta",
    "title": "Organizar uma consulta pública",
    "category": "Serviço público",
    "examples": [
      "horários de funcionamento da biblioteca"
    ],
    "template": "Crie cinco perguntas neutras para ouvir moradores sobre [tema]. Inclua uma questão aberta e opções que contemplem quem ainda não usa o serviço. Evite dados pessoais.",
    "why": "Perguntas neutras permitem ouvir opiniões diferentes.",
    "check": "Procure perguntas que induzam respostas ou juntem dois temas.",
    "next": "Sugira como resumir as respostas sem identificar participantes.",
    "tags": "Serviço público horários de funcionamento da biblioteca"
  },
  {
    "id": "revisao",
    "title": "Organizar revisões",
    "category": "Estudantes",
    "examples": [
      "geografia, dez dias até a prova"
    ],
    "template": "Faça um calendário de revisão para [matéria e prazo], com blocos de 20 minutos, recordação sem consulta e retomada dos erros. Reserve um dia de folga.",
    "why": "Relembrar sem consultar mostra o que precisa de prática.",
    "check": "Verifique se todos os temas da prova aparecem.",
    "next": "Redistribua o plano caso eu perca um dia.",
    "tags": "Estudantes geografia, dez dias até a prova"
  },
  {
    "id": "cartoes",
    "title": "Criar cartões de estudo",
    "category": "Estudantes",
    "examples": [
      "a fotossíntese utiliza luz, água e gás carbônico"
    ],
    "template": "Transforme [anotações] em cartões com uma ideia por pergunta e respostas no verso. Marque lacunas sem completar com informações externas.",
    "why": "Perguntas curtas facilitam a revisão.",
    "check": "Confira os versos nas anotações e no livro.",
    "next": "Misture os cartões e pergunte um de cada vez.",
    "tags": "Estudantes a fotossíntese utiliza luz, água e gás carbônico"
  },
  {
    "id": "redacao",
    "title": "Revisar um parágrafo",
    "category": "Estudantes",
    "examples": [
      "A leitura ajuda a aprender porque ensina muitas coisas."
    ],
    "template": "Analise [parágrafo] quanto a clareza, argumento e exemplo. Faça três perguntas para eu mesmo revisar. Preserve minha autoria e aguarde minha versão.",
    "why": "Perguntas de revisão ajudam a perceber argumentos vagos.",
    "check": "Veja se o texto final mantém sua intenção e voz.",
    "next": "Compare minhas versões e identifique a melhoria mais concreta.",
    "tags": "Estudantes A leitura ajuda a aprender porque ensina muitas coisas."
  },
  {
    "id": "matematica",
    "title": "Aprender com um erro",
    "category": "Estudantes",
    "examples": [
      "20% de 80, respondi 20"
    ],
    "template": "Examine [problema e tentativa]. Mostre a primeira etapa que preciso rever, dê uma pista e aguarde minha tentativa antes de resolver.",
    "why": "Localizar o primeiro erro permite praticar a etapa certa.",
    "check": "Teste a solução por outro método e confira a unidade.",
    "next": "Crie outro problema com a mesma dificuldade.",
    "tags": "Estudantes 20% de 80, respondi 20"
  },
  {
    "id": "ingles",
    "title": "Praticar inglês em diálogo",
    "category": "Estudantes",
    "examples": [
      "pedir informações na rodoviária"
    ],
    "template": "Simule em inglês iniciante a situação [contexto]. Escreva uma fala por vez, aguarde minha resposta e corrija um erro com explicação em português.",
    "why": "Turnos curtos deixam espaço para você responder.",
    "check": "Confira o significado das expressões em um dicionário.",
    "next": "Repita a situação com uma pequena mudança.",
    "tags": "Estudantes pedir informações na rodoviária"
  },
  {
    "id": "fontes",
    "title": "Comparar duas fontes",
    "category": "Estudantes",
    "examples": [
      "A diz que o evento começa às 9h e B anuncia abertura às 8h"
    ],
    "template": "Compare [dois trechos identificados]. Liste convergências, diferenças e o que verificar no original. Cite palavras exatas e não escolha uma versão sem evidência.",
    "why": "Duas fontes podem usar definições diferentes.",
    "check": "Verifique datas, contexto e se as fontes são independentes.",
    "next": "Formule uma pergunta que resolva a divergência.",
    "tags": "Estudantes A diz que o evento começa às 9h e B anuncia abertura às 8h"
  },
  {
    "id": "planos",
    "title": "Fazer uma lista de planos",
    "category": "Criadores",
    "examples": [
      "bastidores de uma feira de artesanato"
    ],
    "template": "Para [vídeo], crie uma lista de seis planos com enquadramento, ação, áudio ambiente e duração. Agrupe por local de gravação.",
    "why": "Agrupar planos reduz deslocamentos na produção.",
    "check": "Confira se as cenas cobrem a história e se há autorizações.",
    "next": "Quais três planos são indispensáveis?",
    "tags": "Criadores bastidores de uma feira de artesanato"
  },
  {
    "id": "legendas",
    "title": "Editar legendas para celular",
    "category": "Criadores",
    "examples": [
      "Hoje vamos aprender a criar uma horta em uma varanda pequena."
    ],
    "template": "Quebre [transcrição] em legendas de até duas linhas com no máximo 35 caracteres por linha. Preserve as palavras e sinalize trechos ambíguos.",
    "why": "Quebras naturais ajudam a acompanhar a fala.",
    "check": "Compare com o áudio e confira a leitura no celular.",
    "next": "Marque onde uma pausa melhoraria a leitura.",
    "tags": "Criadores Hoje vamos aprender a criar uma horta em uma varanda pequena."
  },
  {
    "id": "gancho",
    "title": "Criar uma abertura de vídeo",
    "category": "Criadores",
    "examples": [
      "ensinar a cobrir dados em um print"
    ],
    "template": "Proponha três aberturas de até cinco segundos para [objetivo]. Combine fala e imagem, sem prometer resultados que o vídeo não entrega.",
    "why": "A primeira cena pode mostrar a utilidade da dica.",
    "check": "Leia em voz alta e cronometre cada opção.",
    "next": "Adapte uma abertura para funcionar sem som.",
    "tags": "Criadores ensinar a cobrir dados em um print"
  },
  {
    "id": "entrevistar",
    "title": "Preparar perguntas de entrevista",
    "category": "Criadores",
    "examples": [
      "artesã que ensina cerâmica"
    ],
    "template": "Crie seis perguntas abertas para entrevistar [perfil e tema]. Comece com uma lembrança concreta, explore o processo e termine com uma dica prática.",
    "why": "Uma sequência de perguntas ajuda a construir a narrativa.",
    "check": "Retire pressupostos e confirme os fatos com a pessoa.",
    "next": "Sugira duas perguntas de aprofundamento.",
    "tags": "Criadores artesã que ensina cerâmica"
  },
  {
    "id": "narracao",
    "title": "Ajustar uma narração",
    "category": "Criadores",
    "examples": [
      "apresentar o museu do bairro em 15 segundos"
    ],
    "template": "Escreva uma locução para [objetivo e tempo]. Estime a duração a 130 palavras por minuto, reserve pausas e destaque fatos a confirmar.",
    "why": "Uma primeira estimativa ajuda a planejar a montagem.",
    "check": "Grave uma leitura e compare a duração real.",
    "next": "Corte 20% das palavras preservando a mensagem.",
    "tags": "Criadores apresentar o museu do bairro em 15 segundos"
  },
  {
    "id": "publicacao",
    "title": "Reaproveitar um conteúdo",
    "category": "Criadores",
    "examples": [
      "tutorial sobre iluminação com luz de janela"
    ],
    "template": "Transforme [conteúdo] em carrossel de quatro telas, roteiro vertical curto e legenda. Mantenha a mesma dica central, adaptando a linguagem a cada formato.",
    "why": "Cada canal pede um ritmo de leitura diferente.",
    "check": "Confira se as três versões mantêm os fatos originais.",
    "next": "Monte uma lista de imagens que posso usar nos três formatos.",
    "tags": "Criadores tutorial sobre iluminação com luz de janela"
  }
];
