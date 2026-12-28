/* Progressive enhancements: the content, portraits and résumé require no JS. */
(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const mobile = matchMedia('(max-width: 880px)');
  const button = document.querySelector('#menu');
  const nav = document.querySelector('#nav');
  const links = [...nav.querySelectorAll('a')];
  document.body.classList.add('js-nav');
  button.hidden = false;
  function setMenu(open) {
    nav.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
  }
  button.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  mobile.addEventListener('change', () => setMenu(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {setMenu(false); button.focus();}
  });
  links.forEach(link => link.addEventListener('click', () => {if (mobile.matches) {setMenu(false); const target = document.querySelector(link.hash); target.setAttribute('tabindex','-1'); target.focus({preventScroll:true});}}));
  const header = document.querySelector('.header');
  const sections = links.map(link => document.querySelector(link.hash));
  let scrollFrame = 0;
  function updateScroll() {
    scrollFrame = 0;
    header.classList.toggle('scrolled', window.scrollY > 12);
    let active = -1;
    sections.forEach((section, i) => {if (section.getBoundingClientRect().top <= 160) active = i;});
    links.forEach((link, i) => {if (i === active) link.setAttribute('aria-current','location'); else link.removeAttribute('aria-current');});
  }
  window.addEventListener('scroll', () => {if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);}, {passive:true});
  updateScroll();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      if (!motion.matches) entry.target.classList.add('revealed');
      observer.unobserve(entry.target);
    }), {threshold:.12});
    document.querySelectorAll('.reveal').forEach(item => observer.observe(item));
  }
  document.querySelectorAll('.hero .btn').forEach(item => {
    item.addEventListener('pointermove', (e) => {
      if (!fine.matches || motion.matches) return;
      const box = item.getBoundingClientRect();
      item.style.setProperty('--mx', `${(e.clientX - box.left - box.width/2)*.11}px`);
      item.style.setProperty('--my', `${(e.clientY - box.top - box.height/2)*.14}px`);
    });
    item.addEventListener('pointerleave', () => {item.style.removeProperty('--mx'); item.style.removeProperty('--my');});
  });
  const copy = document.querySelector('#copy');
  const status = document.querySelector('#copy-status');
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('No clipboard API');
      await navigator.clipboard.writeText(copy.dataset.email);
      status.textContent = 'آدرس ایمیل کپی شد.';
    } catch (_) {
      const range = document.createRange();
      range.selectNodeContents(document.querySelector('.email'));
      const selected = window.getSelection();
      selected.removeAllRanges(); selected.addRange(range);
      status.textContent = 'کپی خودکار ممکن نبود؛ نشانی ایمیل را انتخاب کردیم تا دستی کپی کنید.';
    }
  });
})();
