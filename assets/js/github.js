/**
 * github.js — Service d'interaction avec l'API GitHub
 * Portfolio Venance Houndété V2
 *
 * Gère l'authentification (token en session), la récupération du SHA du fichier data.json,
 * et la mise à jour (commit) sur le dépôt pour persister les changements de l'admin.
 */

'use strict';

const GitHubService = {
  // Configurations GitHub de l'utilisateur stockées localement
  config: {
    owner: '',
    repo: '',
    branch: 'main'
  },

  /**
   * Initialise le service, charge la config depuis le localStorage
   */
  init() {
    const savedConfig = Storage.get('github_config');
    if (savedConfig) {
      this.config = { ...this.config, ...savedConfig };
    }
  },

  /**
   * Sauvegarde la configuration GitHub
   * @param {Object} newConfig
   */
  setConfig(newConfig) {
    this.config = { ...this.config, ...newConfig };
    Storage.set('github_config', this.config);
  },

  /**
   * Enregistre le token d'accès temporairement en session
   * @param {string} token
   */
  setToken(token) {
    Session.set('gh_token', token);
  },

  /**
   * Vérifie si le service est prêt à commiter (config + token)
   * @returns {boolean}
   */
  isReady() {
    return Boolean(this.config.owner && this.config.repo && Session.get('gh_token'));
  },

  /**
   * Récupère le SHA actuel du fichier data.json sur GitHub
   * @returns {Promise<string|null>}
   */
  async getFileSha() {
    if (!this.isReady()) throw new Error('Configuration GitHub incomplète ou token manquant');

    const token = Session.get('gh_token');
    const { owner, repo, branch } = this.config;
    const url = `https://api.github.com/repos/${owner}/${repo}/contents/${Config.DATA_FILE}?ref=${branch}`;

    try {
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      });

      if (!response.ok) {
        if (response.status === 404) return null; // Le fichier n'existe pas encore
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();
      return data.sha;
    } catch (error) {
      console.error('[GitHub] Erreur lors de la récupération du SHA:', error);
      throw error;
    }
  },

  /**
   * Commit les changements de data.json sur le dépôt
   * @param {Object} dataObj - Les données à sauvegarder (objet D)
   * @param {string} message - Message de commit
   * @returns {Promise<boolean>}
   */
  async commitData(dataObj, message = 'Mise à jour via interface admin') {
    if (!this.isReady()) throw new Error('Configuration GitHub incomplète ou token manquant');

    try {
      const sha = await this.getFileSha();
      const token = Session.get('gh_token');
      const { owner, repo, branch } = this.config;
      
      const contentStr = JSON.stringify(dataObj, null, 2);
      
      // Encodage Base64 utf-8 support
      const contentB64 = btoa(unescape(encodeURIComponent(contentStr)));

      const body = {
        message: message,
        content: contentB64,
        branch: branch
      };

      if (sha) body.sha = sha;

      const url = `https://api.github.com/repos/${owner}/${repo}/contents/${Config.DATA_FILE}`;

      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/vnd.github.v3+json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      });

      if (!response.ok) throw new Error(`Erreur lors du commit: ${response.statusText}`);
      
      console.log('%c[GitHub] Commit réussi !', 'color: #50C878');
      return true;
    } catch (error) {
      console.error('[GitHub] Échec du commit:', error);
      throw error;
    }
  }
};
