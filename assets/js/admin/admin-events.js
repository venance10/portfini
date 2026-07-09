/**
 * admin-events.js — Gestionnaire d'évènements du back-office
 * Portfolio Venance Houndété V2
 */

'use strict';

const AdminEvents = {
  init() {
    this.bindLogin();
    this.bindSidebar();
    this.bindGlobal();
  },

  /* ── LOGIN ── */
  bindLogin() {
    const btn = el('login-btn');
    const input = el('login-pass');
    
    const tryLogin = async () => {
      const pass = input.value;
      if (!pass) return;
      
      const valid = await verifyPass(pass);
      if (valid) {
        // Succès
        el('login-error').classList.remove('show');
        el('admin-login-page').classList.add('hidden');
        el('admin-interface').classList.remove('hidden');
        Session.set('admin_auth', 'true'); // Sécurité basique (UI only)
        
        // Initialiser GitHub config
        GitHubService.init();
        this.checkGitHubStatus();

        AdminRender.init();
        Dashboard.logActivity('Connexion réussie', 'login');
      } else {
        el('login-error').classList.add('show');
        input.value = '';
        input.focus();
      }
    };

    if (btn) on(btn, 'click', tryLogin);
    if (input) on(input, 'keydown', e => { if (e.key === 'Enter') tryLogin(); });

    // Auto-login si session active
    if (Session.get('admin_auth') === 'true') {
      el('admin-login-page').classList.add('hidden');
      el('admin-interface').classList.remove('hidden');
      GitHubService.init();
      this.checkGitHubStatus();
      AdminRender.init();
    }
  },

  /* ── SIDEBAR ── */
  bindSidebar() {
    // Navigation
    on(document, 'click', e => {
      const item = e.target.closest('.sidebar-item');
      if (item) {
        e.preventDefault();
        AdminRender.navigate(item.dataset.view);
      }
    });

    // Toggle desktop
    const tDesk = el('sidebar-toggle');
    if (tDesk) {
      on(tDesk, 'click', () => {
        el('admin-sidebar').classList.toggle('collapsed');
      });
    }

    // Toggle mobile
    const tMob = el('mobile-sidebar-toggle');
    if (tMob) {
      on(tMob, 'click', () => {
        el('admin-sidebar').classList.add('mobile-open');
      });
    }

    // Fermeture clic en dehors sur mobile
    on(document, 'click', e => {
      const sidebar = el('admin-sidebar');
      if (sidebar && sidebar.classList.contains('mobile-open') && !e.target.closest('#admin-sidebar') && !e.target.closest('#mobile-sidebar-toggle')) {
        sidebar.classList.remove('mobile-open');
      }
    });
  },

  /* ── GLOBAL ── */
  bindGlobal() {
    // Modal générique
    on(el('modal-close'), 'click', () => AdminRender.closeModal());
    on(el('admin-modal'), 'click', e => {
      if (e.target.id === 'admin-modal') AdminRender.closeModal();
    });

    // Logout
    on(el('btn-logout'), 'click', () => {
      Session.remove('admin_auth');
      Session.remove('gh_token');
      location.reload();
    });

    // Recherche globale (sur les listes CRUD)
    const search = el('global-search');
    if (search) {
      on(search, 'input', debounce((e) => {
        const q = e.target.value;
        const view = AdminRender.currentView;
        if (Array.isArray(D[view])) {
          AdminCRUD.renderList(view, el('admin-content-area'), q);
        }
      }, 300));
    }

    // Bouton Publish GitHub
    const btnSave = el('btn-save-github');
    if (btnSave) {
      on(btnSave, 'click', async () => {
        if (!GitHubService.isReady()) {
          toast('Veuillez d\'abord configurer GitHub (token manquant).', 'warning');
          AdminRender.navigate('github');
          return;
        }

        const overlay = el('loading-overlay');
        overlay.classList.remove('hidden');
        setHTML('loading-text', 'Publication sur GitHub en cours...');

        try {
          // Commit
          await GitHubService.commitData(D);
          toast('Modifications publiées en direct !', 'success');
          Dashboard.logActivity('Publication sur GitHub', 'save');
        } catch (err) {
          toast('Erreur de publication: ' + err.message, 'error');
        } finally {
          overlay.classList.add('hidden');
        }
      });
    }
  },

  checkGitHubStatus() {
    const btnSave = el('btn-save-github');
    if (btnSave) {
      btnSave.style.display = GitHubService.isReady() ? 'inline-flex' : 'none';
    }
  },

  /* ── GESTION IMPORT ── */
  async handleImportJSON(event) {
    const file = event.target.files[0];
    if (!file) return;

    try {
      const data = await readJSONFile(file);
      if (!data.settings || !data.settings.site_name) {
        throw new Error("Le fichier ne semble pas être un backup valide (settings absents).");
      }
      
      Store.update(data);
      toast('Données importées avec succès !', 'success');
      Dashboard.logActivity('Restauration via Import JSON', 'add');
      
      // Forcer un refresh complet
      setTimeout(() => location.reload(), 1500);

    } catch (err) {
      toast(err.message, 'error');
    }
    
    event.target.value = ''; // reset
  }
};
