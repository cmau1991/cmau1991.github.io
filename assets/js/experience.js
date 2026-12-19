/**
 * Experience rows and the Portfolio badge gallery
 */
(function() {
  "use strict";

  /**
   * Experience: one button opens or closes every role
   */
  const roles = [...document.querySelectorAll('.role')];
  const allButton = document.querySelector('.roles-all');
  if (allButton && roles.length) {
    const update = () => {
      allButton.textContent = roles.every(r => r.open) ? 'Close all roles' : 'Open all roles';
      if (window.AOS) AOS.refresh();
    };
    allButton.hidden = false;
    allButton.addEventListener('click', () => {
      const open = !roles.every(r => r.open);
      roles.forEach(r => { r.open = open; });
    });
    roles.forEach(r => r.addEventListener('toggle', update));
    update();
  }

  /**
   * Portfolio: filterable badge gallery, drawn from portfolio-data.js
   */
  const wall = document.querySelector('.badge-wall');
  if (!wall || typeof PORTFOLIO_ITEMS === 'undefined') return;
  const filters = document.querySelector('.badge-filters');
  const note = document.querySelector('.badge-note');
  const show = document.querySelector('.badge-show');
  const FIRST = 12;
  let group = 'all';
  let lightbox;

  const make = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  };
  const inGroup = g => PORTFOLIO_ITEMS.filter(i => g === 'all' ? i.group !== 'past' : i.group === g);

  function tile(item) {
    const li = make('li', 'badge-tile');
    const frame = make(item.certificate ? 'a' : 'div', 'badge-frame');
    if (item.image) {
      const img = make('img');
      img.src = 'assets/img/badges/' + item.image;
      img.alt = item.title + ' badge';
      img.loading = 'lazy';
      frame.append(img);
    } else {
      frame.classList.add('badge-frame-plain');
      frame.append(make('span', '', item.by));
      frame.setAttribute('aria-hidden', 'true');
    }
    if (item.certificate) {
      frame.href = encodeURI(item.certificate);
      frame.classList.add('badge-zoom');
      frame.setAttribute('aria-label', 'View certificate: ' + item.title);
    }
    const body = make('div', 'badge-body');
    body.append(make('h3', '', item.title), make('span', 'badge-by', item.by));
    if (item.date) body.append(make('span', 'badge-date', item.date));
    if (item.verify) {
      const a = make('a', 'badge-verify', 'Verify');
      a.href = item.verify;
      a.target = '_blank';
      a.rel = 'noopener';
      a.setAttribute('aria-label', 'Verify ' + item.title);
      body.append(a);
    }
    li.append(frame, body);
    return li;
  }

  function draw(everything) {
    const list = inGroup(group);
    const shown = everything ? list : list.slice(0, FIRST);
    wall.replaceChildren(...shown.map(tile));
    note.hidden = group !== 'past';
    show.hidden = shown.length === list.length;
    show.textContent = 'Show all ' + list.length;
    filters.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.group === group)));
    if (window.GLightbox) {
      if (lightbox) lightbox.destroy();
      lightbox = GLightbox({ selector: '.badge-zoom' });
    }
    if (window.AOS) AOS.refresh();
  }

  Object.entries({ all: 'All current', ...PORTFOLIO_GROUPS }).forEach(([id, label]) => {
    const b = make('button', '', label + ' ');
    b.type = 'button';
    b.dataset.group = id;
    b.append(make('span', '', String(inGroup(id).length)));
    b.addEventListener('click', () => { group = id; draw(false); });
    filters.append(b);
  });
  show.addEventListener('click', () => {
    draw(true);
    const next = wall.children[FIRST];
    if (next) { next.tabIndex = -1; next.focus({ preventScroll: true }); }
  });
  draw(false);
})();
