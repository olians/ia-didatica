'use strict';
(() => {
  const clean = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const toolsIndex = [
    ['Dida — A Cidade que Aprende','/dida/','estudar jogo 3d missões crianças professor prompts robô reciclagem fontes aprendizado de máquina contexto privacidade autoria'],
    ['Laboratório de IA','/laboratorio/','estudar tokens temperatura contexto trilha diagnóstico avaliação competencias mapa aprender por onde começar dida'],
    ["Escudo de Prompt", "/ferramentas/escudo/", "Documentos cpf cnpj telefone email privacidade anonimizar Oculte dados pessoais no navegador antes de copiar um pedido para a IA."],
    ["Modo Socrático", "/ferramentas/socratico/", "Estudar tutor estudar socratico aprender Monte um pedido para estudar com pistas e perguntas, uma etapa por vez."],
    ["Recibo de Transparência", "/ferramentas/recibo/", "Criar declaracao uso etica autoria transparencia pdf Registre como usou IA em um trabalho e o que conferiu por conta própria."],

    ["Gerador de Caça-Palavras", "/ferramentas/caca-palavras/", "criar professor escola pdf caça palavras jogo atividade imprimir gabarito alfabetização crie grades com suas e baixe o separado."],
    ["Diploma em Massa", "/ferramentas/diploma-em-massa/", "criar professor escola pdf diplomas certificados turma formatura alunos premiacao imprimir cole a lista da e gere um diploma por aluno."],
    ["Caligrafia Mágica", "/ferramentas/caligrafia-magica/", "criar professor escola pdf alfabetização escrita pontilhado cursiva bastão nome atividade letras nomes imprimir monte folhas com nomes, pontilhadas e linhas de treino."],
    ["Limpa Xerox", "/ferramentas/limpa-xerox/", "documentos foto atividade professor limpar sombra impressão imprimir digitalizar scanner tinta tirar pdf remover sombras folha papel clarear clareie a de uma e baixe em a4."],
    ["Corrige Fácil", "/ferramentas/corrige-facil/", "estudar corrigir provas professores gabarito notas avaliações correção cartão foto professor dar nota avaliar teste cartao prova imprima o e confira as respostas por foto."],
    ["Estúdio de Reels", "/estudio/", "criar video roteiro cenas instagram narracao vídeo narração monte o do seu cena por cena."],
    ["Cobrir dados", "/ferramentas/cobrir-dados/", "documentos ocultar borrar cpf privacidade imagem captura tela esconder dados pessoais print apagar censurar esconda antes de enviar um print."],
    ["Fotos em PDF", "/ferramentas/fotos-em-pdf/", "documentos juntar converter jpg imagens celular unir transformar foto fotos pdf digitalizar png organize e anotações em um arquivo."],
    ["Conferir respostas da IA", "/conferir/", "estudar chatgpt erros fatos fontes verificar quiz compare afirmações com a fonte ou treine um exemplo."],
    ["Quanto rende?", "/ferramentas/quanto-rende/", "calcular receita comida pessoas festa porções calcule e quantidades."],
    ["Derrote o Chefe", "/ferramentas/derrote-o-chefe/", "estudar tempo cronometro procrastinacao timer foco procrastinação comece uma tarefa com um sprint de foco."],
    ["Quanto Custa em Vida?", "/ferramentas/quanto-custa-em-vida/", "calcular dinheiro salario renda horas preco preço salário comprar veja o de uma compra em trabalho."],
  ];
  const ignored = new Set(['a','o','de','do','da','em','na','no','para','uma','um','com']);
  function search(value,index) {
    const q = clean(value);
    const terms = q.split(' ').map(t=>t==='professores'?'professor':t).filter(t=>t && !ignored.has(t));
    if (!terms.length) return index===toolsIndex ? index : [];
    function priority([title,path]) {
      if (path==='/ferramentas/fotos-em-pdf/' && terms.includes('pdf')
          && terms.some(t=>['foto','fotos','imagem','imagens'].includes(t))) return 3;
      if (clean(title)===q) return 2;
      return Number(terms.every(t=>clean(title).includes(t)));
    }
    return index.filter(([title,,tags])=>terms.every(t=>clean(title+' '+tags).includes(t)))
      .sort((a,b)=>priority(b)-priority(a));
  }
  const finder = document.querySelector('#finder');
  if (finder) {
    const input = finder.querySelector('input');
    const restore = finder.querySelector('#restore');
    const buttons = [...finder.querySelectorAll('[aria-pressed]')];
    const tools = [...document.querySelectorAll('#tools a')];
    const dida = new Image(68,72);
    dida.src='/site/assets/dida.svg'; dida.alt='';
    finder.querySelector('#count').before(dida);
    function filter(selected) {
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button === selected)));
      const results = search(input.value,toolsIndex);
      const ranks = new Map(results.map((item,i)=>[item[1],i]));
      let count = 0;
      for (const tool of tools) {
        tool.hidden = (selected !== buttons[0] && tool.dataset.group !== selected.textContent)
          || !ranks.has(tool.pathname);
        if (!tool.hidden) count++;
      }
      // Preserve keyboard order when the most relevant tool changes.
      for (const tool of [...tools].sort((a,b)=>(ranks.get(a.pathname)??Infinity)-(ranks.get(b.pathname)??Infinity))) {
        tool.parentNode.append(tool);
      }
      finder.querySelector('#count').textContent = count === 0 ? 'Nenhuma ferramenta encontrada. Experimente outra palavra.'
        : count === 1 ? '1 ferramenta encontrada' : count + ' ferramentas encontradas';
      dida.hidden=count>0;
      restore.hidden = selected === buttons[0] && !input.value;
    }
    buttons.forEach(button => button.onclick = () => filter(button));
    input.oninput = () => filter(finder.querySelector('[aria-pressed=true]'));
    restore.onclick = () => {
      input.value = '';
      filter(buttons[0]);
      input.focus();
    };
    filter(buttons[0]);
    finder.hidden = false;
    return;
  }
  const missing = document.getElementById('find');
  const input = missing || document.getElementById('search');
  const output = document.getElementById('matches');
  if (!input || !output) return;
  const entries = [
    ...toolsIndex,
    ['Área do professor','/professores/','professores aula escola imprimir'],
    ['Radar de IA','/noticias/','notícias novidades'],
    ['Desafio de 7 dias','/desafio/','aprender curso'],
    ['Biblioteca de prompts','/prompts/','atividades modelos']
  ];
  if (missing && typeof atividades !== 'undefined') {
    for (const a of atividades) entries.push([a.title,'/prompts/'+a.id+'/',a.tags+' '+a.category]);
  }
  function show() {
    output.textContent='';
    const q = clean(input.value);
    if (!q || (!missing && (document.getElementById('saved').getAttribute('aria-pressed') === 'true'
        || document.getElementById('topicFilter').value !== 'Todos'))) return;
    const results = search(q,entries);
    if (!results.length) {
      if (missing) output.textContent = 'Nenhum resultado. Tente “prova”, “xerox” ou “roteiro”.';
      return;
    }
    output.textContent = missing ? 'Resultados' : 'Ferramentas e páginas';
    const extra = document.createElement("details");
    if (results.length > 5) {
      const summary = document.createElement("summary");
      summary.textContent = "Ver mais resultados (" + (results.length - 5) + ")";
      extra.append(summary);
    }
    for (const [i,[title,path]] of results.entries()) {
      const link = document.createElement('a');
      link.href = path;
      link.textContent = title;
      (i < 5 ? output : extra).append(link);
    }
    if (results.length > 5) output.append(extra);
  }
  if (missing) {
    input.addEventListener('input',show);
    show();
  } else {
    window.iaSearch = show;
  }
})();
