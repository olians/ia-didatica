'use strict';
(() => {
  const status = document.getElementById('offline-status');
  const rows = [...document.querySelectorAll('[data-pack]')];
  if (!status || !rows.length) return;
  if (!('serviceWorker' in navigator) || !('MessageChannel' in window)) {
    status.textContent = 'Este navegador não permite preparar recursos offline.';
    return;
  }
  let busy = false, revision = 0;
  function ask(action, id, timeout = 6000) {
    return new Promise((resolve, reject) => {
      const worker = navigator.serviceWorker.controller;
      if (!worker) { reject(Error('no-controller')); return; }
      const channel = new MessageChannel();
      const timer = setTimeout(() => { channel.port1.close(); reject(Error('timeout')); },timeout);
      channel.port1.onmessage = event => {
        clearTimeout(timer); channel.port1.close();
        if (event.data?.ok) resolve(event.data);
        else reject(Error('offline-error'));
      };
      worker.postMessage({type:'ia-offline',action,id},[channel.port2]);
    });
  }
  function render(states) {
    for (const row of rows) {
      const state = states[row.dataset.pack];
      if (!state) continue;
      row.querySelector('[data-size]').textContent = 'Até cerca de ' + state.kb + ' KB de arquivos sem compressão; pode ser menos quando já salvos.';
      const button = row.querySelector('[data-save]');
      row.querySelector('[data-state]').textContent = state.ready ? 'Salvo neste navegador.' : 'Ainda não está completamente salvo.';
      button.disabled = busy || state.ready || !navigator.onLine;
      button.textContent = state.ready ? 'Salvo para usar offline' : 'Salvar para usar offline';
    }
  }
  const onlineNote = () => navigator.onLine ? 'Escolha os recursos que deseja preparar. O tamanho inclui os arquivos compartilhados.' : 'Sem conexão. Você pode abrir os recursos já salvos.';
  async function refresh() {
    if (busy) return;
    const tick = ++revision;
    try {
      const data = await ask('status');
      if (tick !== revision || busy) return;
      render(data.states);
      status.textContent = onlineNote();
    } catch {
      if (tick !== revision || busy) return;
      rows.forEach(row=>row.querySelector('[data-save]').disabled=true);
      status.textContent = 'O modo offline ainda não está disponível neste navegador. Se estiver conectado, aguarde alguns segundos e recarregue a página.';
    }
  }
  for (const row of rows) {
    const button = row.querySelector('[data-save]');
    button.onclick = async () => {
      if (busy || !navigator.onLine) return;
      ++revision; busy=true;
      rows.forEach(item=>item.querySelector('[data-save]').disabled=true);
      row.querySelector('[data-state]').textContent='Salvando os arquivos…';
      status.textContent='Aguarde o término da preparação.';
      try {
        const data = await ask('save',row.dataset.pack,120000);
        busy=false;
        render(data.states);
        status.textContent = onlineNote();
      } catch {
        busy=false;
        await refresh();
        status.textContent='Não foi possível confirmar o download completo. Verifique a conexão e o espaço disponível, e tente novamente.';
      }
    };
  }
  for (const event of ['online','offline','pageshow','focus']) window.addEventListener(event,refresh);
  navigator.serviceWorker.addEventListener('controllerchange',refresh);
  navigator.serviceWorker.ready.then(refresh);
  refresh();
})();
