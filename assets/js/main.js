/* ============================================================
   main.js
   - Carga data/data.json
   - Construye el DOM dinámicamente
   - Inicializa scroll reveal con IntersectionObserver
   ============================================================ */

'use strict';

/* ── SVG del ícono de GitHub (inline para evitar dependencias) ── */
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

/* ── Helpers ── */
const pad = n => String(n).padStart(2, '0');

/* ── Builders: cada función devuelve un string HTML ── */

function buildHero(p) {
  return `
    <div class="hero">
      <p class="hero__role">${p.role}</p>
      <h1 class="hero__name">${p.name}<br><em>${p.surname}</em></h1>
      <p class="hero__bio">${p.bio}</p>
      ${p.available
        ? `<div class="hero__available"><span class="dot"></span>Disponible para proyectos</div>`
        : ''}
    </div>`;
}

function buildSection(label, count, innerHTML) {
  const countEl = count !== null
    ? `<span class="section__count">${pad(count)}</span>`
    : '';
  return `
    <div class="section">
      <div class="section__head reveal">
        <span class="section__label">${label}</span>
        ${countEl}
      </div>
      ${innerHTML}
    </div>`;
}

function buildEducation(list) {
  const rows = list.map(e => `
    <div class="edu-row reveal">
      <div>
        <div class="edu-row__title">${e.title}</div>
        <div class="edu-row__detail">${e.detail}</div>
      </div>
      <span class="badge badge--${e.status}">${e.statusLabel}</span>
    </div>`).join('');

  return buildSection('Formación', list.length, rows);
}

function buildSkills(list) {
  const tags = list
    .map(s => `<span class="skill reveal" data-area="${s.area}">${s.name}</span>`)
    .join('');

  return buildSection('Habilidades', list.length, `<div class="skills">${tags}</div>`);
}

function buildProjects(list) {
  const rows = list.map((p, i) => {
    const isPending = !p.github;
    return `
      <div class="proj-row reveal">
        <div>
          <div class="proj-row__number">${pad(i + 1)}</div>
          <div class="proj-row__title">${p.title}</div>
          <div class="proj-row__desc">${p.description}</div>
          <div class="proj-row__tags">
            ${p.tags.map(t => `<span class="proj-tag">${t}</span>`).join('')}
          </div>
        </div>
        <a
          class="gh-link${isPending ? ' gh-link--pending' : ''}"
          href="${p.github || '#'}"
          ${!isPending ? 'target="_blank" rel="noopener noreferrer"' : ''}
          aria-label="Ver ${p.title} en GitHub"
        >
          ${GH_ICON} GitHub
        </a>
      </div>`;
  }).join('');

  return buildSection('Proyectos', list.length, rows);
}

function buildContact(c) {
  const items = [
    { label: 'Email',    value: c.email,    href: `mailto:${c.email}` },
    { label: 'LinkedIn', value: c.linkedin, href: c.linkedin },
    { label: 'GitHub',   value: c.github,   href: c.github },
  ];

  const rows = items.map(item => `
    <div class="contact-item reveal">
      <span class="contact-item__label">${item.label}</span>
      ${item.value
        ? `<a class="contact-item__value" href="${item.href}"
              target="_blank" rel="noopener noreferrer">${item.value}</a>`
        : `<span class="contact-item__value contact-item__value--pending">— por completar</span>`}
    </div>`).join('');

  return buildSection('Contacto', null, `<div class="contact">${rows}</div>`);
}

function buildFooter(p) {
  return `
    <div class="footer reveal">
      <span>${p.name} ${p.surname}</span>
      <span>${new Date().getFullYear()}</span>
    </div>`;
}

/* ── Render principal ── */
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

/* ── Loader ── */
function dismissLoader() {
  const loader = document.getElementById('loader');
  if (!loader) return;
  loader.classList.add('hidden');
  setTimeout(() => loader.remove(), 600);
}

/* ── Scroll Reveal con IntersectionObserver ── */
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
  );

  elements.forEach(el => observer.observe(el));
}

/* ── Error ── */
function showError(msg) {
  dismissLoader();
  document.getElementById('app').innerHTML = `
    <div style="padding:3rem;color:#c00;font-size:12px;letter-spacing:0.05em;line-height:2;">
      <strong>Error cargando data/data.json</strong><br>
      ${msg}<br><br>
      Asegurate de que la carpeta <code>data/</code> y el archivo
      <code>data.json</code> estén en la raíz del proyecto.
    </div>`;
}

/* ── Entry point ── */
fetch('data/data.json')
  .then(res => {
    if (!res.ok) throw new Error(`HTTP ${res.status} — ${res.statusText}`);
    return res.json();
  })
  .then(render)
  .catch(err => showError(err.message));