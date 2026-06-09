/* ============================================================
   main.js
   - Carga data/data.json
   - Construye el DOM dinámicamente
   - Inicializa scroll reveal con IntersectionObserver
   ============================================================ */

'use strict';

const GH_ICON = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
       stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"
       aria-hidden="true">
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61
             c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77
             5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0
             C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78
             c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>
  </svg>`;

const pad = n => String(n).padStart(2, '0');

/* ── HERO ── */
function buildHero(p) {
  return `
    <div class="hero">
      <p class="hero__eyebrow">Disponible para proyectos <span class="dot"></span></p>
      <h1 class="hero__name">${p.name} <em>${p.surname}</em></h1>
      <p class="hero__bio">${p.bio}</p>
      <div class="hero__tagline">${p.role}</div>
    </div>`;
}

/* ── BLOCK wrapper ── */
function buildBlock(label, innerHTML) {
  return `
    <div class="block reveal">
      <div class="block__label">${label}</div>
      <div class="block__body">${innerHTML}</div>
    </div>`;
}

/* ── EDUCATION ── */
function buildEducation(list) {
  const rows = list.map(e => `
    <div class="edu-item">
      <div class="edu-item__title">${e.title}</div>
      <div class="edu-item__detail">${e.detail}</div>
      <span class="badge badge--${e.status}">${e.statusLabel}</span>
    </div>`).join('');

  return buildBlock(`Formación`, rows);
}

/* ── SKILLS ── */
function buildSkills(list) {
  const tags = list
    .map(s => `<span class="skill" data-area="${s.area}">${s.name}</span>`)
    .join('');
  return buildBlock('Habilidades', `<div class="skills">${tags}</div>`);
}

/* ── PROJECTS ── */
function buildProjects(list) {
  const rows = list.map((p, i) => {
    const isPending = !p.github;
    return `
      <div class="proj">
        <div>
          <div class="proj__number">${pad(i + 1)}</div>
          <div class="proj__title">${p.title}</div>
          <div class="proj__desc">${p.description}</div>
          <div class="proj__tags">
            ${p.tags.map(t => `<span class="proj__tag">${t}</span>`).join('')}
          </div>
        </div>
        <a class="gh-link${isPending ? ' gh-link--pending' : ''}"
           href="${p.github || '#'}"
           ${!isPending ? 'target="_blank" rel="noopener noreferrer"' : ''}
           aria-label="Ver ${p.title} en GitHub">
          ${GH_ICON} GitHub
        </a>
      </div>`;
  }).join('');

  return buildBlock('Proyectos', rows);
}

/* ── CONTACT ── */
function buildContact(c) {
  const items = [
    { label: 'Email',    value: c.email,    href: `mailto:${c.email}` },
    { label: 'LinkedIn', value: c.linkedin, href: c.linkedin },
    { label: 'GitHub',   value: c.github,   href: c.github },
  ];

  const rows = items.map(item => `
    <div class="contact-item">
      <span class="contact-item__label">${item.label}</span>
      ${item.value
        ? `<a class="contact-item__value" href="${item.href}" target="_blank" rel="noopener noreferrer">${item.value}</a>`
        : `<span class="contact-item__value contact-item__value--pending">— por completar</span>`}
    </div>`).join('');

  return buildBlock('Contacto', rows);
}

/* ── FOOTER ── */
function buildFooter(p) {
  return `
    <div class="footer reveal">
      <span>${p.name} ${p.surname}</span>
      <span>${new Date().getFullYear()}</span>
    </div>`;
}

/* ── RENDER ── */
function render(data) {
  const app = document.getElementById('app');
  app.innerHTML =
    buildHero(data.personal) +
    buildEducation(data.education) +
    buildSkills(data.skills) +
    buildProjects(data.projects) +
    buildContact(data.contact) +
    buildFooter(data.personal);

  dismissLoader();
  initScrollReveal();
}

/* ── LOADER ── */
function dismissLoader() {
  const loader = document.getElementById('loader');
  if (!loader) return;
  loader.classList.add('hidden');
  setTimeout(() => loader.remove(), 600);
}

/* ── SCROLL REVEAL ── */
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
  );
  elements.forEach(el => observer.observe(el));
}

/* ── ERROR ── */
function showError(msg) {
  dismissLoader();
  document.getElementById('app').innerHTML = `
    <div style="padding:3rem;font-size:12px;line-height:2;">
      <strong>Error cargando data/data.json</strong><br>${msg}
    </div>`;
}

/* ── ENTRY POINT ── */
fetch('data/data.json')
  .then(res => {
    if (!res.ok) throw new Error(`HTTP ${res.status} — ${res.statusText}`);
    return res.json();
  })
  .then(render)
  .catch(err => showError(err.message));