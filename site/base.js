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
  // Compartilhar só o endereço público, sem campos, fragmentos ou campanha.
  const currentTool = Object.keys(names).find(id => url(id) === path);
  const footer = document.querySelector('footer');
  if (path !== '/') {
    const header = document.querySelector('header.mast .desktop.menu, header nav[aria-label=Principal], header .home-link')?.closest('nav, header');
    if (header) {
      const saved = document.createElement('a');
      saved.className = 'ia-saved-link';
      saved.href = '/#salvos';
      saved.textContent = '♡ Salvos';
      (header.querySelector('.desktop.menu') || header.querySelector('.home-link')?.parentElement || header).append(saved);
    }
  }
  function whatsappLink(publicPath) {
    const a = document.createElement('a');
    a.className = 'ia-whatsapp';
    a.href = 'https://wa.me/?text=' + encodeURIComponent('IA Didática — https://iadidatica.app' + publicPath);
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = 'Enviar pelo WhatsApp';
    a.setAttribute('aria-label', 'Enviar link público pelo WhatsApp (abre em nova aba)');
    return a;
  }
  // Compartilhar somente rotas públicas conhecidas; nunca campos, fotos, notas,
  // fragmentos, identificadores de atividade ou parâmetros de campanha.
  if (!currentTool && footer && (['/professores/','/ferramentas/','/prompts/'].includes(path) ||
      (/^\/prompts\/[a-z0-9-]+\/$/.test(path) &&
       document.querySelector('link[rel=canonical]')?.href === 'https://iadidatica.app' + path))) {
    const group = document.createElement('div');
    group.className = 'ia-share';
    group.append(whatsappLink(path));
    (footer.querySelector('.line, .wrap') || footer).prepend(group);
  }
  if (currentTool && footer) {
    const link = 'https://iadidatica.app' + path;
    function shareControl() {
      const group = document.createElement('div');
      group.className = 'ia-share';
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = navigator.share ? 'Compartilhar ferramenta' : 'Copiar link da ferramenta';
      const note = document.createElement('span');
      note.setAttribute('role','status');
      button.onclick = async () => {
        window.iaEvent?.('share_click');
        note.textContent = '';
        if (navigator.share) {
          try {
            await navigator.share({title:names[currentTool] + ' | IA Didática',url:link});
            window.iaEvent?.('share_complete');
            return;
          } catch (err) { if (err.name === 'AbortError') return; }
        }
        try {
          await navigator.clipboard.writeText(link);
          note.textContent = 'Link copiado!';
          window.iaEvent?.('share_complete');
        } catch { window.prompt('Copie o link da ferramenta',link); }
      };
      group.append(button,whatsappLink(path),note);
      return group;
    }
    const footerShare = shareControl();
    (footer.querySelector('.line, .wrap') || footer).prepend(footerShare);

    // Keep sharing independent of analytics and never pass the generated file.
    const result = shareControl();
    result.classList.add('ia-result-share');
    const place = anchor => {
      if (anchor && anchor.nextElementSibling !== result) anchor.after(result);
    };
    const watch = (selector,visible,anchor) => {
      const el = document.querySelector(selector);
      if (!el) return;
      const refresh = () => {
        if (visible(el)) place(anchor(el));
        else result.remove();
        if (currentTool === 'corrige-facil') footerShare.hidden = visible(el);
      };
      new MutationObserver(refresh).observe(el,{attributes:true,childList:true,attributeFilter:['hidden','disabled']});
      refresh();
    };
    switch (currentTool) {
      case 'corrige-facil':
        watch('#csv',el=>!el.disabled && !!document.querySelector('#results tr'),el=>el.parentElement);
        break;
      case 'quanto-rende':
        watch('#copy',el=>!el.hidden,el=>el.closest('form'));
        break;
      case 'quanto-custa-em-vida':
        watch('#comparison',el=>!el.hidden,el=>el);
        break;
      case 'conferir':
        watch('#score',el=>!!el.textContent,el=>el);
        break;
      case 'derrote-o-chefe':
        place(document.getElementById('message'));
        break;
      case 'estudio':
        document.addEventListener('ia-export',()=>place(document.querySelector('.banner')));
        break;
      default:
        document.addEventListener('ia-export',()=>{
          const anchor = document.querySelector('#png, #pdf, #export');
          place(anchor?.closest('.actions') || anchor);
        });
    }
    if (/Instagram|FBAN|FBAV/i.test(navigator.userAgent) && path.startsWith('/ferramentas/')) {
      const help = document.createElement('aside');
      help.className = 'ia-open';
      help.textContent = 'Problemas com a câmera ou o download? No menu ⋯, abra esta página no Chrome ou Safari antes de começar.';
      document.querySelector('main')?.prepend(help);
    }
  }
  function recent() {
    try {
      const ids = JSON.parse(localStorage.getItem(key) || '[]').filter(id => typeof id==='string' && Object.prototype.hasOwnProperty.call(names,id));
      const current = Object.keys(names).find(id => url(id)===path);
      if (current) localStorage.setItem(key,JSON.stringify([current,...ids.filter(id=>id!==current)].slice(0,3)));
      const box = document.getElementById('recent-tools');
      if (!box) return;
      box.hidden = !ids.length;
      const links = box.querySelector('div');
      links.textContent='';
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
  more.innerHTML='<form method="dialog"><button>Fechar ×</button></form><a href="/professores/">Professores</a><a href="/estudio/">Estúdio de Reels</a><a href="/#aprender">Aprender</a><a href="/desafio/">Desafio de 7 dias</a><a href="/noticias/">Radar de IA</a><a href="/sobre/">Sobre</a><a href="/offline/">Usar sem internet</a><a href="/privacidade/">Privacidade</a>';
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

// Local icons keep social networks off the page until the visitor follows a link.
(() => {
  const footer = document.querySelector('footer');
  if (!footer) return;
  const links = document.createElement('div');
  links.className = 'ia-social';
  links.setAttribute('role','group');
  links.setAttribute('aria-label','IA Didática nas redes sociais');
  links.innerHTML = `
    <a href="https://www.youtube.com/@iadidatica_canal" target="_blank" rel="noopener noreferrer" aria-label="YouTube da IA Didática (abre em nova aba)">
      <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24"><path fill="#e60000" d="M23.5 6.6a3 3 0 0 0-2.1-2.1C19.5 4 12 4 12 4s-7.5 0-9.4.5A3 3 0 0 0 .5 6.6C0 8.5 0 12 0 12s0 3.5.5 5.4a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1C24 15.5 24 12 24 12s0-3.5-.5-5.4Z"/><path fill="white" d="M9.5 8.5v7l6-3.5Z"/></svg>YouTube
    </a>
    <a href="https://www.instagram.com/didatica.ia/" target="_blank" rel="noopener noreferrer" aria-label="Instagram da IA Didática (abre em nova aba)">
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#c12069" stroke-width="2.2"><rect x="2" y="2" width="20" height="20" rx="6"/><circle cx="12" cy="12" r="4.6"/><circle cx="18" cy="6" r="1.35" fill="#c12069" stroke="none"/></svg>Instagram
    </a>`;
  (footer.querySelector('.line, .wrap') || footer).append(links);
})();

// Uma única instalação por página. Os eventos não aceitam texto ou metadados.
(() => {
  const pref = 'ia-sem-metricas';
  const toggle = document.getElementById('ia-metricas');
  const signal = navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  let off = true;
  try { off = localStorage.getItem(pref) === '1'; } catch {}
  if (toggle) {
    toggle.hidden = false;
    toggle.textContent = signal ? 'Métricas desativadas pelo navegador' :
      off ? 'Permitir métricas neste navegador' : 'Desativar métricas neste navegador';
    toggle.disabled = signal;
    toggle.onclick = () => {
      try {
        if (off) localStorage.removeItem(pref);
        else localStorage.setItem(pref,'1');
        location.reload();
      } catch { toggle.textContent = 'O navegador bloqueou a preferência.'; }
    };
  }
  const canonical = document.querySelector('link[rel=canonical]');
  if (signal || off || !canonical || location.origin !== 'https://iadidatica.app' ||
      location.pathname.replace(/index\.html$/, '') !== new URL(canonical.href).pathname) return;
  const allowed = new Set(['demo_start','tutorial_click','exam_start','correction_saved',
    'csv_download','pdf_download','image_download','print_requested','prompt_copy',
    'share_click','share_complete','image_error','pdf_error','sprint_complete','quiz_complete']);
  window.sa_event = window.sa_event || function(name) {
    const q = window.sa_event.q || (window.sa_event.q = []);
    if (q.length < 30) q.push([name]);
  };
  window.iaEvent = name => {
    if (!allowed.has(name)) return;
    try { window.sa_event(name); } catch {}
  };
  if (!document.querySelector('script[src*="scripts.simpleanalyticscdn.com"]')) {
    const script = document.createElement('script');
    script.async = true;
    script.dataset.hostname = 'iadidatica.app';
    script.dataset.strictUtm = 'true';
    script.src = 'https://scripts.simpleanalyticscdn.com/latest.js';
    document.head.append(script);
  }
})();

// Também funciona em navegadores sem suporte a :has().
for (const type of ['focusin','focusout']) {
  document.addEventListener(type, event => {
    if (event.target.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]),textarea,[contenteditable=true]'))
      document.body.classList.toggle('ia-editing',type === 'focusin');
  });
}
