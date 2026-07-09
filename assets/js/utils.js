/**
 * utils.js — Bibliothèque d'utilitaires communs
 * Portfolio Venance Houndété V2
 *
 * Contient :
 * - DOM helpers
 * - UUID
 * - Dates
 * - Validation
 * - Notifications (toast)
 * - Storage (localStorage / sessionStorage)
 * - Import / Export JSON
 * - Image handling (resize, compress)
 * - Drag & Drop réutilisable
 * - Debounce / Throttle
 */

'use strict';

/* ══════════════════════════════════════════════════════════════
   DOM HELPERS
   ══════════════════════════════════════════════════════════════ */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/**
 * Sélectionne un élément par ID
 * @param {string} id
 * @returns {HTMLElement|null}
 */
function el(id) {
  return document.getElementById(id);
}

/**
 * Définit le contenu texte d'un élément (sécurisé)
 * @param {string} id
 * @param {string} text
 */
function setText(id, text) {
  const e = el(id);
  if (e) e.textContent = text ?? '';
}

/**
 * Définit le HTML interne d'un élément
 * @param {string} id
 * @param {string} html
 */
function setHTML(id, html) {
  const e = el(id);
  if (e) e.innerHTML = html ?? '';
}

/**
 * Affiche ou cache un élément
 * @param {string|HTMLElement} idOrEl
 * @param {boolean} visible
 */
function toggle(idOrEl, visible) {
  const e = typeof idOrEl === 'string' ? el(idOrEl) : idOrEl;
  if (!e) return;
  e.classList.toggle('hidden', !visible);
}

/**
 * Vide le contenu d'un élément
 * @param {HTMLElement} element
 */
function empty(element) {
  while (element.firstChild) element.removeChild(element.firstChild);
}

/**
 * Crée un élément HTML avec des attributs
 * @param {string} tag
 * @param {Object} attrs
 * @param {string|HTMLElement[]} children
 * @returns {HTMLElement}
 */
function createElement(tag, attrs = {}, children = []) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v;
    else if (k === 'data') {
      for (const [dk, dv] of Object.entries(v)) e.dataset[dk] = dv;
    } else {
      e.setAttribute(k, v);
    }
  }
  if (typeof children === 'string') {
    e.innerHTML = children;
  } else {
    children.forEach(c => e.appendChild(c));
  }
  return e;
}

/**
 * Ajoute un listener avec retour de fonction de nettoyage
 * @param {HTMLElement} element
 * @param {string} event
 * @param {Function} handler
 * @param {Object} options
 * @returns {Function} unsubscribe
 */
function on(element, event, handler, options = {}) {
  element.addEventListener(event, handler, options);
  return () => element.removeEventListener(event, handler, options);
}

/* ══════════════════════════════════════════════════════════════
   UUID
   ══════════════════════════════════════════════════════════════ */
/**
 * Génère un UUID v4
 * @returns {string}
 */
function uuid() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
}

/**
 * Génère un ID court préfixé
 * @param {string} prefix
 * @returns {string}
 */
