const RELOAD_GUARD_KEY = 'bitobbu_admin_version_reload_at';
const RELOAD_COOLDOWN_MS = 15_000;
const VERSION_CHECK_THROTTLE_MS = 60_000;
const VERSION_POLL_INTERVAL_MS = 5 * 60_000;

let lastVersionCheckAt = 0;

function safeReload() {
  try {
    const lastReload = Number(sessionStorage.getItem(RELOAD_GUARD_KEY) || 0);
    if (Date.now() - lastReload < RELOAD_COOLDOWN_MS) {
      return;
    }
    sessionStorage.setItem(RELOAD_GUARD_KEY, String(Date.now()));
  } catch {
    // sessionStorage unavailable
  }
  window.location.reload();
}

async function checkRemoteVersion() {
  if (!import.meta.env.PROD || typeof __APP_VERSION__ === 'undefined') {
    return;
  }

  const now = Date.now();
  if (now - lastVersionCheckAt < VERSION_CHECK_THROTTLE_MS) {
    return;
  }
  lastVersionCheckAt = now;

  try {
    const response = await fetch(`/version.json?t=${now}`, {
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache',
        Pragma: 'no-cache',
      },
    });
    if (!response.ok) return;
    const data = await response.json();
    if (data?.version && data.version !== __APP_VERSION__) {
      safeReload();
    }
  } catch {
    // Ignore transient network errors
  }
}

export function initVersionGuard() {
  if (typeof window === 'undefined') return;

  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    safeReload();
  });

  if (!import.meta.env.PROD) return;

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      checkRemoteVersion();
    }
  });

  window.setInterval(() => {
    if (document.visibilityState === 'visible') {
      checkRemoteVersion();
    }
  }, VERSION_POLL_INTERVAL_MS);
}

