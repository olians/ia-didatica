'use strict';
(() => {
  const id = key => document.getElementById(key);
  function node(tag,text) {
    const el = document.createElement(tag);
    el.textContent = text;
    return el;
  }
  function split() {
    const parts = id('frase').value.match(/livros?|livr|aria|tem|estud|ando|ar|[\s\S]/giu) || [];
    id('pieces').replaceChildren(...parts.map(t=>node('span',t.replace(/\s/g,'·'))));
    id('total').textContent = 'Tokens nesta simulação: '+parts.length;
  }
  id('frase').oninput = split;
  split();
  const words = ['sábado','sexta','domingo'];
  let probabilities;
  function distribution() {
    const t = id('heat').value/10;
    id('temp').textContent = t.toFixed(1).replace('.',',');
    const weights = [6,3,1].map(w=>w**(1/t));
    probabilities = weights.map(w=>w/weights.reduce((a,b)=>a+b));
    id('bars').replaceChildren(...words.map((word,i)=>{
      const row = node('div',word);
      const bar = node('progress','');
      bar.value = probabilities[i];
      bar.setAttribute('aria-label',word);
      row.append(bar, node('span', (bar.value*100).toFixed(1).replace('.',',')+'%'));
      return row;
    }));
    id('answer').textContent = '';
  }
  id('heat').oninput = distribution;
  distribution();
  id('draw').onclick = ()=>{
    const n = Math.random();
    const i = n<probabilities[0]?0:n<probabilities[0]+probabilities[1]?1:2;
    id('answer').textContent = 'A feira será '+words[i]+'. '+(i===1?'Confere com o aviso.':'Contradiz o aviso. A fonte diz sexta.');
  };
  const messages = ['Responda em espanhol.','Vamos falar da feira.','Ela será na sexta.','Faça um convite.','Use uma frase curta.','Inclua o dia.'];
  let count;
  function render(n) {
    count = n;
    id('history').replaceChildren(...messages.slice(0,n).map((m,i)=>{
      const lost = i<n-3;
      const li = node('li',(lost?'Fora da janela · ':'Disponível · ')+m);
      if(lost) li.className='lost';
      return li;
    }));
    id('memory').textContent = n<=3?'Ainda dá para ver o idioma pedido. A janela comporta três mensagens.':'O pedido de idioma saiu da janela. Repita a instrução se for importante.';
    id('add').disabled = n===messages.length;
  }
  id('add').onclick = ()=>render(count+1);
  id('reset').onclick = ()=>render(2);
  render(2);
  const route = id('route');
  document.querySelectorAll('#trilha select').forEach(s=>s.onchange=()=>route.hidden=true);
  id('recommend').onclick = ()=>{
    const [level,goal,time] = ['level','goal','time'].map(k=>Number(id(k).value));
    const start = [['#tokens','Divida uma frase em tokens'],['#sorteio','Teste a temperatura'],['#contexto','Investigue uma instrução perdida']][level];
    const task = [['estudo','Explique um assunto'],['aula','Planeje uma aula'],['email','Prepare um e-mail'],['reels','Escreva um roteiro']][goal];
    const tool = [['/ferramentas/socratico/','Treine com perguntas'],['/professores/#ficha-lab','Teste uma ficha'],['/ferramentas/escudo/','Revise a privacidade'],['/estudio/#novo','Organize as cenas']][goal];
    const steps = [start,['/prompts/'+task[0]+'/',task[1]],tool,['/conferir/','Confira uma afirmação']];
    const minutes = [[2,3],[3,7,5],[5,10,10,5]][time];
    route.querySelector('ol').replaceChildren(...minutes.map((m,i)=>{
      const li=node('li',m+' min · ');
      const a=node('a',steps[i][1]);
      a.href=steps[i][0];
      if(i) { a.target='_blank'; a.rel='noopener noreferrer'; a.textContent+=' ↗'; }
      li.append(a);
      return li;
    }));
    route.hidden=false;
    route.focus();
  };
})();
