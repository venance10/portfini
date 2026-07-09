/**
 * knowledge.js — Gestion du module Connaissances (CMS)
 * Portfolio Venance Houndété V2
 */

'use strict';

const Knowledge = {
  items: [],
  currentFilter: 'all',

  init() {
    const section = el('knowledge');
    if (!section || !D.knowledge || D.knowledge.length === 0) return;
    
    // N'afficher la section que s'il y a du contenu et filtrer les non-publiés
    section.classList.add('has-content');
    this.items = D.knowledge.filter(item => item.published !== false);
    
    this.renderFilters();
    this.renderList();
    this.bindEvents();
  },

  bindEvents() {
    // Filtres
    on(el('knowledge-filters'), 'click', (e) => {
      if (e.target.classList.contains('filter-chip')) {
        this.currentFilter = e.target.dataset.filter;
        $$('.filter-chip', el('knowledge-filters')).forEach(c => c.classList.remove('active'));
        e.target.classList.add('active');
        this.renderList();
      }
    });

    // Recherche
    const searchInput = el('knowledge-search-input');
    if (searchInput) {
      on(searchInput, 'input', debounce((e) => {
        this.renderList(e.target.value);
      }, 300));
    }

    // Modal
    on(el('article-close'), 'click', () => this.closeArticle());
    on(el('article-modal'), 'click', (e) => {
      if (e.target.id === 'article-modal') this.closeArticle();
    });

    on(document, 'keydown', (e) => {
      if (e.key === 'Escape' && el('article-modal')?.classList.contains('open')) {
        this.closeArticle();
      }
    });
  },

  renderFilters() {
    const cont = el('knowledge-filters');
    if (!cont) return;
    
    const cats = new Set();
    this.items.forEach(p => { if (p.category) cats.add(p.category); });
    
    let html = `<div class="filter-chip active" data-filter="all">Tous</div>`;
    Array.from(cats).sort().forEach(cat => {
      html += `<div class="filter-chip" data-filter="${escapeHtml(cat)}">${escapeHtml(cat)}</div>`;
    });
    
    setHTML('knowledge-filters', html);
  },

  renderList(query = '') {
    const cont = el('knowledge-grid');
    if (!cont) return;
    
    const filtered = Search.filterList(this.items, query, this.currentFilter, ['title', 'summary', 'content', 'category'], 'category');
    
    empty(cont);
    
    if (filtered.length === 0) {
      cont.innerHTML = `<div class="empty-state"><div class="empty-state-title">Aucun article trouvé</div></div>`;
      return;
    }

    filtered.forEach((p, i) => {
      const card = createElement('div', { class: 'knowledge-card fu', style: `transition-delay: ${i*0.05}s` });
      
      let imgHtml = '';
      if (p.cover) {
        imgHtml = `<div class="knowledge-card-img"><img src="${p.cover}" alt="cover" loading="lazy"></div>`;
      } else {
        imgHtml = `<div class="knowledge-card-img"><div class="knowledge-card-img-placeholder">📝</div></div>`;
      }

      card.innerHTML = `
        ${imgHtml}
        <div class="knowledge-card-body">
          <div class="knowledge-card-meta">
            <span class="knowledge-cat">${escapeHtml(p.category || 'Article')}</span>
            <span class="knowledge-date">${formatDate(p.date)}</span>
          </div>
          <h3 class="knowledge-card-title">${escapeHtml(p.title)}</h3>
          <p class="knowledge-card-summary">${escapeHtml(truncate(p.summary, 120))}</p>
          <div class="knowledge-card-footer">
            <div class="knowledge-card-tags">
              ${(p.tags || []).slice(0,2).map(t => `<span class="chip chip-gray">${escapeHtml(t)}</span>`).join('')}
              ${(p.tags && p.tags.length > 2) ? `<span class="chip chip-gray">+${p.tags.length - 2}</span>` : ''}
            </div>
            <div class="knowledge-read-more">Lire <span>→</span></div>
          </div>
        </div>
      `;
      
      on(card, 'click', () => this.openArticle(p));
      cont.appendChild(card);
    });
    
    if (window.Animations) Animations.refresh();
  },

  openArticle(article) {
    if (!article) return;
    
    const modal = el('article-modal');
    if (!modal) return;

    // Cover
    const heroEl = el('article-hero');
    if (heroEl) {
      if (article.cover) {
        heroEl.innerHTML = `<img src="${article.cover}" alt="cover">`;
      } else {
        heroEl.innerHTML = `<div class="article-modal-hero-placeholder">📝</div>`;
      }
    }

    setHTML('article-cat', article.category || 'Article');
    setHTML('article-date', formatDate(article.date));
    setHTML('article-title', article.title);
    setHTML('article-summary', article.summary || '');
    
    // Contenu riche (Quill html)
    const contentEl = el('article-content');
    if (contentEl) {
      // Nettoyage basique (idéalement DOMPurify ici si contenu externe)
      contentEl.innerHTML = article.content || '<p>Aucun contenu.</p>';
    }

    const tagsEl = el('article-tags');
    if (tagsEl) {
      if (article.tags && article.tags.length > 0) {
        tagsEl.innerHTML = article.tags.map(t => `<span class="chip chip-gray">${escapeHtml(t)}</span>`).join('');
        tagsEl.classList.remove('hidden');
      } else {
        tagsEl.classList.add('hidden');
      }
    }

    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  },

  closeArticle() {
    el('article-modal').classList.remove('open');
    document.body.style.overflow = '';
  }
};

/* ── VEILLE TECH ── */
const Watch = {
  init() {
    const section = el('watch');
    if (!section || !D.watch || D.watch.length === 0) return;
    
    section.classList.add('has-content');
    this.render();
  },
  
  render() {
    const cont = el('watch-grid');
    if (!cont) return;
    
    empty(cont);
    
    D.watch.slice(0, 6).forEach((w, i) => {
      cont.innerHTML += `
        <a href="${w.url}" target="_blank" class="watch-card fu" style="transition-delay: ${i*0.1}s">
          <div class="watch-source">${w.source}</div>
          <h3 class="watch-title">${w.title}</h3>
          <p class="watch-summary">${w.summary}</p>
          <div class="flex" style="justify-content: space-between; align-items: center; margin-top: auto">
            <div class="watch-date">${w.date}</div>
            <div class="watch-tags">${w.tags.map(t => `<span class="chip chip-gray">${t}</span>`).join('')}</div>
          </div>
        </a>
      `;
    });
  }
};
