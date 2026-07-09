import { D } from "./data.js";
import { metrics } from "./admin-dashboard.js";
import { escapeHtml, icon } from "./utils.js";

const collections = {
  services: ["title", "description"],
  projects: ["title", "description"],
  skills: ["name", "category"],
  experience: ["role", "company"],
  edu: ["degree", "school"],
  certs: ["title", "issuer"],
  knowledge: ["titre", "categorie"],
  gallery: ["titre", "categorie"],
  articles: ["title", "category"],
  contacts: ["label", "value"]
};

export function renderAdmin(tab = "dashboard") {
  if (tab === "dashboard") return renderDashboard();
  if (tab === "infos") return renderJsonEditor("infos", D.infos);
  if (tab === "github") return renderGithub();
  return renderCollection(tab);
}

function renderDashboard() {
  return `<div class="admin-grid">${metrics().map(([label, value]) => `<div class="card metric"><span class="muted">${label}</span><strong>${escapeHtml(value)}</strong></div>`).join("")}</div>
  <section class="card" style="padding:18px"><h3>Activite recente</h3><div class="admin-list">${(D.activity || []).slice(0, 10).map(a => `<div class="admin-row"><span>${escapeHtml(a.message)}</span><span class="badge">${new Date(a.date).toLocaleString("fr-FR")}</span></div>`).join("")}</div></section>`;
}

function renderCollection(name) {
  const rows = (D[name] || []).map(item => {
    const keys = collections[name] || Object.keys(item).slice(0, 2);
    return `<div class="card admin-row" draggable="true" data-id="${item.id}" data-collection="${name}"><div><strong>${escapeHtml(item[keys[0]] || item.id)}</strong><p class="muted">${escapeHtml(item[keys[1]] || "")}</p></div><div class="admin-row-actions"><button class="icon-btn" data-edit="${item.id}" title="Modifier">${icon("edit")}</button><button class="icon-btn" data-delete="${item.id}" title="Supprimer">${icon("trash")}</button></div></div>`;
  }).join("");
  return `<div class="admin-top"><div><h2>${name}</h2><p class="muted">CRUD complet via editeur JSON structure.</p></div><button class="btn primary" data-add="${name}">${icon("plus")} Ajouter</button></div><div class="admin-list">${rows}</div>`;
}

function renderJsonEditor(name, value) {
  return `<div class="admin-top"><h2>${name}</h2><button class="btn primary" data-save-json="${name}">${icon("save")} Appliquer</button></div><textarea class="field json-panel" id="jsonEditor">${escapeHtml(JSON.stringify(value, null, 2))}</textarea>`;
}

function renderGithub() {
  return `<div class="card" style="padding:18px"><h2>GitHub API</h2><p class="muted">Le token reste dans le stockage local du navigateur.</p><div class="form-grid" style="margin-top:16px">
    <label class="field"><span>Owner</span><input id="ghOwner" placeholder="venance10"></label>
    <label class="field"><span>Repo</span><input id="ghRepo" placeholder="venanceportfolio"></label>
    <label class="field"><span>Branch</span><input id="ghBranch" placeholder="main"></label>
    <label class="field"><span>Token</span><input id="ghToken" type="password"></label>
  </div><div class="toolbar" style="margin-top:14px"><button class="btn" data-gh-config>${icon("save")} Enregistrer</button><button class="btn primary" data-gh-save>Sauvegarder data.json</button></div></div>`;
}

export function renderEditModal(collection, item = {}) {
  return `<div class="modal-backdrop open"><div class="modal"><div class="admin-top"><h2>${item.id ? "Modifier" : "Ajouter"}</h2><button class="icon-btn" data-modal-close>x</button></div><textarea class="field json-panel" id="itemEditor">${escapeHtml(JSON.stringify(item, null, 2))}</textarea><button class="btn primary" data-save-item="${collection}" data-item-id="${item.id || ""}" style="margin-top:14px">${icon("save")} Enregistrer</button></div></div>`;
}
