/**
 * app.js — Point d'entrée principal de l'application publique
 * Portfolio Venance Houndété V2
 *
 * Orchestre le chargement des données, l'initialisation des modules
 * et la gestion du loading overlay.
 */

'use strict';

document.addEventListener('DOMContentLoaded', async () => {
  console.log(`%c Portfolio Venance Houndété V${Config.VERSION} `, 'background:#0A1628; color:#C9A84C; font-weight:bold; font-size:14px; padding:4px; border:1px solid #C9A84C; border-radius:4px;');
  
  const overlay = el('loading-overlay');
  
  try {
    // 1. Initialiser I18n
    if (window.I18n) I18n.init();

    // 2. Charger les données depuis le Store
    const loaded = await Store.init();
    if (!loaded) {
      // Tenter restauration locale si échec réseau
      const restored = Store.restoreLocalBackup();
      if (!restored) throw new Error("Données inaccessibles");
    }

    // 3. Effectuer le rendu DOM
    Render.init();

    // 4. Initialiser le Router
    if (window.Router) Router.init();

    // 5. Initialiser les Animations
    if (window.Animations) Animations.init();
    
    // Cacher l'overlay avec une transition douce
    setTimeout(() => {
      if (overlay) {
        overlay.classList.add('hide');
        setTimeout(() => overlay.remove(), 600); // Nettoyage DOM
      }
    }, 500);

  } catch (err) {
    console.error("[App] Erreur critique d'initialisation:", err);
    if (overlay) {
      overlay.innerHTML = `
        <div style="color:var(--red2); text-align:center;">
          <h2 style="font-family:var(--f-head); margin-bottom:16px;">Erreur Critique</h2>
          <p style="font-family:var(--f-body); font-size:14px;">Impossible de charger l'application.<br>Veuillez rafraîchir la page.</p>
        </div>
      `;
    }
  }
});
