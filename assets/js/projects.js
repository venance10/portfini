/**
 * projects.js — Gestion du module Projets
 * Portfolio Venance Houndété V2
 */

'use strict';

const Projects = {
  currentFilter: 'all',
  
  init() {
    this.renderFilters();
    this.renderList();
    this.bindEvents();
  },

  bindEvents() {
    on(el('projects-filters'), 'click', (e) => {
      if (e.target.classList.contains('filter-chip')) {
        this.currentFilter = e.target.dataset.filter;
        $$('.filter-chip', el('projects-filters')).forEach(c => c.classList.remove('active'));
        e.target.classList.add('active');
        this.renderList();
      }
    });
  },

  renderFilters() {
    const cont = el('projects-filters');
    if (!cont || !D.projects) return;
    
    // Extraire tous les tags uniques
    const tags = new Set();
    D.projects.forEach(p => p.tags.forEach(t => tags.add(t)));
    
    let html = `<div class="filter-chip active" data-filter="all">Tous</div>`;
    Array.from(tags).sort().forEach(tag => {
      html += `<div class="filter-chip" data-filter="${escapeHtml(tag)}">${escapeHtml(tag)}</div>`;
    });
    
    setHTML('projects-filters', html);
  },

  renderList() {
    const cont = el('projects-grid');
    if (!cont || !D.projects) return;
    
    const filtered = Search.filterList(D.projects, '', this.currentFilter, [], 'tags');
    
    empty(cont);
    
    if (filtered.length === 0) {
      cont.innerHTML = `<div class="empty-state"><div class="empty-state-title">Aucun projet trouvé</div></div>`;
      return;
    }

    filtered.forEach((p, i) => {
      // Badge spécial (Pentest / Hack)
      let badgeHtml = '';
      if (p.badge) {
        const type = p.badge.toLowerCase();
        let cls = 'p-badge';
        if (type.includes('pentest')) cls += ' p-badge-pentest';
        else if (type.includes('hack')) cls += ' p-badge-hack';
        badgeHtml = `<span class="${cls}">${p.badge}</span>`;
      }

      // Liste des points clés
      let listHtml = '';
      if (p.bullets) {
        listHtml = `<ul class="p-list">` + 
          p.bullets.map(b => `<li class="${b.critical ? 'critical' : ''}">${b.text}</li>`).join('') + 
          `</ul>`;
      }

      cont.innerHTML += `
        <div class="project-card fu" style="transition-delay: ${i*0.05}s">
          ${badgeHtml}
          <div class="p-date">${p.date}</div>
          <h3 class="p-name">${p.name}</h3>
          <div class="p-org">${p.org || ''}</div>
          ${listHtml}
          ${Render._renderTags(p.tags)}
        </div>
      `;
    });
    
    if (window.Animations) Animations.refresh();
  }
};
