(() => {
 const grid = document.querySelector('.grid');
 if (!grid) return;
 const tabs = [...document.querySelectorAll('.filter')];
 const cards = [...grid.children];
 const current = document.querySelector('.counter');
 function filter() {
   const raw = new URL(location.href).searchParams.get('type');
   const type = tabs.some(tab => tab.dataset.type === raw) ? raw : 'all';
   grid.dataset.filter = type;
   tabs.forEach(tab => tab.setAttribute('aria-current', String(tab.dataset.type === type)));
   let visible = 0;
   cards.forEach(card => {card.hidden = type !== 'all' && !card.dataset.type.split(' ').includes(type); if (!card.hidden) visible++;});
   current.textContent = visible + ' / ' + cards.length;
 }
 tabs.forEach(tab => tab.addEventListener('click', event => {
   if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
   try {
     if (new URL(tab.href).search !== location.search) history.pushState(null, '', tab.href);
   } catch { return; }
   event.preventDefault();
   filter();
 }));
 addEventListener('popstate', filter);
 filter();
})();
