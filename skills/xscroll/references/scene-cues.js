/**
 * Section-aware navigation and opt-in progress. Native content and links work
 * before mount, in reduced motion, and after destroy.
 */
export function mountSceneCues(root) {
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  const sections = [...root.querySelectorAll('[data-scene][id]')];
  if (!sections.length) return () => {};

  const links = [...root.querySelectorAll('[data-scene-link]')];
  const previousCurrent = links.map(link => link.getAttribute('aria-current'));
  const previousScene = root.getAttribute('data-active-scene');
  const progress = sections.map(scene => scene.style.getPropertyValue('--scene-progress'));
  const priorities = sections.map(scene => scene.style.getPropertyPriority('--scene-progress'));
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const observer = win.ResizeObserver ? new win.ResizeObserver(schedule) : null;
  let frame = 0;
  let active = -1;

  function update() {
    frame = 0;
    const line = win.innerHeight * 0.34;
    const bounds = sections.map(scene => scene.getBoundingClientRect());
    let next = 0;
    bounds.forEach((box, index) => {
      if (box.top <= line) next = index;
    });
    const scrollEnd = doc.documentElement.scrollHeight - win.innerHeight;
    if (scrollEnd > 0 && win.scrollY >= scrollEnd - 2) next = sections.length - 1;

    if (next !== active) {
      const id = sections[next].id;
      root.setAttribute('data-active-scene', id);
      links.forEach(link => {
        if (link.getAttribute('data-scene-link') === id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
      active = next;
    }
    if (motion.matches) return;
    const box = bounds[next];
    const amount = Math.min(1, Math.max(0, (line - box.top) / Math.max(1, box.height)));
    if (sections[next].hasAttribute('data-scene-progress')) {
      sections[next].style.setProperty('--scene-progress', amount.toFixed(4));
    }
  }

  function schedule() {
    if (!frame) frame = win.requestAnimationFrame(update);
  }

  function restoreProgress() {
    sections.forEach((scene, i) => {
      scene.style.setProperty('--scene-progress', progress[i], priorities[i]);
    });
  }

  const options = { signal: events.signal, passive: true };
  win.addEventListener('scroll', schedule, options);
  win.addEventListener('resize', schedule, options);
  win.addEventListener('pageshow', schedule, options);
  win.addEventListener('hashchange', schedule, options);
  motion.addEventListener('change', () => {
    if (motion.matches) restoreProgress();
    schedule();
  }, options);
  observer?.observe(root);
  sections.forEach(section => observer?.observe(section));
  update();

  return function destroy() {
    if (events.signal.aborted) return;
    events.abort();
    observer?.disconnect();
    if (frame) win.cancelAnimationFrame(frame);
    restoreProgress();
    restore(root, 'data-active-scene', previousScene);
    links.forEach((link, i) => restore(link, 'aria-current', previousCurrent[i]));
  };
}

function restore(node, attribute, value) {
  if (value === null) node.removeAttribute(attribute);
  else node.setAttribute(attribute, value);
}
