import '/catalog/site.js';

const controls = document.getElementById('pwa-install-template').content.firstElementChild.cloneNode(true);
const button = controls.querySelector('button');
const help = controls.querySelector('p');
const standalone = matchMedia('(display-mode: standalone)');
const installedKey = 'osc-hub-home-installed';
let installPrompt;
let checkingInstallation = true;
let confirmedInstalled = standalone.matches || navigator.standalone === true;
let rememberedInstallation = false;
try { rememberedInstallation = localStorage.getItem(installedKey) === '1'; } catch {}

const title = document.querySelector('.header h1');
const titleRow = document.createElement('div');
titleRow.className = 'home-title-row';
title.replaceWith(titleRow);
titleRow.append(title, controls);

function updateInstallVisibility() {
  controls.hidden = checkingInstallation || confirmedInstalled || rememberedInstallation;
}

function rememberInstallation() {
  confirmedInstalled = true;
  installPrompt = undefined;
  try { localStorage.setItem(installedKey, '1'); } catch {}
  updateInstallVisibility();
}

async function checkInstallation() {
  if (confirmedInstalled) rememberInstallation();
  else {
    try {
      const apps = await navigator.getInstalledRelatedApps?.();
      if (apps?.some(app => app.platform === 'webapp')) rememberInstallation();
    } catch {}
  }
  checkingInstallation = false;
  updateInstallVisibility();
}

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  if (confirmedInstalled) return;
  installPrompt = event;
  rememberedInstallation = false;
  try { localStorage.removeItem(installedKey); } catch {}
  updateInstallVisibility();
});

window.addEventListener('appinstalled', rememberInstallation);
void checkInstallation();

button.addEventListener('click', async () => {
  const prompt = installPrompt;
  installPrompt = undefined;
  if (prompt || typeof navigator.install === 'function') {
    button.disabled = true;
    try {
      if (prompt) await prompt.prompt();
      else {
        await navigator.install();
        rememberInstallation();
      }
      return;
    } catch (error) {
      if (error?.name === 'AbortError') return;
      help.hidden = true;
    } finally {
      button.disabled = false;
    }
  }

  help.hidden = !help.hidden;
  button.setAttribute('aria-expanded', String(!help.hidden));
});

if ('serviceWorker' in navigator) {
  void navigator.serviceWorker.register('/sw.js').catch(() => {});
}
