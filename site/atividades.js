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
  }
];
