/**
 * search.js — Moteur de recherche et filtrage simple
 * Portfolio Venance Houndété V2
 *
 * Expose des utilitaires pour filtrer les listes.
 */

'use strict';

const Search = {
  /**
   * Filtre un tableau d'objets par texte et par catégorie (ou tags)
   * @param {Array} items - Tableau d'objets (ex: projets)
   * @param {string} query - Requête texte
   * @param {string} filter - Filtre catégorie/tag (si 'all', ignoré)
   * @param {Array} searchFields - Champs textuels à rechercher
   * @param {string} tagField - Champ utilisé pour le filtrage par tag/catégorie (ex: 'tags', 'type')
   * @returns {Array}
   */
  filterList(items, query, filter, searchFields = ['name', 'title', 'desc', 'summary'], tagField = 'tags') {
    if (!items || !Array.isArray(items)) return [];
    
    return items.filter(item => {
      // 1. Filtrage par tag / cat
      let matchFilter = true;
      if (filter && filter !== 'all') {
        const itemTags = item[tagField];
        if (Array.isArray(itemTags)) {
          matchFilter = itemTags.includes(filter);
        } else {
          matchFilter = itemTags === filter;
        }
      }
      
      if (!matchFilter) return false;

      // 2. Filtrage textuel
      return fuzzySearch(item, query, searchFields);
    });
  }
};
