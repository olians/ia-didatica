'use strict';
(() => {
  const get = id => document.getElementById(id);
  const mode = document.querySelector('.oficina').dataset.mode;
  const form = document.querySelector('.oficina form');
  const result = get('result');
  const originals = new Map();
  function mask(text, manual) {
    const terms = [...new Set(manual.split('\n').map(t=>t.trim()).filter(Boolean))];
    if (terms.length > 100 || manual.length > 4000) throw Error('Use até 100 trechos manuais e 4.000 caracteres nessa lista.');
    const rules = [
      ['EMAIL', /[\p{L}\d._%+-]{1,128}@[\p{L}\d.-]+\.[\p{L}]{2,}/u],
      ['CNPJ', /\b\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}\b/],
      ['CPF', /\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/],
      ['TELEFONE', /(?<!\d)(?:\+?55[ -]?)?(?:\(?\d{2}\)?[ -]?)?\d{4,5}[ -]?\d{4}(?!\d)/],
      ['CEP', /\b\d{5}-\d{3}\b/]
    ];
    if (terms.length) {
      const escaped = terms.sort((a,b)=>b.length-a.length).map(t=>t.replace(/[.*+?^{}$()|[\]\\]/g,'\\$&'));
      rules.push(['TRECHO', new RegExp(escaped.join('|'),'u')]);
    }
    const matcher = new RegExp(rules.map(([,rule])=>'('+rule.source+')').join('|'),'gu');
    const markers = new Map();
    let index = 0;
    return text.replace(matcher,(value,...matches)=>{
      if (!markers.has(value)) {
        const type = rules[matches.findIndex(Boolean)][0];
        let token;
        do { token = '['+type+'_'+(++index)+']'; } while (text.includes(token));
        originals.set(token,value);
        markers.set(value,token);
      }
      return markers.get(value);
    });
  }
  function invalidate() {
    originals.clear();
    get('output').hidden = true;
    result.value = '';
    get('notice').textContent = get('feedback').textContent = '';
    if (mode === 'escudo') {
      get('reply').value = get('restored').textContent = '';
      get('reply').closest('details').open = false;
    }
  }
  form.hidden = false;
  form.oninput = form.onreset = invalidate;
  window.addEventListener('pagehide',()=>form.reset());
  form.onsubmit = event => {
    event.preventDefault();
    invalidate();
    const fields = [...form.querySelectorAll('textarea')];
    const empty = fields.find(f=>f.required && !f.value.trim());
    if (empty) {
      get('notice').textContent = 'Preencha o campo obrigatório.';
      empty.focus();
      return;
    }
    const [a,b,c,d] = fields.map(f=>f.value.trim());
    if (mode === 'escudo') {
      try { result.value = mask(a,b); }
      catch (e) { get('notice').textContent = e.message; return; }
      const checks = [
        ['objetivo',/explique|crie|escreva|resuma|compare|analise|ajude|revise/i],
        ['contexto',/para |sobre |considerando|contexto/i],
        ['formato',/tabela|lista|parágrafo|tópicos|roteiro|email|e-mail/i],
        ['limites',/até |máximo|evite|não |sem /i]
      ];
      const missing = checks.filter(([,pattern])=>!pattern.test(a)).map(([name])=>name);
      get('notice').textContent = 'Dados distintos ocultados: '+originals.size+'. Revise mesmo se o total for zero. '+
        (missing.length?'Clareza por palavras-chave — confira se indicou '+missing.join(', ')+'.':'Há indícios de objetivo, contexto, formato e limites. Confira se estão claros.');
    } else if (mode === 'socratico') {
      result.value = ['Seja meu tutor. Quero aprender sobre '+a+'.', b?'Minha tentativa ou conhecimento atual: '+b:'Comece identificando meu nível.',c?'Meu objetivo: '+c:'',
        'Faça uma pergunta por vez e espere minha resposta. Peça que eu explique meu raciocínio. Se eu errar, dê uma pista curta e deixe que eu tente de novo, sem entregar a solução. Ajuste a dificuldade conforme meu progresso. Ao final, proponha um exercício novo e indique o que devo conferir em fontes confiáveis.'].filter(Boolean).join('\n');
    } else {
      result.value = ['Declaração de uso de IA',new Date().toLocaleDateString('pt-BR'),'Trabalho: '+a,'Ferramenta: '+b,'Como utilizei a IA: '+c,'Minha contribuição e verificação: '+d,'Declaração pessoal, sem validação institucional.'].join('\n\n');
    }
    get('output').hidden = false;
    result.focus({preventScroll:true});
    get('notice').scrollIntoView({block:'start'});
  };
  result.oninput = ()=>get('feedback').textContent = '';
  get('copy').onclick = async ()=>{
    try {
      await navigator.clipboard.writeText(result.value);
      get('feedback').textContent = 'Texto copiado.';
    } catch {
      result.focus();
      result.select();
      get('feedback').textContent = 'Texto selecionado. Use Copiar no seu aparelho.';
    }
  };
  if (mode === 'escudo') {
    get('reply').oninput = ()=>get('restored').textContent = '';
    get('restore-text').onclick = ()=>{
      get('restored').textContent = get('reply').value.replace(/\[[A-Z]+_\d+\]/g,t=>originals.get(t)??t) || 'Cole uma resposta primeiro.';
    };
  }
  if (mode === 'recibo') {
    const sheet = document.createElement('div');
    sheet.className = 'receipt-print';
    document.body.append(sheet);
    get('print').onclick = ()=>{
      sheet.textContent = result.value;
      document.body.classList.add('printing-receipt');
      window.print();
    };
    window.addEventListener('afterprint',()=>{
      sheet.textContent = '';
      document.body.classList.remove('printing-receipt');
    });
  }
})();
