// animations.js — loads after script.js and adds the animated layer
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = document.querySelector('.hero');

  /* 1. Scroll progress bar */
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  document.body.appendChild(bar);
  addEventListener('scroll', () => {
    const d = document.documentElement;
    bar.style.transform = `scaleX(${d.scrollTop / (d.scrollHeight - d.clientHeight) || 0})`;
  }, { passive: true });

  /* 2. Live network topology behind the hero */
  const cv = document.createElement('canvas');
  cv.className = 'net-bg';
  cv.setAttribute('aria-hidden', 'true');
  hero.prepend(cv);
  const ctx = cv.getContext('2d');
  const DPR = Math.min(devicePixelRatio || 1, 2);
  const LINK = 150;
  let W, H, nodes = [], packets = [], mouse = { x: -999, y: -999 }, running = true;

  function size() {
    W = innerWidth; H = hero.offsetHeight;
    cv.width = W * DPR; cv.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const n = Math.round(Math.min(55, (W * H) / 20000));
    nodes = Array.from({ length: n }, (_, i) => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
      server: i % 7 === 0 // a few bigger "server" nodes
    }));
    packets = [];
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (const n of nodes) {
      if (!reduce) { n.x += n.vx; n.y += n.vy; }
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
    }
    const links = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK) {
          links.push([a, b]);
          ctx.strokeStyle = `rgba(91,157,255,${0.18 * (1 - d / LINK)})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      // cursor acts as a node that connects to anything nearby
      const a = nodes[i], dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (dm < LINK * 1.3) {
        ctx.strokeStyle = `rgba(74,222,128,${0.35 * (1 - dm / (LINK * 1.3))})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
    for (const n of nodes) {
      ctx.fillStyle = n.server ? 'rgba(91,157,255,.9)' : 'rgba(154,168,194,.55)';
      if (n.server) ctx.fillRect(n.x - 3, n.y - 3, 6, 6);
      else { ctx.beginPath(); ctx.arc(n.x, n.y, 1.8, 0, 7); ctx.fill(); }
    }
    // packets travelling along links
    if (!reduce && links.length && packets.length < 14 && Math.random() < 0.08) {
      const [a, b] = links[(Math.random() * links.length) | 0];
      packets.push({ a, b, t: 0, s: 0.008 + Math.random() * 0.012 });
    }
    packets = packets.filter(p => (p.t += p.s) < 1);
    for (const p of packets) {
      const x = p.a.x + (p.b.x - p.a.x) * p.t, y = p.a.y + (p.b.y - p.a.y) * p.t;
      ctx.fillStyle = '#4ade80';
      ctx.shadowColor = '#4ade80'; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 7); ctx.fill();
      ctx.shadowBlur = 0;
    }
    if (running && !reduce) requestAnimationFrame(draw);
  }

  hero.addEventListener('pointermove', e => {
    const r = cv.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
  new IntersectionObserver(([e]) => {
    const was = running; running = e.isIntersecting;
    if (running && !was && !reduce) requestAnimationFrame(draw);
  }).observe(hero);
  addEventListener('resize', () => { size(); if (reduce) draw(); });
  size(); draw();

  /* 3. Terminal replaying real lab commands */
  const visual = document.querySelector('.hero-visual');
  const term = document.createElement('div');
  term.className = 'terminal';
  term.innerHTML = '<div class="term-bar"><i></i><i></i><i></i><span>ananthu@rhel-lab:~</span></div><pre class="term-body" aria-label="Terminal demo"></pre>';
  visual.prepend(term);
  const out = term.querySelector('.term-body');
  const lines = [
    ['cmd', 'sudo lvextend -r -L +2G /dev/vg_data/lv_web'],
    ['ok', 'Size of logical volume changed. Filesystem resized online.'],
    ['cmd', 'getenforce'],
    ['ok', 'Enforcing'],
    ['cmd', 'sudo firewall-cmd --list-services'],
    ['out', 'http https ssh'],
    ['cmd', 'ping -c1 10.0.0.2'],
    ['out', '64 bytes from 10.0.0.2: icmp_seq=1 ttl=64 time=0.41 ms'],
    ['cmd', 'systemctl is-active nginx gunicorn'],
    ['ok', 'active\nactive'],
  ];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const row = (cls, text) => {
    const s = document.createElement('span');
    s.className = cls; s.textContent = text;
    out.append(s, '\n'); return s;
  };
  async function play() {
    for (;;) {
      out.textContent = '';
      for (const [type, text] of lines) {
        if (type !== 'cmd') { row(type, text); await sleep(500); continue; }
        const s = row('cmd', '');
        s.classList.add('typing');
        for (const ch of text) { s.textContent += ch; await sleep(28 + Math.random() * 40); }
        s.classList.remove('typing');
        await sleep(350);
      }
      await sleep(3500);
    }
  }
  if (reduce) lines.forEach(([t, x]) => row(t, x)); else play();

  /* 4. Rotating role line */
  const role = document.querySelector('.role');
  const roles = ['Cloud & Linux infrastructure', 'Linux system administration', 'AWS deployments', 'Networking & firewalls'];
  if (role && !reduce) {
    let i = 0;
    setInterval(() => {
      role.classList.add('swap');
      setTimeout(() => {
        i = (i + 1) % roles.length;
        role.textContent = roles[i];
        role.classList.remove('swap');
      }, 300);
    }, 3000);
  }

  /* 5. Stagger cards so a grid fills in one after another */
  document.querySelectorAll('.skills-grid, .projects-grid').forEach(g =>
    [...g.children].forEach((c, i) => { c.style.transitionDelay = `${(i % 3) * 90}ms`; })
  );

  /* 6. Cursor spotlight on cards */
  document.querySelectorAll('.card').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', `${e.clientX - r.left}px`);
      c.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
})();
