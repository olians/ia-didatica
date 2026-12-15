'use strict';
(() => {
  const finder = document.querySelector('#finder');
  if (finder) {
    const input = finder.querySelector('input');
    const restore = finder.querySelector('#restore');
    const buttons = [...finder.querySelectorAll('[aria-pressed]')];
    const tools = [...document.querySelectorAll('#tools a')];
    const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    function filter(selected) {
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button === selected)));
      const terms = normalize(input.value.trim()).split(/\s+/);
      let count = 0;
      for (const tool of tools) {
        const text = normalize([tool.textContent, tool.dataset.group, tool.dataset.terms].join(' '));
        tool.hidden = (selected !== buttons[0] && tool.dataset.group !== selected.textContent)
          || !terms.every(word => text.includes(word));
        if (!tool.hidden) count++;
      }
      finder.querySelector('#count').textContent = count === 0 ? 'Nenhuma ferramenta encontrada. Experimente outra palavra.'
        : count === 1 ? '1 ferramenta encontrada' : count + ' ferramentas encontradas';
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
  }
  const form = document.querySelector('#practice');
  if (form) {
    const score = form.querySelector('#score');
    const questions = [...form.querySelectorAll('fieldset')];
    form.querySelectorAll('button').forEach(button => button.hidden = false);
    form.onsubmit = event => {
      event.preventDefault();
      let total = 0;
      for (const question of questions) {
        const correct = question.querySelector(':checked').value === question.dataset.answer;
        if (correct) total++;
        const note = question.querySelector('p');
        note.dataset.result = correct ? 'Acertou' : 'Revise';
        note.hidden = false;
      }
      score.textContent = 'Você acertou ' + total + ' de ' + questions.length + '. Confira a explicação em cada frase.';
      score.focus();
    };
    form.onreset = form.onchange = () => {
      score.textContent = '';
      questions.forEach(question => question.querySelector('p').hidden = true);
    };
    form.addEventListener('reset', () => form.querySelector('input').focus());
  }
})();
