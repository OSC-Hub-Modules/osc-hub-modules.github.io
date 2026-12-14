import '/catalog/site.js';

const controls = document.getElementById('pwa-install-template').content.firstElementChild.cloneNode(true);
const button = controls.querySelector('button');
const help = controls.querySelector('p');
const standalone = matchMedia('(display-mode: standalone)');
let installPrompt;

const title = document.querySelector('.header h1');
const titleRow = document.createElement('div');
titleRow.className = 'home-title-row';
title.replaceWith(titleRow);
titleRow.append(title, controls);
controls.hidden = standalone.matches || navigator.standalone === true;

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
});

window.addEventListener('appinstalled', () => {
  installPrompt = undefined;
  controls.hidden = true;
});

button.addEventListener('click', async () => {
  const prompt = installPrompt;
  installPrompt = undefined;
  if (prompt || typeof navigator.install === 'function') {
    button.disabled = true;
    try {
      if (prompt) await prompt.prompt();
      else {
        await navigator.install();
        controls.hidden = true;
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
