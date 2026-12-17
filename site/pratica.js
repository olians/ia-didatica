'use strict';
(() => {
  const form = document.querySelector('#practice');
  if (form) {
    const score = form.querySelector('#score');
    let questions = [...form.querySelectorAll('fieldset')];
    form.querySelectorAll('button').forEach(button => button.hidden = false);
    form.onsubmit = event => {
      event.preventDefault();
      const missing = questions.find(question => !question.querySelector(":checked"));
      if (missing) {
        score.textContent = "Responda a todas as afirmações antes de conferir.";
        missing.querySelector("input").focus();
        return;
      }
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
    const picker = document.getElementById('scenario');
    const source = document.getElementById('scenario-source');
    if (picker && source) {
      const original = questions.map(q => q.cloneNode(true));
      const originalSource = source.cloneNode(true);
      document.getElementById('scenario-label').hidden = false;
      picker.value = '0';
      picker.addEventListener('change', () => {
        const template = document.getElementById('cenario-' + picker.value);
        const content = template?.content.cloneNode(true);
        const nextSource = content?.querySelector('p.preview') || originalSource.cloneNode(true);
        const nextQuestions = content ? [...content.querySelectorAll('fieldset')] : original.map(q => q.cloneNode(true));
        source.replaceChildren(...nextSource.childNodes);
        questions.forEach(q => q.remove());
        form.querySelector('button[type=submit]').before(...nextQuestions);
        questions = nextQuestions;
        score.textContent = '';
      });
    }

  }
})();
