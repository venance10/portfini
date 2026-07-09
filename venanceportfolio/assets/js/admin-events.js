import { ADMIN_PASS_HASH, ADMIN_SESSION_KEY } from "./config.js";
import { D, addActivity, loadData, setData } from "./data.js";
import { saveDataToGitHub, setGitHubConfig } from "./github.js";
import { renderAdmin, renderEditModal } from "./admin-render.js";
import { $, $$, downloadJson, toast, uid } from "./utils.js";

let currentTab = "dashboard";

export async function initAdmin() {
  await loadData();
  if (sessionStorage.getItem(ADMIN_SESSION_KEY) === "ok") showShell();
  bindLogin();
}

function bindLogin() {
  $("#loginForm").addEventListener("submit", async event => {
    event.preventDefault();
    const pass = $("#adminPass").value;
    const hash = await sha256(pass);
    if (hash === ADMIN_PASS_HASH) {
      sessionStorage.setItem(ADMIN_SESSION_KEY, "ok");
      showShell();
    } else toast("Mot de passe incorrect.");
  });
}

function showShell() {
  $("#loginScreen").hidden = true;
  $("#adminShell").hidden = false;
  render();
  bindShell();
}

function bindShell() {
  $$(".admin-tab").forEach(btn => btn.addEventListener("click", () => { currentTab = btn.dataset.tab; render(); }));
  $("#exportBtn").addEventListener("click", () => downloadJson("data.json", D));
  $("#importInput").addEventListener("change", async event => {
    const file = event.target.files[0];
    if (!file) return;
    const text = await file.text();
    setData(JSON.parse(text));
    addActivity("Import data.json", "import");
    render();
  });
  $("#logoutBtn").addEventListener("click", () => { sessionStorage.removeItem(ADMIN_SESSION_KEY); location.reload(); });
}

function render() {
  $$(".admin-tab").forEach(btn => btn.classList.toggle("active", btn.dataset.tab === currentTab));
  $("#adminContent").innerHTML = renderAdmin(currentTab);
  bindContent();
}

function bindContent() {
  $("#adminContent").onclick = async event => {
    const add = event.target.closest("[data-add]");
    const edit = event.target.closest("[data-edit]");
    const del = event.target.closest("[data-delete]");
    const saveJson = event.target.closest("[data-save-json]");
    const saveItem = event.target.closest("[data-save-item]");
    const close = event.target.closest("[data-modal-close]");
    const ghConfig = event.target.closest("[data-gh-config]");
    const ghSave = event.target.closest("[data-gh-save]");
    if (add) return openItem(add.dataset.add);
    if (edit) return openItem(currentTab, D[currentTab].find(x => x.id === edit.dataset.edit));
    if (del) return deleteItem(del.dataset.delete);
    if (saveJson) return saveJsonBlock(saveJson.dataset.saveJson);
    if (saveItem) return saveItemBlock(saveItem.dataset.saveItem, saveItem.dataset.itemId);
    if (close) $("#modalRoot").innerHTML = "";
    if (ghConfig) return saveGithubConfig();
    if (ghSave) return saveGithub();
  };
}

function openItem(collection, item = {}) {
  $("#modalRoot").innerHTML = renderEditModal(collection, item.id ? item : { id: uid(collection) });
  $("#modalRoot").addEventListener("click", event => {
    const close = event.target.closest("[data-modal-close]");
    const save = event.target.closest("[data-save-item]");
    if (close) $("#modalRoot").innerHTML = "";
    if (save) saveItemBlock(save.dataset.saveItem, save.dataset.itemId);
  }, { once: true });
}

function deleteItem(id) {
  D[currentTab] = D[currentTab].filter(item => item.id !== id);
  addActivity(`Suppression ${currentTab}: ${id}`, "delete");
  setData(D);
  render();
}

function saveJsonBlock(key) {
  D[key] = JSON.parse($("#jsonEditor").value);
  addActivity(`Mise a jour ${key}`, "edit");
  setData(D);
  render();
}

async function saveItemBlock(collection, id) {
  const value = JSON.parse($("#itemEditor").value);
  if (value.image && value.image.startsWith("file:")) toast("Utilisez le champ upload dans une prochaine version pour embarquer l'image.");
  const index = D[collection].findIndex(item => item.id === id);
  if (index >= 0) D[collection][index] = value; else D[collection].push(value);
  addActivity(`Enregistrement ${collection}: ${value.id}`, "edit");
  setData(D);
  $("#modalRoot").innerHTML = "";
  render();
}

function saveGithubConfig() {
  setGitHubConfig({ owner: $("#ghOwner").value, repo: $("#ghRepo").value, branch: $("#ghBranch").value, token: $("#ghToken").value });
  toast("Configuration GitHub enregistree.");
}

async function saveGithub() {
  try {
    await saveDataToGitHub(D);
    addActivity("Sauvegarde GitHub data.json", "github");
    toast("Sauvegarde GitHub terminee.");
  } catch (error) {
    toast(error.message);
  }
}

async function sha256(text) {
  const buffer = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buffer)].map(byte => byte.toString(16).padStart(2, "0")).join("");
}
