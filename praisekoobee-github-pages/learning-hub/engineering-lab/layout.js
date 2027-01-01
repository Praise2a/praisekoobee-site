(() => {
  const grid = document.querySelector('#lab-list');
  const button = document.querySelector('.lab-mode');
  if (!grid || !button) return;
  const phone = matchMedia('(max-width:700px)');
  const key = 'pk.lab.layout';
  for (const description of grid.querySelectorAll('.lg-body > p:not(.stat-path)')) {
    const preview = document.createElement('p');
    preview.className = 'lab-short';
    preview.textContent = description.textContent.split('?')[0] + '?';
    if (description.matches('.stat-description')) preview.textContent = 'Analyze mill scenarios or your own data.';
    description.classList.add('lab-long');
    description.after(preview);
  }
  let choice;
  try { choice = localStorage.getItem(key); } catch {}
  function draw() {
    const compact = choice ? choice === 'list' : phone.matches;
    grid.classList.toggle('lab-list',compact);
    button.textContent = compact ? 'Show full cards' : 'Show compact list';
    button.hidden = false;
  }
  button.onclick = () => {
    choice = grid.classList.contains('lab-list') ? 'cards' : 'list';
    try { localStorage.setItem(key,choice); } catch {}
    draw();
  };
  phone.addEventListener('change',draw);
  draw();
})();
