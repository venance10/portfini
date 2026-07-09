/**
 * admin-init.js — Point d'entrée de l'application back-office
 * Portfolio Venance Houndété V2
 */

'use strict';

document.addEventListener('DOMContentLoaded', async () => {
  const overlay = el('loading-overlay');
  
  try {
    // 1. Initialiser le Store (charge data.json)
    const loaded = await Store.init();
    if (!loaded) {
      const restored = Store.restoreLocalBackup();
      if (!restored) throw new Error("Impossible de charger les données");
    }

    // 2. Lier les événements globaux Admin
    AdminEvents.init();

    // Cache le loading overlay global après init du JS
    if (overlay) overlay.classList.add('hidden');

  } catch (err) {
    console.error("[Admin] Erreur d'initialisation:", err);
    if (overlay) {
      overlay.innerHTML = `
        <div style="color:var(--red2); text-align:center;">
          <h2>Erreur d'accès</h2>
          <p>Les données sont introuvables. Vérifiez le fichier data.json.</p>
        </div>
      `;
    }
  }
});
