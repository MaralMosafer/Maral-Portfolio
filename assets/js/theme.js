/* Load the saved color before the first paint. */
(() => {
  const root = document.documentElement;
  const key = 'maral-portfolio-theme';
  const allowed = ['blue', 'purple', 'emerald', 'crimson'];
  try {
    const saved = localStorage.getItem(key);
    if (allowed.includes(saved)) root.dataset.theme = saved;
  } catch (_) { /* Storage is optional, including on file://. */ }
  document.addEventListener('DOMContentLoaded', () => {
    const control = document.querySelector('.themes');
    for (const input of control.querySelectorAll('input')) input.checked = input.value === root.dataset.theme;
    control.addEventListener('change', (event) => {
      const value = event.target.value;
      if (!allowed.includes(value)) return;
      root.dataset.theme = value;
      try { localStorage.setItem(key, value); } catch (_) { /* Session-only theme. */ }
      document.dispatchEvent(new Event('portfolio:theme'));
    });
  });
})();
