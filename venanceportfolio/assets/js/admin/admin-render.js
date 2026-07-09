/**
 * admin-render.js — Moteur de rendu du back-office
 * Portfolio Venance Houndété V2
 */

'use strict';

const AdminRender = {
  currentView: 'dashboard',

  init() {
    this.renderSidebar();
    this.navigate('dashboard');
  },

  renderSidebar() {
    const nav = el('sidebar-nav');
    if (!nav) return;
    
    empty(nav);
    
    // Groupement logique
    const groups = [
      { label: 'Général', items: ['dashboard', 'infos'] },
      { label: 'Contenu', items: ['services', 'projects', 'skills', 'experience', 'education', 'certifications'] },
      { label: 'Médias & Base', items: ['knowledge', 'gallery', 'watch'] },
      { label: 'Système', items: ['contact', 'github', 'import_export', 'activity'] }
    ];

    groups.forEach(g => {
      nav.innerHTML += `<div class="sidebar-section-label">${g.label}</div>`;
      g.items.forEach(key => {
        const conf = Config.ADMIN_SECTIONS[key];
        const count = Array.isArray(D[key]) ? `<div class="sidebar-badge">${D[key].length}</div>` : '';
        nav.innerHTML += `
          <a href="#" class="sidebar-item" data-view="${key}">
            <span class="sidebar-icon">${conf.icon}</span>
            <span class="sidebar-label">${conf.label}</span>
            ${count}
          </a>
        `;
      });
    });
  },

  navigate(viewId) {
    if (!Config.ADMIN_SECTIONS[viewId]) return;
    
    this.currentView = viewId;
    
    // Mise à jour de la sidebar
    $$('.sidebar-item').forEach(item => {
      item.classList.toggle('active', item.dataset.view === viewId);
    });

    setHTML('page-title', Config.ADMIN_SECTIONS[viewId].label);
    
    // Fermer sidebar sur mobile
    el('admin-sidebar').classList.remove('mobile-open');

    // Mettre à jour l'URL sans saut
    history.pushState(null, null, `#${viewId}`);

    // Appel à la méthode de rendu appropriée
    this.renderView(viewId);
  },

  renderView(viewId) {
    const cont = el('admin-content-area');
    empty(cont);

    switch (viewId) {
      case 'dashboard':
        this.renderDashboard(cont);
        break;
      case 'infos':
        AdminCRUD.renderFormInfos(cont);
        break;
      case 'activity':
        this.renderActivity(cont);
        break;
      case 'github':
        this.renderGitHubConfig(cont);
        break;
      case 'import_export':
        this.renderImportExport(cont);
        break;
      default:
        // Si c'est une collection gérée par CRUD
        if (Array.isArray(D[viewId])) {
          AdminCRUD.renderList(viewId, cont);
        } else {
          cont.innerHTML = `<div class="empty-state"><div class="empty-state-title">Module en construction</div></div>`;
        }
        break;
    }
  },

  /* ── DASHBOARD GÉNERAL ── */
  renderDashboard(cont) {
    const stats = Dashboard.getStats();
    
    let html = `
      <div class="stats-grid mb-4">
        <div class="stat-widget">
          <div class="sw-icon">📁</div>
          <div class="sw-value">${stats.projects}</div>
          <div class="sw-label">Projets publiés</div>
        </div>
        <div class="stat-widget">
          <div class="sw-icon">📈</div>
          <div class="sw-value">${stats.skills}</div>
          <div class="sw-label">Compétences</div>
        </div>
        <div class="stat-widget">
          <div class="sw-icon">📝</div>
          <div class="sw-value">${stats.knowledge}</div>
          <div class="sw-label">Articles de base</div>
        </div>
        <div class="stat-widget">
          <div class="sw-icon">🖼️</div>
          <div class="sw-value">${stats.gallery}</div>
          <div class="sw-label">Affiches de sécu</div>
        </div>
      </div>

      <div class="dashboard-row">
        <!-- État système -->
        <div class="dash-card">
          <div class="dash-card-hd"><span class="dash-card-title">État du Système</span></div>
          <div class="dash-card-body save-status-card">
            <div class="save-status-row">
              <span class="save-status-label">Lien GitHub Pages</span>
              <a href="${Config.BASE_URL}" target="_blank" class="save-status-val" style="color:var(--gold);text-decoration:underline">${Config.BASE_URL}</a>
            </div>
            <div class="save-status-row">
              <span class="save-status-label">Configuration GitHub</span>
              <span class="github-status ${GitHubService.isReady() ? 'ok' : 'nok'}">${GitHubService.isReady() ? 'Connecté' : 'Non configuré'}</span>
            </div>
            <div class="save-status-row">
              <span class="save-status-label">Version Données</span>
              <span class="save-status-val">v${Config.VERSION}</span>
            </div>
          </div>
        </div>

        <!-- Activité Récente -->
        <div class="dash-card">
          <div class="dash-card-hd"><span class="dash-card-title">Activité Récente</span></div>
          <div class="dash-card-body p-0">
            <div class="activity-list" style="max-height: 200px; overflow-y: auto; padding: 0 var(--space-5);">
    `;

    const logs = Dashboard.getLogs().slice(0, 5);
    if (logs.length) {
      logs.forEach(log => {
        html += `
          <div class="activity-item">
            <div class="activity-dot"></div>
            <div class="activity-text">${log.msg}</div>
            <div class="activity-time">${timeAgo(log.time)}</div>
          </div>
        `;
      });
    } else {
      html += `<div style="padding: 16px; color: var(--gray); font-size: 12px; text-align: center;">Aucune activité récente.</div>`;
    }

    html += `
            </div>
          </div>
        </div>
      </div>
    `;

    cont.innerHTML = html;
  },

  /* ── JOURNAL ACTIVITÉ ── */
  renderActivity(cont = el('admin-content-area')) {
    const logs = Dashboard.getLogs();
    
    let html = `
      <div class="dash-card">
        <div class="dash-card-hd flex" style="justify-content: space-between;">
          <span class="dash-card-title">Journal système (local)</span>
          <button class="btn btn-outline btn-sm" onclick="Storage.remove('admin_logs'); AdminRender.renderActivity();">Vider</button>
        </div>
        <div class="dash-card-body p-0">
          <div class="log-list" style="padding: var(--space-4);">
    `;

    if (logs.length === 0) {
      html += `<div class="empty-state"><div class="empty-state-title">Le journal est vide</div></div>`;
    } else {
      logs.forEach(l => {
        html += `
          <div class="log-item">
            <div class="log-time">${new Date(l.time).toLocaleTimeString('fr-FR', {hour:'2-digit', minute:'2-digit', second:'2-digit'})}</div>
            <div class="log-type log-type-${l.type}">${l.type}</div>
            <div class="log-msg">${l.msg}</div>
          </div>
        `;
      });
    }

    html += `</div></div></div>`;
    cont.innerHTML = html;
  },

  /* ── CONFIG GITHUB ── */
  renderGitHubConfig(cont) {
    const conf = GitHubService.config;
    const token = Session.get('gh_token') ? '••••••••••••••••••••••••••••••••••••••••' : '';

    const html = `
      <div class="github-config-box">
        <h3 class="github-config-title">
          <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
          Configuration du Dépôt distant
        </h3>
        <p class="mb-4" style="font-size: 13px; color: var(--gray);">Configurez ici les accès pour permettre à ce back-office de publier directement vos modifications dans le fichier <code>data.json</code> de votre dépôt GitHub.</p>
        
        <div class="f-group mb-3">
          <label class="f-label">Propriétaire / Utilisateur (ex: venance10)</label>
          <input type="text" id="gh-owner" class="f-input" value="${conf.owner || ''}">
        </div>
        
        <div class="f-group mb-3">
          <label class="f-label">Nom du Dépôt (ex: venanceportfolio)</label>
          <input type="text" id="gh-repo" class="f-input" value="${conf.repo || ''}">
        </div>
        
        <div class="f-group mb-3">
          <label class="f-label">Branche (ex: main)</label>
          <input type="text" id="gh-branch" class="f-input" value="${conf.branch || 'main'}">
        </div>
        
        <div class="f-group mb-4">
          <label class="f-label">Personal Access Token (classic ou fine-grained avec accès commit)</label>
          <input type="password" id="gh-token" class="f-input" value="${token}" placeholder="ghp_xxxxxxxxxxxxxxx">
          <div class="f-hint mt-1">Le token n'est conservé qu'en session pour des raisons de sécurité. Il vous sera redemandé à chaque connexion admin.</div>
        </div>
        
        <button class="btn btn-gold" id="btn-save-gh-conf">Sauvegarder la configuration</button>
      </div>
    `;

    cont.innerHTML = html;

    on(el('btn-save-gh-conf'), 'click', () => {
      const t = el('gh-token').value;
      if (t && !t.includes('••••')) GitHubService.setToken(t);
      
      GitHubService.setConfig({
        owner: el('gh-owner').value.trim(),
        repo: el('gh-repo').value.trim(),
        branch: el('gh-branch').value.trim()
      });
      
      toast('Configuration GitHub sauvegardée !', 'success');
      Dashboard.logActivity('Configuration GitHub mise à jour', 'edit');
      AdminEvents.checkGitHubStatus();
    });
  },

  /* ── IMPORT / EXPORT ── */
  renderImportExport(cont) {
    const html = `
      <div class="import-export-grid">
        <div class="ie-card">
          <div class="ie-icon">📥</div>
          <h3 class="ie-title">Exporter les données</h3>
          <p class="ie-desc">Téléchargez une sauvegarde locale complète du fichier data.json actuel.</p>
          <button class="btn btn-outline" onclick="downloadJSON(D, 'portfolio_v2_backup.json'); Dashboard.logActivity('Export JSON manuel', 'save');">Télécharger le JSON</button>
        </div>
        
        <div class="ie-card">
          <div class="ie-icon">📤</div>
          <h3 class="ie-title">Importer des données</h3>
          <p class="ie-desc">Restaurez les données à partir d'un fichier de sauvegarde JSON. Cela écrasera l'état actuel.</p>
          <label class="btn btn-danger" style="text-align: center;">
            <input type="file" class="hidden" accept=".json" onchange="AdminEvents.handleImportJSON(event)">
            Restaurer un JSON
          </label>
        </div>
      </div>
    `;
    cont.innerHTML = html;
  },

  /* ── MODAL UTILS ── */
  openModal(title, contentHtml, footerHtml = '') {
    setHTML('modal-title', title);
    setHTML('modal-body', contentHtml);
    setHTML('modal-footer', footerHtml);
    el('admin-modal').classList.add('open');
  },

  closeModal() {
    el('admin-modal').classList.remove('open');
    empty(el('modal-body'));
    empty(el('modal-footer'));
  }
};
