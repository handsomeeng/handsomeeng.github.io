(() => {
  const search = document.querySelector('#archive-search');
  const list = document.querySelector('#archive-list');
  const filters = document.querySelector('.filter-list');
  if (!search || !list || !filters) return;

  const normalize = value => value.trim().toLocaleLowerCase();
  const topics = new Map();
  const rows = [...list.querySelectorAll('.note-row')].map(row => {
    let labels;
    try { labels = JSON.parse(row.dataset.tags); }
    catch { labels = row.dataset.tags.split('|'); }
    const keys = new Set();
    for (const label of [labels].flat().filter(v => v != null)) {
      const name = String(label).trim();
      const key = normalize(name);
      if (!key) continue;
      if (!topics.has(key)) topics.set(key, name);
      keys.add(key);
    }
    return { row, keys, text: normalize(row.dataset.search) };
  });

  const allButton = filters.querySelector('button');
  allButton.dataset.filter = '';
  filters.replaceChildren(allButton);
  for (const [key, label] of topics) {
    const button = document.createElement('button');
    button.className = 'filter-button';
    button.type = 'button';
    button.dataset.filter = key;
    button.textContent = label;
    button.setAttribute('aria-pressed', 'false');
    filters.append(button);
  }

  const noResults = document.querySelector('#archive-no-results');
  let selected = '';
  function update() {
    const query = normalize(search.value);
    let shown = 0;
    for (const { row, keys, text } of rows) {
      const match = (!selected || keys.has(selected)) && text.includes(query);
      row.hidden = !match;
      row.style.display = match ? '' : 'none';
      if (match) shown++;
    }
    if (noResults) noResults.hidden = shown > 0 || rows.length === 0;
  }

  filters.addEventListener('click', event => {
    const button = event.target.closest('button[data-filter]');
    if (!button) return;
    selected = button.dataset.filter;
    for (const sibling of filters.querySelectorAll('button')) {
      sibling.classList.toggle('is-active', sibling === button);
      sibling.setAttribute('aria-pressed', String(sibling === button));
    }
    update();
  });
  search.addEventListener('input', update);
  update();
})();
