/**
 * gallery.js — Gestion du module Affiches / Galerie
 * Portfolio Venance Houndété V2
 */

'use strict';

const Gallery = {
  items: [],
  currentIndex: 0,
  currentFilter: 'all',

  init() {
    const section = el('gallery');
    if (!section || !D.gallery || D.gallery.length === 0) return;
    
    // N'afficher la section que s'il y a du contenu
    section.classList.add('has-content');
    
    this.items = D.gallery.filter(item => item.published !== false);
    
    this.renderFilters();
    this.renderList();
    this.bindEvents();
  },

  bindEvents() {
    // Filtres
    on(el('gallery-filters'), 'click', (e) => {
      if (e.target.classList.contains('filter-chip')) {
        this.currentFilter = e.target.dataset.filter;
        $$('.filter-chip', el('gallery-filters')).forEach(c => c.classList.remove('active'));
        e.target.classList.add('active');
        this.renderList();
      }
    });

    // Recherche
    const searchInput = el('gallery-search-input');
    if (searchInput) {
      on(searchInput, 'input', debounce((e) => {
        this.renderList(e.target.value);
      }, 300));
    }

    // Lightbox nav
    on(el('lb-close'), 'click', () => this.closeLightbox());
    on(el('lb-prev'), 'click', () => this.prev());
    on(el('lb-next'), 'click', () => this.next());
    
    // Fermeture clic en dehors
    on(el('lightbox'), 'click', (e) => {
      if (e.target.id === 'lightbox') this.closeLightbox();
    });

    // Navigation clavier
    on(document, 'keydown', (e) => {
      const lb = el('lightbox');
      if (lb && lb.classList.contains('open')) {
        if (e.key === 'Escape') this.closeLightbox();
        if (e.key === 'ArrowLeft') this.prev();
        if (e.key === 'ArrowRight') this.next();
      }
    });
  },

  renderFilters() {
    const cont = el('gallery-filters');
    if (!cont) return;
    
    const cats = new Set();
    this.items.forEach(p => { if (p.category) cats.add(p.category); });
    
    let html = `<div class="filter-chip active" data-filter="all">Toutes</div>`;
    Array.from(cats).sort().forEach(cat => {
      html += `<div class="filter-chip" data-filter="${escapeHtml(cat)}">${escapeHtml(cat)}</div>`;
    });
    
    setHTML('gallery-filters', html);
  },

  renderList(query = '') {
    const cont = el('gallery-grid');
    if (!cont) return;
    
    // On conserve la liste filtrée pour la navigation lightbox
    this.filteredItems = Search.filterList(this.items, query, this.currentFilter, ['title', 'desc', 'category'], 'category');
    
    empty(cont);
    
    if (this.filteredItems.length === 0) {
      cont.innerHTML = `<div class="empty-state"><div class="empty-state-title">Aucune affiche trouvée</div></div>`;
      return;
    }

    this.filteredItems.forEach((p, i) => {
      const card = createElement('div', { class: 'poster-card fu', style: `transition-delay: ${i*0.05}s` });
      
      let imgHtml = '';
      if (p.image) {
        imgHtml = `<div class="poster-img-wrap"><img src="${p.image}" alt="${escapeHtml(p.title)}" loading="lazy">
          <div class="poster-overlay"><div class="poster-action-btn"><svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg></div></div>
        </div>`;
      }

      card.innerHTML = `
        ${imgHtml}
        <div class="poster-info">
          <div class="poster-title">${escapeHtml(p.title)}</div>
          <div class="poster-cat">${escapeHtml(p.category || 'Affiche')}</div>
        </div>
      `;
      
      on(card, 'click', () => this.openLightbox(i));
      cont.appendChild(card);
    });
    
    if (window.Animations) Animations.refresh();
  },

  /* ── LIGHTBOX ── */
  openLightbox(index) {
    this.currentIndex = index;
    this.updateLightbox();
    el('lightbox').classList.add('open');
    document.body.style.overflow = 'hidden'; // empêcher scroll bg
  },

  closeLightbox() {
    el('lightbox').classList.remove('open');
    document.body.style.overflow = '';
    
    // Couper l'image pour vider la RAM (optionnel)
    const imgEl = el('lb-img');
    if (imgEl) imgEl.src = '';
  },

  updateLightbox() {
    const item = this.filteredItems[this.currentIndex];
    if (!item) return;

    const imgEl = el('lb-img');
    if (imgEl) imgEl.src = item.image || '';

    setHTML('lb-title', item.title);
    setHTML('lb-cat', item.category || 'Affiche');
    setHTML('lb-date', item.date || '');
    
    const tagsCont = el('lb-tags');
    if (tagsCont) {
      empty(tagsCont);
      if (item.tags) {
        tagsCont.innerHTML = item.tags.map(t => `<span class="chip chip-gray">${escapeHtml(t)}</span>`).join('');
      }
    }
    
    setHTML('lb-counter', `${this.currentIndex + 1} / ${this.filteredItems.length}`);
  },

  prev() {
    this.currentIndex = (this.currentIndex - 1 + this.filteredItems.length) % this.filteredItems.length;
    this.updateLightbox();
  },

  next() {
    this.currentIndex = (this.currentIndex + 1) % this.filteredItems.length;
    this.updateLightbox();
  }
};
