/**
 * store.js — Gestionnaire d'état centralisé (D)
 * Portfolio Venance Houndété V2
 *
 * Charge et maintient l'état global de l'application depuis data.json.
 * Expose l'objet `D` qui remplace l'ancienne variable globale hardcodée.
 */

'use strict';

window.D = {};

const Store = {
  /**
   * Initialise le store en chargeant data.json
   * @returns {Promise<boolean>}
   */
  async init() {
    try {
      const response = await fetch(Config.DATA_FILE + '?v=' + Date.now()); // cache buster
      if (!response.ok) throw new Error('Erreur réseau lors du chargement des données');
      
      const data = await response.json();
      
      // Affectation de l'objet global
      window.D = data;
      
      console.log('%c[Store] Données chargées avec succès', 'color: #50C878');
      
      // Assurer la cohérence des id s'ils manquent
      this._ensureIds();
      
      return true;
    } catch (error) {
      console.error('[Store] Échec du chargement:', error);
      toast('Erreur de chargement des données du portfolio', 'error');
      return false;
    }
  },

  /**
   * Assure que chaque élément d'une liste a un identifiant unique (utile pour CRUD admin)
   */
  _ensureIds() {
    const collections = ['projects', 'skills', 'experience', 'education', 'certifications', 'services', 'knowledge', 'gallery'];
    
    collections.forEach(col => {
      if (Array.isArray(window.D[col])) {
        window.D[col].forEach(item => {
          if (!item.id) {
            item.id = item.name ? slugify(item.name) : shortId('item');
          }
        });
      }
    });
  },

  /**
   * Met à jour le store (utilisé principalement par l'admin après une modif)
   * @param {Object} newData
   */
  update(newData) {
    window.D = { ...window.D, ...newData };
    this.saveLocalBackup();
  },

  /**
   * Sauvegarde une copie de secours dans le localStorage (en cas de perte de co pendant l'édition)
   */
  saveLocalBackup() {
    Storage.set('portfolio_backup', window.D);
  },

  /**
   * Tente de restaurer depuis la sauvegarde locale si data.json est inaccessible
   */
  restoreLocalBackup() {
    const backup = Storage.get('portfolio_backup');
    if (backup) {
      window.D = backup;
      console.log('%c[Store] Sauvegarde locale restaurée', 'color: #FFAA44');
      return true;
    }
    return false;
  }
};
