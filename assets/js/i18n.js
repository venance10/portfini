/**
 * i18n.js — Gestion basique de l'internationalisation
 * Portfolio Venance Houndété V2
 *
 * Bascule la langue de l'application. Pour l'instant, 
 * ce module met en place la structure pour permettre de switcher entre fr/en.
 */

'use strict';

const I18n = {
  current: 'fr',

  init() {
    this.current = Storage.get('lang', 'fr');
    this.applyLang(this.current);
  },

  /**
   * Change la langue
   * @param {string} lang 
   */
  setLang(lang) {
    if (this.current === lang) return;
    this.current = lang;
    Storage.set('lang', lang);
    this.applyLang(lang);
    
    // Émettre un événement pour re-rendre les composants si nécessaire
    window.dispatchEvent(new CustomEvent('langChanged', { detail: lang }));
  },

  /**
   * Applique visuellement le changement (boutons toggle etc.)
   * @param {string} lang 
   */
  applyLang(lang) {
    document.documentElement.lang = lang;
    
    $$('.lang-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });
    
    // Remarque : La logique de rendu piochera potentiellement dans D.settings.lang
    // Pour l'instant, on se base sur les clés dans D si elles existent,
    // sinon on pourrait recharger l'interface via render.js.
  }
};
