/**
 * router.js — Gestionnaire de navigation et défilement fluide
 * Portfolio Venance Houndété V2
 *
 * Gère le défilement fluide vers les sections de la page,
 * met à jour la navigation active au scroll et gère le menu burger mobile.
 */

'use strict';

const Router = {
  sections: [],

  init() {
    this.sections = $$('section[id], header[id], footer[id]');
    this.bindEvents();
    this.updateActiveNav();
    
    // Détecter hash au chargement initial
    if (window.location.hash) {
      setTimeout(() => this.scrollTo(window.location.hash), 100);
    }
  },

  bindEvents() {
    // Écouteur de clic sur les liens d'ancre
    on(document, 'click', (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;
      
      const target = link.getAttribute('href');
      // Ignorer les href="#" purs ou les cibles inexistantes
      if (target === '#' || !el(target.substring(1))) return;
      
      e.preventDefault();
      this.scrollTo(target);
      
      // Fermer le menu mobile si ouvert
      this.closeMobileMenu();
    });

    // Écouteur de défilement (throttle)
    on(window, 'scroll', throttle(() => this.handleScroll(), 100));
    
    // Menu mobile
    const burger = el('nav-burger');
    if (burger) {
      on(burger, 'click', () => this.toggleMobileMenu());
    }
  },

  scrollTo(target) {
    const elTarget = typeof target === 'string' ? el(target.substring(1)) : target;
    if (!elTarget) return;

    const navH = 70; // Config.nav-h
    const rect = elTarget.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    // Ajustement de position
    const targetPos = rect.top + scrollTop - navH;

    window.scrollTo({
      top: targetPos,
      behavior: 'smooth'
    });
    
    // Mise à jour de l'URL sans rechargement (et sans sauter)
    if (typeof target === 'string') {
      history.pushState(null, null, target);
      this.updateActiveNav(target);
    }
  },

  handleScroll() {
    const scrollY = window.scrollY;
    
    // Nav transparente vs opaque
    const nav = el('main-nav');
    if (nav) nav.classList.toggle('scrolled', scrollY > 50);

    // Scroll to top button
    const scrollTopBtn = el('scroll-top');
    if (scrollTopBtn) scrollTopBtn.classList.toggle('visible', scrollY > 400);

    // Détection section active
    let current = '';
    const navH = 70;

    for (let section of this.sections) {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (scrollY >= (sectionTop - navH - 100)) {
        current = '#' + section.getAttribute('id');
      }
    }

    if (current) this.updateActiveNav(current);
  },

  updateActiveNav(hash) {
    $$('.nav-link').forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === hash);
    });
  },

  toggleMobileMenu() {
    const burger = el('nav-burger');
    const menu = el('nav-mobile');
    if (!burger || !menu) return;
    
    const isOpen = burger.classList.toggle('open');
    menu.classList.toggle('open', isOpen);
  },
  
  closeMobileMenu() {
    const burger = el('nav-burger');
    const menu = el('nav-mobile');
    if (burger) burger.classList.remove('open');
    if (menu) menu.classList.remove('open');
  }
};
