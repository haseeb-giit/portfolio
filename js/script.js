const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Two themes matched to the photos: dark = Noir Red, light = Ember */
function setMode(mode) {
    root.dataset.mode = mode;
    const btn = $('#mode-btn');
    btn.innerHTML = "<i class='bx bx-palette'></i>";
    btn.setAttribute('aria-label', mode === 'dark' ? 'Switch to Ember theme' : 'Switch to Noir Red theme');
    try { localStorage.setItem('mode', mode); } catch (e) {}
}
setMode(root.dataset.mode || 'dark');
/* The new theme spreads out in a circle from wherever you tap */
function switchTheme(e) {
    const next = root.dataset.mode === 'dark' ? 'light' : 'dark';
    if (calm || !document.startViewTransition) return setMode(next);
    const box = $('#mode-btn').getBoundingClientRect();
    const x = e.clientX || box.x + box.width / 2, y = e.clientY || box.y + box.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(() => setMode(next)).ready.then(() => root.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 800, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' }
    ));
}
$('#mode-btn').onclick = switchTheme;
const photo = $('.photo');
photo.onclick = switchTheme;
/* Photo leans toward the mouse */
if (!calm) {
    const home = $('#home');
    home.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse') return;
        photo.style.setProperty('--ry', `${(e.clientX / innerWidth - .5) * 18 - 4}deg`);
        photo.style.setProperty('--rx', `${(.5 - e.clientY / innerHeight) * 12}deg`);
    });
    home.addEventListener('pointerleave', () => photo.removeAttribute('style'));
}

/* Mobile menu: closes on link tap, outside tap or Escape */
const menu = $('#menu-icon'), nav = $('.navbar');
function setMenu(open) {
    nav.classList.toggle('active', open);
    menu.setAttribute('aria-expanded', open);
    menu.innerHTML = `<i class='bx ${open ? 'bx-x' : 'bx-menu'}'></i>`;
}
menu.onclick = () => setMenu(!nav.classList.contains('active'));
addEventListener('click', e => { if (!e.target.closest('.header') || e.target.closest('.navbar a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

/* Typing effect */
const roles = ['Machine Learning Engineer', 'SQA Engineer', 'Web & App Developer', 'IoT Developer'];
let r = 0, n = 0, step = 1;
(function type() {
    if (calm) return void ($('.multiple-text').textContent = roles[0]);
    n += step;
    $('.multiple-text').textContent = roles[r].slice(0, n);
    let wait = step > 0 ? 80 : 40;
    if (n === roles[r].length) { step = -1; wait = 1500; }
    else if (n === 0) { step = 1; r = (r + 1) % roles.length; }
    setTimeout(type, wait);
})();

/* Reveal on scroll */
const revealer = new IntersectionObserver(list => list.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('active'); revealer.unobserve(en.target); }
}), { rootMargin: '0px 0px -60px' });
$$('.testimonial-item, .services-box, .award, .reveal').forEach(el => {
    el.classList.add('reveal');
    el.style.setProperty('--d', `${([...el.parentElement.children].indexOf(el) % 3) * 0.12}s`);
    revealer.observe(el);
});

/* Project filter and "show more" */
const cards = $$('[data-cat]'), more = $('#more-btn'), LIMIT = 6;
let filter = 'all', expanded = false;
function showProjects() {
    const match = cards.filter(c => filter === 'all' || c.dataset.cat.split(' ').includes(filter));
    cards.forEach(c => { const i = match.indexOf(c); c.hidden = i < 0 || (!expanded && i >= LIMIT); });
    more.hidden = match.length <= LIMIT;
    more.textContent = expanded ? 'Show fewer projects' : `Show all ${match.length} projects`;
}
$$('[data-filter]').forEach(b => b.onclick = () => {
    filter = b.dataset.filter; expanded = false;
    $$('[data-filter]').forEach(x => x.setAttribute('aria-pressed', x === b));
    showProjects();
});
more.onclick = () => {
    expanded = !expanded; showProjects();
    if (!expanded) $('#projects').scrollIntoView();
};
showProjects();

/* Active nav link, progress bar, back-to-top (one handler) */
const bar = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'progress' }));
function onScroll() {
    const max = root.scrollHeight - innerHeight;
    let id = 'home';
    $$('section').forEach(s => { if (scrollY >= s.offsetTop - 200) id = s.id; });
    if (max > 0 && scrollY >= max - 4) id = 'contact';
    $$('.navbar a').forEach(a => a.classList.toggle('active', a.hash === '#' + id));
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    $('.scroll-top').classList.toggle('active', scrollY > 500);
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
onScroll();
$('.scroll-top').onclick = () => scrollTo({ top: 0, behavior: 'smooth' });

/* Custom cursor: dot follows instantly, ring trails smoothly */
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !calm) {
    const make = c => document.body.appendChild(Object.assign(document.createElement('div'), { className: c }));
    const dot = make('cursor-dot'), ring = make('cursor-ring');
    let x = 0, y = 0, rx = 0, ry = 0, running = false;
    const move = (el, a, b) => el.style.transform = `translate(${a}px,${b}px)`;
    function follow() {
        rx += (x - rx) * .18; ry += (y - ry) * .18;
        move(ring, rx, ry);
        running = Math.abs(x - rx) + Math.abs(y - ry) > .1;
        if (running) requestAnimationFrame(follow);
    }
    addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse') return;
        x = e.clientX; y = e.clientY;
        if (!root.classList.contains('has-cursor')) { rx = x; ry = y; root.classList.add('has-cursor'); }
        move(dot, x, y);
        ring.classList.toggle('hover', !!e.target.closest('a, button, input[type=submit], .photo'));
        if (!running) { running = true; requestAnimationFrame(follow); }
    });
    addEventListener('pointerdown', () => ring.classList.add('down'));
    addEventListener('pointerup', () => ring.classList.remove('down'));
    root.addEventListener('mouseleave', () => root.classList.remove('has-cursor'));
}

