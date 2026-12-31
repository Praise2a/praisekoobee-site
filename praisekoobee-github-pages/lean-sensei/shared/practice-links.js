/* Optional cross-application practice and reference links for original lessons.
   Does not import the native training store, calculator, router or graders.
   Original course controls remain the source of truth for completion and gates. */
(function () {
  'use strict';
  const source = window.PKLeanPracticeData;
  const parts = location.pathname.split('/').filter(Boolean);
  if (!source || source.version !== 1 || parts[0] !== 'lean-sensei') return;
  const course = source.courses[parts[1]];
  const main = document.getElementById('jd-main') || document.getElementById('lb-main');
  if (!course || !main) return;
  let scheduled = false;
  const normalize = s => String(s || '').trim().replace(/\s+/g, ' ');
  const make = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  function build(mode, links) {
    const panel = make('aside', '', 'pk-lean-practice');
    panel.id = 'pk-lean-practice';
    panel.setAttribute('aria-labelledby', 'pk-lean-practice-title');
    panel.dataset.route = mode;
    panel.append(make('p', 'OPTIONAL · APPLY & EXPLORE', 'pk-lean-practice-kicker'));
    const heading = make('h2', mode === 'overview' ? 'Take your learning further' : 'Practice and reference for this lesson');
    heading.id = 'pk-lean-practice-title'; panel.append(heading);
    panel.append(make('p', 'These resources open separately so you can keep your course open. They are optional practice or reference only; they do not mark a lesson complete or unlock a level.', 'pk-lean-practice-note'));
    const list = make('ul', '', 'pk-lean-practice-grid');
    links.forEach(key => {
      const link = source.resources[key];
      if (!link || typeof link.url !== 'string' || !/^\/(?!\/)/.test(link.url)) return;
      const li = make('li');
      const a = make('a', '', 'pk-lean-practice-card');
      a.href = link.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.append(make('span', link.kind, 'pk-lean-practice-type'));
      a.append(make('strong', link.title));
      a.append(make('span', link.why, 'pk-lean-practice-description'));
      const next = make('span', 'Open separately ↗', 'pk-lean-practice-open');
      a.append(next); li.append(a); list.append(li);
    });
    if (!list.childElementCount) return null;
    panel.append(list);
    return panel;
  }
  function render() {
    scheduled = false;
    const route = location.hash.match(/^#\/lesson\/([^/?#]+)\/?$/);
    const overview = location.hash === '' || location.hash === '#' || location.hash === '#/';
    const current = main.querySelector('#pk-lean-practice');
    let key, links, anchor, host;
    if (route) {
      // A lesson is considered rendered only when the original Mark Complete
      // control and title are present. Locked routes never receive this panel.
      const lesson = course.lessons[route[1]];
      const mark = main.querySelector('#mk');
      const title = main.querySelector('h1.jd-h1, h1.lb-h1');
      if (!lesson || !mark || !title || normalize(title.textContent) !== normalize(lesson.title)) {
        if (current) current.remove();
        return;
      }
      key = 'lesson:' + route[1];
      links = lesson.links;
      anchor = mark.closest('.jd-actions, .lb-actions') || mark.parentElement;
      host = anchor && anchor.parentElement;
    } else if (overview) {
      // The original dashboard is always recognizable by its lesson links and
      // a course heading. No injection into simulator, assessment or capstone.
      const lesson = main.querySelector('a[href^="#/lesson/"], a[href^="#/level/"]');
      const title = main.querySelector('h1.jd-h1, h1.lb-h1');
      if (!lesson || !title) { if (current) current.remove(); return; }
      key = 'overview'; links = course.overview; host = main.firstElementChild;
    }
    if (!key || !host || !links) { if (current) current.remove(); return; }
    if (current && current.dataset.route === key) return;
    if (current) current.remove();
    const panel = build(key,links);
    if (!panel) return;
    if (anchor) host.insertBefore(panel, anchor);
    else host.append(panel);
  }
  function queue() {
    if (scheduled) return;
    scheduled = true;
    Promise.resolve().then(render);
  }
  // Native UI replaces the direct child when a route is drawn. Observing only
  // direct main children avoids observing interactive widgets or our panel.
  new MutationObserver(queue).observe(main,{childList:true});
  window.addEventListener('hashchange',queue);
  render();
})();
