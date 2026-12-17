'use strict';
const $ = id => document.getElementById(id);
const panel = $('panel');
const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const saved = new Set();
try {
  const ids = JSON.parse(localStorage.getItem('ia-favoritos'));
  if (Array.isArray(ids)) atividades.filter(a => ids.includes(a.id)).forEach(a => saved.add(a.id));
} catch {}
function syncFavorites() {
  try {
    const ids = JSON.parse(localStorage.getItem('ia-favoritos') || '[]');
    if (!Array.isArray(ids)) return;
    const next = atividades.filter(a => ids.includes(a.id)).map(a => a.id);
    if (next.length === saved.size && next.every(id => saved.has(id))) return;
    saved.clear();
    next.forEach(id => saved.add(id));
    render();
  } catch {}
}
window.addEventListener('storage', e => { if (e.key === 'ia-favoritos' || e.key === null) syncFavorites(); });
window.addEventListener('pageshow', e => { if (e.persisted) syncFavorites(); });
const drafts = new Map();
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

const pageSize = 6;
if (location.hash === '#backup') $('backup').open = true;
let limit = pageSize;
const today = new Date();
const dayNumber = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 86400000;
const daily = atividades[dayNumber % atividades.length];
$('daily').textContent = daily.title + ' →';
$('daily').href = '/prompts/' + daily.id + '/';
$('more').onclick = () => {
  const firstNew = limit;
  limit += pageSize;
  render();
  $('cards').querySelectorAll('h3 a')[firstNew]?.focus();
};
$('exportData').onclick = () => {
  let steps = [];
  try { steps = JSON.parse(localStorage.getItem('ia-etapas-v1') || '[]'); } catch {}
  const file = new Blob([JSON.stringify({version:1, favorites:[...saved], steps})], {type:'application/json'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = 'ia-didatica.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
};
$('importData').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  try {
    if (file.size > 100000) throw Error();
    const data = JSON.parse(await file.text());
    if (data.version !== 1 || !Array.isArray(data.favorites) || !Array.isArray(data.steps) ||
        !data.favorites.every(id => atividades.some(a => a.id === id)) ||
        !data.steps.every(id => typeof id === 'string' && /^[1-7]$/.test(id))) throw Error();
    const previous = localStorage.getItem('ia-etapas-v1');
    const steps = new Set([...JSON.parse(previous || '[]'), ...data.steps]);
    const favorites = new Set([...saved, ...data.favorites]);
    localStorage.setItem('ia-etapas-v1', JSON.stringify([...steps]));
    try {
      localStorage.setItem('ia-favoritos', JSON.stringify([...favorites]));
    } catch (error) {
      if (previous === null) localStorage.removeItem('ia-etapas-v1');
      else localStorage.setItem('ia-etapas-v1', previous);
      throw error;
    }
    favorites.forEach(id => saved.add(id));
    resetView(false);
    $('backupStatus').textContent = 'Dados reunidos: ' + saved.size + ' favoritos e ' + steps.size + ' missões.';
  } catch {
    $('backupStatus').textContent = 'Não foi possível importar. Confira o arquivo da IA Didática e o acesso ao armazenamento local.';
  }
};

const searchIndex = atividades.map(a => normalize([a.category,a.title,a.template,a.tags].join(' ')));
$('clear').onclick = () => { resetView(false); $('search').focus(); };
function render() {
  $('topicFilter').value = category;
  $('clear').hidden = !(onlySaved || category !== 'Todos' || $('search').value.trim());
  const query = normalize($('search').value.trim()).split(/\s+/);
  const list = atividades.filter((a,i) => {
    const data = searchIndex[i];
    return (!onlySaved || saved.has(a.id)) && (category === 'Todos' || category === a.category)
      && query.every(word => data.includes(word));
  });
  $('saved').textContent = '♡ Salvos (' + saved.size + ')';
  $('saved').setAttribute('aria-pressed', onlySaved);
  $('clearSaved').hidden = !onlySaved || !saved.size;
  for (const button of $('filters').children) button.setAttribute('aria-pressed', button.textContent === category && !(onlySaved && category === 'Todos'));
  $('count').textContent = (onlySaved ? 'Salvos · ' : '') + list.length + (list.length === 1 ? ' atividade' : ' atividades');
  const cards = $('cards');
  cards.textContent='';
  window.iaSearch?.();
  const toolsOnly = !list.length && !!$('matches').querySelector('a');
  if (toolsOnly) $('count').textContent = '';
  if (!list.length && !toolsOnly) {
    const reset = el('button','Ver todas as atividades');
    reset.onclick = () => { resetView(false); $('search').focus(); };
    const dida = new Image(76,80); dida.src='/site/assets/dida.svg'; dida.alt='';
    const hint=el('div','', 'empty-hint'); hint.append(dida,el('p', onlySaved && !saved.size ? 'Use o coração para guardar uma atividade.' : 'Nenhum prompt com esses filtros. Experimente outro tema.'));
    cards.append(hint,reset);
  }
  $('more').hidden = list.length <= limit;
  for (const a of list.slice(0, limit)) {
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
  limit = pageSize;
  onlySaved = flag;
  category = 'Todos';
  $('search').value = '';
  render();
}
for (const name of ['Todos',...new Set(atividades.map(a => a.category))]) {
  const button = el('button',name);
  button.onclick = () => { if (name === 'Todos') onlySaved = false;
    limit = pageSize;
    category = name;
    render(); };
  $('filters').append(button);
  if(name!=='Todos') $('topicFilter').add(new Option(name,name));
}
$('topicFilter').onchange = () => {
  category=$('topicFilter').value; limit=pageSize; render();
};
function showSaved(value) {
  resetView(value); $('prompts').scrollIntoView(); $('prompts').focus({preventScroll:true});
}
$('saved').onclick=()=>{
  const hash=onlySaved?'#prompts':'#salvos';
  history.replaceState(null,'',hash);showSaved(hash==='#salvos');
  window.dispatchEvent(new Event('hashchange'));
};
$('clearSaved').onclick = () => {
  if (!confirm('Remover todos os prompts salvos neste navegador? O progresso do desafio será preservado.')) return;
  try {
    localStorage.removeItem('ia-favoritos');
    saved.clear();
    render();
    $('saved').focus();
    notify('Favoritos removidos.');
  } catch { notify('Não foi possível remover os favoritos.'); }
};
$('search').oninput = () => { limit = pageSize; render(); };

render();

function route() {
  if(location.hash==='#salvos')showSaved(true);
  if(location.hash==='#prompts' && onlySaved)showSaved(false);
  const a = atividades.find(item => location.hash === '#atividade/' + item.id);
  if (!a) { if (panel.open) panel.close(); return; }
  for (const key of ['title','category','why','check','next']) $(key).textContent = a[key];
  $('fields').textContent='';
  const fields = Array.from(a.template.matchAll(/\[([^\]]+)\]/g), ([,name],i) => {
    const label = el('label',name[0].toUpperCase()+name.slice(1));
    const input = document.createElement(['texto','prompt'].includes(name) ? 'textarea' : 'input');
    input.value=drafts.get(a.id)?.[i] || '';
    input.placeholder = a.examples[i];
    input.oninput = update;
    label.append(input);
    $('fields').append(label);
    return input;
  });
  function update() {
    drafts.set(a.id,fields.map(field=>field.value));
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
  $('fields').textContent='';
  $('preview').textContent = '';
};
window.addEventListener('hashchange',route);
route();
$('wrong').onclick = () => $('feedback').textContent = 'A IA pode repetir o erro. Qual documento registrou a decisão?';
$('right').onclick = () => $('feedback').textContent = 'Isso! Procure o trecho que define o prazo. Se a ata não disser, confirme com a equipe.';
