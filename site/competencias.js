'use strict';
const competencyQuestions = [
    {id:'pedido', title:'Comunicar um pedido', question:'Você quer um roteiro de vídeo. Qual pedido ajuda mais?',
      choices:['Faça um vídeo legal.','Crie um roteiro de 30 segundos para explicar reciclagem a crianças.','Escreva qualquer coisa sobre vídeo.'], correct:1,
      why:'Objetivo, público e formato tornam o pedido mais preciso.', practice:'/prompts/reels/', label:'Montar um roteiro', game:'/dida/#pedido'},
    {id:'modelo', title:'Entender como a IA gera texto', question:'Uma IA escreveu uma resposta com muita certeza. O que isso garante?',
      choices:['Nada sobre a veracidade por si só.','Que ela consultou uma fonte oficial.','Que o resultado é sempre correto.'], correct:0,
      why:'Produzir texto provável não significa verificar os fatos.', practice:'#sorteio', label:'Experimentar a temperatura'},
    {id:'dados', title:'Aprender com exemplos', question:'Um robô aprendeu a reconhecer frutas apenas com maçãs verdes. Qual é um próximo bom passo?',
      choices:['Testar somente as maçãs que ele já viu.','Concluir que ele reconhece todas as frutas.','Adicionar exemplos variados e testar com outros objetos.'], correct:2,
      why:'Variar o treino e testar com exemplos novos ajuda a perceber limites.', practice:'/dida/#reciclagem', label:'Treinar um classificador', game:'/dida/#reciclagem'},
    {id:'fontes', title:'Verificar informações', question:'Um resumo diz que a feira foi cancelada, mas não mostra de onde tirou isso. O que fazer?',
      choices:['Compartilhar se o texto parece convincente.','Consultar um aviso oficial atualizado antes de concluir.','Tratar a falta de fonte como prova de que é mentira.'], correct:1,
      why:'Falta de prova não é contradição; procure evidências antes de decidir.', practice:'/conferir/', label:'Treinar checagem', game:'/dida/#fontes'},
    {id:'privacidade', title:'Proteger dados pessoais', question:'Para pedir ajuda com uma prova corrigida, qual material é mais adequado para enviar a um serviço de IA?',
      choices:['Uma foto com nomes e notas de toda a turma.','Uma lista com telefones e endereços.','Um exemplo fictício sem identificação de alunos.'], correct:2,
      why:'Use dados fictícios ou remova informações identificáveis; revise antes de compartilhar.', practice:'/ferramentas/escudo/', label:'Experimentar o Escudo'},
    {id:'autoria', title:'Usar IA com responsabilidade', question:'A IA ajudou você a organizar um trabalho escolar. Qual é a melhor atitude?',
      choices:['Revisar, assumir responsabilidade e informar o uso conforme as regras da atividade.','Entregar sem ler, pois a IA fez tudo.','Inventar fontes para parecer mais confiável.'], correct:0,
      why:'A pessoa continua responsável pela verificação e pelo uso transparente da IA.', practice:'/ferramentas/recibo/', label:'Preparar uma declaração de uso'}
  ];
function evaluateCompetencies(answers) {
  return competencyQuestions.map(q=>({q,correct:answers.get(q.id)===String(q.correct)}))
    .sort((a,b)=>Number(a.correct)-Number(b.correct));
}
(() => {
  if(typeof document==='undefined') return;
  const root = document.querySelector('#competencias');
  if (!root) return;
  const form = root.querySelector('form');
  const result = root.querySelector('#diagnostico-resultado');
  const questions=competencyQuestions;
  const el = (tag, text) => {const item=document.createElement(tag); if(text) item.textContent=text; return item;};
  const link = (path,text) => {const a=el('a',text); a.href=path; return a;};
  // Respostas só na memória da página. Não usamos storage, URLs ou rede para registrar o diagnóstico.
  questions.forEach((q,i) => {
    const field=el('fieldset'); field.className='competencia-pergunta';
    field.append(el('legend',(i+1)+'. '+q.question));
    [...q.choices,'Ainda não sei'].forEach((choice,j)=>{
      const label=el('label');
      const input=el('input'); input.type='radio'; input.name=q.id; input.value=j; input.required=true;
      label.append(input,document.createTextNode(choice)); field.append(label);
    });
    form.querySelector('#diagnostico-perguntas').append(field);
  });
  form.hidden=false;
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const data=new FormData(form);
    const rows=evaluateCompetencies(data);
    const score=rows.filter(r=>r.correct).length;
    result.querySelector('#diagnostico-total').textContent=score+' de '+questions.length+' respostas esperadas. Este é um ponto de partida, não uma certificação.';
    const list=result.querySelector('#diagnostico-recomendacoes');
    list.replaceChildren(...rows.map(({q,correct})=>{
      const article=el('article'); article.className='competencia-card';
      const status=el('p',correct?'✓ Boa resposta neste exercício':'→ Prioridade de estudo'); status.className=correct?'boa-resposta':'revisar';
      article.append(status,el('h4',q.title),el('p',q.why),link(q.practice,q.label));
      if(q.game && q.game!==q.practice) { const second=link(q.game,'Praticar no DIDA'); second.className='game-link'; article.append(second); }
      return article;
    }));
    result.hidden=false; result.querySelector('h3').focus();
  });
  form.addEventListener('change',()=>{result.hidden=true;});
  root.querySelector('#diagnostico-refazer').addEventListener('click',()=>{
    form.reset(); result.hidden=true; form.querySelector('input').focus();
  });
  // The game stores only mission IDs per difficulty. Show completion separately from the quiz score.
  const progress=root.querySelector('#dida-progresso');
  const refresh=()=>{
    let completed=[0,0,0];
    try {
      const save=JSON.parse(localStorage.getItem('dida-v1')||'null');
      if(Array.isArray(save)&&save.length===3) completed=save.map(list=>Array.isArray(list)?new Set(list.filter(id=>Number.isInteger(id)&&id>=0&&id<3)).size:0);
    } catch {}
    progress.textContent='Diário local do DIDA: '+['Explorador','Inventor','Arquiteto'].map((name,i)=>name+' '+completed[i]+'/3').join(' · ')+'. Missões concluídas não comprovam domínio de uma competência.';
  };
  refresh(); window.addEventListener('pageshow',refresh);
  window.addEventListener('storage',event=>{if(event.key==='dida-v1'||event.key===null) refresh();});
})();