/* Touch swipe draws a line that fades away; scrolling keeps working */
if ('ontouchstart' in window && !calm) {
    const canvas = document.body.appendChild(Object.assign(document.createElement('canvas'), { className: 'trail' }));
    const ctx = canvas.getContext('2d');
    const LIFE = 700;
    let points = [], drawing = false;
    function size() {
        const d = devicePixelRatio || 1;
        canvas.width = canvas.clientWidth * d; canvas.height = canvas.clientHeight * d;
        ctx.setTransform(d, 0, 0, d, 0, 0);
    }
    function draw() {
        const now = performance.now(), css = getComputedStyle(root);
        points = points.filter(p => now - p.t < LIFE);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.lineCap = 'round';
        for (let i = 1; i < points.length; i++) {
            const a = points[i - 1], b = points[i];
            if (b.start) continue;
            const k = 1 - (now - b.t) / LIFE;
            ctx.globalAlpha = k; ctx.lineWidth = 2 + 8 * k;
            ctx.strokeStyle = css.getPropertyValue(i % 24 < 12 ? '--a1' : '--a2');
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
        drawing = points.length > 0;
        if (drawing) requestAnimationFrame(draw);
    }
    function add(e, start) {
        const t = e.touches[0];
        points.push({ x: t.clientX, y: t.clientY, t: performance.now(), start });
        if (!drawing) { drawing = true; requestAnimationFrame(draw); }
    }
    addEventListener('touchstart', e => add(e, true), { passive: true });
    addEventListener('touchmove', e => add(e, false), { passive: true });
    addEventListener('resize', size);
    size();
}

/* "Coming soon" for documents not uploaded yet */
$$('a[href^="docs/"]').forEach(a => {
    fetch(a.getAttribute('href'), { method: 'HEAD' }).then(res => {
        if (res.status === 404) { a.textContent = 'Document coming soon'; a.removeAttribute('href'); }
    }).catch(() => {});
});

/* Contact form opens the visitor's email app */
$('#contact-form').addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(e.target);
    const body = `${d.get('message')}\n\n${d.get('name')} | ${d.get('email')} | ${d.get('number')}`;
    location.href = `mailto:haseeb.giit@gmail.com?subject=${encodeURIComponent(d.get('subject'))}&body=${encodeURIComponent(body)}`;
});

/* Count up the highlight numbers once visible */
const counter = new IntersectionObserver((entries, obs) => entries.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target, end = +el.dataset.count, t0 = performance.now();
    obs.unobserve(el);
    if (calm) return;
    requestAnimationFrame(function tick(t) {
        const k = Math.min(Math.max((t - t0) / 1200, 0), 1);
        el.textContent = Math.round(end * k);
        if (k < 1) requestAnimationFrame(tick);
    });
}));
$$('[data-count]').forEach(el => counter.observe(el));
