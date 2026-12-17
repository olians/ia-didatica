'use strict';
(() => {
  const form = document.querySelector('#practice');
  if (form) {
    const score = form.querySelector('#score');
    const questions = [...form.querySelectorAll('fieldset')];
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
      window.iaEvent?.('quiz_complete');
    };
    form.onreset = form.onchange = () => {
      score.textContent = '';
      questions.forEach(question => question.querySelector('p').hidden = true);
    };
    form.addEventListener('reset', () => form.querySelector('input').focus());
  }
})();
