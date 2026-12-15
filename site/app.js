'use strict';
const $ = id => document.getElementById(id);
const panel = $('panel');
const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const saved = new Set();
try {
  const ids = JSON.parse(localStorage.getItem('ia-favoritos'));
  if (Array.isArray(ids)) atividades.filter(a => ids.includes(a.id)).forEach(a => saved.add(a.id));
} catch {}
let onlySaved = false;
let category = 'Todos';
let timer;
function el(tag, text, cls) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
function notify(message) {
  if (panel.open) { $('status').textContent = message; $('status').scrollIntoView({block:'nearest'}); return; }
  clearTimeout(timer);
  $('toast').textContent = message;
  timer = setTimeout(() => $('toast').textContent = '', 4000);
}
const suggestions = ['como funciona o Pix', 'como usar o passado em inglês', 'como uma IA aprende'];
const topics = [...$('topics').children];
topics.forEach((button,i) => {
  button.onclick = () => {
    $('topic').value = suggestions[i];
    demo();
  };
});
function demo() {
  document.querySelector('.sheet .assistants')?.remove();
  const topic = $('topic').value.trim() || '[assunto]';
  topics.forEach((button,i) => button.setAttribute('aria-pressed', topic === suggestions[i]));
  $('demo').textContent = atividades.find(a => a.id === 'estudo').template.replace('[assunto]', () => topic);
}
$('topic').oninput = demo;
$('quick').onclick = () => { if (!$('topic').value.trim()) { $('topic').focus(); notify('Digite um assunto para começar.'); return; } copiarTexto($('demo').textContent, $('quick')); };
demo();

const searchIndex = atividades.map(a => normalize([a.category,a.title,a.template,a.tags].join(' ')));
$('clear').onclick = () => { resetView(false); $('search').focus(); };
function render() {
  $('clear').hidden = !(onlySaved || category !== 'Todos' || $('search').value.trim());
  const query = normalize($('search').value.trim()).split(/\s+/);
  const list = atividades.filter((a,i) => {
    const data = searchIndex[i];
    return (!onlySaved || saved.has(a.id)) && (category === 'Todos' || category === a.category)
      && query.every(word => data.includes(word));
  });
  $('saved').textContent = '♡ Salvos (' + saved.size + ')';
  $('saved').setAttribute('aria-pressed', onlySaved);
  for (const button of $('filters').children) button.setAttribute('aria-pressed', button.textContent === category);
  $('count').textContent = (onlySaved ? 'Salvos · ' : '') + list.length + (list.length === 1 ? ' atividade' : ' atividades');
  const cards = $('cards');
  cards.replaceChildren();
  if (!list.length) {
    const reset = el('button','Ver todas as atividades');
    reset.onclick = () => { resetView(false); $('search').focus(); };
    cards.append(el('p', onlySaved && !saved.size ? 'Use o coração para guardar uma atividade.' : 'Nenhuma atividade encontrada.'),reset);
  }
  for (const a of list) {
    const card = el('article','');
    const top = el('div','','row');
    const save = el('button',saved.has(a.id) ? '♥' : '♡','heart');
    save.setAttribute('aria-label','Favoritar ' + a.title);
    save.setAttribute('aria-pressed',saved.has(a.id));
    save.onclick = () => {
      const i = list.indexOf(a);
      if (saved.has(a.id)) saved.delete(a.id); else saved.add(a.id);
      try { localStorage.setItem('ia-favoritos', JSON.stringify([...saved])); }
      catch { notify('Favoritos disponíveis apenas nesta sessão.'); }
      if (!onlySaved) {
        save.textContent = saved.has(a.id) ? '♥' : '♡';
        save.setAttribute('aria-pressed',saved.has(a.id));
        $('saved').textContent = '♡ Salvos (' + saved.size + ')';
        return;
      }
      render();
      const buttons = cards.querySelectorAll('.heart');
      (buttons[i] || buttons[i-1] || $('saved')).focus({preventScroll:true});
    };
    top.append(el('span',a.category,'tag'),save);
    const open = el('a','Personalizar →');
    open.href = '#atividade/' + a.id;
    open.setAttribute('aria-label','Personalizar o prompt para ' + a.title);
    const quick = el('button','Copiar modelo');
    quick.onclick = () => copiarTexto(a.template, quick);
    const actions = el('div','','row actions');
    actions.append(open,quick);
    const title = el('h3','');
    const detail = el('a',a.title);
    detail.href = '/prompts/' + a.id + '/';
    title.append(detail);
    card.append(top,title,el('p',a.template),actions);
    cards.append(card);
  }
}
function resetView(flag) {
  onlySaved = flag;
  category = 'Todos';
  $('search').value = '';
  render();
}
for (const name of ['Todos',...new Set(atividades.map(a => a.category))]) {
  const button = el('button',name);
  button.onclick = () => { category = name; render(); };
  $('filters').append(button);
}
$('saved').onclick = () => { resetView(!onlySaved); $('prompts').scrollIntoView(); $('prompts').focus({preventScroll:true}); };
$('search').oninput = render;
render();

function route() {
  const a = atividades.find(item => location.hash === '#atividade/' + item.id);
  if (!a) { if (panel.open) panel.close(); return; }
  for (const key of ['title','category','why','check','next']) $(key).textContent = a[key];
  $('fields').replaceChildren();
  const fields = Array.from(a.template.matchAll(/\[([^\]]+)\]/g), ([,name],i) => {
    const label = el('label',name[0].toUpperCase()+name.slice(1));
    const input = document.createElement(['texto','prompt'].includes(name) ? 'textarea' : 'input');
    input.placeholder = a.examples[i];
    input.oninput = update;
    label.append(input);
    $('fields').append(label);
    return input;
  });
  function update() {
    const filled = fields.filter(field => field.value.trim()).length;
    $('progress').textContent = filled === fields.length ? 'Pronto para copiar ✓' :
      fields.length === 1 ? 'Preencha o campo ou use o exemplo.' : filled + ' de ' + fields.length + ' campos preenchidos';
    let index = 0;
    $('preview').textContent = a.template.replace(/\[[^\]]+\]/g, token => fields[index++].value.trim() || token);
    panel.querySelector('.assistants')?.remove();
    $('status').textContent = '';
  }
  $('example').onclick = () => {
    fields.forEach((field,i) => { if (!field.value.trim()) field.value = a.examples[i]; });
    update();
  };
  $('copy').onclick = () => {
    const empty = fields.find(field => !field.value.trim());
    if (empty) { empty.setCustomValidity('Preencha o campo ou use o exemplo.'); empty.reportValidity(); empty.setCustomValidity(''); return; }
    copiarTexto($('preview').textContent, $('copy'));
  };
  $('share').onclick = async () => {
    if (await copiarTexto(location.origin + '/prompts/' + a.id + '/')) notify('Link da atividade copiado!');
  };
  $('follow').onclick = () => copiarTexto(a.next, $('follow'));
  update();
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}
$('close').onclick = () => panel.close();
panel.onclose = () => {
  if (location.hash.startsWith('#atividade/')) history.replaceState(null,'',location.pathname + '#prompts');
  $('fields').replaceChildren();
  $('preview').textContent = '';
};
window.addEventListener('hashchange',route);
route();
$('wrong').onclick = () => $('feedback').textContent = 'A IA pode repetir o erro. Qual documento registrou a decisão?';
$('right').onclick = () => $('feedback').textContent = 'Isso! Procure o trecho que define o prazo. Se a ata não disser, confirme com a equipe.';
