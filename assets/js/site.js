(() => {
  const search = document.querySelector('#archive-search');
  const list = document.querySelector('#archive-list');
  if (!search || !list) return;

  const cards = [...list.querySelectorAll('.note-row')];
  const buttons = [...document.querySelectorAll('[data-filter]')];
  const noResults = document.querySelector('#archive-no-results');
  let activeTag = 'all';

  const update = () => {
    const query = search.value.trim().toLocaleLowerCase();
    let visible = 0;
    for (const card of cards) {
      const textMatches = card.dataset.search.includes(query);
      const tags = card.dataset.tags.split('|');
      const tagMatches = activeTag === 'all' || tags.includes(activeTag.toLocaleLowerCase());
      const show = textMatches && tagMatches;
      card.hidden = !show;
      if (show) visible += 1;
    }
    if (noResults) noResults.hidden = visible !== 0;
  };

  for (const button of buttons) {
    button.addEventListener('click', () => {
      activeTag = button.dataset.filter;
      for (const sibling of buttons) sibling.classList.toggle('is-active', sibling === button);
      update();
    });
  }
  search.addEventListener('input', update);
})();


