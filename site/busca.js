const search = document.getElementById('find');
const matches = document.getElementById('matches');
search.oninput = () => {
  matches.replaceChildren();
  const query = search.value.trim().toLowerCase();
  if (!query) return;
  for (const item of atividades) {
    if (!(item.title + ' ' + item.tags).toLowerCase().includes(query)) continue;
    const link = document.createElement('a');
    link.href = '/prompts/' + item.id + '/';
    link.textContent = item.title;
    matches.append(link, document.createElement('br'));
  }
  if (!matches.childElementCount) matches.textContent = 'Tente outro assunto.';
};
