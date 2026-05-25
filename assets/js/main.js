/* e4grid — interactions
   - scroll reveal via IntersectionObserver
   - typewriter on hero tagline
   - animated power-grid svg in hero
*/

(function () {
  // ---- scroll reveal ----
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.05, rootMargin: '0px 0px -4% 0px' }
  );
  // Reveal any element already in (or above) the viewport on load — so above-the-fold
  // content shows immediately without waiting for the observer's first async tick.
  const vh = window.innerHeight;
  document.querySelectorAll('.reveal, .reveal-stagger').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.top < vh * 0.9) {
      el.classList.add('in');
    } else {
      io.observe(el);
    }
  });

  // ---- typewriter ----
  const tw = document.querySelector('[data-typewriter]');
  if (tw) {
    const phrases = JSON.parse(tw.dataset.typewriter);
    const out = tw.querySelector('.tw-text');
    const cursor = tw.querySelector('.cursor');
    let pi = 0, ci = 0, deleting = false;

    function tick() {
      const phrase = phrases[pi];
      if (!deleting) {
        ci++;
        out.textContent = phrase.slice(0, ci);
        if (ci === phrase.length) {
          deleting = true;
          setTimeout(tick, 2200);
          return;
        }
        setTimeout(tick, 38 + Math.random() * 50);
      } else {
        ci--;
        out.textContent = phrase.slice(0, ci);
        if (ci === 0) {
          deleting = false;
          pi = (pi + 1) % phrases.length;
          setTimeout(tick, 350);
          return;
        }
        setTimeout(tick, 18);
      }
    }
    setTimeout(tick, 700);
  }

  // ---- animated power-grid hero svg ----
  const gridHost = document.querySelector('.hero__grid');
  if (gridHost) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 1200 700');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');

    // generate a sparse jittered grid of nodes
    const cols = 9, rows = 5;
    const cellW = 1200 / (cols - 1);
    const cellH = 700 / (rows - 1);
    const nodes = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (Math.random() < 0.18) continue; // drop a few
        nodes.push({
          x: c * cellW + (Math.random() - 0.5) * cellW * 0.35,
          y: r * cellH + (Math.random() - 0.5) * cellH * 0.4,
          r, c,
          big: Math.random() < 0.18,
        });
      }
    }

    // edges: connect each node to a couple of near neighbours
    const edges = [];
    nodes.forEach((n, i) => {
      const partners = nodes
        .map((m, j) => ({ j, d: Math.hypot(n.x - m.x, n.y - m.y) }))
        .filter((p) => p.j !== i)
        .sort((a, b) => a.d - b.d)
        .slice(0, 2 + Math.floor(Math.random() * 2));
      partners.forEach((p) => {
        if (p.d < cellW * 1.8 && p.j > i) edges.push({ a: i, b: p.j, d: p.d });
      });
    });

    // draw edges first
    edges.forEach((e) => {
      const a = nodes[e.a], b = nodes[e.b];
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', a.x);
      line.setAttribute('y1', a.y);
      line.setAttribute('x2', b.x);
      line.setAttribute('y2', b.y);
      line.setAttribute('stroke', 'rgba(107,168,79,0.18)');
      line.setAttribute('stroke-width', '1');
      svg.appendChild(line);
    });

    // a couple of "pulse" lines that highlight + travel
    const pulseEdges = [];
    for (let k = 0; k < 6; k++) {
      const e = edges[Math.floor(Math.random() * edges.length)];
      if (!e) continue;
      const a = nodes[e.a], b = nodes[e.b];
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', a.x);
      line.setAttribute('y1', a.y);
      line.setAttribute('x2', b.x);
      line.setAttribute('y2', b.y);
      line.setAttribute('stroke', 'rgba(107,168,79,0.65)');
      line.setAttribute('stroke-width', '1.2');
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      line.setAttribute('stroke-dasharray', `${len * 0.12} ${len}`);
      line.setAttribute('stroke-dashoffset', len);
      const anim = document.createElementNS(NS, 'animate');
      anim.setAttribute('attributeName', 'stroke-dashoffset');
      anim.setAttribute('from', len);
      anim.setAttribute('to', -len * 0.12);
      anim.setAttribute('dur', `${2.5 + Math.random() * 2.5}s`);
      anim.setAttribute('begin', `${Math.random() * 3}s`);
      anim.setAttribute('repeatCount', 'indefinite');
      line.appendChild(anim);
      svg.appendChild(line);
      pulseEdges.push(line);
    }

    // nodes
    nodes.forEach((n) => {
      if (n.big) {
        const ring = document.createElementNS(NS, 'circle');
        ring.setAttribute('cx', n.x);
        ring.setAttribute('cy', n.y);
        ring.setAttribute('r', 10);
        ring.setAttribute('fill', 'none');
        ring.setAttribute('stroke', 'rgba(107,168,79,0.35)');
        ring.setAttribute('stroke-width', '1');
        svg.appendChild(ring);

        const animR = document.createElementNS(NS, 'animate');
        animR.setAttribute('attributeName', 'r');
        animR.setAttribute('values', '4;14;4');
        animR.setAttribute('dur', `${3 + Math.random() * 2}s`);
        animR.setAttribute('repeatCount', 'indefinite');
        ring.appendChild(animR);

        const animO = document.createElementNS(NS, 'animate');
        animO.setAttribute('attributeName', 'opacity');
        animO.setAttribute('values', '0.6;0;0.6');
        animO.setAttribute('dur', `${3 + Math.random() * 2}s`);
        animO.setAttribute('repeatCount', 'indefinite');
        ring.appendChild(animO);
      }

      const dot = document.createElementNS(NS, 'circle');
      dot.setAttribute('cx', n.x);
      dot.setAttribute('cy', n.y);
      dot.setAttribute('r', n.big ? 2.6 : 1.6);
      dot.setAttribute('fill', n.big ? 'rgb(107,168,79)' : 'rgba(232,230,223,0.55)');
      svg.appendChild(dot);
    });

    gridHost.appendChild(svg);
  }

  // ---- mark active nav link ----
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.site-nav a').forEach((a) => {
    const href = a.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) a.classList.add('is-active');
    if (path === 'index.html' && href === 'index.html') a.classList.add('is-active');
  });
})();
