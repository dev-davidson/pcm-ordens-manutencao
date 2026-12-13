/* PCM Pro — instalação como app (PWA) e atualização offline */
(function () {
  'use strict';

  const DISMISS_KEY = 'pcm_pro_instalar_dispensado_em';
  const DISMISS_DAYS = 30;
  let deferredPrompt = null;

  const isStandalone = () =>
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;

  const isIOS = () =>
    /iphone|ipad|ipod/i.test(window.navigator.userAgent) ||
    (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);

  function dismissedRecently() {
    try {
      const when = Number(localStorage.getItem(DISMISS_KEY) || 0);
      return when && (Date.now() - when) < DISMISS_DAYS * 24 * 60 * 60 * 1000;
    } catch (e) {
      return false;
    }
  }

  function rememberDismissal() {
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch (e) { /* sem armazenamento */ }
  }

  function removeBanner() {
    const banner = document.getElementById('pwa-install-banner');
    if (banner) banner.remove();
  }

  function showBanner(html, onAction) {
    if (isStandalone() || dismissedRecently() || document.getElementById('pwa-install-banner')) return;
    const banner = document.createElement('div');
    banner.id = 'pwa-install-banner';
    banner.className = 'pwa-install-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Instalar o PCM Pro');
    banner.innerHTML = html;
    document.body.appendChild(banner);

    const action = banner.querySelector('[data-pwa-action]');
    if (action && onAction) action.addEventListener('click', onAction);
    const close = banner.querySelector('[data-pwa-close]');
    if (close) close.addEventListener('click', () => { rememberDismissal(); removeBanner(); });
  }

  function showInstallButton() {
    showBanner(
      '<img src="icon-192.png" alt="" class="pwa-install-icon">' +
      '<div class="pwa-install-text"><strong>Instalar o PCM Pro</strong>' +
      '<span>Ícone na tela inicial, tela cheia e uso offline.</span></div>' +
      '<button type="button" class="pwa-install-btn" data-pwa-action>Instalar</button>' +
      '<button type="button" class="pwa-install-close" data-pwa-close aria-label="Agora não">&times;</button>',
      async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice.catch(() => null);
        deferredPrompt = null;
        removeBanner();
        if (!choice || choice.outcome !== 'accepted') rememberDismissal();
      }
    );
  }

  function showIOSInstructions() {
    showBanner(
      '<img src="icon-192.png" alt="" class="pwa-install-icon">' +
      '<div class="pwa-install-text"><strong>Instalar o PCM Pro</strong>' +
      '<span>Toque em <b>Compartilhar</b> e depois em <b>Adicionar à Tela de Início</b>.</span></div>' +
      '<button type="button" class="pwa-install-close" data-pwa-close aria-label="Agora não">&times;</button>',
      null
    );
  }

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    showInstallButton();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    removeBanner();
  });

  document.addEventListener('DOMContentLoaded', () => {
    if (isIOS() && !isStandalone()) {
      // Pequena espera para não cobrir a tela de login logo na abertura.
      setTimeout(showIOSInstructions, 1200);
    }
  });

  if ('serviceWorker' in navigator) {
    const hadController = Boolean(navigator.serviceWorker.controller);
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').then((registration) => {
        if (registration.waiting && navigator.serviceWorker.controller) {
          showUpdateBanner(registration.waiting);
        }
        registration.addEventListener('updatefound', () => {
          const worker = registration.installing;
          if (!worker) return;
          worker.addEventListener('statechange', () => {
            if (worker.state === 'installed' && navigator.serviceWorker.controller) {
              showUpdateBanner(worker);
            }
          });
        });
      }).catch(() => { /* o site continua funcionando sem o modo offline */ });

      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        // Na primeira instalação não recarrega: só troca de versão recarrega.
        if (!hadController || refreshing) return;
        refreshing = true;
        window.location.reload();
      });
    });
  }

  function showUpdateBanner(worker) {
    if (document.getElementById('pwa-update-banner')) return;
    const banner = document.createElement('div');
    banner.id = 'pwa-update-banner';
    banner.className = 'pwa-install-banner pwa-update-banner';
    banner.innerHTML =
      '<div class="pwa-install-text"><strong>Nova versão do PCM Pro</strong>' +
      '<span>Atualize para usar a versão mais recente.</span></div>' +
      '<button type="button" class="pwa-install-btn">Atualizar</button>' +
      '<button type="button" class="pwa-install-close" aria-label="Depois">&times;</button>';
    document.body.appendChild(banner);
    banner.querySelector('.pwa-install-btn').addEventListener('click', () => {
      worker.postMessage({ type: 'SKIP_WAITING' });
    });
    banner.querySelector('.pwa-install-close').addEventListener('click', () => banner.remove());
  }
})();
