(() => {
  const root = document.documentElement;

  // Year
  document.getElementById('year').textContent = new Date().getFullYear();

  // Years of experience, counted from the first software job (LnData, April 2022)
  const CAREER_START = new Date(2022, 3, 1);
  const now = new Date();
  let yrs = now.getFullYear() - CAREER_START.getFullYear();
  if (now.getMonth() < CAREER_START.getMonth()) yrs -= 1;
  document.querySelectorAll('.yrs').forEach((n) => { n.textContent = yrs; });

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // The newest version's bar starts as long as the one before it and moves to its own length once it scrolls into view
  if (!calm) {
    const barIO = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      barIO.unobserve(target);
      const style = getComputedStyle(target);
      target.animate(
        { transform: [`scaleX(${style.getPropertyValue('--from')})`, 'none'], backgroundColor: [style.getPropertyValue('--before'), style.getPropertyValue('--green')] },
        { duration: 1200, delay: 250, fill: 'backwards', easing: 'cubic-bezier(.16,1,.3,1)', pseudoElement: '::after' },
      );
    }));
    document.querySelectorAll('.result .now').forEach((bar) => barIO.observe(bar));
  }

  // Demos: each plays once when it scrolls into view. A click on a step stops it there.
  document.querySelectorAll('.demo').forEach((demo) => {
    const steps = [...demo.querySelectorAll('.steps button')];
    const parts = [...demo.querySelectorAll('[data-s]')];
    const play = demo.querySelector('.play');
    let step = steps.length;
    let timer;
    const show = (n) => {
      step = n;
      parts.forEach((el) => el.toggleAttribute('data-wait', el.dataset.s > n));
      steps.forEach((b, i) => (i === n - 1 ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
    };
    const stop = () => { clearInterval(timer); timer = 0; play.textContent = 'Play'; };
    const start = () => {
      if (step === steps.length) show(1);
      timer = setInterval(() => { show(step + 1); if (step === steps.length) stop(); }, 700);
      play.textContent = 'Pause';
    };
    steps.forEach((b, i) => b.addEventListener('click', () => { stop(); show(i + 1); }));
    play.addEventListener('click', () => (timer ? stop() : start()));
    stop();
    play.hidden = false;
    show(calm ? steps.length : 1);
    if (!calm) {
      new IntersectionObserver(([entry], io) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        if (step === 1 && !timer) start();
      }, { threshold: 1 }).observe(demo.querySelector('.steps'));
    }
  });

  // The long lists are folded on phones and always open on wider screens
  const phone = matchMedia('(max-width: 900px)');
  const fold = () => document.querySelectorAll('.fold').forEach((d) => { d.open = !phone.matches; });
  fold();
  phone.addEventListener('change', fold);

  // YouTube facade: load the player only when clicked
  document.querySelectorAll('.yt').forEach((box) => {
    box.querySelector('.yt-play').addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${box.dataset.yt}?autoplay=1&rel=0`;
      f.title = box.dataset.title;
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      f.allowFullscreen = true;
      box.replaceChildren(f);
      f.focus();
    });
  });

  // Theme toggle
  const isDark = () =>
    root.dataset.theme ? root.dataset.theme === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.getElementById('themeToggle').addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  // Mobile menu
  const menuBtn = document.getElementById('menuBtn');
  const navLinks = document.getElementById('navLinks');
  const setMenu = (open) => {
    navLinks.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  menuBtn.addEventListener('click', () => {
    const open = !navLinks.classList.contains('open');
    setMenu(open);
    if (open) navLinks.querySelector('a').focus();
  });
  navLinks.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  const header = navLinks.closest('header');
  header.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !navLinks.classList.contains('open')) return;
    setMenu(false);
    menuBtn.focus();
  });
  header.addEventListener('focusout', (e) => {
    if (e.relatedTarget && !header.contains(e.relatedTarget)) setMenu(false);
  });

  // Copy email with toast feedback
  const toast = document.getElementById('toast');
  let toastTimer;
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  };
  const copyText = async (text) => {
    try { await navigator.clipboard.writeText(text); return true; }
    catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (err) {}
      ta.remove(); return ok;
    }
  };
  document.querySelectorAll('.copy-email').forEach((btn) => btn.addEventListener('click', async () => {
    const ok = await copyText(btn.dataset.email);
    showToast(ok ? 'Email copied: ' + btn.dataset.email : btn.dataset.email);
  }));
  // Many visitors have no email app, so a mailto link alone can do nothing. Copy the address too.
  document.querySelectorAll('a[href^="mailto:"]').forEach((a) => a.addEventListener('click', async () => {
    const email = a.pathname;
    showToast(await copyText(email) ? 'Email copied: ' + email : email);
  }));

  // Active nav link: the last section whose top has passed 40% of the screen.
  // The last section is too short to get there, so it wins at the bottom of the page.
  const links = [...navLinks.querySelectorAll('a')].filter((a) => a.hash && document.getElementById(a.hash.slice(1)));
  const markActive = () => {
    const atEnd = window.innerHeight + window.scrollY >= root.scrollHeight - 2;
    const current = atEnd ? links.at(-1)
      : links.findLast((a) => document.getElementById(a.hash.slice(1)).getBoundingClientRect().top <= window.innerHeight * 0.4);
    links.forEach((a) => (a === current ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
  };
  window.addEventListener('scroll', markActive, { passive: true });
  window.addEventListener('resize', markActive);
  markActive();
})();
