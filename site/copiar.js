'use strict';

async function copiarTexto(value, button) {
  if (!button) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      window.prompt('Selecione e copie o texto', value);
      return false;
    }
  }
  const area = button.closest('dialog, article, .sheet, .lesson');
  let links = area.querySelector('.assistants');
  if (!links) {
    links = document.createElement('div');
    links.className = 'assistants';
    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    links.append(status);
    for (const [name, url] of [['ChatGPT','https://chatgpt.com/'], ['Gemini','https://gemini.google.com/'], ['Claude','https://claude.ai/']]) {
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = name + ' ↗';
      links.append(link);
    }
  }
  const anchor = button.closest('.actions') || button;
  anchor.after(links);
  links.hidden = false;
  links.firstChild.textContent = '';
  const copied = await copiarTexto(value);
  if (copied) window.iaEvent?.('prompt_copy');
  links.firstChild.textContent = copied ? 'Copiado! Abra uma IA e cole o texto.' : 'Depois de copiar, cole o texto na IA que preferir.';
  links.scrollIntoView({block:'nearest'});
}

for (const button of document.querySelectorAll('[data-copy]')) {
  button.hidden = false;
  button.onclick = () => copiarTexto(document.getElementById(button.dataset.copy).textContent, button);
}
