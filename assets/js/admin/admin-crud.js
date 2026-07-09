/**
 * admin-crud.js — Moteur CRUD générique pour l'administration
 * Portfolio Venance Houndété V2
 *
 * Gère dynamiquement l'affichage, l'ajout, la modification et la suppression
 * des entités dans l'objet global D (projets, services, skills, etc.).
 */

'use strict';

const AdminCRUD = {
  activeQuill: null, // Instance de l'éditeur riche si ouvert

  /* ── 1. AFFICHAGE DE LA LISTE (R) ── */
  renderList(collection, container, query = '') {
    const data = D[collection];
    if (!data) return;

    // Champs de recherche typiques
    const searchFields = ['name', 'title', 'desc', 'summary', 'role', 'degree', 'org', 'category'];
    const filtered = Search.filterList(data, query, 'all', searchFields);

    const conf = Config.ADMIN_SECTIONS[collection];
    
    let html = `
      <div class="admin-list-header mb-4">
        <div>
          <h3 style="color:var(--white); font-weight:700;">${conf.label}</h3>
          <p style="font-size:var(--text-xs); color:var(--gray);">${data.length} élément(s)</p>
        </div>
        <div class="admin-list-controls">
          <button class="btn btn-gold btn-sm" onclick="AdminCRUD.openForm('${collection}')">
            + Ajouter
          </button>
        </div>
      </div>
      
      <div class="admin-item-list" id="crud-list-${collection}">
    `;

    if (filtered.length === 0) {
      html += `<div class="empty-state"><div class="empty-state-title">Aucun résultat.</div></div>`;
    } else {
      filtered.forEach((item, idx) => {
        // Déduction du titre et sous-titre
        const title = item.name || item.title || item.role || item.degree || 'Sans titre';
        const sub   = truncate(item.org || item.desc || item.summary || item.category || '', 60);
        
        let statusBadge = '';
        if (item.hasOwnProperty('published')) {
          statusBadge = item.published 
            ? `<span class="status-badge status-publie">Publié</span>`
            : `<span class="status-badge status-brouillon">Brouillon</span>`;
        }

        html += `
          <div class="admin-item" data-index="${idx}">
            <div class="admin-item-drag">⋮⋮</div>
            <div class="admin-item-body">
              <div class="admin-item-title">${escapeHtml(title)} ${statusBadge}</div>
              <div class="admin-item-sub">${escapeHtml(sub)}</div>
            </div>
            <div class="admin-item-actions">
              <button class="ib" onclick="AdminCRUD.openForm('${collection}', ${idx})">Éditer</button>
              <button class="ib del" onclick="AdminCRUD.deleteItem('${collection}', ${idx})">Supprimer</button>
            </div>
          </div>
        `;
      });
    }

    html += `</div>`;
    container.innerHTML = html;

    // Activer le Drag & Drop si pas de recherche active
    if (!query) {
      setTimeout(() => {
        const listCont = el(`crud-list-${collection}`);
        if (listCont) {
          enableDragReorder(listCont, '.admin-item', (newOrder) => {
            this.reorderCollection(collection, newOrder);
          });
        }
      }, 50);
    }
  },

  /* ── 2. REORDONNANCEMENT ── */
  reorderCollection(collection, newOrder) {
    if (!D[collection]) return;
    const oldList = [...D[collection]];
    const newList = newOrder.map(idx => oldList[idx]);
    
    // Mettre à jour D via Store
    Store.update({ [collection]: newList });
    this.renderList(collection, el('admin-content-area'));
    
    Dashboard.logActivity(`Réordonnancement de ${collection}`, 'edit');
    this.showSaveFeedback();
  },

  /* ── 3. SUPPRESSION (D) ── */
  deleteItem(collection, idx) {
    if (!confirm('Voulez-vous vraiment supprimer cet élément ?')) return;
    
    const list = D[collection];
    const itemTitle = list[idx].name || list[idx].title || 'élément';
    
    list.splice(idx, 1);
    Store.update({ [collection]: list });
    
    this.renderList(collection, el('admin-content-area'));
    toast('Élément supprimé', 'success');
    Dashboard.logActivity(`Suppression : ${itemTitle} (${collection})`, 'delete');
    this.showSaveFeedback();
  },

  /* ── 4. FORMULAIRE (C / U) ── */
  openForm(collection, editIndex = -1) {
    const isEdit = editIndex >= 0;
    const data = isEdit ? D[collection][editIndex] : {};
    const title = isEdit ? `Modifier (${Config.ADMIN_SECTIONS[collection].label})` : `Ajouter (${Config.ADMIN_SECTIONS[collection].label})`;

    // Génération dynamique du formulaire selon la collection
    const formHtml = this.generateFormHtml(collection, data);
    
    const footerHtml = `
      <button class="btn btn-ghost" onclick="AdminRender.closeModal()">Annuler</button>
      <button class="btn btn-gold" onclick="AdminCRUD.saveForm('${collection}', ${editIndex})">Sauvegarder</button>
    `;

    AdminRender.openModal(title, formHtml, footerHtml);
    
    // Initialisation Quill après injection
    setTimeout(() => {
      const qCont = el('quill-editor');
      if (qCont) {
        this.activeQuill = new Quill('#quill-editor', {
          theme: 'snow',
          modules: {
            toolbar: [
              [{ 'header': [1, 2, 3, false] }],
              ['bold', 'italic', 'underline', 'strike'],
              ['blockquote', 'code-block'],
              [{ 'list': 'ordered'}, { 'list': 'bullet' }],
              ['link', 'image'],
              ['clean']
            ]
          }
        });
        if (data.content) {
          this.activeQuill.clipboard.dangerouslyPasteHTML(data.content);
        }
      } else {
        this.activeQuill = null;
      }
    }, 100);
  },

  saveForm(collection, idx) {
    // Collecte basique : on cherche tous les inputs avec class "fi-[key]"
    const inputs = $$('.fi-input', el('modal-body'));
    let newData = idx >= 0 ? { ...D[collection][idx] } : { id: shortId('item') };

    inputs.forEach(inp => {
      const key = inp.dataset.key;
      if (!key) return;

      if (inp.type === 'checkbox') {
        newData[key] = inp.checked;
      } else if (inp.tagName === 'SELECT') {
        newData[key] = inp.value;
      } else {
        let val = inp.value;
        // Parsing auto des tableaux (séparés par virgules) si la data originale était un array ou si c'est tag/bullets
        if (key === 'tags') {
          newData[key] = val.split(',').map(s => s.trim()).filter(Boolean);
        } else if (key === 'bullets') {
          // Simplification : on recrée des bullets text simples
          newData[key] = val.split('\n').map(s => ({text: s.trim(), critical: false})).filter(s => s.text);
        } else if (inp.type === 'number') {
          newData[key] = Number(val);
        } else {
          newData[key] = val;
        }
      }
    });

    // Cas spécial Quill
    if (this.activeQuill) {
      newData.content = this.activeQuill.root.innerHTML;
      if (newData.content === '<p><br></p>') newData.content = ''; // clean
    }
    
    // Cas spécial image Base64 (upload local)
    const imgDataInput = el('fi-b64-image');
    if (imgDataInput && imgDataInput.value) {
      const k = imgDataInput.dataset.targetKey;
      newData[k] = imgDataInput.value;
    }

    // Sauvegarde
    if (idx >= 0) {
      D[collection][idx] = newData;
    } else {
      D[collection].unshift(newData);
    }

    Store.update({ [collection]: D[collection] });
    AdminRender.closeModal();
    this.renderList(collection, el('admin-content-area'));
    
    toast(idx >= 0 ? 'Modifications enregistrées' : 'Élément ajouté', 'success');
    
    const title = newData.name || newData.title || 'Élément';
    Dashboard.logActivity(`${idx >= 0 ? 'Modification' : 'Ajout'} : ${title} (${collection})`, idx >= 0 ? 'edit' : 'add');
    this.showSaveFeedback();
  },

  /* ── 5. FORMULAIRES INFOS GÉNÉRALES (Unique objet) ── */
  renderFormInfos(cont) {
    const s = D.settings || {};
    const h = D.hero || {};
    const a = D.about || {};
    const c = D.contact || [];

    const html = `
      <div class="admin-form-section mb-6">
        <div class="admin-form-hd">Identité & Paramètres Globaux</div>
        <div class="admin-form-body" id="form-settings">
          <div class="f-group"><label class="f-label">Nom du site</label><input type="text" class="f-input fi-global" data-obj="settings" data-key="site_name" value="${s.site_name || ''}"></div>
          <div class="f-group"><label class="f-label">Lien du CV (PDF)</label><input type="text" class="f-input fi-global" data-obj="settings" data-key="cv_link" value="${s.cv_link || ''}"></div>
        </div>
      </div>

      <div class="admin-form-section mb-6">
        <div class="admin-form-hd">Hero Header</div>
        <div class="admin-form-body" id="form-hero">
          <div class="f-group"><label class="f-label">Statut actuel</label><input type="text" class="f-input fi-global" data-obj="hero" data-key="status" value="${h.status || ''}"></div>
          <div class="f-group"><label class="f-label">Titre (Ligne 1, Ligne 2 séparées par |)</label><input type="text" class="f-input fi-global" data-obj="hero" data-key="title_lines" value="${(h.title_lines || []).join(' | ')}"></div>
          <div class="f-group"><label class="f-label">Sous-titres animés (séparés par |)</label><input type="text" class="f-input fi-global" data-obj="hero" data-key="subtitles" value="${(h.subtitles || []).join(' | ')}"></div>
          <div class="f-group"><label class="f-label">Description courte</label><textarea class="f-ta fi-global" data-obj="hero" data-key="desc">${h.desc || ''}</textarea></div>
        </div>
      </div>

      <div class="admin-form-actions">
        <button class="btn btn-gold" onclick="AdminCRUD.saveGlobalForms()">Enregistrer les modifications</button>
      </div>
    `;

    cont.innerHTML = html;
  },

  saveGlobalForms() {
    const inputs = $$('.fi-global', el('admin-content-area'));
    
    // Copies pour ne pas altérer D si erreur
    const newS = { ...D.settings };
    const newH = { ...D.hero };
    const newA = { ...D.about };

    inputs.forEach(inp => {
      const obj = inp.dataset.obj;
      const key = inp.dataset.key;
      const val = inp.value;

      let target = null;
      if (obj === 'settings') target = newS;
      if (obj === 'hero') target = newH;
      if (obj === 'about') target = newA;
      
      if (!target) return;

      if (key === 'title_lines' || key === 'subtitles') {
        target[key] = val.split('|').map(s => s.trim()).filter(Boolean);
      } else {
        target[key] = val;
      }
    });

    Store.update({ settings: newS, hero: newH, about: newA });
    toast('Informations générales sauvegardées', 'success');
    Dashboard.logActivity('Mise à jour des infos générales', 'edit');
    this.showSaveFeedback();
  },

  /* ── UTILS : GÉNÉRATEUR DE CHAMPS DE FORMULAIRE ── */
  generateFormHtml(collection, data) {
    let fields = '';
    
    // Auto-détection basique du schéma basée sur la collection
    if (collection === 'projects') {
      fields = `
        <div class="f-group"><label class="f-label">Nom du projet</label><input type="text" class="f-input fi-input" data-key="name" value="${escapeHtml(data.name || '')}" required></div>
        <div class="f-row">
          <div class="f-group"><label class="f-label">Date/Période</label><input type="text" class="f-input fi-input" data-key="date" value="${escapeHtml(data.date || '')}"></div>
          <div class="f-group"><label class="f-label">Organisation / Client</label><input type="text" class="f-input fi-input" data-key="org" value="${escapeHtml(data.org || '')}"></div>
        </div>
        <div class="f-group">
          <label class="f-label">Badge</label>
          <select class="f-sel fi-input" data-key="badge">
            <option value="" ${!data.badge ? 'selected' : ''}>Aucun</option>
            <option value="Pentest Interne" ${data.badge === 'Pentest Interne' ? 'selected' : ''}>Pentest Interne</option>
            <option value="Pentest Web" ${data.badge === 'Pentest Web' ? 'selected' : ''}>Pentest Web</option>
            <option value="Hackathon" ${data.badge === 'Hackathon' ? 'selected' : ''}>Hackathon</option>
          </select>
        </div>
        <div class="f-group">
          <label class="f-label">Points clés (un par ligne)</label>
          <textarea class="f-ta fi-input" data-key="bullets" style="min-height:120px;">${(data.bullets || []).map(b => b.text).join('\n')}</textarea>
        </div>
        <div class="f-group"><label class="f-label">Tags (séparés par des virgules)</label><input type="text" class="f-input fi-input" data-key="tags" value="${(data.tags || []).join(', ')}"></div>
      `;
    } 
    else if (collection === 'knowledge') {
      fields = `
        <div class="f-group">
          <label class="f-label">Statut</label>
          <div style="color:var(--white);">
            <input type="checkbox" class="fi-input" data-key="published" ${data.published !== false ? 'checked' : ''} id="pub-check"> <label for="pub-check">Article public (Publié)</label>
          </div>
        </div>
        <div class="f-group"><label class="f-label">Titre de l'article</label><input type="text" class="f-input fi-input" data-key="title" value="${escapeHtml(data.title || '')}" required></div>
        <div class="f-row">
          <div class="f-group"><label class="f-label">Date</label><input type="date" class="f-input fi-input" data-key="date" value="${data.date ? data.date.split('T')[0] : nowISO().split('T')[0]}"></div>
          <div class="f-group"><label class="f-label">Catégorie</label><input type="text" class="f-input fi-input" data-key="category" value="${escapeHtml(data.category || '')}"></div>
        </div>
        <div class="f-group"><label class="f-label">Résumé (Abstract)</label><textarea class="f-ta fi-input" data-key="summary">${escapeHtml(data.summary || '')}</textarea></div>
        
        <div class="f-group mt-3">
          <label class="f-label">Image de couverture</label>
          <input type="hidden" id="fi-b64-image" data-target-key="cover">
          <div class="upload-zone" id="img-uploader" onclick="el('img-file').click()">
            <span class="upload-icon">📸</span>
            <div class="upload-text"><strong>Cliquez</strong> pour choisir une image</div>
            <div class="upload-accept">JPG, PNG, WebP (Max 5Mo)</div>
            <input type="file" id="img-file" accept="image/*" style="display:none;" onchange="AdminCRUD.handleImageUpload(event)">
          </div>
          <div id="img-preview-container" class="mt-2 ${data.cover ? '' : 'hidden'}">
            <img id="img-preview" src="${data.cover || ''}" style="max-height:100px; border-radius:4px;">
            <div class="btn btn-sm btn-ghost mt-1" onclick="AdminCRUD.removeImagePreview()">Retirer</div>
          </div>
        </div>

        <div class="f-group mt-4">
          <label class="f-label">Contenu Complet (Markdown / Riche)</label>
          <div id="quill-editor" style="background:var(--bg-raised); color:var(--text); border-color:var(--border);"></div>
        </div>
        <div class="f-group mt-3"><label class="f-label">Tags</label><input type="text" class="f-input fi-input" data-key="tags" value="${(data.tags || []).join(', ')}"></div>
      `;
    }
    // Formulaire générique par défaut si non spécifié
    else {
      fields = `
        <div class="info-box mb-4">Le formulaire dynamique complet pour "${collection}" nécessite une définition spécifique. Formulaire brut affiché.</div>
        <div class="f-group"><label class="f-label">Nom/Titre</label><input type="text" class="f-input fi-input" data-key="${data.name ? 'name' : 'title'}" value="${escapeHtml(data.name || data.title || '')}" required></div>
        <div class="f-group"><label class="f-label">Description</label><textarea class="f-ta fi-input" data-key="desc">${escapeHtml(data.desc || '')}</textarea></div>
      `;
    }

    return `<div class="f-group-wrapper" style="display:flex; flex-direction:column; gap:var(--space-4);">${fields}</div>`;
  },

  /* ── UPLOAD IMAGE (B64) ── */
  async handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const b64 = await imageToBase64(file);
      el('fi-b64-image').value = b64;
      el('img-preview').src = b64;
      el('img-preview-container').classList.remove('hidden');
      el('img-uploader').classList.add('hidden');
      toast('Image chargée et compressée', 'success');
    } catch (err) {
      toast(err.message, 'error');
    }
    e.target.value = '';
  },

  removeImagePreview() {
    el('fi-b64-image').value = '';
    el('img-preview').src = '';
    el('img-preview-container').classList.add('hidden');
    el('img-uploader').classList.remove('hidden');
  },

  /* ── FEEDBACK VISUEL ── */
  showSaveFeedback() {
    const prog = el('save-progress');
    if (prog) {
      prog.classList.add('show');
      setTimeout(() => prog.classList.remove('show'), 1500);
    }
  }
};
