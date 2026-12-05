(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  root.classList.add('js');
  $('#yr').textContent = new Date().getFullYear();

  /* ───── theme (light by default) ───── */
  const themeBtn = $('#themeBtn'), meta = $('#metaTheme');
  const paintTheme = t => {
    root.dataset.theme = t;
    themeBtn.setAttribute('aria-pressed', String(t === 'dark'));
    themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    meta.content = t === 'dark' ? '#140d09' : '#fbf4e6';
  };
  paintTheme(root.dataset.theme === 'dark' ? 'dark' : 'light');
  themeBtn.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    paintTheme(next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    requestAnimationFrame(() => window.dispatchEvent(new Event('themechange')));
  });

  /* ───── mobile menu ───── */
  const menuBtn = $('#menuBtn'), mnav = $('#mnav');
  const setMenu = open => {
    mnav.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  menuBtn.addEventListener('click', () => setMenu(mnav.hidden));
  mnav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !mnav.hidden) { setMenu(false); menuBtn.focus(); } });
  addEventListener('resize', () => { if (innerWidth > 980) setMenu(false); });
  document.addEventListener('click', e => { if (!mnav.hidden && !e.target.closest('.nav')) setMenu(false); });

  /* ───── nav, progress, scroll spy ───── */
  const nav = $('.nav'), bar = $('#progress');
  const links = $$('.nav__links a');
  const secs = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  let ticking = false;
  const update = () => {
    ticking = false;
    nav.classList.toggle('is-stuck', scrollY > 8);
    const max = root.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    const mid = scrollY + innerHeight * 0.4;
    let cur = null;
    secs.forEach(s => { if (s.offsetTop <= mid && s.offsetTop + s.offsetHeight > mid) cur = s.id; });
    links.forEach(a => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + cur)));
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();

  /* ───── reveal ───── */
  const rv = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } }), { threshold: .1 });
  $$('.reveal').forEach(el => rv.observe(el));

  /* ───── cursor glow, tilt, magnetic buttons (fine pointers only) ───── */
  if (fine && !reduce) {
    const glow = $('#cursorGlow'); let gx = 0, gy = 0, tx = 0, ty = 0, on = false;
    addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; if (!on) { on = true; glow.classList.add('on'); gx = tx; gy = ty; } });
    const follow = () => { gx += (tx - gx) * .12; gy += (ty - gy) * .12; glow.style.transform = `translate(${gx}px,${gy}px)`; requestAnimationFrame(follow); };
    follow();

    $$('[data-tilt]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--rx', ((.5 - py) * 9).toFixed(2) + 'deg');
        el.style.setProperty('--ry', ((px - .5) * 11).toFixed(2) + 'deg');
        el.style.setProperty('--mx', (px * 100).toFixed(1) + '%'); el.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });

    $$('.btn').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--tx', ((e.clientX - r.left - r.width / 2) * .18).toFixed(1) + 'px');
        b.style.setProperty('--ty', ((e.clientY - r.top - r.height / 2) * .28).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--tx', '0px'); b.style.setProperty('--ty', '0px'); });
    });
  }

  /* ───── terminal ───── */
  const body = $('#termBody'), form = $('#termForm'), input = $('#termInput');
  const P = '<span class="p">kartik@soc:~$</span> ';
  const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const CMDS = {
    help: () => 'commands: <span class="k">whoami</span> <span class="k">experience</span> <span class="k">projects</span> <span class="k">skills</span> <span class="k">certs</span> <span class="k">education</span> <span class="k">achievements</span> <span class="k">contact</span> <span class="k">clear</span>',
    whoami: () => 'Kartik Pareek · Cybersecurity Engineer<br>SOC &amp; detection engineering · IT/OT security · Jaipur, India',
    experience: () => '2026-09 → now&nbsp; AdVran · Cybersecurity &amp; Operations Engineer (SOC Tier-1, EDR triage)<br>2026-01&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; JRS Innovation (Oxmaint) · Cybersecurity Eng. Intern, Industrial IoT<br>2025-06 → 07&nbsp;&nbsp;&nbsp; MNIT Jaipur · Software Development Intern<br>2024-06 → 08&nbsp;&nbsp;&nbsp; CDAC Noida · Security Testing Intern (VAPT)',
    projects: () => '<span class="ok">●</span> soc-l1-triage&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;running (AdVran)<br><span class="ok">●</span> security-infra&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;running (AdVran)<br><span class="ok">●</span> wazuh-siem-it-ot&nbsp;&nbsp;&nbsp;&nbsp;deployed<br><span class="ok">●</span> it-ot-segmentation&nbsp;&nbsp;&nbsp;&nbsp;implemented<br><span class="ok">●</span> sentinel-splunk-lab&nbsp;&nbsp;&nbsp;home lab<br><span class="ok">●</span> hermes-soc-triage&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;project &nbsp;<span class="o">(→ #projects)</span>',
    skills: () => 'SIEM: Wazuh · Sentinel KQL · Splunk SPL · Sigma<br>IR: triage · Sysmon · auditd · n8n · evidence &amp; timelines<br>IT/OT: IEC 62443 · Purdue · Modbus · iptables · VLAN<br>VAPT: Burp · SQLMap · Nessus · Nmap · CVSS v3.1',
    certs: () => 'Google Cloud Associate Cloud Engineer<br>EC-Council CSA<br>CDAC Security Testing<br>CDAC Master Defender Trainer',
    education: () => 'B.Tech CSE · Government Engineering College, Ajmer<br>2022–2026 · CGPA 8.12 / 10',
    achievements: () => 'Finalist · NFSU National Cybersecurity Hackathon 2025<br>Finalist · IIIT Delhi Hackathon 2024<br>Tech Lead · Cybersecurity Club, GECA Ajmer<br>TryHackMe · 10warewolf01',
    contact: () => 'kartikpareek614@gmail.com<br>github.com/KARTIK614 · linkedin.com/in/kartik-pareek-783b5123a',
  };
  const add = html => { const p = document.createElement('p'); p.innerHTML = html; body.appendChild(p); body.scrollTop = body.scrollHeight; };
  form.addEventListener('submit', e => {
    e.preventDefault();
    const raw = input.value.trim(); input.value = '';
    if (!raw) return;
    const cmd = raw.toLowerCase();
    add(P + esc(raw));
    if (cmd === 'clear') { body.innerHTML = ''; return; }
    if (CMDS[cmd]) add('<span class="o">' + CMDS[cmd]() + '</span>');
    else add('<span class="err">command not found:</span> ' + esc(raw) + ' &nbsp;(try <span class="k">help</span>)');
  });
  $('#term').addEventListener('click', e => { if (!e.target.closest('a,button')) input.focus({ preventScroll: true }); });

  if (!reduce) {
    const first = body.children, hidden = [...first].slice(1);
    hidden.forEach(el => el.style.display = 'none');
    const cmdP = first[0], full = 'cat profile.txt';
    cmdP.innerHTML = P + '<span id="typed"></span><span class="caret"></span>';
    let i = 0;
    const tick = () => {
      $('#typed').textContent = full.slice(0, ++i);
      if (i < full.length) setTimeout(tick, 55 + Math.random() * 40);
      else setTimeout(() => {
        cmdP.innerHTML = P + full;
        hidden.forEach((el, k) => setTimeout(() => { el.style.display = ''; body.scrollTop = body.scrollHeight; }, k * 320));
      }, 260);
    };
    setTimeout(tick, 500);
  }

  /* ───── lifecycle tabs (synced with the 3D gates) ───── */
  const tabs = $$('.pipe [role=tab]');
  const panels = tabs.map(t => $('#' + t.getAttribute('aria-controls')));
  const pick = (i, focus, silent) => {
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; panels[k].hidden = k !== i; });
    if (focus) tabs[i].focus();
    if (!silent) window.dispatchEvent(new CustomEvent('pipe:select', { detail: i }));
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(i));
    t.addEventListener('keydown', e => {
      const n = tabs.length;
      if (['ArrowRight', 'ArrowDown'].includes(e.key)) { e.preventDefault(); pick((i + 1) % n, true); }
      if (['ArrowLeft', 'ArrowUp'].includes(e.key)) { e.preventDefault(); pick((i - 1 + n) % n, true); }
      if (e.key === 'Home') { e.preventDefault(); pick(0, true); }
      if (e.key === 'End') { e.preventDefault(); pick(n - 1, true); }
    });
  });
  window.addEventListener('pipe:pick', e => pick(e.detail, false, true));

  /* ───── toolbox: filter + spotlight ───── */
  const grid = $('#tbGrid');
  if (grid) {
    const cards = $$('.tool', grid), fs = $$('.tb__f');
    fs.forEach(btn => btn.addEventListener('click', () => {
      const f = btn.dataset.f;
      fs.forEach(b => { const on = b === btn; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
      let n = 0;
      cards.forEach(c => { const off = f !== 'all' && c.dataset.k !== f; c.classList.remove('pop'); c.classList.toggle('is-off', off); if (!off) { c.style.setProperty('--d', (n++ * 22) + 'ms'); void c.offsetWidth; c.classList.add('pop'); } });
    }));
    grid.addEventListener('pointermove', e => {
      const c = e.target.closest('.tool'); if (!c || c.classList.contains('is-off')) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  }


  /* ───── 3D badge ───── */
  const idCard = $('#idCard');
  if (idCard) {
    const front = $('#idFront'), back = $('#idBack'), flipBtn = $('#flipId');
    let flipped = false;
    const setFlip = f => {
      flipped = f; idCard.style.setProperty('--flip', f ? '180deg' : '0deg');
      front.inert = f; back.inert = !f; flipBtn.setAttribute('aria-pressed', String(f));
      flipBtn.textContent = f ? 'Flip back' : 'Flip badge';
    };
    flipBtn.addEventListener('click', () => setFlip(!flipped));
    idCard.addEventListener('dblclick', () => setFlip(!flipped));
    if (!fine) idCard.addEventListener('click', e => { if (!e.target.closest('a')) setFlip(!flipped); });
    if (fine && !reduce) {
      idCard.addEventListener('pointermove', e => {
        const r = idCard.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        idCard.style.setProperty('--rx', ((.5 - py) * 16).toFixed(1) + 'deg');
        idCard.style.setProperty('--ry', ((px - .5) * 22).toFixed(1) + 'deg');
        $$('.id__face', idCard).forEach(f => { f.style.setProperty('--mx', (px * 100).toFixed(0) + '%'); f.style.setProperty('--my', (py * 100).toFixed(0) + '%'); });
      });
      idCard.addEventListener('pointerleave', () => { idCard.style.setProperty('--rx', '0deg'); idCard.style.setProperty('--ry', '0deg'); });
    }
  }

  /* ───── contact ───── */
  const EMAIL = 'kartikpareek614@gmail.com';
  $('#copyMail').addEventListener('click', async e => {
    try { await navigator.clipboard.writeText(EMAIL); e.target.textContent = 'Copied'; }
    catch { e.target.textContent = 'Press Ctrl+C'; }
    setTimeout(() => e.target.textContent = 'Copy', 1800);
  });
  const need = $('#need');
  $$('[data-need]').forEach(a => a.addEventListener('click', () => {
    const opt = [...need.options].find(o => o.dataset.id === a.dataset.need);
    if (opt) need.value = opt.value;
  }));
  const cf = $('#contactForm'), note = $('#formNote');
  cf.addEventListener('submit', e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(cf));
    let ok = true;
    ['name', 'message'].forEach(k => { const el = cf.elements[k]; const bad = !d[k].trim(); el.classList.toggle('invalid', bad); if (bad) ok = false; });
    if (!ok) { note.textContent = 'Please add your name and a short message.'; return; }
    const subject = `Security enquiry: ${d.need}`;
    const text = `Hi Kartik,\n\n${d.message}\n\n— ${d.name}${d.org ? ' · ' + d.org : ''}\nTopic: ${d.need}\n`;
    note.textContent = 'Opening your email app…';
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  });
})();