function shortId(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,6)}`;
}

/* ══════════════════════════════════════════════════════════════
   DATES
   ══════════════════════════════════════════════════════════════ */
/**
 * Formate une date ISO en format lisible
 * @param {string} iso
 * @param {string} locale
 * @returns {string}
 */
function formatDate(iso, locale = 'fr-FR') {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString(locale, {
      year: 'numeric', month: 'long', day: 'numeric'
    });
  } catch { return iso; }
}

/**
 * Formate une date en format court
 * @param {string} iso
 * @returns {string}
 */
function formatDateShort(iso) {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('fr-FR', { year:'numeric', month:'short' });
  } catch { return iso; }
}

/**
 * Renvoie le temps relatif (il y a X minutes/heures/jours)
 * @param {string} iso
 * @returns {string}
 */
function timeAgo(iso) {
  if (!iso) return '';
  const now   = Date.now();
  const then  = new Date(iso).getTime();
  const diff  = now - then;
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);

  if (mins  < 1)  return "à l'instant";
  if (mins  < 60) return `il y a ${mins} min`;
  if (hours < 24) return `il y a ${hours}h`;
  if (days  < 30) return `il y a ${days}j`;
  return formatDateShort(iso);
}

/**
 * Renvoie l'horodatage ISO courant
 * @returns {string}
 */
function nowISO() {
  return new Date().toISOString();
}

/* ══════════════════════════════════════════════════════════════
   VALIDATION
   ══════════════════════════════════════════════════════════════ */
/**
 * Vérifie qu'une valeur n'est pas vide
 * @param {*} val
 * @returns {boolean}
 */
function isNotEmpty(val) {
  return val !== null && val !== undefined && String(val).trim() !== '';
}

/**
 * Valide une adresse email
 * @param {string} email
 * @returns {boolean}
 */
function isEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Valide une URL
 * @param {string} url
 * @returns {boolean}
 */
function isUrl(url) {
  try { new URL(url); return true; } catch { return false; }
}

/**
 * Génère un slug URL depuis un texte
 * @param {string} text
 * @returns {string}
 */
function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

/**
 * Échappe le HTML pour éviter les XSS
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  const map = { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' };
  return String(str).replace(/[&<>"']/g, m => map[m]);
}

/* ══════════════════════════════════════════════════════════════
   NOTIFICATIONS (TOAST)
   ══════════════════════════════════════════════════════════════ */
/**
 * Affiche une notification toast
 * @param {string} message
 * @param {'success'|'error'|'info'|'warning'} type
 * @param {number} duration
 */
function toast(message, type = 'success', duration = Config.TOAST_DURATION) {
  let container = el('toast-container');
  if (!container) {
    container = createElement('div', { id: 'toast-container' });
    document.body.appendChild(container);
  }

  const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
  const t = createElement('div', { class: `toast toast-${type}` }, `
    <span class="toast-icon">${icons[type] || icons.info}</span>
    <span>${escapeHtml(message)}</span>
  `);

  container.appendChild(t);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => t.classList.add('show'));
  });

  const close = () => {
    t.classList.add('leaving');
    t.classList.remove('show');
    setTimeout(() => t.remove(), 350);
  };

  const timer = setTimeout(close, duration);
  t.addEventListener('click', () => { clearTimeout(timer); close(); });
}

/* ══════════════════════════════════════════════════════════════
   STORAGE
   ══════════════════════════════════════════════════════════════ */
const Storage = {
  /**
   * Récupère une valeur du localStorage (parsé)
   * @param {string} key
   * @param {*} def
   */
  get(key, def = null) {
    try {
      const v = localStorage.getItem(key);
      return v !== null ? JSON.parse(v) : def;
    } catch { return def; }
  },

  /**
   * Stocke une valeur dans localStorage (sérialisée)
   * @param {string} key
   * @param {*} value
   */
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {
      console.warn('[Storage] localStorage full:', e);
    }
  },

  /**
   * Supprime une clé du localStorage
   * @param {string} key
   */
  remove(key) {
    localStorage.removeItem(key);
  },

  /** Vide toutes les données du portfolio du localStorage */
  clear() {
    const keys = Object.keys(localStorage).filter(k => k.startsWith('portfolio_'));
    keys.forEach(k => localStorage.removeItem(k));
  },
};

/** Session storage pour les données sensibles (token GitHub) */
const Session = {
  get: (key, def = '') => sessionStorage.getItem(key) || def,
  set: (key, val)      => sessionStorage.setItem(key, val),
  remove: (key)        => sessionStorage.removeItem(key),
};

/* ══════════════════════════════════════════════════════════════
   IMPORT / EXPORT JSON
   ══════════════════════════════════════════════════════════════ */
/**
 * Télécharge un objet JSON comme fichier
 * @param {Object} data
 * @param {string} filename
 */
function downloadJSON(data, filename = 'data.json') {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = createElement('a', { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Lit un fichier JSON importé
 * @param {File} file
 * @returns {Promise<Object>}
 */
function readJSONFile(file) {
  return new Promise((resolve, reject) => {
    if (!file || file.type !== 'application/json') {
      reject(new Error('Fichier JSON requis'));
      return;
    }
    const reader = new FileReader();
    reader.onload = e => {
      try { resolve(JSON.parse(e.target.result)); }
      catch { reject(new Error('JSON invalide')); }
    };
    reader.onerror = () => reject(new Error('Erreur de lecture'));
    reader.readAsText(file);
  });
}

/* ══════════════════════════════════════════════════════════════
   IMAGE HANDLING
   ══════════════════════════════════════════════════════════════ */
/**
 * Compresse et encode une image en Base64
 * @param {File} file
 * @param {number} maxWidth
 * @param {number} quality
 * @returns {Promise<string>} Base64 dataURL
 */
function imageToBase64(file, maxWidth = 1200, quality = 0.82) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Fichier image requis'));
      return;
    }
    if (file.size > Config.MAX_IMAGE_SIZE) {
      reject(new Error(`Image trop lourde (max ${Config.MAX_IMAGE_SIZE / 1024 / 1024} Mo)`));
      return;
    }

    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round(height * maxWidth / width);
          width  = maxWidth;
        }
        canvas.width  = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error("Impossible de lire l'image"));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error('Erreur FileReader'));
    reader.readAsDataURL(file);
  });
}

/**
 * Vérifie si une chaîne est une image Base64 ou URL valide
 * @param {string} src
 * @returns {boolean}
 */
function isValidImageSrc(src) {
  return Boolean(src && (src.startsWith('data:image') || src.startsWith('http') || src.startsWith('/')));
}

/* ══════════════════════════════════════════════════════════════
   DRAG & DROP (liste réordonnée)
   ══════════════════════════════════════════════════════════════ */
/**
 * Active le drag & drop de réordonnement sur un conteneur
 * @param {HTMLElement} container - Conteneur des items
 * @param {string} itemSelector - Sélecteur CSS des items draggables
 * @param {Function} onReorder - Callback(newOrder: number[])
 * @returns {Function} cleanup
 */
function enableDragReorder(container, itemSelector, onReorder) {
  let dragSrc = null;

  function handleDragStart(e) {
    dragSrc = this;
    this.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', '');
  }

  function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    $$(`${itemSelector}.drag-over`, container).forEach(el => el.classList.remove('drag-over'));
    if (this !== dragSrc) this.classList.add('drag-over');
    return false;
  }

  function handleDrop(e) {
    e.stopPropagation();
    if (this === dragSrc) return;
    this.classList.remove('drag-over');

    const items = $$(itemSelector, container);
    const srcIdx  = items.indexOf(dragSrc);
    const destIdx = items.indexOf(this);

    if (srcIdx !== -1 && destIdx !== -1) {
      if (srcIdx < destIdx) this.parentNode.insertBefore(dragSrc, this.nextSibling);
      else this.parentNode.insertBefore(dragSrc, this);

      const newItems = $$(itemSelector, container);
      const order = newItems.map(el => parseInt(el.dataset.index));
      onReorder(order);
    }
    return false;
  }

  function handleDragEnd() {
    dragSrc = null;
    $$(`${itemSelector}`, container).forEach(el => {
      el.classList.remove('dragging', 'drag-over');
    });
  }

  function attachListeners() {
    $$(itemSelector, container).forEach(item => {
      item.draggable = true;
      item.addEventListener('dragstart', handleDragStart);
      item.addEventListener('dragover',  handleDragOver);
      item.addEventListener('drop',      handleDrop);
      item.addEventListener('dragend',   handleDragEnd);
    });
  }

  attachListeners();
  const observer = new MutationObserver(attachListeners);
  observer.observe(container, { childList: true });

  return () => observer.disconnect();
}

/* ══════════════════════════════════════════════════════════════
   DEBOUNCE / THROTTLE
   ══════════════════════════════════════════════════════════════ */
/**
 * Debounce : retarde l'exécution jusqu'à ce que les appels s'arrêtent
 * @param {Function} fn
 * @param {number} delay
 * @returns {Function}
 */
function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

/**
 * Throttle : limite l'exécution à une fois par intervalle
 * @param {Function} fn
 * @param {number} interval
 * @returns {Function}
 */
function throttle(fn, interval = 200) {
  let last = 0;
  return (...args) => {
    const now = Date.now();
    if (now - last >= interval) { last = now; fn.apply(this, args); }
  };
}

/* ══════════════════════════════════════════════════════════════
   DIVERS
   ══════════════════════════════════════════════════════════════ */
/**
 * Copie dans le presse-papiers
 * @param {string} text
 * @returns {Promise<void>}
 */
async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast('Copié dans le presse-papiers !', 'info');
  } catch {
    toast('Impossible de copier', 'error');
  }
}

/**
 * Calcule une couleur de placeholder déterministe
 * @param {string} str
 * @returns {string} couleur hex
 */
function stringToColor(str) {
  const colors = ['#C9A84C','#7BA3FF','#50C878','#FF8080','#D4CBBE'];
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}

/**
 * Tronque un texte à une longueur donnée
 * @param {string} text
 * @param {number} len
 * @returns {string}
 */
function truncate(text, len = 120) {
  if (!text || text.length <= len) return text;
  return text.slice(0, len).trimEnd() + '…';
}

/**
 * Effectue une recherche floue (full-text basique) dans un objet
 * @param {Object} item
 * @param {string} query
 * @param {string[]} fields - Champs à chercher
 * @returns {boolean}
 */
function fuzzySearch(item, query, fields) {
  if (!query) return true;
  const q = query.toLowerCase().trim();
  return fields.some(f => {
    const val = item[f];
    if (!val) return false;
    if (Array.isArray(val)) return val.some(v => String(v).toLowerCase().includes(q));
    return String(val).toLowerCase().includes(q);
  });
}
