/**
 * animations.js — Gestionnaire d'animations au défilement
 * Portfolio Venance Houndété V2
 *
 * Utilise IntersectionObserver pour animer les éléments au scroll.
 */

'use strict';

const Animations = {
  observer: null,

  init() {
    // Désactiver si le système demande de réduire le mouvement
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches) return;

    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('vis');
          // Optionnel : ne jouer l'animation qu'une fois
          this.observer.unobserve(entry.target);
        }
      });
    }, {
      root: null,
      rootMargin: '0px 0px -50px 0px',
      threshold: 0.15
    });

    this.observeAll();
  },

  observeAll() {
    if (!this.observer) return;
    $$('.fu, .fu-left, .fu-right').forEach(el => {
      // Éviter de ré-observer si déjà visible
      if (!el.classList.contains('vis')) {
        this.observer.observe(el);
      }
    });
  },

  /**
   * Recharge les animations pour les nouveaux éléments ajoutés dynamiquement (ex: après filtres)
   */
  refresh() {
    if (!this.observer) return;
    this.observeAll();
  }
};
