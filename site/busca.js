'use strict';
(() => {
  const missing = document.getElementById('find');
  const input = missing || document.getElementById('search');
  const output = document.getElementById('matches');
  if (!input || !output) return;
  const clean = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const entries = [
    ['Corrige Fácil','corrige-facil','corrigir correção provas avaliações cartão notas gabarito foto professor'],
    ['Limpa Xerox','limpa-xerox','limpar atividade foto tirar sombra digitalizar imprimir pdf scanner'],
    ['Gerador de Caça-Palavras','caca-palavras','caça palavras jogo atividade escola imprimir pdf'],
    ['Diploma em Massa','diploma-em-massa','diplomas certificados alunos turma imprimir pdf'],
    ['Caligrafia Mágica','caligrafia-magica','letras nomes escrita alfabetização pontilhado imprimir pdf'],
    ['Fotos em PDF','fotos-em-pdf','unir juntar imagens jpg converter documentos'],
    ['Cobrir dados','cobrir-dados','esconder dados pessoais print borrar ocultar'],
    ['Quanto rende?','quanto-rende','comida receita porções festa pessoas'],
    ['Quanto custa em vida?','quanto-custa-em-vida','preço salário horas dinheiro comprar'],
    ['Derrote o Chefe','derrote-o-chefe','foco timer procrastinação estudar tempo'],
    ['Estúdio de Reels','/estudio/','vídeo roteiro narração instagram cenas'],
    ['Conferir resposta','/conferir/','verificar erros fatos chatgpt'],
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
    const terms = q.split(' ').filter(t=>!['de','do','da','em','para','com'].includes(t));
    if (!terms.length) return;
    const results = entries.filter(([title,,tags]) => terms.every(t=>clean(title+' '+tags).includes(t)))
      .sort((a,b)=>Number(clean(b[0]).includes(q))-Number(clean(a[0]).includes(q)));
    if (!results.length) {
      if (missing) output.textContent = 'Nenhum resultado. Tente “prova”, “xerox” ou “roteiro”.';
      return;
    }
    output.textContent = missing ? 'Resultados' : 'Também no site';
    for (const [title,path] of results.slice(0,missing?12:5)) {
      const link = document.createElement('a');
      link.href = path.startsWith('/') ? path : '/ferramentas/'+path+'/';
      link.textContent = title;
      output.append(link);
    }
  }
  input.addEventListener('input',show);
  if (!missing) new MutationObserver(show).observe(document.getElementById('count'),{childList:true});
  show();
})();
