/**
 * config.js — Configuration globale de l'application
 * Portfolio Venance Houndété V2
 *
 * ⚠ SÉCURITÉ : Le hash SHA-256 est comparé côté client uniquement.
 * Ce mécanisme bloque les curieux, pas un attaquant ciblé.
 * Pour production renforcée : Cloudflare Worker / Vercel Edge Function.
 *
 * CHANGER LE MOT DE PASSE :
 * 1. Ouvrez la console : generatePassHash('votre_nouveau_mdp')
 * 2. Copiez le hash et remplacez PASS_HASH ci-dessous.
 */

'use strict';

const Config = Object.freeze({

  /** Version de l'application */
  VERSION: '2.0.0',

  /** Hash SHA-256 du mot de passe admin (actuel: le même qu'avant) */
  PASS_HASH: '3d2d940665a34415e08f6814661e6898a6f8fd7035d9a8093f8f747b18513fc2',

  /** URL de base pour GitHub Pages */
  BASE_URL: 'https://venance10.github.io/venanceportfolio/',

  /** Nom du fichier de données */
  DATA_FILE: 'data.json',

  /** Nombre maximum d'entrées dans le journal d'activité */
  MAX_ACTIVITY_LOG: 50,

  /** Délai d'affichage des toasts (ms) */
  TOAST_DURATION: 3000,

  /** Taille maximale d'image pour l'upload (en bytes — 5 Mo) */
  MAX_IMAGE_SIZE: 5 * 1024 * 1024,

  /** Formats d'images acceptés */
  ACCEPTED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'],

  /** Slug pour l'admin page */
  ADMIN_PAGE: 'admin.html',

  /** Slugs des pages de navigation */
  NAV_SECTIONS: [
    'hero', 'about', 'services', 'projects', 'skills',
    'experience', 'education', 'certifications',
    'knowledge', 'gallery', 'watch', 'contact'
  ],

  /** Labels des sections admin */
  ADMIN_SECTIONS: {
    dashboard:     { label: 'Dashboard',        icon: '📊' },
    infos:         { label: 'Infos générales',  icon: '👤' },
    services:      { label: 'Services',         icon: '⚙️' },
    projects:      { label: 'Projets',          icon: '📁' },
    skills:        { label: 'Compétences',      icon: '📈' },
    experience:    { label: 'Expériences',      icon: '💼' },
    education:     { label: 'Formations',       icon: '🎓' },
    certifications:{ label: 'Certifications',   icon: '🏅' },
    knowledge:     { label: 'Connaissances',    icon: '📝' },
    gallery:       { label: 'Affiches',         icon: '🖼️' },
    watch:         { label: 'Veille',           icon: '🔍' },
    contact:       { label: 'Contact',          icon: '📬' },
    github:        { label: 'GitHub',           icon: '🔗' },
    import_export: { label: 'Import / Export',  icon: '💾' },
    settings:      { label: 'Paramètres',       icon: '⚙️' },
    activity:      { label: 'Journal',          icon: '📋' },
  },

  /** Types de contact disponibles */
  CONTACT_TYPES: ['email', 'phone', 'linkedin', 'github', 'whatsapp', 'twitter', 'website', 'autre'],

  /** Types d'expérience */
  EXPERIENCE_TYPES: ['stage', 'cdi', 'cdd', 'freelance', 'academique', 'benevolat', 'autre'],

  /** Catégories de badge projet */
  BADGE_STYLES: {
    '':       'Standard (doré)',
    'pentest':'Pentest (rouge)',
    'hack':   'Hackathon (bleu)',
  },
});

/**
 * Génère le hash SHA-256 d'un mot de passe (exposé globalement pour changer le hash)
 * @param {string} pw
 * @returns {Promise<string>}
 */
async function generatePassHash(pw) {
  const buf  = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pw));
  const hash = [...new Uint8Array(buf)].map(x => x.toString(16).padStart(2,'0')).join('');
  console.log('%c[Admin] Hash SHA-256 : ' + hash, 'color:#C9A84C;font-weight:bold;font-size:14px');
  return hash;
}

/**
 * Vérifie si le mot de passe correspond au hash configuré
 * @param {string} input
 * @returns {Promise<boolean>}
 */
async function verifyPass(input) {
  return (await generatePassHash(input)) === Config.PASS_HASH;
}
