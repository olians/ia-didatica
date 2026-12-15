'use strict';
(() => {
  const menu = document.querySelector('.mast details');
  document.addEventListener('click', event => {
    if (!menu.contains(event.target) || event.target.closest('a')) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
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
