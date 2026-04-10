const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');

// Smooth scroll
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const href = link.getAttribute('href');
    if (href === '#') return;
    e.preventDefault();
    const target = document.querySelector(href);
    if (target) target.scrollIntoView({ behavior: 'smooth' });
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  });
});

// Mobile nav
navToggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', isOpen);
});

document.addEventListener('click', (e) => {
  if (!e.target.closest('.nav')) {
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }
});

// Scroll animations
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1 }
);

document.querySelectorAll('.animate-in').forEach((el) => observer.observe(el));

// Escape HTML to prevent XSS from API data
function esc(str) {
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

// Fetch GitHub repos
async function loadProjects() {
  const grid = document.getElementById('projects-grid');
  try {
    const res = await fetch(
      'https://api.github.com/users/dxsun97/repos?sort=updated&per_page=100'
    );
    if (!res.ok) throw new Error();
    const repos = await res.json();
    const filtered = repos
      .filter((r) => !r.fork && r.name !== 'dxsun97.github.io')
      .sort((a, b) => b.stargazers_count - a.stargazers_count);
    if (!filtered.length) throw new Error();

    grid.innerHTML = filtered
      .map(
        (repo) => `
      <a href="${esc(repo.html_url)}" class="project-card" target="_blank" rel="noopener">
        <div class="card-header">
          <h3>${esc(repo.name)}</h3>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7"/><path d="M7 7h10v10"/></svg>
        </div>
        ${repo.description ? `<p class="card-description">${esc(repo.description)}</p>` : ''}
        <div class="card-tags">
          ${repo.language ? `<span class="tag">${esc(repo.language)}</span>` : ''}
          ${repo.stargazers_count > 0 ? `<span class="tag">\u2605 ${repo.stargazers_count}</span>` : ''}
        </div>
      </a>`
      )
      .join('');
  } catch {
    grid.innerHTML =
      '<a href="https://github.com/dxsun97" class="fallback-link" target="_blank" rel="noopener">Visit my GitHub profile \u2192</a>';
  }
}

loadProjects();
