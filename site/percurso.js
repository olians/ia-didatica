'use strict';
(() => {
  const byId = id => document.getElementById(id);
  const lessons = [...document.querySelectorAll('[data-lesson]')];
  const key = 'ia-etapas-v1';
  let done = new Set();
  try {
    done = new Set(JSON.parse(localStorage.getItem(key) || '[]'));
  } catch {}
  function draw() {
    for (const lesson of lessons) {
      const complete = done.has(lesson.dataset.lesson);
      lesson.querySelector('.result').textContent = complete ? 'Concluído ✓' : '';
      lesson.querySelector('button').disabled = complete;
    }
    const count = lessons.filter(item => done.has(item.dataset.lesson)).length;
    byId('progression').value = count;
    byId('score').textContent = count + ' de ' + lessons.length + ' missões concluídas';
    byId('diploma').hidden = count !== lessons.length;
  }
  for (const lesson of lessons) {
    lesson.querySelector('button').onclick = () => {
      const selected = lesson.querySelector('input:checked');
      if (selected?.value !== 'ok') {
        lesson.querySelector('.result').textContent = selected ? lesson.dataset.hint : 'Escolha uma resposta.';
        return;
      }
      done.add(lesson.dataset.lesson);
      try { localStorage.setItem(key, JSON.stringify([...done])); }
      catch { byId('warning').textContent = 'Progresso disponível só nesta aba. Exporte antes de sair.'; }
      draw();
    };
  }
  if (lessons.length) {
    draw();
    byId('restart').onclick = () => {
      if (!confirm('Reiniciar as sete missões neste navegador? Exporte seu progresso antes se quiser recuperá-lo.')) return;
      try { localStorage.removeItem(key); } catch {}
      done.clear();
      document.querySelectorAll('[data-lesson] input').forEach(input => input.checked = false);
      byId('student').value = '';
      byId('recipient').textContent = 'Participante';
      draw();
      lessons[0].querySelector('input').focus();
    };
    byId('student').oninput = event => {
      byId('recipient').textContent = event.target.value.trim() || 'Participante';
    };
    byId('print').onclick = () => window.print();
  }
  if (byId('sheetChoice')) {
    byId('sheetChoice').onchange = event => {
      document.querySelectorAll('.worksheet').forEach((sheet, index) => {
        sheet.hidden = event.target.value !== 'all' && event.target.value !== String(index);
      });
    };
  }
  if (byId('sheetPrint')) byId('sheetPrint').onclick = () => window.print();
  if (byId('verify')) {
    const checks = [...document.querySelectorAll('#verify select[data-check]')];
    const refresh = () => {
      const pending = checks.filter(c => c.value === "pending").map(c => c.parentElement.firstChild.textContent.trim());
      byId('pending').textContent = pending.length ? 'Falta conferir: ' + pending.join(' • ') : 'Nenhuma etapa pendente. Isso não comprova que a resposta está correta; registre fontes e dúvidas.';
      byId('guide').textContent = 'Ajude-me a revisar a resposta anterior. ' +
        (pending.length ? 'Foque nestes pontos: ' + pending.join(', ') + '. ' : '') +
        'Separe fatos, opiniões e incertezas. Indique o que devo verificar na fonte original. Não invente referências.';
    };
    byId('verify').onsubmit = event => event.preventDefault();
    byId('verify').onchange = refresh;
    byId('verify').onreset = () => setTimeout(refresh, 0);
    refresh();
  }
})();
