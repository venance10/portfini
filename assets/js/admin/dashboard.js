/**
 * dashboard.js — Logique métier spécifique au dashboard
 * Portfolio Venance Houndété V2
 */

'use strict';

const Dashboard = {
  /**
   * Ajoute une entrée au journal d'activité
   * @param {string} msg 
   * @param {'add'|'edit'|'delete'|'save'|'login'} type 
   */
  logActivity(msg, type = 'edit') {
    const logs = Storage.get('admin_logs', []);
    logs.unshift({ msg, type, time: Date.now() });
    
    if (logs.length > Config.MAX_ACTIVITY_LOG) {
      logs.length = Config.MAX_ACTIVITY_LOG;
    }
    
    Storage.set('admin_logs', logs);
    
    // Si on est sur le tab activité, rafraîchir
    if (window.AdminRender && window.AdminRender.currentView === 'activity') {
      AdminRender.renderActivity();
    }
  },

  /**
   * Récupère le journal d'activité
   */
  getLogs() {
    return Storage.get('admin_logs', []);
  },

  /**
   * Génère les stats globales pour le dashboard
   */
  getStats() {
    return {
      projects: D.projects?.length || 0,
      skills: D.skills?.length || 0,
      knowledge: D.knowledge?.length || 0,
      gallery: D.gallery?.length || 0,
    };
  }
};
