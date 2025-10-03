/* Portfolio app (ES6+) */
const API_URL = 'https://gabistam.github.io/Demo_API/data/projects.json';
const els = {
  year: document.getElementById('year'),
  grid: document.getElementById('grid'),
  filters: document.getElementById('tech-filters'),
  loader: document.getElementById('loader'),
  error: document.getElementById('error'),
  modal: document.getElementById('project-modal'),
  modalContent: document.getElementById('modal-content')
};
if (els?.year) els.year.textContent = new Date().getFullYear();
let state = { projects: [], technologies: [], activeTech: 'Tous' };
const html = (s,...v)=>s.map((x,i)=>x+(v[i]??'')).join('');
const byId = id => state.projects.find(p => String(p.id)===String(id));
function setBusy(b){ document.querySelector('.portfolio')?.setAttribute('aria-busy', String(b)); els.loader.hidden=!b; els.loader.setAttribute('aria-hidden', String(!b)); }
async function fetchProjects(){
  setBusy(true); els.error.hidden = true;
  try {
    const res = await fetch(API_URL, { headers: { 'Accept':'application/json' } });
    if(!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    state.projects = Array.isArray(data.projects) ? data.projects : [];
    const techs = Array.isArray(data.technologies) ? data.technologies : [];
    state.technologies = ['Tous', ...techs.filter(Boolean)];
    renderFilters(); renderGrid(state.projects);
  } catch(err){
    console.error(err); els.error.textContent = `Impossible de charger les projets. Détail : ${err.message}`; els.error.hidden = false;
  } finally { setBusy(false); }
}
function renderFilters(){
  if(!els.filters) return; els.filters.innerHTML='';
  for(const tech of state.technologies){
    const btn = document.createElement('button');
    btn.className='chip'; btn.type='button'; btn.setAttribute('role','button');
    btn.setAttribute('aria-pressed', String(tech===state.activeTech)); btn.dataset.tech=tech; btn.textContent=tech;
    els.filters.appendChild(btn);
  }
}
function renderGrid(projects){
  els.grid.innerHTML=''; const frag=document.createDocumentFragment();
  if(!projects.length){ const p=document.createElement('p'); p.textContent='Aucun projet pour ce filtre.'; p.style.color='var(--muted)'; frag.appendChild(p); }
  for(const p of projects){
    const card=document.createElement('article'); card.className='card'; card.setAttribute('aria-labelledby', `title-${p.id}`);
    card.innerHTML = html`
      <div class="card-media" aria-hidden="true">
        <img src="${p.image || 'https://picsum.photos/800/450?blur=2'}" alt="${p.title || 'Projet'}" loading="lazy" />
      </div>
      <div class="card-body">
        <h3 id="title-${p.id}" class="card-title">${p.title || 'Projet sans titre'}</h3>
        <p class="card-meta">Client : <strong>${p.client || '—'}</strong> · ${p.category || ''} · ${p.year || ''}</p>
        <div class="badges">${(p.technologies || []).map(t => `<span class="badge">${t}</span>`).join('')}</div>
        <div class="card-actions"><button class="btn" data-action="details" data-id="${p.id}">Voir détails</button></div>
      </div>`;
    frag.appendChild(card);
  }
  els.grid.appendChild(frag);
}
function applyFilter(tech){
  state.activeTech=tech;
  Array.from(els.filters.querySelectorAll('.chip')).forEach(b=>b.setAttribute('aria-pressed', String(b.dataset.tech===tech)));
  if(tech==='Tous') renderGrid(state.projects);
  else renderGrid(state.projects.filter(p=>Array.isArray(p.technologies)&&p.technologies.includes(tech)));
}
let lastFocused=null;
function openModal(project){
  if(!project) return; lastFocused=document.activeElement;
  els.modalContent.innerHTML = html`
    <div class="modal-hero"><img src="${project.image || 'https://picsum.photos/1200/675'}" alt="Visuel du projet ${project.title}" /></div>
    <div class="modal-grid">
      <div>
        <h2 id="modal-title">${project.title}</h2>
        <p style="color:var(--muted)">Client : <strong>${project.client || '—'}</strong> · ${project.category || ''} · ${project.year || ''} · Durée : ${project.duration || '—'}</p>
        <p>${project.description || '—'}</p>
        <h3>Fonctionnalités</h3>
        <ul class="feature-list">${(project.features || []).map(f=>`<li>${f}</li>`).join('') || '<li>—</li>'}</ul>
      </div>
      <aside>
        <h3>Technologies</h3>
        <div class="badges">${(project.technologies || []).map(t=>`<span class="badge">${t}</span>`).join('')}</div>
        <h3>Liens</h3>
        <p><a class="btn" href="${project.url || '#'}" target="_blank" rel="noopener">Visiter le site</a></p>
      </aside>
    </div>`;
  els.modal.setAttribute('aria-hidden','false');
  els.modal.querySelector('.modal-close')?.focus();
  document.addEventListener('keydown', onEsc);
}
function closeModal(){ els.modal.setAttribute('aria-hidden','true'); document.removeEventListener('keydown', onEsc); lastFocused?.focus(); }
function onEsc(e){ if(e.key==='Escape') closeModal(); }
els.filters?.addEventListener('click', e=>{ const btn=e.target.closest('button.chip'); if(!btn) return; applyFilter(btn.dataset.tech); });
els.grid?.addEventListener('click', e=>{ const btn=e.target.closest('button[data-action="details"]'); if(!btn) return; openModal(byId(btn.dataset.id)); });
els.modal?.addEventListener('click', e=>{ if(e.target.matches('[data-close]')) closeModal(); });
window.addEventListener('load', fetchProjects);
document.addEventListener('DOMContentLoaded', () => {
  const w = document.querySelector('.word-anim');
  if (w) w.classList.add('is-animated');
});

document.addEventListener('DOMContentLoaded', () => {
  const h1 = document.getElementById('hero-title');
  if(!h1) return;
  // entoure "mesurables" par un span
  h1.innerHTML = h1.innerHTML.replace(/mesurables\b/i, '<span class="word-anim">mesurables</span>');
  // déclenche l'animation
  const w = h1.querySelector('.word-anim');
  if (w) requestAnimationFrame(() => w.classList.add('is-animating'));
});

// --- Coloration "mesurables" (sobre) -----------------------------
function highlightHeroWord() {
  const h1 = document.getElementById('hero-title');
  if (!h1) return;

  // Si déjà wrap, on ne double pas
  let span = h1.querySelector('.word-anim');

  if (!span) {
    // Essaie d'abord des variantes courantes (orthographes tapées)
    const re = /(mesurables|mensurables|serubles)/i;
    let html = h1.innerHTML;

    if (re.test(html)) {
      html = html.replace(re, '<span class="word-anim">$1</span>');
    } else {
      // Fallback ultra-robuste : on entoure le DERNIER mot du titre
      html = html.replace(/(\S+)(?=\s*[.!?]?$)/, '<span class="word-anim">$1</span>');
    }
    h1.innerHTML = html;
    span = h1.querySelector('.word-anim');
  }

  // Déclenche l’animation couleur
  if (span) requestAnimationFrame(() => span.classList.add('animate-color'));
}

document.addEventListener('DOMContentLoaded', highlightHeroWord);
// dans openModal(...)
document.body.classList.add('no-scroll');

// dans closeModal()
document.body.classList.remove('no-scroll');
// Menu mobile
(function(){
  const btn = document.querySelector('.nav-toggle');
  const nav = document.getElementById('primary-menu');
  if(!btn || !nav) return;

  const toggle = (open) => {
    const willOpen = open ?? !document.body.classList.contains('nav-open');
    document.body.classList.toggle('nav-open', willOpen);
    btn.setAttribute('aria-expanded', String(willOpen));
  };

  btn.addEventListener('click', () => toggle());
  // fermer quand on clique un lien du menu
  nav.addEventListener('click', (e) => {
    if(e.target.closest('a')) toggle(false);
  });
  // fermer à Échap
  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape') toggle(false);
  });
})();
// Navigation fiable: ferme le menu mobile puis navigue
(function () {
  const links = document.querySelectorAll('#primary-menu a[href]');
  if (!links.length) return;

  links.forEach(a => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      // Si le menu mobile est ouvert, on le ferme avant de naviguer
      if (document.body.classList.contains('nav-open')) {
        e.preventDefault();
        document.body.classList.remove('nav-open');
        // laisse l'animation se jouer puis navigue
        setTimeout(() => { window.location.href = href; }, 150);
      }
      // sinon: navigation “normale” (pas de preventDefault)
    });
  });
})();

