'use strict';
(() => {
  const menu = document.querySelector('.mast details');
  document.addEventListener('click', event => {
    if (menu && (!menu.contains(event.target) || event.target.closest('a'))) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu?.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }
  const install = document.getElementById('install');
  if (!install) return;
  function clearInstall() {
    install.hidden = true;
    install.onclick = null;
  }
  window.addEventListener('appinstalled', clearInstall);
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    install.hidden = false;
    install.onclick = () => {
      clearInstall();
      event.prompt().catch(() => {
        install.insertAdjacentText('afterend', 'Tente instalar pelo menu do navegador.');
      });
    };
  });
})();

// Mobile shortcuts use real links so the browser's Back button still works.
(() => {
  const path = location.pathname.replace(/index\.html$/, '');
  const names = {
    'corrige-facil':'Corrige Fácil','limpa-xerox':'Limpa Xerox','fotos-em-pdf':'Fotos em PDF',
    'caligrafia-magica':'Caligrafia Mágica','diploma-em-massa':'Diploma em Massa',
    'caca-palavras':'Caça-Palavras','cobrir-dados':'Cobrir dados','quanto-rende':'Quanto rende?',
    'derrote-o-chefe':'Derrote o Chefe','quanto-custa-em-vida':'Quanto custa em vida?',
    estudio:'Estúdio de Reels', conferir:'Conferir resposta'
  };
  const url = id => (['estudio','conferir'].includes(id)?'/':'/ferramentas/') + id + '/';
  const key = 'ia-recentes';
  function recent() {
    try {
      const ids = JSON.parse(localStorage.getItem(key) || '[]').filter(id => typeof id==='string' && Object.hasOwn(names,id));
      const current = Object.keys(names).find(id => url(id)===path);
      if (current) localStorage.setItem(key,JSON.stringify([current,...ids.filter(id=>id!==current)].slice(0,3)));
      const box = document.getElementById('recent-tools');
      if (!box) return;
      box.hidden = !ids.length;
      const links = box.querySelector('div');
      links.replaceChildren();
      for (const id of ids.slice(0,3)) {
        const a = document.createElement('a');
        a.href=url(id); a.textContent=names[id]; links.append(a);
      }
      box.querySelector('button').onclick=()=>{ localStorage.removeItem(key); recent(); };
    } catch {}
  }
  recent();
  window.addEventListener('pageshow',e=>{if(e.persisted)recent()});
  const bar = document.createElement('div');
  bar.id='ia-dock'; bar.setAttribute('role','navigation'); bar.setAttribute('aria-label','Atalhos');
  const more = document.createElement('dialog');
  more.id='ia-links'; more.setAttribute('aria-label','Mais opções');
  more.innerHTML='<form method="dialog"><button>Fechar ×</button></form><a href="/professores/">Professores</a><a href="/estudio/">Estúdio de Reels</a><a href="/#aprender">Aprender</a><a href="/desafio/">Desafio de 7 dias</a><a href="/noticias/">Radar de IA</a><a href="/sobre/">Sobre</a><a href="/privacidade/">Privacidade</a>';
  more.onclick=e=>{if(e.target.closest('a'))more.close()};
  const items=[
    ['Início','/','M3 10 12 3 21 10V21H15V14H9V21H3Z'],
    ['Ferramentas','/ferramentas/','M3 3H10V10H3Z M14 3H21V10H14Z M3 14H10V21H3Z M14 14H21V21H14Z'],
    ['Prompts','/#prompts','M3 4H21V17H10L4 21V17H3Z M7 9H17M7 13H13'],
    ['Salvos','/#salvos','M12 21 3 12C-2 5 7 0 12 7C17 0 26 5 21 12Z'],
    ['Mais','','M4 6H20M4 12H20M4 18H20']
  ];
  for(const [label,href,d] of items){
    const a=document.createElement(href?'a':'button');
    if(href)a.href=href;
    else {a.onclick=()=>more.showModal();a.setAttribute('aria-haspopup','dialog')}
    a.innerHTML='<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="'+d+'"/></svg>'+label;
    bar.append(a);
  }
  function active(){
    const index=path==='/'?(location.hash==='#salvos'?3:location.hash==='#prompts'?2:location.hash?4:0):path.startsWith('/prompts/')?2:path.startsWith('/ferramentas/')?1:4;
    [...bar.children].forEach((a,i)=>a.setAttribute('aria-current',i===index?'location':'false'));
  }
  active();window.addEventListener('hashchange',active);
  document.body.append(bar,more);
})();
