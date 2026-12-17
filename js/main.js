/* My Saju: fills the page from content.js, then moves the scenery with the scroll. */
(() => {
  'use strict';
  const site = window.MY_SAJU || {};
  const root = document.documentElement;
  const $ = (q, from = document) => from.querySelector(q);
  const list = v => (Array.isArray(v) ? v : []).filter(Boolean);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
  const make = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  /* ---------------------------------------------------------------- scenery */
  // Crop of each picture on the 1600 x 1000 frame: x0, x1, y0, y1
  const BOX = {
    sky: [-80, 1680, 0, 640], far: [-80, 1680, 500, 690], blue: [-80, 1680, 515, 790],
    hillA: [-80, 1680, 535, 860], hillB: [-80, 1680, 600, 1010], hillC: [-80, 1680, 700, 1200],
    peak: [-80, 1000, 535, 1200], right: [640, 1680, 515, 1260], left: [-80, 960, 450, 1260],
    fore: [-80, 1680, 780, 1260], pkfar: [-80, 1680, 370, 800], pkmid: [-80, 1680, 470, 920],
    pknear: [-80, 1680, 590, 1330], mist1: [-80, 1680, 460, 900], mist2: [-80, 1680, 520, 1100],
    mist3: [-80, 1680, 620, 1500]
  };
  const PULL = { left: .9, right: -.9, peak: .72 };       // bring the crags into view on tall screens
  const phone = Math.min(screen.width, screen.height) < 600 || Math.min(innerWidth, innerHeight) < 500;   // smaller pictures
  if (matchMedia('(pointer: coarse)').matches || phone) root.classList.add('lite');                         // and less motion
  const src = (mood, name) => `images/${mood}/${name}${phone && !name.startsWith('mist') ? '-s' : ''}.webp`;

  // Each scene lists its layers from back to front.
  // speed: share of the scroll a layer moves by. rise: frame units it climbs while the scene settles.
  const SCENES = {
    opening: {
      mood: 'night',
      layers: [['sky', .04], ['title', .08], ['far', .10], ['blue', .15], ['mist1', .17], ['hillA', .21], ['hillB', .29],
        ['mist2', .33], ['hillC', .42], ['peak', .50], ['mist3', .56], ['right', .74], ['left', .80], ['fore', 1], ['ground', 1]]
        .map(([name, speed]) => ({ name, speed, rise: 0 }))
    },
    skills: {
      mood: 'night', over: 'dawn',
      layers: [['sky', 0], ['pkfar', 70], ['mist1', 90], ['pkmid', 150], ['mist2', 180], ['pknear', 260], ['mist3', 280]]
        .map(([name, rise]) => ({ name, speed: 0, rise }))
    },
    contact: {
      mood: 'dawn',
      layers: [['sky', 0], ['sun', 0], ['far', 12], ['blue', 22], ['mist1', 26], ['hillA', 36], ['hillB', 54], ['mist2', 62],
        ['hillC', 84], ['peak', 104], ['mist3', 112], ['right', 150], ['left', 165], ['fore', 215]]
        .map(([name, rise]) => ({ name, speed: 0, rise }))
    }
  };

  const picture = (url, cls, eager) => {
    const i = make('img', cls);
    i.alt = ''; i.decoding = 'async'; i.draggable = false;
    if (!eager) i.loading = 'lazy';
    i.src = url;
    return i;
  };

  const buildScene = (key, scene) => {
    const holder = $(`[data-scene="${key}"] .layers`);
    scene.section = holder.closest('section');
    scene.stage = holder.parentElement;
    for (const layer of scene.layers) {
      let n;
      if (layer.name === 'title') {
        n = make('div', 'title');
        const words = site.headline || site.siteName || 'My Saju', cut = words.lastIndexOf(' ');
        const big = make('span', words.length > 12 && cut > 0 ? 'long' : '', words.length > 12 && cut > 0 ? null : words);
        if (big.className) big.append(make('span', '', words.slice(0, cut)), ' ', make('span', '', words.slice(cut + 1)));
        n.append(big);
      } else if (layer.name === 'sun' || layer.name === 'ground') {
        n = make('div', layer.name);
      } else {
        const [x0, x1, y0, y1] = BOX[layer.name];
        n = make('div', 'ly');
        if (layer.name.startsWith('mist')) n.classList.add('mist', 'm' + layer.name.slice(-1));
        n.style.cssText = `--x:${x0};--y:${y0};--w:${x1 - x0};--h:${y1 - y0};--pull:${PULL[layer.name] || 0}`;
        if (layer.name === 'fore') n.style.setProperty('--tall', 1);
        n.append(picture(src(scene.mood, layer.name), '', key === 'opening'));
        if (scene.over) { layer.over = picture(src(scene.over, layer.name), 'over'); n.append(layer.over); }
        if (key === 'opening' && layer.name === 'right') {
          const lamp = make('div', 'lamp');
          lamp.style.left = `${(1415 - x0) / (x1 - x0) * 100}%`;
          lamp.style.top = `${(772 - y0) / (y1 - y0) * 100}%`;
          n.append(lamp);
        }
      }
      layer.node = n;
      holder.append(n);
    }
  };

  /* ---------------------------------------------------------------- content */
  const menuItems = [['about', 'About'], ['experience', 'Experience'], ['skills', 'Skills'], ['projects', 'Projects'], ['contact', 'Contact']];
  const hideSection = name => { const s = $(`[data-section="${name}"]`); if (s) s.hidden = true; };
  const shown = name => !$(`[data-section="${name}"]`).hidden;

  const jobs = list(site.experience);
  const tiers = [
    { cls: 'near', title: 'Every day', items: list((site.skills || {}).everyDay) },
    { cls: 'mid', title: 'Often', items: list((site.skills || {}).often) },
    { cls: 'far', title: 'Learning', items: list((site.skills || {}).learning) }
  ];

  const fillText = () => {
    const siteName = site.siteName || 'My Saju';
    document.title = site.name && site.name !== 'Your name' ? `${site.name} | ${siteName}` : siteName;
    $('.bar-name').textContent = siteName;
    $('h1').textContent = site.headline || siteName;
    $('.opening-name').textContent = site.tagline || site.name || '';
    $('.opening-role').textContent = site.role || '';

    for (const p of [].concat(site.about || []).filter(Boolean)) $('.about-body').append(make('p', '', p));
    for (const f of list(site.facts)) if (f.value) $('.facts').append(make('dt', '', f.label), make('dd', '', f.value));
    const frame = $('.portrait');
    if (site.photo) { const i = picture(site.photo); i.alt = `Photo of ${site.name || 'me'}`; i.onerror = () => i.replaceWith(make('div', 'blank', 'Photo not found')); frame.append(i); }
    else frame.append(make('div', 'blank', 'Your photo'));
  };

  const fillJobs = () => {
    if (!jobs.length) return hideSection('experience');
    for (const j of jobs) {
      const li = make('li', 'job');
      const rest = make('p', 'job-rest', j.place || '');
      if (j.dates) rest.append(make('span', 'job-dates', j.dates));
      if (j.text) rest.append(make('span', 'job-text', j.text));
      li.append(make('span', 'job-when', j.when || ''), make('h3', '', j.role || ''), rest, make('i', 'lamp'));
      $('.job-list').append(li);
    }
  };

  const fillSkills = () => {
    if (!tiers.some(t => t.items.length)) return hideSection('skills');
    for (const t of tiers) {
      if (!t.items.length) continue;
      const box = make('div', t.cls), ul = make('ul');
      t.items.forEach(s => ul.append(make('li', '', s)));
      box.append(make('h3', '', t.title), ul);
      $('.skills-list').append(box);
    }
  };

  const projectCard = (p, big) => {
    const n = make(p.link ? 'a' : 'article', 'project' + (big ? ' big' : ''));
    if (p.link) { n.href = p.link; if (/^https?:/.test(p.link)) { n.target = '_blank'; n.rel = 'noopener'; } }
    const pic = make('div', 'project-pic');
    if (p.image) { const i = picture(p.image); i.alt = `Picture of ${p.name || 'the project'}`; i.onerror = () => i.replaceWith(make('div', 'blank', 'Picture not found')); pic.append(i); }
    else pic.append(make('div', 'blank', 'Project image'));
    n.append(pic, make('h3', '', p.name || ''), make('p', '', p.text || ''));
    return n;
  };

  const fillProjects = () => {
    const all = list(site.projects);
    if (!all.length) return hideSection('projects');
    for (let i = 0; i < all.length; i += 3) {
      const three = all.slice(i, i + 3), g = make('div', 'group' + ((i / 3) % 2 ? ' flip' : '') + (three.length === 1 ? ' solo' : ''));
      g.append(projectCard(three[0], true));
      if (three.length > 1) { const side = make('div', 'group-side'); three.slice(1).forEach(p => side.append(projectCard(p))); g.append(side); }
      $('.project-groups').append(g);
    }
  };

  const fillRecords = () => {
    let any = false;
    for (const key of ['education', 'certificates']) {
      const col = $(`[data-list="${key}"]`), items = list(site[key]);
      if (!items.length) { col.hidden = true; continue; }
      any = true;
      for (const r of items) { const li = make('li'); li.append(make('h3', '', r.name || ''), make('p', '', r.detail || '')); $('ul', col).append(li); }
    }
    if (!any) hideSection('records');
  };

  const fillContact = () => {
    const c = site.contact || {}, box = $('.contact-actions');
    const button = (label, href, cls) => { const a = make('a', 'btn ' + cls, label); a.href = href; box.append(a); return a; };
    if (c.email) button('Email me', `mailto:${c.email}`, 'btn-main');
    if (c.phone) button(`Call ${c.phone.replace(/ /g, '\u00A0')}`, `tel:${c.phone.replace(/[^\d+]/g, '')}`, 'btn-more');
    if (c.cv) button('Download my CV', c.cv, 'btn-more').setAttribute('download', '');
    $('.foot-name').textContent = site.name && site.name !== 'Your name' ? site.name : site.siteName || 'My Saju';
    for (const l of list(c.links)) {
      if (!l.url) continue;
      const li = make('li'), a = make('a', '', l.label || l.url);
      a.href = l.url; a.target = '_blank'; a.rel = 'noopener';
      li.append(a); $('.foot-links').append(li);
    }
  };

  const fillMenu = () => {
    for (const [id, label] of menuItems) {
      if (!shown(id)) continue;
      const a = make('a', '', label); a.href = '#' + id; $('#nav').append(a);
    }
  };

  /* ------------------------------------------------- cliff: one lamp per job */
  // Top edge of the cliff on the frame, measured from the rendered picture
  const RIDGE = [[106, 641], [132, 650], [150, 651.5], [168, 667.7], [186, 668], [204, 679.6], [222, 671.2], [240, 684.2], [258, 682],
    [276, 693.5], [294, 689.2], [312, 701.5], [330, 732], [348, 764.6], [366, 783.5], [384, 811], [402, 868.8], [420, 887.3],
    [438, 888], [456, 866], [474, 898.5], [492, 932.7], [510, 938]];
  const cliff = { lamps: [], lines: [], entries: [] };

  const alongRidge = t => {
    const step = RIDGE.map((p, i) => i ? Math.hypot(p[0] - RIDGE[i - 1][0], p[1] - RIDGE[i - 1][1]) : 0);
    let left = t * step.reduce((a, b) => a + b);
    for (let i = 1; i < RIDGE.length; i++) {
      if (left <= step[i]) { const k = left / step[i]; return [0, 1].map(d => RIDGE[i - 1][d] + (RIDGE[i][d] - RIDGE[i - 1][d]) * k); }
      left -= step[i];
    }
    return RIDGE[RIDGE.length - 1];
  };

  const buildCliff = () => {
    if (!jobs.length) return;
    const box = $('.cliff'), svg = $('.cliff-lines');
    box.append(picture(`images/cliff${phone ? '-s' : ''}.webp`));
    cliff.entries = [...document.querySelectorAll('.job')];
    jobs.forEach((_, i) => {
      const [x, y] = alongRidge(jobs.length === 1 ? .12 : i / (jobs.length - 1));
      const lamp = make('div', 'lamp');
      lamp.style.left = `${(x + 80) / 800 * 100}%`; lamp.style.top = `${(y - 522) / 740 * 100}%`;
      box.append(lamp); cliff.lamps.push(lamp);
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      svg.append(line); cliff.lines.push(line);
    });
  };

  /* -------------------------------------------------- skills on their summits */
  const SUMMITS = {
    near: [[1252, 608, 236], [680, 680.7, 236], [78, 612.7, 548]],
    mid: [[982, 518.7, 296], [1374, 489.3, 296], [172, 510.7, 366], [544, 558.7, 296]],
    far: [[1102, 388, 346], [406, 420, 346], [776, 466, 346]]
  };
  const peaks = [];
  const buildPeaks = () => {
    const extra = [];
    for (const t of tiers) t.items.forEach((skill, i) => {
      const spot = SUMMITS[t.cls][i];
      if (!spot) return extra.push(skill);
      const n = make('div', 'peak ' + t.cls);
      n.style.cssText = `--x:${spot[0]};--tip:${spot[1]};--top:${spot[2]};--lean:${spot[0] < 120 ? -18 : -50}%`;
      n.append(make('b', '', skill), make('i'));
      $('.peaks').append(n); peaks.push(n);
    });
    if (extra.length) $('.skills-more').textContent = `Also: ${extra.join(', ')}.`;
  };

  /* ----------------------------------------------------------------- motion */
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = matchMedia('(hover: hover) and (pointer: fine)');
  const state = { y: scrollY, mx: 0, my: 0, tx: 0, ty: 0, intro: 1, last: 0 };
  let vh = innerHeight, unit = 1, spots = {};

  const top = n => { let y = 0; for (; n; n = n.offsetParent) y += n.offsetTop; return y; };
  const measure = () => {
    root.classList.toggle('still', calm.matches);
    root.classList.toggle('listed', innerWidth < 900 || innerWidth / innerHeight < 1.42);
    vh = $('.opening .stage').offsetHeight;
    unit = Math.max(innerWidth / 1600, vh / 1000);
    for (const [key, s] of Object.entries(SCENES)) spots[key] = { top: top(s.section), height: s.section.offsetHeight };
    const e = $('.experience'); spots.experience = { top: top(e), height: e.offsetHeight };
    request();
  };

  const move = (layer, y, sway) => {
    const x = sway ? -state.mx * sway * 20 : 0;
    let down = y - (sway ? state.my * sway * 7 : 0);
    if (layer.name === 'sky') down = Math.min(0, down);      // never show a gap above the sky
    layer.node.style.transform = `translate3d(${x.toFixed(2)}px,${down.toFixed(2)}px,0)`;
  };

  const drawOpening = (s, y, raw) => {
    const here = clamp(y - s.top, 0, vh * 1.1), exact = clamp(raw - s.top, 0, vh * 1.1);
    for (const l of SCENES.opening.layers) {
      if (l.name === 'ground') { l.node.style.transform = `translate3d(0,${-exact}px,0)`; continue; }
      const drop = state.intro * l.speed * 150 * unit;
      move(l, (l.name === 'fore' ? -exact : -here * l.speed) + drop, l.speed);
    }
    const text = $('.opening-text'), cue = $('.cue'), fade = clamp(1 - exact / (vh * .28));
    text.style.transform = `translate3d(0,${-here * .6}px,0)`;
    text.style.visibility = cue.style.visibility = fade ? '' : 'hidden';
    if (root.classList.contains('lit')) text.style.opacity = fade;
    cue.style.opacity = fade;
  };

  const drawSkills = (s, y) => {
    const listed = root.classList.contains('listed'), run = Math.max(1, s.height - vh);
    const enter = (y + vh - s.top) / vh, p = listed ? clamp(enter) : clamp((y - s.top) / run);
    const settle = easeOut(listed ? enter / 1.1 : (enter - .15) / 1.15);
    const light = listed ? .34 : .10 + .25 * smooth(0, .9, p);
    for (const l of SCENES.skills.layers) { move(l, (1 - settle) * l.rise * unit, 0); if (l.over) l.over.style.opacity = light.toFixed(3); }
    peaks.forEach((n, i) => n.classList.toggle('on', p >= .05 + .5 * i / peaks.length));
  };

  const drawContact = (s, y) => {
    const run = Math.max(1, s.height - vh), p = clamp((y - s.top) / run), enter = (y + vh - s.top) / vh;
    const settle = easeOut((enter - .3) / 1.5), light = smooth(0, .85, p);
    for (const l of SCENES.contact.layers) {
      if (l.name === 'sun') { l.node.style.transform = `translate3d(0,${((1 - light) * 95 * unit).toFixed(2)}px,0)`; l.node.style.opacity = smooth(.25, .8, p).toFixed(3); }
      else move(l, (1 - settle) * l.rise * unit, l.rise / 215);
    }
    $('.dusk').style.opacity = (1 - light).toFixed(3);
  };

  const drawCliff = () => {
    if (root.classList.contains('listed') && getComputedStyle($('.cliff-lines')).display === 'none') return;
    const base = $('.cliff-stage').getBoundingClientRect();
    const ends = cliff.entries.map(n => n.getBoundingClientRect()), from = cliff.lamps.map(n => n.getBoundingClientRect());
    ends.forEach((r, i) => {
      const mid = r.top + r.height / 2, near = calm.matches ? .8 : smooth(.02, .2, mid / vh) * (1 - smooth(.72, 1, mid / vh));
      const line = cliff.lines[i];
      line.setAttribute('x1', from[i].left - base.left + 13); line.setAttribute('y1', from[i].top - base.top);
      line.setAttribute('x2', r.left - base.left - 24); line.setAttribute('y2', r.top - base.top + 20);
      line.style.opacity = (near * .42).toFixed(3);
      cliff.lamps[i].style.setProperty('--glow', (.25 + near * .75).toFixed(3));
    });
  };

  let frame = 0;
  const request = () => { if (!frame) frame = requestAnimationFrame(draw); };
  const draw = now => {
    frame = 0;
    const dt = Math.min(160, now - state.last || 16); state.last = now;
    const raw = scrollY, still = calm.matches;
    const glide = still ? 1 : 1 - Math.exp(-dt / 85), drift = still ? 1 : 1 - Math.exp(-dt / 260);
    state.y += (raw - state.y) * glide;
    if (Math.abs(raw - state.y) < .3 || Math.abs(raw - state.y) > vh * 2.5) state.y = raw;
    state.mx += (state.tx - state.mx) * drift; state.my += (state.ty - state.my) * drift;
    if (root.classList.contains('ready') && state.intro > 0) state.intro = still ? 0 : Math.max(0, state.intro - state.intro * (1 - Math.exp(-dt / 520)) - .0004);

    const seen = s => raw + vh > s.top - vh * .3 && raw < s.top + s.height + vh * .1;
    for (const key of Object.keys(SCENES)) {
      const on = !SCENES[key].section.hidden && seen(spots[key]);
      SCENES[key].stage.classList.toggle('live', on);
      if (!on) continue;
      if (still) { SCENES[key].layers.forEach(l => { l.node.style.transform = 'none'; if (l.over) l.over.style.opacity = .4; }); peaks.forEach(n => n.classList.add('on')); continue; }
      if (key === 'opening') drawOpening(spots[key], state.y, raw);
      if (key === 'skills') drawSkills(spots[key], state.y);
      if (key === 'contact') drawContact(spots[key], state.y);
    }
    if (jobs.length && seen(spots.experience)) drawCliff();

    const busy = state.y !== raw || (root.classList.contains('ready') && state.intro > 0) ||
      Math.abs(state.tx - state.mx) > .002 || Math.abs(state.ty - state.my) > .002;
    if (busy) request();
  };

  /* -------------------------------------------------------------------- bar */
  const bar = $('#bar'), menu = $('#menu');
  let lastY = scrollY;
  const setMenu = open => { bar.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu'; };
  const onScroll = () => {
    const y = scrollY;
    bar.classList.toggle('scrolled', y > vh * .5);
    if (Math.abs(y - lastY) > 6) { bar.classList.toggle('away', y > lastY && y > vh * .4 && !bar.classList.contains('open')); lastY = y; }
    request();
  };

  /* ------------------------------------------------------------------ start */
  fillText(); fillJobs(); fillSkills(); fillProjects(); fillRecords(); fillContact(); fillMenu();
  for (const [key, scene] of Object.entries(SCENES)) buildScene(key, scene);
  buildCliff(); buildPeaks();

  menu.addEventListener('click', () => setMenu(!bar.classList.contains('open')));
  $('#nav').addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && bar.classList.contains('open')) { setMenu(false); menu.focus(); } });
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', measure);
  calm.addEventListener('change', measure);
  addEventListener('pointermove', e => {
    if (!mouse.matches || calm.matches || e.pointerType === 'touch') return;
    state.tx = e.clientX / innerWidth * 2 - 1; state.ty = e.clientY / innerHeight * 2 - 1; request();
  }, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe($('main'));
  measure();

  // A scene appears once all its pictures are decoded, so it never builds up in pieces.
  const whole = scene => {
    const pics = [...scene.stage.querySelectorAll('.ly img')];
    const done = Promise.all(pics.map(i => { i.loading = 'eager'; return i.decode().catch(() => {}); }));
    return Promise.race([done, new Promise(r => setTimeout(r, 6000))]).then(() => $('.layers', scene.stage).classList.add('loaded'));
  };
  whole(SCENES.opening).then(() => {
    root.classList.add('ready'); request();
    setTimeout(() => { $('.opening-text').style.transition = 'none'; root.classList.add('lit'); request(); }, calm.matches ? 0 : 2400);
    // Then fetch the later scenes, ready for a jump from the menu.
    for (const key of ['skills', 'contact']) if (!SCENES[key].section.hidden) whole(SCENES[key]);
  });
})();
