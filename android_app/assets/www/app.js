// Global window.alert override (replace ancient Android dialogs with modern in-app glass toast)
window.alert = function(msg) {
  if (typeof showToast === 'function') {
    showToast(String(msg), 'bi-exclamation-circle');
  } else {
    console.warn('[Alert]:', msg);
  }
};

// The WebView loads the UI from file:///android_asset/www/index.html, so an
// absolute "/favicon.png" would resolve to file:///favicon.png and never load.
// Always reference the bundled asset relatively.
const PLACEHOLDER_COVER = 'cover-placeholder.svg';
const playerIconSvg = (name) => `<svg class="player-glyph" aria-hidden="true"><use href="player-icons.svg#${name}"></use></svg>`;
const uiIconSvg = (name, className = 'ui-glyph') => `<svg class="${className}" aria-hidden="true"><use href="ui-icons.svg#${name}"></use></svg>`;
const HOME_RECENT_TRACKS_KEY = 'ym_home_recent_tracks';

function updateHomeDateAndGreeting() {
  const now = new Date();
  const date = document.getElementById('home-date');
  const greeting = document.getElementById('home-greeting');
  if (date) date.textContent = now.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' }).toLocaleUpperCase('ru-RU');
  if (greeting) {
    const hour = now.getHours();
    greeting.textContent = hour >= 5 && hour < 12 ? 'Доброе утро' : hour >= 12 && hour < 18 ? 'Добрый день' : hour >= 18 && hour < 23 ? 'Добрый вечер' : 'Доброй ночи';
  }
}

function readHomeRecentTracks() {
  try {
    const tracks = JSON.parse(localStorage.getItem(HOME_RECENT_TRACKS_KEY) || '[]');
    return Array.isArray(tracks) ? tracks.filter(track => track && track.id && track.title).slice(0, 8) : [];
  } catch (_) { return []; }
}

function renderHomeRecentlyPlayed() {
  const container = document.getElementById('home-recent-tracks');
  if (!container) return;
  const tracks = readHomeRecentTracks();
  container.classList.toggle('is-single-track', tracks.length === 1);
  container.replaceChildren();
  if (!tracks.length) {
    const empty = document.createElement('p');
    empty.className = 'home-recent-empty';
    empty.textContent = 'Прослушанные треки появятся здесь';
    container.appendChild(empty);
    return;
  }
  tracks.slice(0, 4).forEach((track, index) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'home-recent-card';
    card.setAttribute('aria-label', `Слушать ${track.title} — ${track.artists || 'Исполнитель'}`);
    const cover = document.createElement('img');
    cover.className = 'home-recent-cover';
    cover.src = track.coverUri || PLACEHOLDER_COVER;
    cover.alt = '';
    cover.loading = 'lazy';
    cover.onerror = () => { if(!cover.src.endsWith(PLACEHOLDER_COVER))cover.src = PLACEHOLDER_COVER; };
    const title = document.createElement('strong');
    title.innerHTML = `<span class="track-title-text">${escapeHtml(track.title)}</span>${renderTrackBadges(track)}`;
    const artist = document.createElement('span');
    artist.textContent = track.artists || 'Исполнитель';
    const meta = document.createElement('span');
    meta.className = 'home-recent-meta';
    meta.append(title, artist);
    const play = document.createElement('span');
    play.className = 'home-recent-play';
    play.innerHTML = playerIconSvg('play');
    card.append(cover, meta, play);
    card.addEventListener('click', () => {
      const queue = readHomeRecentTracks();
      const selected = queue.findIndex(item => String(item.id) === String(track.id));
      if (!queue.length || selected < 0) return;
      state.queue = queue;
      state.queueMode = 'recent';
      state.queueIndex = selected;
      updatePlaybackContextHeader('ИГРАЕТ ИЗ НЕДАВНИХ', track.title);
      playQueueTrack(queue[selected]);
    });
    container.appendChild(card);
  });
}

function rememberHomeRecentTrack(trackInfo) {
  if (!trackInfo || !trackInfo.id || !trackInfo.title) return;
  let coverUri = trackInfo.cover || PLACEHOLDER_COVER;
  coverUri = FckCatalog.image(coverUri) || PLACEHOLDER_COVER;
  const recent = {
    id: String(trackInfo.id), title: String(trackInfo.title), artists: String(trackInfo.artist || 'Исполнитель'),
    coverUri, explicit: !!trackInfo.explicit, isLiberty: !!trackInfo.isLiberty,
    artistId: getTrackArtistId(trackInfo), albumId: getTrackAlbum(trackInfo)?.id || null,
    audioSource: trackInfo.audioSource || (trackInfo.isLiberty ? 'FckCensorData' : 'yandex')
  };
  try {
    const tracks = [recent, ...readHomeRecentTracks().filter(track => String(track.id) !== recent.id)].slice(0, 8);
    localStorage.setItem(HOME_RECENT_TRACKS_KEY, JSON.stringify(tracks));
  } catch (_) {}
  renderHomeRecentlyPlayed();
}

function initHomeScreen() {
  updateHomeDateAndGreeting();
  renderHomeRecentlyPlayed();
}

// --- DOM Elements ---
const dom = {
  navBtns: document.querySelectorAll('.nav-btn'),
  
  miniPlayer: document.getElementById('mini-player'),
  fullPlayer: document.getElementById('full-player'),
  dynamicBg: document.getElementById('dynamic-bg'),
  
  btnClosePlayer: document.getElementById('btn-close-player'),
  miniBtnPlay: document.getElementById('mini-btn-play'),
  fullBtnPlay: document.getElementById('btn-full-play'),
  vibePlayBtn: document.getElementById('btn-vibe-play'),
  
  miniCover: document.getElementById('mini-cover'),
  miniTitle: document.getElementById('mini-title'),
  miniArtist: document.getElementById('mini-artist'),
  fullCover: document.getElementById('full-cover'),
  fullTitle: document.getElementById('full-title'),
  fullArtist: document.getElementById('full-artist'),
  miniBtnNext: document.getElementById('mini-btn-next'),

  // Lyrics
  btnLyrics: document.getElementById('btn-lyrics'),
  fullLyrics: document.getElementById('full-lyrics'),
  fullLyricsLines: document.getElementById('full-lyrics-lines'),
  
  // Progress
  progressSlider: document.getElementById('progress-slider'),
  timeCurrent: document.getElementById('time-current'),
  timeTotal: document.getElementById('time-total'),
  miniProgress: document.getElementById('mini-progress'),
  
  toggleDynamicBg: document.getElementById('toggle-dynamic-bg'),
  colorBtns: document.querySelectorAll('.color-btn'),
  
  // Auth
  authModal: document.getElementById('auth-modal'),
  btnLoginModal: document.getElementById('btn-login-modal'),
  btnCloseAuth: document.getElementById('btn-close-auth'),
  inputToken: document.getElementById('input-token'),
  btnSubmitToken: document.getElementById('btn-submit-token'),
  authStatus: document.getElementById('auth-status'),
  
  // Settings Account Info
  accountName: document.getElementById('account-name'),
  accountSub: document.getElementById('account-sub'),
  headerAvatar: document.getElementById('header-avatar'),
  
  // Library
  tracksList: document.getElementById('tracks-list'),
  likesCount: document.getElementById('likes-count'),
};

// --- Dual Audio Engine (Instant Preload & Zero-Delay Playback) ---
let playerA = document.getElementById('audio-player') || new Audio();
let playerB = document.getElementById('audio-player-preload') || new Audio();
playerA.preload = 'auto';
playerB.preload = 'auto';
playerA.crossOrigin = 'anonymous';
playerB.crossOrigin = 'anonymous';

const ensureAudioContextResumed = () => {
  if (typeof eqAudioCtx !== 'undefined' && eqAudioCtx && eqAudioCtx.state === 'suspended') {
    eqAudioCtx.resume().catch(() => {});
  }
};
playerA.addEventListener('play', () => {
  ensureAudioContextResumed();
  ensureVibeAudioAnalysis();
});
playerB.addEventListener('play', () => {
  ensureAudioContextResumed();
  ensureVibeAudioAnalysis();
});

let activePlayer = playerA;
let preloadPlayer = playerB;
let autoPausedTrackId = null;
function clearNoisyAutoResume() {
  autoPausedTrackId = null;
  try {
    if (window.AndroidBridge && typeof window.AndroidBridge.clearNoisyAutoResume === 'function') {
      window.AndroidBridge.clearNoisyAutoResume();
    }
  } catch (_) {}
}

// --- State ---
const state = {
  token: localStorage.getItem('ym_token') || '',
  user: null,
  tracks: [], // Library tracks
  likedTrackIds: new Set(),
  librarySearchQuery: '',
  queue: [], // Current play queue
  queueIndex: 0,
  queueMode: 'library', // 'library', 'vibe', 'playlist', 'album', 'artist'
  currentStation: 'user:onyourwave',
  playbackContext: { subtitle: 'ИГРАЕТ ИЗ ВОЛНЫ', title: 'Моя Волна' },
  vibeBatchId: null, // For fetching next vibe tracks
  vibeBatchByTrack: {}, // trackId -> batchId it was recommended in (correct feedback attribution)
  isFetchingVibe: false,
  // Bumped on every mood-chip switch. A vibe fetch that started before the
  // bump carries the old mood's recommendations, so its result is discarded
  // instead of being appended behind the new queue.
  moodRequestSeq: 0,
  currentTrack: null,
  isPlaying: false,

  // Lyrics panel state. lyricsOpen is a user preference that survives track
  // changes; the rest describe the current track's loaded document.
  lyricsOpen: false,
  lyricsTrackId: null,
  lyricsRequestSeq: 0,
  lyricsLines: [],   // [{time, text}] sorted by time, or [] for plain text
  lyricsActiveIndex: -1
};

function updatePlaybackContextHeader(subtitle, title) {
  if (subtitle !== undefined && title !== undefined) {
    state.playbackContext = { subtitle, title };
  } else if (!state.playbackContext || !state.playbackContext.title) {
    if (state.queueMode === 'vibe') {
      const isTrackWave = state.currentStation && state.currentStation.startsWith('track:');
      state.playbackContext = {
        subtitle: isTrackWave ? 'ВОЛНА ПО ТРЕКУ' : 'ИГРАЕТ ИЗ ВОЛНЫ',
        title: isTrackWave ? (state.currentTrack?.title || 'Трек') : 'Моя Волна'
      };
    } else if (state.queueMode === 'playlist') {
      state.playbackContext = { subtitle: 'ИГРАЕТ ИЗ ПЛЕЙЛИСТА', title: 'Плейлист' };
    } else if (state.queueMode === 'album') {
      state.playbackContext = { subtitle: 'ИГРАЕТ ИЗ АЛЬБОМА', title: 'Альбом' };
    } else if (state.queueMode === 'artist') {
      state.playbackContext = { subtitle: 'ТРЕКИ АРТИСТА', title: state.currentTrack?.artist || 'Артист' };
    } else if (state.queueMode === 'downloads') {
      state.playbackContext = { subtitle: 'ОФЛАЙН-ПРОСЛУШИВАНИЕ', title: 'Загрузки' };
    } else {
      state.playbackContext = { subtitle: 'ИГРАЕТ ИЗ КОЛЛЕКЦИИ', title: 'Коллекция' };
    }
  }

  const subEl = document.getElementById('full-context-type');
  const titEl = document.getElementById('full-context-title');
  if (subEl && state.playbackContext) {
    subEl.textContent = state.playbackContext.subtitle || 'СЕЙЧАС ИГРАЕТ';
  }
  if (titEl && state.playbackContext) {
    titEl.textContent = state.playbackContext.title || '';
  }
}

// --- Navigation Logic ---
state.viewHistory = [];
state.primaryTabHistory = [];

function navigateToView(targetId) {
  const current = document.querySelector('.view.active');
  if (current && current.id !== targetId) {
    state.viewHistory.push(current.id);
  }
  document.querySelectorAll('.view').forEach(v => {
    if (v.id === targetId) v.classList.add('active');
    else v.classList.remove('active');
  });
  window.scrollTo(0, 0);
  syncDynamicBackground();
  if (typeof startAuraLoop === 'function') startAuraLoop();
}

function navigateBack() {
  queueMicrotask(()=>refreshVisiblePlaylists());
  const prevId = state.viewHistory.pop();
  if (prevId && document.getElementById(prevId)) {
    document.querySelectorAll('.view').forEach(v => {
      if (v.id === prevId) v.classList.add('active');
      else v.classList.remove('active');
    });
    const previousTab = [...dom.navBtns].find(b => b.dataset.target === prevId);
    if (previousTab) dom.navBtns.forEach(b => b.classList.toggle('active', b === previousTab));
    window.scrollTo(0, 0);
  } else {
    const prevTab = state.primaryTabHistory?.pop();
    const prevButton = prevTab && [...dom.navBtns].find(b => b.dataset.target === prevTab);
    if (prevButton) {
      dom.navBtns.forEach(b => b.classList.toggle('active', b === prevButton));
      document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === prevTab));
      state.viewHistory = [];
      window.scrollTo(0, 0);
    } else {
      document.querySelector('.nav-btn.active')?.click();
    }
  }
  syncDynamicBackground();
  if (typeof startAuraLoop === 'function') startAuraLoop();
}

function syncDynamicBackground() {
  if (!dom.dynamicBg) return;
  const vibeIsActive = document.getElementById('view-vibe')?.classList.contains('active');
  if (dom.toggleDynamicBg?.checked && state.currentTrack && !vibeIsActive) {
    dom.dynamicBg.style.backgroundImage = `url(${state.currentTrack.cover})`;
  } else {
    dom.dynamicBg.style.backgroundImage = 'none';
  }
}

dom.navBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const activeTab = document.querySelector('.nav-btn.active')?.dataset.target;
    const nextTab = btn.dataset.target;
    if (activeTab && activeTab !== nextTab) state.primaryTabHistory.push(activeTab);
    state.viewHistory = [];
    dom.navBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    
    const targetId = btn.getAttribute('data-target');
    document.querySelectorAll('.view').forEach(view => {
      if (view.id === targetId) {
        view.classList.add('active');
      } else {
        view.classList.remove('active');
      }
    });
    syncDynamicBackground();
    if (typeof startAuraLoop === 'function') startAuraLoop();
  });
});

// Edge swipes move only between the primary tabs. Ignore controls, nested
// scrollers, dialogs, and the full-screen player; vertical gestures always win.
(() => {
  const order = ['view-vibe', 'view-library', 'view-settings'];
  let startX = 0, startY = 0, startTarget = null;
  const excludedSwipeRegion = [
    'button', 'a', 'input', 'textarea', 'select', 'label',
    '[role="button"]', '[role="dialog"]', '[contenteditable="true"]',
    '.modal', '.modal-overlay', '.bottom-nav', '.mini-player', '.full-player',
    '.vibe-mood-chips', '.collection-tag-filters', '.collection-tag-row',
    '.releases-carousel', '.tracks-list', '.full-lyrics-lines',
    '[data-horizontal-scroll]', '[data-no-tab-swipe]'
  ].join(',');

  document.addEventListener('touchstart', (event) => {
    const touch = event.changedTouches[0];
    startX = touch.clientX;
    startY = touch.clientY;
    startTarget = event.target instanceof Element && !event.target.closest(excludedSwipeRegion)
      ? event.target
      : null;
  }, { passive: true });
  document.addEventListener('touchend', (event) => {
    const fullPlayer = document.getElementById('full-player');
    if (!startTarget || (fullPlayer && !fullPlayer.classList.contains('translateY-100'))) return;
    const activeView = document.querySelector('.view.active');
    if (!order.includes(activeView?.id) || !activeView.contains(startTarget)) return;
    if (document.querySelector('.modal-overlay:not(.hidden), .modal:not(.hidden), [role="dialog"]:not([hidden])')) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - startX, dy = touch.clientY - startY;
    if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.35) return;
    const current = document.querySelector('.nav-btn.active')?.dataset.target;
    const index = order.indexOf(current);
    const next = order[index + (dx < 0 ? 1 : -1)];
    const button = [...dom.navBtns].find(item => item.dataset.target === next);
    if (button) button.click();
    startTarget = null;
  }, { passive: true });
  document.addEventListener('touchcancel', () => { startTarget = null; }, { passive: true });
})();

// --- Auth Logic ---
let authPollTimer = null;

function clearAuthPoll() {
  if (authPollTimer) {
    clearInterval(authPollTimer);
    authPollTimer = null;
  }
}

dom.btnLoginModal.addEventListener('click', () => {
  dom.authModal.classList.remove('hidden');
});

dom.btnCloseAuth.addEventListener('click', () => {
  clearAuthPoll();
  dom.authModal.classList.add('hidden');
});

// Yandex ID Device Flow Login
const btnYandexLogin = document.getElementById('btn-yandex-login');
const deviceAuthStatus = document.getElementById('device-auth-status');
const deviceUserCode = document.getElementById('device-user-code');
const deviceAuthLink = document.getElementById('device-auth-link');
const btnToggleManual = document.getElementById('btn-toggle-manual');
const manualAuthBox = document.getElementById('manual-auth-box');

if (btnToggleManual && manualAuthBox) {
  btnToggleManual.addEventListener('click', () => {
    const isHidden = manualAuthBox.style.display === 'none';
    manualAuthBox.style.display = isHidden ? 'block' : 'none';
    btnToggleManual.textContent = isHidden ? 'Скрыть ручной ввод' : 'Другие способы (токен / логин)';
  });
}

function copyToClipboard(text) {
  if (!text) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  } catch (e) {
    console.warn('Fallback copy error:', e);
  }
}

// --- Custom dropdown ---------------------------------------------------------
// Native <select> popups are rendered by the OS (white sheet, system radio
// buttons) and cannot be styled, so they looked nothing like the app. This is a
// drop-in replacement driven by data-value attributes.
function setupYmSelect(el, onChange) {
  if (!el) return null;
  const valueEl = el.querySelector('.ym-select-value');
  const menu = el.querySelector('.ym-select-menu');
  if (!menu) return null;
  const options = Array.from(menu.querySelectorAll('.ym-select-option'));

  const setLabel = (val) => {
    const match = options.find(o => o.dataset.value === String(val));
    if (valueEl) valueEl.textContent = match ? match.textContent.trim() : '';
    options.forEach(o => o.classList.toggle('is-selected', o.dataset.value === String(val)));
  };

  let current = options[0] ? options[0].dataset.value : '';
  setLabel(current);

  const close = () => { menu.classList.add('hidden'); el.classList.remove('is-open'); };
  const open = () => { menu.classList.remove('hidden'); el.classList.add('is-open'); };

  el.addEventListener('click', (e) => {
    if (e.target.closest('.ym-select-option')) return; // handled below
    menu.classList.contains('hidden') ? open() : close();
  });
  options.forEach(opt => {
    opt.addEventListener('click', (e) => {
      e.stopPropagation();
      current = opt.dataset.value;
      setLabel(current);
      close();
      if (typeof onChange === 'function') onChange(current);
    });
  });
  // Tapping outside closes the menu.
  document.addEventListener('click', (e) => {
    if (!el.contains(e.target)) close();
  });

  return {
    get value() { return current; },
    set value(v) { current = String(v); setLabel(current); },
  };
}

// --- Diagnostics -------------------------------------------------------------
// Writes into the same file the native crash handler uses
// (Android/data/com.ymliberty.app/files/ymliberty-log.txt) so a single log
// covers both sides.
function ylog(tag, message) {
  try {
    if (window.AndroidBridge && typeof window.AndroidBridge.logLine === 'function') {
      window.AndroidBridge.logLine(String(tag || 'JS'), String(message));
    }
  } catch (e) {}
  console.log('[' + tag + ']', message);
}

function ylogError(tag, message) {
  try {
    if (window.AndroidBridge && typeof window.AndroidBridge.logError === 'function') {
      window.AndroidBridge.logError(String(tag || 'JS'), String(message));
    }
  } catch (e) {}
  console.warn('[' + tag + ']', message);
}

let toastTimeout = null;
function showToast(text, icon, tone) {
  const toast = document.getElementById('global-toast');
  const toastText = document.getElementById('global-toast-text');
  if (!toast) return;
  if (toastText) toastText.textContent = text;
  // The mark-up hardcoded a green checkmark, so every error toast also claimed
  // success. Drive both the glyph and its colour from the caller.
  const iconEl = toast.querySelector('i');
  if (iconEl) {
    if (icon) {
      iconEl.className = `bi ${icon}`;
    } else {
      iconEl.className = 'bi bi-check2-circle';
    }
    const isError = tone === 'error' ||
      (typeof icon === 'string' && /exclamation|wifi-off|x-circle|slash|triangle/.test(icon));
    iconEl.style.color = isError ? '#e63946' : (tone === 'warn' ? '#f4f6fb' : '#00ff88');
  }
  toast.classList.remove('hidden');
  if (toastTimeout) clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.add('hidden');
  }, 2200);
}

if (deviceUserCode) {
  deviceUserCode.addEventListener('click', () => {
    const code = deviceUserCode.textContent.trim();
    if (code && code !== '--------') {
      copyToClipboard(code);
      const toast = document.getElementById('code-copied-toast');
      if (toast) {
        toast.innerHTML = '<i class="bi bi-clipboard-check-fill"></i> Скопировано в буфер обмена!';
        toast.style.color = '#00ff88';
      }
    }
  });
}

if (btnYandexLogin) {
  btnYandexLogin.addEventListener('click', async () => {
    clearAuthPoll();
    dom.authStatus.textContent = "Получение ссылки для входа...";
    dom.authStatus.style.color = "var(--accent-color, #f4f6fb)";
    btnYandexLogin.disabled = true;

    try {
      const data = await YandexClient.authDeviceCode();

      if (!data || !data.device_code) {
        throw new Error(data?.error || 'Не удалось получить код авторизации');
      }

      const { device_code, user_code, verification_url, interval } = data;
      
      if (deviceUserCode) deviceUserCode.textContent = user_code;
      const targetUrl = `${verification_url || 'https://ya.ru/device'}?user_code=${encodeURIComponent(user_code)}`;
      if (deviceAuthLink) deviceAuthLink.href = targetUrl;
      if (deviceAuthStatus) deviceAuthStatus.style.display = 'block';

      // Auto-copy code to clipboard
      copyToClipboard(user_code);

      dom.authStatus.textContent = "Подтвердите вход на открывшейся странице Яндекса";
      dom.authStatus.style.color = "var(--accent-color, #f4f6fb)";

      // Open ya.ru/device automatically
      try {
        window.open(targetUrl, '_blank');
      } catch(e) {
        console.warn("window.open error:", e);
      }

      // Start polling for token
      const pollDelay = (interval || 4) * 1000;
      // Bound the poll. It used to run forever: if the user abandoned the login
      // (closed the Yandex tab, or the device code expired without Yandex
      // returning an error status) the interval kept hitting the auth endpoint
      // every ~4s for the rest of the session, draining battery and data on
      // mobile. Network failures were only logged, so a dead connection also
      // looped indefinitely. Yandex device codes live ~10 minutes; stop there,
      // and give up earlier after repeated hard failures.
      const pollStartedAt = Date.now();
      const POLL_TIMEOUT_MS = 10 * 60 * 1000;
      let pollFailures = 0;
      const POLL_MAX_FAILURES = 6;
      const stopPolling = (message) => {
        clearAuthPoll();
        dom.authStatus.textContent = message;
        dom.authStatus.style.color = "var(--danger-color, #ff5364)";
        btnYandexLogin.disabled = false;
        if (deviceAuthStatus) deviceAuthStatus.style.display = 'none';
      };

      authPollTimer = setInterval(async () => {
        if (Date.now() - pollStartedAt > POLL_TIMEOUT_MS) {
          stopPolling('Время подтверждения истекло — попробуйте ещё раз');
          return;
        }
        try {
          const pollData = await YandexClient.authDevicePoll(device_code);
          pollFailures = 0;

          if (pollData.status === 'success' && pollData.access_token) {
            clearAuthPoll();
            dom.authStatus.textContent = "✅ Вход выполнен успешно!";
            dom.authStatus.style.color = "#00ff88";

            state.token = pollData.access_token;
            localStorage.setItem('ym_token', pollData.access_token);

            setTimeout(() => {
              dom.authModal.classList.add('hidden');
              if (deviceAuthStatus) deviceAuthStatus.style.display = 'none';
              fetchLibrary(pollData.access_token);
            }, 800);
          } else if (pollData.status === 'error') {
            stopPolling(`❌ ${pollData.error_description || 'Ошибка входа'}`);
          }
          // 'authorization_pending' / 'slow_down' are normal device-flow states:
          // fall through and keep waiting for the user to confirm in Yandex.
        } catch (pollErr) {
          console.error("Poll error:", pollErr);
          // A transient blip must not kill a login in progress, but a dead
          // connection or a dead endpoint must not spin forever either.
          pollFailures++;
          if (pollFailures >= POLL_MAX_FAILURES) {
            stopPolling('Не удалось связаться с Яндексом — проверьте сеть и попробуйте ещё раз');
          }
        }
      }, pollDelay);

    } catch (err) {
      console.error(err);
      dom.authStatus.textContent = `❌ ${err.message}`;
      dom.authStatus.style.color = "var(--danger-color, #ff5364)";
    } finally {
      btnYandexLogin.disabled = false;
    }
  });
}

dom.btnSubmitToken.addEventListener('click', async () => {
  clearAuthPoll();
  const token = dom.inputToken.value.trim();
  if (!token) return;
  
  dom.authStatus.textContent = "Проверка...";
  dom.authStatus.style.color = "var(--accent-color, #f4f6fb)";
  
  await fetchLibrary(token);
});

async function fetchLibrary(token) {
  try {
    const data = await YandexClient.getLibrary(token);
    
    if (!data || data.error) {
      dom.authStatus.textContent = `Ошибка: ${data?.error || 'Неизвестная ошибка'}`;
      dom.authStatus.style.color = "var(--danger-color, #ff5364)";
      return;
    }
    
    // Success
    state.token = token;
    localStorage.setItem('ym_token', token);
    loadPopularChart();
    state.user = data.user;
    state.tracks = data.tracks || [];
    state.likedTrackIds = new Set(state.tracks.map(t => String(t.id)));
    
    // Update UI
    dom.authModal.classList.add('hidden');
    
    const login = data.user.login || 'User';
    dom.accountName.textContent = data.user.fullName || login;
    dom.accountSub.textContent = `@${login} | ${data.user.hasPlus ? 'Плюс Активен' : 'Без Плюса'}`;
    dom.headerAvatar.textContent = login[0].toUpperCase();
    
    dom.btnLoginModal.textContent = "Выйти";
    dom.btnLoginModal.onclick = () => {
      localStorage.removeItem('ym_token');
      // Everything below is tied to the ACCOUNT, not the device. Leaving it
      // behind means the next person who signs in on this device inherits the
      // previous user's listening counters and Wave history — and because stats
      // sync merges with Math.max, those numbers then get pushed back into the
      // cloud as the new account's own. Device preferences (equalizer,
      // crossfade, audio quality, accent color) and the download registry are
      // deliberately kept: the files are already on disk and dropping the
      // registry would orphan them.
      ['ym_wave_stats', 'ym_stats', 'ym_vibe_history', 'ym_last_session', 'ym_active_vibe_mood']
        .forEach(key => localStorage.removeItem(key));
      location.reload();
    };
    
    renderTracks();
    if (typeof syncWaveStatsFromAccount === 'function') {
      syncWaveStatsFromAccount();
    }
    // Keep Rotor's stored mood in sync with what the UI shows.
    if (typeof reapplySavedVibeMood === 'function') {
      await reapplySavedVibeMood();
    }
    // Загружаем новинки после авторизации (токен уже есть)
    loadHomeNewReleases(true);
    
  } catch (e) {
    console.error(e);
    if (dom.authStatus) {
       dom.authStatus.textContent = "Сетевая ошибка";
       dom.authStatus.style.color = "var(--danger-color, #ff5364)";
    }
  }
}

// Yandex hands artists over as either a string, an array of names, or an array
// of {name} objects. Every caller used to pick one shape and hope.
function formatArtistName(artists) {
  if (!artists) return '';
  if (typeof artists === 'string') return artists;
  if (!Array.isArray(artists)) return '';
  return artists
    .map(a => (typeof a === 'string' ? a : (a && (a.name || a.title)) || ''))
    .filter(Boolean)
    .join(', ');
}

// The collection's Tracks tab contains the complete liked-track list.
function getVisibleLibraryTracks() {
  return state.tracks || [];
}

function renderTracks() {
  const visibleTracks = getVisibleLibraryTracks();
  const totalCount = (state.tracks || []).length;
  dom.likesCount.textContent = `${totalCount} ${getTrackCountWord(totalCount)}`;
  dom.tracksList.innerHTML = '';

  const playAllBtn = document.querySelector('.play-all-btn');
  if (playAllBtn) {
    playAllBtn.onclick = () => {
      const queueSource = getVisibleLibraryTracks();
      if (queueSource.length === 0) return;
      state.queueMode = 'library';
      updatePlaybackContextHeader('ИГРАЕТ ИЗ КОЛЛЕКЦИИ', 'Коллекция');
      state.queue = queueSource.slice();
      state.queueIndex = 0;
      playQueueTrack(state.queue[0]);
    };
  }

  const downloadAllBtn = document.getElementById('btn-download-all');
  if (downloadAllBtn) {
    // Only the Android build can hand a file to DownloadManager; in a browser
    // the button would do nothing, so hide it instead of failing on click.
    const native = window.AndroidBridge && typeof window.AndroidBridge.downloadTrack === 'function';
    downloadAllBtn.style.display = native ? 'flex' : 'none';
    downloadAllBtn.onclick = () => openBulkDownloadSheet();
  }

  if (visibleTracks.length === 0) {
    dom.tracksList.innerHTML = `
      <div class="empty-state">
        <i class="bi bi-music-note-beamed"></i>
        <p>${totalCount ? 'В коллекции пока нет треков' : 'Коллекция пуста'}</p>
      </div>`;
    return;
  }

  visibleTracks.forEach(track => {
    if (!track) return;

    const div = document.createElement('div');
    div.className = 'track-item';

    // artists may be an array of {name} objects (raw Yandex shape) — joining it
    // avoids rendering "[object Object]" for multi-artist tracks.
    const artist = formatArtistName(track.artists) || 'Unknown Artist';
    let coverUrl = track.coverUri || PLACEHOLDER_COVER;
    coverUrl = FckCatalog.image(coverUrl) || PLACEHOLDER_COVER;
    if (!coverUrl.startsWith('http') && coverUrl !== PLACEHOLDER_COVER) {
      coverUrl = `https://${coverUrl}`;
    }
    const isExplicit = track.explicit || track.contentWarning === 'explicit';
    const badgeHtml = renderTrackBadges(track);
    const downloadedHtml = isTrackDownloaded(track.id, artist, track.title)
      ? '<span class="track-download-state" role="img" aria-label="Загружено" title="Загружено"><svg class="ui-glyph" aria-hidden="true"><use href="ui-icons.svg#check"></use></svg></span>'
      : '';
    div._trackData = track;
    div.innerHTML = `
      <img src="${coverUrl}" loading="lazy" alt="cover">
      <div class="track-info">
        <div class="track-title"><span class="track-title-text">${escapeHtml(track.title)}</span>${badgeHtml}</div>
        <div class="track-artist">${escapeHtml(artist)}</div>
      </div>
      ${downloadedHtml}<button type="button" class="icon-btn track-dots" aria-label="Действия с треком"><svg class="ui-glyph" aria-hidden="true"><use href="ui-icons.svg#more"></use></svg></button>
    `;
    
    div.addEventListener('click', (e) => {
      if (e.target.classList.contains('track-dots') || e.target.closest('.track-dots')) return;
      // Queue exactly what is on screen: with a mood chip active the user tapped
      // inside a filtered list, so skipping past it into hidden tracks reads as
      // the app ignoring the filter they just chose.
      state.queueMode = 'library';
      updatePlaybackContextHeader('ИГРАЕТ ИЗ КОЛЛЕКЦИИ', 'Коллекция');
      state.queue = visibleTracks;
      state.queueIndex = Math.max(0, state.queue.findIndex(t => String(t.id) === String(track.id)));

      playTrack(track.id, track.title, artist, coverUrl, isExplicit, track.isLiberty);
    });
    
    renderArtistLinks(div.querySelector('.track-artist'),track,artist);
    dom.tracksList.appendChild(div);
  });

  // Rows were just rebuilt, so re-apply whatever the user had typed into the
  // library search box — otherwise the query stays visible in the input while
  // the list shows everything.
  applyLibrarySearchFilter();
}

// --- Player Logic ---

async function sendFeedback(type, trackId, duration, trackLengthSeconds) {
  if (state.queueMode !== 'vibe' || !trackId) return;
  // Attribute every event to the batch the track was actually recommended in,
  // not to whichever batch happened to arrive last.
  const batchId = typeof vibeBatchForTrack === 'function' ? vibeBatchForTrack(trackId) : state.vibeBatchId;
  if (!batchId) return;
  try {
    const playSec = duration !== undefined ? duration : (Math.floor(activePlayer.currentTime) || 0);
    await YandexClient.sendFeedback(
      type,
      trackId,
      batchId,
      playSec,
      state.token,
      state.currentStation || 'user:onyourwave',
      trackLengthSeconds
    );
  } catch(e) {
    console.error("Feedback error", e);
  }
}

// Stream Cache & Gapless Audio Preloader
const streamCacheTimes = new Map();
const streamCache = new Map(); // id -> Promise<{ streamUrl, ... }>
let preloadedTrack = null;     // { id, streamUrl, ... }
let preloadPromise = null;

async function fetchTrackStream(id, forceRefresh = false, qualityOverride = null) {
  const idStr = String(id);
  const cacheKey = `${idStr}:${qualityOverride || localStorage.getItem('ym_audio_quality') || '320'}`;
  if (!forceRefresh && streamCache.has(cacheKey) && Date.now() - (streamCacheTimes.get(cacheKey) || 0) < 15 * 60 * 1000) {
    return streamCache.get(cacheKey);
  }
  const p = YandexClient.getStreamUrl(idStr, state.token, qualityOverride);
  streamCache.set(cacheKey, p);
  streamCacheTimes.set(cacheKey, Date.now());
  try {
    return await p;
  } catch(e) {
    streamCache.delete(cacheKey);
    throw e;
  }
}

// Ordered inserts and shuffle share one next-track decision.
function nextPriorityIndex() {
  const index = state.queueIndex + 1;
  return state.queue[index]?.playNext === true ? index : -1;
}

function enqueuePlayback(tracks, placement) {
  const entries = tracks.filter(t => t?.id).map(t => FckCatalog.present(t));
  if (!entries.length) return;
  if (!state.queue.length || state.queueIndex >= state.queue.length) {
    state.queueMode = 'queue';
    state.queue = state.currentTrack ? [FckCatalog.present(state.currentTrack)] : [];
    state.queueIndex = state.currentTrack ? 0 : -1;
  }
  if (placement === 'next') {
    entries.forEach(entry => {entry.playNext = true;});
    const incoming = isCrossfading ? state.queue.indexOf(preloadedTrack?.track) : -1;
    const insertAt = incoming >= 0 ? incoming+1 : state.queueIndex+1;
    state.queue.splice(insertAt,0,...entries);
    if (!isCrossfading) {
      preloadedTrack = null;
      preloadPromise = null;
      preloadPlayer.pause();
      preloadPlayer.removeAttribute('src');
    }
  } else {
    state.queue.push(...entries);
  }
  if (!isCrossfading) state.nextShuffleIndex = null;
  if (state.queueIndex < 0) {
    state.queueIndex = 0;
    playQueueTrack(state.queue[0]);
  } else if (state.isPlaying && !isCrossfading) {
    preloadNextTrack().catch(() => {});
  }
  renderQueuePanel();
  savePlaybackState();
  showToast(placement === 'next' ? 'Будет играть следующим' : 'Добавлено в очередь');
}

let artistPlayback = null;
async function extendArtistPlayback() {
  const source = artistPlayback;
  if (!source || source.queue !== state.queue || !source.more) return;
  if (source.loading) return source.loading;
  source.loading = (async () => {
    try {
      const page = await YandexClient.getArtistTracks(source.id,state.token,source.page,ARTIST_TRACK_PAGE_SIZE);
      if (source.queue !== state.queue || artistPlayback !== source) return;
      const tracks = page.tracks || [];
      const seen = new Set(source.queue.map(t => String(t.id)));
      source.queue.push(...tracks.filter(t => !seen.has(String(t.id)) && seen.add(String(t.id))));
      source.page++;
      const total = Number(page.pager?.total || page.pager?.totalCount || 0);
      source.more = tracks.length > 0 && (total ? source.page*ARTIST_TRACK_PAGE_SIZE < total : tracks.length >= ARTIST_TRACK_PAGE_SIZE);
      if (!queuePanel.classList.contains('hidden')) renderQueuePanel();
    } catch (_) {
      // A later track change can retry without interrupting playback.
    } finally {
      source.loading = null;
    }
  })();
  return source.loading;
}

function playArtistQueue(tracks,index,all) {
  state.queueMode = 'artist';
  updatePlaybackContextHeader('ТРЕКИ АРТИСТА',artistPageName.textContent || 'Артист');
  state.queue = tracks.slice();
  state.queueIndex = index;
  artistPlayback = {id:currentArtistId,queue:state.queue,page:all?currentArtistTrackPage:0,more:all?currentArtistHasMoreTracks:true};
  playQueueTrack(state.queue[index]);
  extendArtistPlayback();
}

function getNextTrack() {
  if (!state.queue || state.queue.length === 0) return null;
  if (state.isRepeat) {
    return state.queue[state.queueIndex] || state.currentTrack?.track || state.currentTrack;
  }
  const priority = nextPriorityIndex();
  if (priority >= 0) return state.queue[priority];
  if (state.queueMode === 'vibe') {
    const nextIdx = state.queueIndex + 1;
    if (nextIdx < state.queue.length) {
      return state.queue[nextIdx];
    }
    return null;
  } else {
    if (state.isShuffle) {
      if (state.nextShuffleIndex === undefined || state.nextShuffleIndex === null) {
        state.nextShuffleIndex = Math.floor(Math.random() * state.queue.length);
      }
      return state.queue[state.nextShuffleIndex];
    } else {
      let nextIdx = state.queueIndex + 1;
      if (nextIdx >= state.queue.length) nextIdx = 0; // loop
      return state.queue[nextIdx];
    }
  }
}

let preloadTimer = null;
function schedulePreloadNextTrack(delayMs = 500) {
  if (preloadTimer) clearTimeout(preloadTimer);
  preloadTimer = setTimeout(() => {
    preloadTimer = null;
    preloadNextTrack();
  }, delayMs);
}

async function safeStartPlayback(player, reqId) {
  player.volume = 1;
  try {
    await player.play();
    return true;
  } catch (err) {
    if (reqId !== playbackRequestId) return false;
    if (err && err.name === 'AbortError') {
      await new Promise(r => setTimeout(r, 140));
      if (reqId !== playbackRequestId) return false;
      await player.play();
      return true;
    }
    throw err;
  }
}

async function preloadNextTrack() {
  if (state.mediaStopped) return;
  const reqAtStart = playbackRequestId;
  const targetPlayer = preloadPlayer;
  try {
    if (state.queueMode === 'downloads') return;
    if (!state.token) return;
    if (state.queueMode === 'vibe' && state.queueIndex + 2 >= state.queue.length) {
      fetchMoreVibeTracks().catch(() => {});
    }

    if (state.queueIndex + 3 >= state.queue.length) await extendArtistPlayback();
    const nextTrack = getNextTrack();
    if (!nextTrack || !nextTrack.id) return;
    const nextId = String(nextTrack.id);

    if (preloadedTrack && String(preloadedTrack.id) === nextId && preloadPlayer.src) {
      return;
    }

    let artist = 'Unknown';
    if (typeof nextTrack.artists === 'string') {
      artist = nextTrack.artists;
    } else if (Array.isArray(nextTrack.artists)) {
      artist = nextTrack.artists.map(a => a.name || a).join(', ') || 'Unknown';
    }

    let coverUrl = nextTrack.coverUri || nextTrack.cover || PLACEHOLDER_COVER;
    coverUrl = FckCatalog.image(coverUrl) || PLACEHOLDER_COVER;
    if (!coverUrl.startsWith('http') && coverUrl !== PLACEHOLDER_COVER) {
      coverUrl = `https://${coverUrl}`;
    }
    const explicit = nextTrack.explicit || nextTrack.contentWarning === 'explicit';
    const artistId = nextTrack.artistId ||
                     nextTrack.artists?.[0]?.id ||
                     nextTrack.track?.artists?.[0]?.id ||
                     (Array.isArray(nextTrack.artists) ? nextTrack.artists[0]?.id : null);

    if (coverUrl && coverUrl !== PLACEHOLDER_COVER) {
      const img = new Image();
      img.src = coverUrl;
    }

    preloadedTrack = {
      id: nextId,
      title: nextTrack.title || 'Track',
      artist: artist,
      cover: coverUrl,
      explicit: explicit,
      isLiberty: nextTrack.isLiberty,
      artistId: artistId,
      track: nextTrack,
      streamUrl: null
    };

    preloadPromise = (async () => {
      const data = nextTrack.offlineUrl ? {streamUrl:nextTrack.offlineUrl,isLiberty:nextTrack.isLiberty,audioSource:nextTrack.audioSource} : await fetchTrackStream(nextId);
      if (reqAtStart !== playbackRequestId || targetPlayer !== preloadPlayer) return;
      if (data && data.streamUrl && preloadedTrack && preloadedTrack.id === nextId) {
        preloadedTrack.streamUrl = data.streamUrl;
        preloadedTrack.isLiberty = Boolean(data.isLiberty);
        preloadedTrack.audioSource = data.audioSource;
        targetPlayer.pause();
        targetPlayer.currentTime = 0;
        targetPlayer.volume = 1;
        targetPlayer.src = data.streamUrl;
        targetPlayer.load(); // Buffers beginning of the next track!
      }
    })();
    await preloadPromise;
  } catch (err) {
    console.warn("Preload next track warning:", err.message);
  }
}

// --- Crossfade Transition Engine (Dual Player Seamless Mixing) ---
let crossfadeEnabled = localStorage.getItem('ym_crossfade_enabled') !== 'false';
let crossfadeSec = parseInt(localStorage.getItem('ym_crossfade_sec') || '5', 10);
if (isNaN(crossfadeSec) || crossfadeSec < 1 || crossfadeSec > 12) crossfadeSec = 5;

let isCrossfading = false;
let crossfadeInterval = null;
let crossfadeTimer = null;
let activeCrossfade = null;

function resetCrossfadeState() {
  if (crossfadeInterval) {
    clearInterval(crossfadeInterval);
    crossfadeInterval = null;
  }
  if (crossfadeTimer) {
    clearTimeout(crossfadeTimer);
    crossfadeTimer = null;
  }
  isCrossfading = false;
  activeCrossfade = null;
  try {
    playerA.volume = 1;
    playerB.volume = 1;
  } catch (e) {}
}

function checkAndTriggerCrossfade() {
  if (!crossfadeEnabled || isCrossfading || !state.isPlaying) return;
  // Android WebView throttles JS timers in background; let native 'ended' advance tracks cleanly.
  if (document.hidden) return;
  if (!activePlayer || !activePlayer.duration || isNaN(activePlayer.duration)) return;
  if (activePlayer.duration < (crossfadeSec * 1.8)) return;

  const remaining = activePlayer.duration - activePlayer.currentTime;
  if (remaining <= crossfadeSec && remaining > 0.4) {
    if (preloadedTrack && preloadPlayer && preloadPlayer.src && preloadPlayer.readyState >= 2) {
      startCrossfade(remaining);
    }
  }
}

async function startCrossfade(durationSec) {
  if (isCrossfading) return;
  isCrossfading = true;

  const outgoingPlayer = activePlayer;
  const incomingPlayer = preloadPlayer;
  const nextTrackInfo = preloadedTrack;
  activeCrossfade = { outgoingPlayer, incomingPlayer, nextTrackInfo };

  try {
    incomingPlayer.volume = 0;
    await incomingPlayer.play();
  } catch (e) {
    console.warn("[Crossfade] Failed to start incoming player:", e);
    resetCrossfadeState();
    return;
  }

  const startTime = Date.now();
  const totalMs = Math.max(durationSec * 1000, 800);

  crossfadeInterval = setInterval(() => {
    if (!isCrossfading || outgoingPlayer !== activePlayer) {
      clearInterval(crossfadeInterval);
      return;
    }
    const elapsed = Date.now() - startTime;
    const progress = Math.min(Math.max(elapsed / totalMs, 0), 1);

    outgoingPlayer.volume = Math.max(1 - progress, 0);
    incomingPlayer.volume = Math.min(progress, 1);

    if (progress >= 1) {
      finishCrossfade(outgoingPlayer, incomingPlayer, nextTrackInfo);
    }
  }, 50);

  crossfadeTimer = setTimeout(() => {
    if (isCrossfading && outgoingPlayer === activePlayer) {
      finishCrossfade(outgoingPlayer, incomingPlayer, nextTrackInfo);
    }
  }, totalMs + 200);
}

function finishCrossfade(outgoingPlayer, incomingPlayer, nextTrackInfo) {
  if (crossfadeInterval) clearInterval(crossfadeInterval);
  if (crossfadeTimer) clearTimeout(crossfadeTimer);
  crossfadeInterval = null;
  crossfadeTimer = null;

  if (!isCrossfading) return;

  // The outgoing player is silenced before its own 'ended' event can fire, so the
  // completion must be reported here. This mirrors the 'ended' handler: listening
  // time and the "track finished" counter are credited in EVERY queue mode
  // (library/album/playlist/artist/vibe), and only the Rotor feedback is
  // vibe-only. Gating the whole block on queueMode === 'vibe' meant that with
  // crossfade on (the default) any track played from a collection never counted
  // toward the stats — the counters only ever moved for Моя Волна.
  const outgoingTrackInfo = state.currentTrack || state.queue[state.queueIndex] || null;
  const outgoingPos = outgoingPlayer.currentTime || 0;
  const outgoingDur = outgoingPlayer.duration || 0;

  try {
    outgoingPlayer.pause();
    outgoingPlayer.currentTime = 0;
    outgoingPlayer.removeAttribute('src');
    outgoingPlayer.volume = 1;
  } catch (e) {}

  try {
    incomingPlayer.volume = 1;
  } catch (e) {}

  // Swap dual players
  const temp = activePlayer;
  activePlayer = preloadPlayer;
  preloadPlayer = temp;

  isCrossfading = false;
  activeCrossfade = null;
  preloadedTrack = null;
  preloadPromise = null;

  // Credit the played time of the outgoing track and report completion once.
  // recordListeningProgress() already accumulated time frame by frame, so only
  // the tail between the last animation frame and the end may still be missing —
  // exactly like the 'ended' handler does it. Adding the whole position here
  // would double-count the entire track.
  {
    const outDur = outgoingDur || outgoingPos;
    if (outDur && lastAudioSampleTime !== null && outDur > lastAudioSampleTime) {
      const remainder = outDur - lastAudioSampleTime;
      if (remainder > 0 && remainder < 900 && typeof accumulateListeningSeconds === 'function') {
        accumulateListeningSeconds(remainder);
      }
    }
    lastAudioSampleTime = null;
    lastAudioCurrentTrackId = null;

    if (typeof recordTrackFinished === 'function') recordTrackFinished();
    // Rotor feedback is only meaningful for the Wave station.
    if (outgoingTrackInfo && state.queueMode === 'vibe') {
      sendFeedback('trackFinished', outgoingTrackInfo.id, Math.floor(outDur || 180), Math.floor(outDur || 0));
    }
  }

  // Advance queue & stats
  if (state.queueMode === 'vibe') {
    state.queueIndex++;
    if (state.queueIndex >= state.queue.length) {
      fetchMoreVibeTracks().catch(() => {});
    }
    if (nextTrackInfo) {
      vibeHistoryAdd(nextTrackInfo.id);
      sendFeedback('trackStarted', nextTrackInfo.id, 0);
      if (typeof addTrackToCloudSync === 'function') {
        addTrackToCloudSync(nextTrackInfo.id, nextTrackInfo.track?.albums?.[0]?.id || 0);
      }
    }
  } else {
    const priority = nextPriorityIndex();
    if (priority >= 0) {
      state.queueIndex = priority;
      state.nextShuffleIndex = null;
    } else if (state.isShuffle) {
      if (!Array.isArray(state.shuffleHistory)) state.shuffleHistory = [];
      state.shuffleHistory.push(state.queueIndex);
      if (state.shuffleHistory.length > 100) state.shuffleHistory.shift();
      state.queueIndex = (state.nextShuffleIndex !== undefined && state.nextShuffleIndex !== null && state.nextShuffleIndex !== state.queueIndex)
        ? state.nextShuffleIndex
        : pickNextShuffleIndex();
      state.nextShuffleIndex = null;
    } else {
      state.queueIndex++;
      if (state.queueIndex >= state.queue.length) state.queueIndex = 0;
    }
  }

  if (state.queue[state.queueIndex]?.playNext) delete state.queue[state.queueIndex].playNext;
  const targetTrack = nextTrackInfo || state.queue[state.queueIndex];
  if (targetTrack) {
    updateTrackUI(targetTrack);
  }

  state.isPlaying = true;
  updatePlayButtons();
  schedulePreloadNextTrack(600);
}

function pickNextShuffleIndex() {
  const len = state.queue.length;
  if (len <= 1) return 0;
  if (!state.shufflePlayed) state.shufflePlayed = new Set();
  state.shufflePlayed.add(state.queueIndex);
  let candidates = [];
  for (let i = 0; i < len; i++) {
    if (i !== state.queueIndex && !state.shufflePlayed.has(i)) candidates.push(i);
  }
  if (!candidates.length) {
    state.shufflePlayed.clear();
    state.shufflePlayed.add(state.queueIndex);
    for (let i = 0; i < len; i++) {
      if (i !== state.queueIndex) candidates.push(i);
    }
  }
  return candidates[Math.floor(Math.random() * candidates.length)];
}

let isNavigating = false;
async function playNext(isUserSkip = true) {
  resetCrossfadeState();
  if (isNavigating) return;
  isNavigating = true;
  setTimeout(() => isNavigating = false, 300);
  if (state.queue.length === 0) return;
  
  if (typeof recordListeningProgress === 'function') recordListeningProgress();
  lastAudioSampleTime = null;
  lastAudioCurrentTrackId = null;

  // Repeat means we are not really skipping — do not report a false skip to Rotor.
  if (state.isRepeat) {
    activePlayer.currentTime = 0;
    activePlayer.play();
    return;
  }

  if (state.queueIndex + 1 >= state.queue.length) await extendArtistPlayback();
  if (state.queueMode === 'vibe' && isUserSkip) {
    sendFeedback('skip', state.queue[state.queueIndex]?.id, Math.floor(activePlayer.currentTime || 0));
  }
  
  if (state.queueMode === 'vibe') {
    state.queueIndex++;
    if (state.queueIndex >= state.queue.length) {
      await fetchMoreVibeTracks();
      if (state.queueIndex >= state.queue.length) {
        // Fallback: fetch a fresh batch directly so continuous playback never
        // falls back to track 0. Must be deduped too — this is exactly the
        // moment a naive concat() would loop the queue.
        try {
          const freshData = await YandexClient.getVibe(state.token, null, state.currentStation || 'user:onyourwave');
          const existingIds = new Set(state.queue.map(t => String(t.id)));
          const extra = dedupeVibeBatch(freshData && freshData.tracks, existingIds);
          if (extra.length > 0) {
            rememberVibeBatch(extra, freshData && freshData.batchId);
            state.queue = state.queue.concat(extra);
          }
        } catch(e) {}
      }
    }
    if (state.queueIndex < state.queue.length) {
      playQueueTrack(state.queue[state.queueIndex]);
    }
  } else {
    const priority = nextPriorityIndex();
    if (priority >= 0) {
      state.queueIndex = priority;
      state.nextShuffleIndex = null;
    } else if (state.isShuffle) {
      if (!Array.isArray(state.shuffleHistory)) state.shuffleHistory = [];
      state.shuffleHistory.push(state.queueIndex);
      if (state.shuffleHistory.length > 100) state.shuffleHistory.shift();
      state.queueIndex = (state.nextShuffleIndex !== undefined && state.nextShuffleIndex !== null && state.nextShuffleIndex !== state.queueIndex)
        ? state.nextShuffleIndex
        : pickNextShuffleIndex();
      state.nextShuffleIndex = null;
    } else {
      state.queueIndex++;
      if (state.queueIndex >= state.queue.length) state.queueIndex = 0; // loop
    }
    const track = state.queue[state.queueIndex];
    playQueueTrack(track);
  }
}

async function playPrev() {
  resetCrossfadeState();
  if (isNavigating) return;
  isNavigating = true;
  setTimeout(() => isNavigating = false, 300);
  if (state.queue.length === 0) return;
  if (activePlayer.currentTime > 3) {
    if (typeof recordListeningProgress === 'function') recordListeningProgress();
    lastAudioSampleTime = 0;
    activePlayer.currentTime = 0;
    return;
  }
  
  if (typeof recordListeningProgress === 'function') recordListeningProgress();
  lastAudioSampleTime = null;
  lastAudioCurrentTrackId = null;
  
  if (state.isShuffle && Array.isArray(state.shuffleHistory) && state.shuffleHistory.length > 0) {
    const prevIdx = state.shuffleHistory.pop();
    if (prevIdx >= 0 && prevIdx < state.queue.length) {
      state.queueIndex = prevIdx;
      playQueueTrack(state.queue[state.queueIndex]);
      return;
    }
  }

  state.queueIndex--;
  if (state.queueIndex < 0) state.queueIndex = state.queue.length - 1;
  const track = state.queue[state.queueIndex];
  playQueueTrack(track);
}

function getTrackArtistId(track) {
  for (let depth = 0; track && depth < 5; depth++, track = track.track) {
    if (track.artistId) return track.artistId;
    if (Array.isArray(track.artists) && track.artists[0]?.id) return track.artists[0].id;
  }
  return null;
}
function renderArtistLinks(element,track,fallback) {
  if (!element) return;
  const artists = FckCatalog.raw(track).artists || [];
  const links = artists.filter(artist => artist.id && artist.name);
  if (!links.length) { element.textContent = fallback || ''; return; }
  element.replaceChildren();
  links.forEach((artist,index) => {
    if (index) element.append(', ');
    const link = document.createElement('button');
    link.className = 'artist-profile-link';
    link.type = 'button';
    link.textContent = artist.name;
    link.onclick = event => {
      event.stopPropagation();
      dom.fullPlayer.classList.add('translateY-100');
      openArtist(artist.id);
    };
    element.append(link);
  });
}
function getTrackAlbum(track) {
  for (let depth = 0; track && depth < 5; depth++, track = track.track) {
    if (track.albums?.[0]?.id) return track.albums[0];
    if (track.albumId) return { id: track.albumId };
  }
  return null;
}
function renderTrackBadges(track) {
  const explicit = track.explicit || track.contentWarning === 'explicit' || track.track?.contentWarning === 'explicit';
  const replaced = track.offlineUrl || track.fileName || track === state.currentTrack ? track.isLiberty : (FckCatalog.present(track).hasAudioReplacement);
  return (replaced ? '<span class="liberty-badge" role="img" aria-label="Аудио FckCensorData" title="Аудио FckCensorData"><svg class="ui-glyph" aria-hidden="true"><use href="ui-icons.svg#splice-audio"></use></svg></span>' : '') +
    (explicit ? '<span class="explicit-badge" role="img" aria-label="Explicit" title="Explicit"><svg class="ui-glyph" aria-hidden="true"><use href="ui-icons.svg#explicit"></use></svg></span>' : '');
}
function applyResolvedAudioSource(id, data) {
  if (!state.currentTrack || String(state.currentTrack.id) !== String(id)) return;
  const isLiberty = Boolean(data?.isLiberty);
  state.currentTrack.audioSource = data?.audioSource || (isLiberty ? 'FckCensorData' : 'yandex');
  if (state.currentTrack.isLiberty !== isLiberty) {
    state.currentTrack.isLiberty = isLiberty;
    dom.miniTitle.innerHTML = `<span class="track-title-text">${escapeHtml(state.currentTrack.title)}</span>${renderTrackBadges(state.currentTrack)}`;
    dom.fullTitle.innerHTML = `<span class="player-title-marquee"><span class="track-title-text">${escapeHtml(state.currentTrack.title)}</span>${renderTrackBadges(state.currentTrack)}</span>`;
    requestAnimationFrame(updateFullTitleMarquee);
  }
  FckCatalog.selected.set(String(id), state.currentTrack.audioSource);
  for (const tracks of [state.tracks, state.queue, currentArtistTracks, currentArtistAllTracks, currentAlbumTracks, currentPlaylistTracks]) {
    for (const track of tracks || []) {
      if (String(track.id) === String(id)) {
        if (track.offlineUrl && track.offlineUrl !== state.currentTrack.track?.offlineUrl) continue;
        track.isLiberty = isLiberty; track.audioSource = state.currentTrack.audioSource;
      }
    }
  }
  document.querySelectorAll('.track-item').forEach(row => {
    const track = row._trackData;
    if (!track || String(track.id) !== String(id)) return;
    track.isLiberty = isLiberty;
    const title = row.querySelector('.track-title');
    if (!title) return;
    title.querySelectorAll('.liberty-badge,.explicit-badge').forEach(badge => badge.remove());
    title.insertAdjacentHTML('beforeend', renderTrackBadges(track));
  });
  rememberHomeRecentTrack(state.currentTrack);
  if (queuePanel && !queuePanel.classList.contains('hidden')) renderQueuePanel();
  savePlaybackState();
}
let playbackRequestId = 0;

function playQueueTrack(track) {
  if (!track) return;
  
  let artist = 'Unknown';
  if (typeof track.artists === 'string') {
    artist = track.artists;
  } else if (Array.isArray(track.artists)) {
    artist = track.artists.map(a => a.name).join(', ') || 'Unknown';
  }
  
  let coverUrl = track.coverUri || PLACEHOLDER_COVER;
  coverUrl = FckCatalog.image(coverUrl) || PLACEHOLDER_COVER;
  if (!coverUrl.startsWith('http') && coverUrl !== PLACEHOLDER_COVER) {
    coverUrl = `https://${coverUrl}`;
  }
  
  const explicit = track.explicit || track.contentWarning === 'explicit';
  
  if (state.queueMode === 'vibe') {
    vibeHistoryAdd(track.id);
    sendFeedback('trackStarted', track.id, 0);
    if (typeof addTrackToCloudSync === 'function') {
      addTrackToCloudSync(track.id, track.albums?.[0]?.id || track.albumId || track.track?.albums?.[0]?.id || 0);
    }
  }
  
  const artistId = track.artistId ||
                   track.artists?.[0]?.id ||
                   track.track?.artists?.[0]?.id ||
                   (Array.isArray(track.artists) ? track.artists[0]?.id : null);

  playTrack(track.id, track.title, artist, coverUrl, explicit, track.isLiberty, artistId, track);
}

function renderQueuePanel() {
  const panel = document.getElementById('queue-panel');
  const nowPlaying = document.getElementById('queue-now-playing');
  const items = document.getElementById('queue-items');
  const count = document.getElementById('queue-count');
  const label = document.getElementById('queue-context-label');
  const contextCover = document.getElementById('queue-context-cover');
  if (!panel || !nowPlaying || !items) return;

  const queue = Array.isArray(state.queue) ? state.queue : [];
  const index = Math.max(0, Math.min(Number(state.queueIndex) || 0, Math.max(queue.length - 1, 0)));
  const current = queue[index] || state.currentTrack?.track || state.currentTrack;
  const titleOf = track => track?.title || track?.track?.title || 'Неизвестный трек';
  const artistOf = track => {
    const value = track?.artists || track?.artist || track?.track?.artists;
    if (typeof value === 'string') return value;
    if (Array.isArray(value)) return value.map(a => a?.name || a).filter(Boolean).join(', ');
    return 'Неизвестный исполнитель';
  };
  const coverOf = track => {
    let cover = track?.coverUri || track?.cover || track?.track?.coverUri || PLACEHOLDER_COVER;
    cover = FckCatalog.image(cover) || PLACEHOLDER_COVER;
    return cover;
  };
  const row = (track, rowIndex, active = false) => `<button type="button" class="queue-track-row${active ? ' is-current' : ''}" data-queue-index="${rowIndex}">${active ? '<span class="queue-bars" aria-hidden="true"><i></i><i></i><i></i></span>' : `<span class="queue-order">${Math.max(1, rowIndex - index)}</span>`}<img src="${escapeHtml(coverOf(track))}" alt="" onerror="this.onerror=null;this.src='cover-placeholder.svg'"><span class="queue-track-meta"><strong><span class="track-title-text">${escapeHtml(titleOf(track))}</span>${renderTrackBadges(track)}</strong><small>${escapeHtml(artistOf(track))}</small></span>${active ? `<span class="queue-current-mark">${playerIconSvg(state.isPlaying ? 'pause' : 'play')}</span>` : '<svg class="queue-handle" aria-hidden="true"><use href="player-icons.svg#grip"></use></svg>'}</button>`;

  if (current && contextCover) contextCover.src = coverOf(current);
  if (current) {
    nowPlaying.innerHTML = `<h3 class="queue-section-title">Сейчас играет</h3>${row(current, index, true)}`;
  } else {
    if (contextCover) contextCover.src = 'cover-placeholder.svg';
    nowPlaying.innerHTML = '<h3 class="queue-section-title">Сейчас играет</h3><div class="queue-empty"><span class="queue-empty-glyph">♪</span><strong>Очередь пока пуста</strong><small>Начни слушать трек, чтобы увидеть, что будет дальше</small></div>';
  }
  const next = queue.map((track, i) => ({ track, i })).filter(item => item.i > index).slice(0, 60);
  items.innerHTML = next.length ? next.map(item => row(item.track, item.i)).join('') : '<div class="queue-empty-next">Больше треков пока нет</div>';
  if (count) {
    const remaining = Math.max(queue.length - index - 1, 0);
    count.textContent = remaining ? `${remaining} ${remaining === 1 ? 'трек' : remaining < 5 ? 'трека' : 'треков'}` : '';
  }
  if (label) label.textContent = state.queueMode === 'vibe' ? 'Моя Волна' : state.playbackContext?.title || 'Следующее воспроизведение';
  items.querySelectorAll('[data-queue-index]').forEach(button => button.addEventListener('click', () => {
    const selectedIndex = Number(button.dataset.queueIndex);
    const selected = state.queue[selectedIndex];
    if (!selected) return;
    state.queueIndex = selectedIndex;
    closeQueuePanel();
    playQueueTrack(selected);
  }));
}

const queuePanel = document.getElementById('queue-panel');
let queueCloseTimer = null;
function closeQueuePanel() {
  if (!queuePanel || queuePanel.classList.contains('hidden')) return;
  clearTimeout(queueCloseTimer);
  queuePanel.classList.add('is-closing');
  queueCloseTimer = setTimeout(() => {
    if (queuePanel.classList.contains('is-closing')) queuePanel.classList.add('hidden');
    queuePanel.classList.remove('is-closing');
  }, 180);
}
document.getElementById('btn-queue')?.addEventListener('click', () => {
  if (state.lyricsOpen) toggleLyrics(false);
  clearTimeout(queueCloseTimer);
  queuePanel?.classList.remove('is-closing');
  renderQueuePanel();
  queuePanel?.classList.remove('hidden');
});
document.getElementById('btn-close-queue')?.addEventListener('click', closeQueuePanel);
if (queuePanel) {
  let queueTouchStartX = 0, queueTouchStartY = 0;
  const queueHeader = queuePanel.querySelector('.queue-panel-header');
  queueHeader?.addEventListener('touchstart', e => { queueTouchStartX = e.touches[0].clientX; queueTouchStartY = e.touches[0].clientY; }, { passive: true });
  queueHeader?.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - queueTouchStartX;
    const dy = e.changedTouches[0].clientY - queueTouchStartY;
    if (dx > 72 && Math.abs(dx) > Math.abs(dy) * 1.3) closeQueuePanel();
  }, { passive: true });
}

async function playTrack(id, title, artist, cover, explicit, isLiberty, artistId, rawTrack) {
  clearNoisyAutoResume();
  resetCrossfadeState();
  if (preloadTimer) { clearTimeout(preloadTimer); preloadTimer = null; }
  const idStr = String(id);
  if (state.queue[state.queueIndex]?.playNext && String(state.queue[state.queueIndex].id) === idStr) delete state.queue[state.queueIndex].playNext;
  state.mediaStopped = false;
  const playbackRequest = ++playbackRequestId;
  rawTrack = rawTrack || state.queue.find(track => String(track.id) === idStr);
  if(!rawTrack?.offlineUrl){
    const current=FckCatalog.present({id:idStr,title,artists:artist,coverUri:cover,explicit,artistId,...(rawTrack?{track:rawTrack,originalTrack:rawTrack.originalTrack,albumContextId:rawTrack.albumContextId}:{})});
    title=current.title;artist=current.artists;cover=current.coverUri||PLACEHOLDER_COVER;explicit=current.explicit;isLiberty=current.hasAudioReplacement;artistId=current.artistId||artistId;rawTrack=current;
  }
  artistId = artistId || getTrackArtistId(rawTrack);
  // A fresh track gets a fresh error-retry budget, so one persistently broken
  // track cannot leave later tracks unable to recover.
  streamRetryForTrackId = null;
  // The periodic position saver gates on `current - lastProgressSavedPos >= 5`.
  // Without this reset, after one track passed 5s the marker stayed high and a
  // following shorter track (or a track killed before reaching that position
  // again) never saved its position at all.
  lastProgressSavedPos = 0;
  const trackInfo = { id: idStr, title, artist, cover, explicit, isLiberty, artistId, track: rawTrack };
  updateTrackUI(trackInfo);
  
  // Set Loading State
  state.isPlaying = false;
  updatePlayButtons();

  if (rawTrack?.offlineUrl) {
    preloadPlayer.pause();
    preloadPlayer.removeAttribute('src');
    preloadedTrack = null;
    preloadPromise = null;
    activePlayer.pause();
    activePlayer.src = rawTrack.offlineUrl;
    try {
      await activePlayer.play();
      if (playbackRequest !== playbackRequestId) return;
      applyResolvedAudioSource(idStr, rawTrack);
      state.isPlaying = true;
      updatePlayButtons();
      return;
    } catch (e) {
      console.error('Offline playback failed:', e);
      showToast('Не удалось открыть загруженный файл', 'bi-exclamation-triangle');
      return;
    }
  }
  
  // Check if this track was preloaded and ready in preloadPlayer
  if (preloadedTrack && String(preloadedTrack.id) === idStr) {
    try {
      if (!preloadedTrack.streamUrl && preloadPromise) {
        await preloadPromise;
        if (playbackRequest !== playbackRequestId) return;
      }
      
      if (preloadPlayer.src && preloadedTrack.streamUrl && !preloadPlayer.error) {
        const oldPlayer = activePlayer;
        const nextPlayer = preloadPlayer;
        oldPlayer.pause();
        try { oldPlayer.currentTime = 0; } catch (_) {}
        oldPlayer.removeAttribute('src');
        try { oldPlayer.load(); } catch (_) {}
        
        activePlayer = nextPlayer;
        preloadPlayer = oldPlayer;
        try { activePlayer.currentTime = 0; } catch (_) {}
        activePlayer.volume = 1;
        
        applyResolvedAudioSource(idStr, preloadedTrack);
        preloadedTrack = null;
        preloadPromise = null;
        
        const started = await safeStartPlayback(activePlayer, playbackRequest);
        if (!started || playbackRequest !== playbackRequestId) return;
        state.isPlaying = true;
        updatePlayButtons();
        
        schedulePreloadNextTrack(500);
        return;
      }
    } catch(e) {
      if (playbackRequest !== playbackRequestId) return;
      console.warn("Preloaded switch fallback:", e);
    }
  }
  
  // Direct load fallback
  try {
    preloadPlayer.pause();
    preloadPlayer.removeAttribute('src');
    try { preloadPlayer.load(); } catch (_) {}
    preloadedTrack = null;
    preloadPromise = null;
    activePlayer.pause();
    
    const data = await fetchTrackStream(idStr);
    if (playbackRequest !== playbackRequestId) return;
    if (!data || !data.streamUrl) {
      showToast('Ошибка воспроизведения: нет ссылки на поток', 'bi-exclamation-circle');
      return;
    }
    
    applyResolvedAudioSource(idStr, data);
    activePlayer.src = data.streamUrl;
    activePlayer.load();
    const started = await safeStartPlayback(activePlayer, playbackRequest);
    if (!started || playbackRequest !== playbackRequestId) return;
    state.isPlaying = true;
    updatePlayButtons();
    
    schedulePreloadNextTrack(500);
  } catch (e) {
    if (playbackRequest !== playbackRequestId) return;
    if (e.name === 'AbortError') { state.isPlaying = false; updatePlayButtons(); return; }
    console.error("Play error:", e);
    showToast(FckCatalog.audio[idStr] ? 'Аудио FckCensorData недоступно. Попробуйте позже.' : 'Сетевая ошибка при загрузке трека', 'bi-wifi-off');
    state.isPlaying = false;
    updatePlayButtons();
  }
}

// --- Android / Web MediaSession (Notification Mini Player & Lockscreen) ---
function setupMediaSession() {
  if (!('mediaSession' in navigator)) return;
  try {
    navigator.mediaSession.setActionHandler('play', () => {
      clearNoisyAutoResume();
      activePlayer.play();
    });
    navigator.mediaSession.setActionHandler('pause', () => {
      clearNoisyAutoResume();
      activePlayer.pause();
    });
    navigator.mediaSession.setActionHandler('previoustrack', () => {
      playPrev();
    });
    navigator.mediaSession.setActionHandler('nexttrack', () => {
      playNext();
    });
    navigator.mediaSession.setActionHandler('seekto', (details) => {
      if (details.seekTime !== undefined && activePlayer.duration) {
        activePlayer.currentTime = details.seekTime;
        // Re-base the listening-time sampler. recordListeningProgress() measures
        // `currentTime - lastAudioSampleTime` each frame; after a jump from 0:10
        // to 3:50 that delta is 220s, credited as real listening on one frame.
        // The progress slider already does this on 'change' — these three
        // handlers did not, so seeking from the notification or lock screen
        // inflated the daily/total minute counters.
        lastAudioSampleTime = activePlayer.currentTime;
        updateMediaSessionPosition();
      }
    });
    navigator.mediaSession.setActionHandler('seekforward', (details) => {
      const skip = details.seekOffset || 10;
      activePlayer.currentTime = Math.min((activePlayer.currentTime || 0) + skip, activePlayer.duration || 0);
      lastAudioSampleTime = activePlayer.currentTime;
      updateMediaSessionPosition();
    });
    navigator.mediaSession.setActionHandler('seekbackward', (details) => {
      const skip = details.seekOffset || 10;
      activePlayer.currentTime = Math.max((activePlayer.currentTime || 0) - skip, 0);
      lastAudioSampleTime = activePlayer.currentTime;
      updateMediaSessionPosition();
    });
  } catch (e) {
    console.warn("MediaSession action handler error:", e);
  }
}

function syncNativeMedia(title, artist, isPlaying, positionMs, durationMs, coverUrl) {
  if (state.mediaStopped && !state.isPlaying) return;
  if (window.AndroidBridge && typeof window.AndroidBridge.updateMedia === 'function') {
    try {
      const curTitle = title || state.currentTrack?.title || 'YM Liberty';
      const curArtist = artist || state.currentTrack?.artist || 'Музыка';
      if (!curTitle || curTitle === 'YM Liberty') {
        if (!state.currentTrack) return;
      }
      const playing = isPlaying !== undefined ? !!isPlaying : !!state.isPlaying;
      
      let p = positionMs !== undefined ? positionMs : (activePlayer.currentTime || 0) * 1000;
      let d = durationMs !== undefined ? durationMs : (activePlayer.duration || 0) * 1000;
      if (isNaN(p) || !isFinite(p) || p < 0) p = 0;
      if (isNaN(d) || !isFinite(d) || d < 0) d = 0;
      let posMs = Math.round(p);
      let durMs = Math.round(d);
      if (posMs > 2147483647) posMs = 2147483647;
      if (durMs > 2147483647) durMs = 2147483647;

      let cover = coverUrl || state.currentTrack?.cover || '';
      if (cover.includes('100x100')) cover = cover.replace('100x100', '400x400');
      if (cover.includes('%%')) cover = cover.replace('%%', '400x400');
      if (!cover.startsWith('http') && cover && cover !== PLACEHOLDER_COVER) cover = `https://${cover}`;

      const curTrackId = state.currentTrack?.id ? String(state.currentTrack.id) : '';
      let likeAction = '';
      if (curTrackId && state.token) {
        const liked = state.likedTrackIds ? state.likedTrackIds.has(curTrackId) : false;
        likeAction = `${liked ? 'unlike' : 'like'}:${curTrackId}`;
      }
      if (typeof window.AndroidBridge.updateMediaWithLike === 'function') {
        window.AndroidBridge.updateMediaWithLike(curTitle, curArtist, playing, posMs, durMs, cover, likeAction);
      } else {
        window.AndroidBridge.updateMedia(curTitle, curArtist, playing, posMs, durMs, cover);
      }
    } catch (e) {
      console.warn("AndroidBridge updateMedia error:", e);
    }
  }
}

window.handleMediaAction = function(action) {
  console.log("Native media action:", action);
  if (typeof action === 'string' && (action.startsWith('like:') || action.startsWith('unlike:'))) {
    const id = action.slice(action.indexOf(':') + 1);
    if (state.currentTrack && String(state.currentTrack.id) === id && dom.btnLike) {
      dom.btnLike.click();
    }
    return;
  }
  if (action === 'play_pause') {
    clearNoisyAutoResume();
    handlePlayToggle();
  } else if (action === 'play') {
    clearNoisyAutoResume();
    if (!state.isPlaying) handlePlayToggle();
  } else if (action === 'stop') {
    state.mediaStopped = true;
    playbackRequestId++;
    clearNoisyAutoResume();
    resetCrossfadeState();
    activePlayer.pause(); playerA.pause(); playerB.pause();
    state.isPlaying = false;
    updatePlayButtons();
    savePlaybackState(true);
  } else if (action === 'pause') {
    clearNoisyAutoResume();
    try {
      activePlayer.pause();
      playerA.pause();
      playerB.pause();
    } catch(e) {}
    state.isPlaying = false;
    updatePlayButtons();
  } else if (action === 'noisy') {
    autoPausedTrackId = state.isPlaying && state.currentTrack ? String(state.currentTrack.id) : null;
    if (!autoPausedTrackId) return;
    const position = Number(activePlayer.currentTime);
    if (Number.isFinite(position)) {
      try { savePlaybackState(true); } catch (_) {}
    }
    activePlayer.pause();
    playerA.pause();
    playerB.pause();
    state.isPlaying = false;
    updatePlayButtons();
  } else if (action === 'output_connected') {
    const resumeId = autoPausedTrackId;
    clearNoisyAutoResume();
    if (!resumeId || !state.currentTrack || String(state.currentTrack.id) !== resumeId) return;
    activePlayer.play().then(() => {
      if (!state.currentTrack || String(state.currentTrack.id) !== resumeId) {
        activePlayer.pause();
        return;
      }
      state.isPlaying = true;
      updatePlayButtons();
    }).catch((error) => console.warn('Headphone reconnect resume blocked:', error));
  } else if (action === 'next') {
    clearNoisyAutoResume();
    playNext();
  } else if (action === 'prev') {
    clearNoisyAutoResume();
    playPrev();
  }
};

window.handleMediaSeek = function(posMs) {
  console.log("Native media seek to:", posMs);
  const sec = posMs / 1000;
  if (activePlayer && activePlayer.duration && !isNaN(activePlayer.duration)) {
    activePlayer.currentTime = Math.min(Math.max(sec, 0), activePlayer.duration);
    // Re-base the listening-time sampler — see the MediaSession seekto handler.
    // Without this, one scrub from the notification credits the whole jump as
    // listening time on the next animation frame.
    lastAudioSampleTime = activePlayer.currentTime;
    const percent = (activePlayer.currentTime / activePlayer.duration) * 100;
    if (dom.progressSlider) {
      dom.progressSlider.value = percent;
      setSliderProgress(percent);
    }
    if (dom.miniProgress) {
      dom.miniProgress.style.width = `${percent}%`;
    }
    if (dom.timeCurrent) {
      dom.timeCurrent.textContent = formatTime(activePlayer.currentTime);
    }
    updateMediaSessionPosition();
    savePlaybackState();
  }
};

// Native back button (MainActivity.onBackPressed -> evaluateJavascript).
// Return true when the gesture was consumed by the UI.
window.handleAndroidBack = function() {
  try {
    const waveSheet = document.getElementById('wave-settings-sheet');
    if (waveSheet && !waveSheet.hidden) {
      waveSheet.hidden = true;
      return true;
    }
    const openSelect = document.querySelector('.ym-select.is-open');
    if (openSelect) {
      openSelect.classList.remove('is-open');
      openSelect.querySelector('.ym-select-menu')?.classList.add('hidden');
      return true;
    }
    // 1. A nested queue/lyrics surface closes before the full player.
    const queuePanel = document.getElementById('queue-panel');
    if (queuePanel && !queuePanel.classList.contains('hidden') && !queuePanel.classList.contains('is-closing')) {
      closeQueuePanel();
      return true;
    }
    if (state.lyricsOpen) {
      toggleLyrics(false);
      return true;
    }

    // 2. Playlist chooser is the topmost sheet and closes before its parent.
    const playlistChooser = document.getElementById('playlist-chooser');
    if (playlistChooser && playlistChooser.getAttribute('aria-hidden') !== 'true' && playlistChooser.style.display !== 'none' && playlistChooser.style.display !== '') {
      if (typeof closePlaylistChooser === 'function') closePlaylistChooser();
      else playlistChooser.style.display = 'none';
      return true;
    }

    // 3. Track action sheet.
    const actionSheet = document.getElementById('action-sheet');
    if (actionSheet && actionSheet.getAttribute('aria-hidden') !== 'true' && actionSheet.style.display !== 'none' && actionSheet.style.display !== '') {
      if (typeof closeActionSheet === 'function') closeActionSheet();
      else actionSheet.style.display = 'none';
      return true;
    }

    // The topmost dialog closes before its parent screen.
    const createModal = document.getElementById('create-playlist-modal');
    if (createModal && !createModal.classList.contains('hidden')) {
      closeCreatePlaylistModal();
      return true;
    }
    const bulkSheet = document.getElementById('bulk-download-sheet');
    if (bulkSheet && bulkSheet.getAttribute('aria-hidden') === 'false') {
      closeBulkDownloadSheet();
      return true;
    }
    const authModal = document.getElementById('auth-modal');
    if (authModal && !authModal.classList.contains('hidden')) {
      if (typeof clearAuthPoll === 'function') clearAuthPoll();
      authModal.classList.add('hidden');
      return true;
    }

    // 5. Full-screen player slides back down.
    const fullPlayer = document.getElementById('full-player');
    if (fullPlayer && !fullPlayer.classList.contains('translateY-100')) {
      fullPlayer.classList.add('translateY-100');
      return true;
    }

    // 6. Sub-views and primary tabs walk back within the app. The root tab
    //    consumes Back too, so Android never closes the app unexpectedly.
    const activeView = document.querySelector('.view.active');
    if (activeView && (state.viewHistory?.length || state.primaryTabHistory?.length)) {
      navigateBack();
      return true;
    }
    return true;
  } catch (e) {
    console.warn('handleAndroidBack error:', e);
    return false;
  }
};

function updateMediaSession(trackInfo) {
  if (trackInfo) {
    syncNativeMedia(trackInfo.title, trackInfo.artist, state.isPlaying, (activePlayer.currentTime || 0) * 1000, (activePlayer.duration || 0) * 1000, trackInfo.cover);
  }
  if (!('mediaSession' in navigator) || !trackInfo) return;
  try {
    let coverUrl = trackInfo.cover || PLACEHOLDER_COVER;
    if (coverUrl.includes('100x100')) coverUrl = coverUrl.replace('100x100', '400x400');
    if (!coverUrl.startsWith('http') && coverUrl !== PLACEHOLDER_COVER) coverUrl = `https://${coverUrl}`;

    navigator.mediaSession.metadata = new MediaMetadata({
      title: trackInfo.title || 'Unknown Title',
      artist: trackInfo.artist || 'Unknown Artist',
      album: 'YM Liberty',
      artwork: [
        { src: coverUrl, sizes: '96x96', type: 'image/png' },
        { src: coverUrl, sizes: '128x128', type: 'image/png' },
        { src: coverUrl, sizes: '192x192', type: 'image/png' },
        { src: coverUrl, sizes: '256x256', type: 'image/png' },
        { src: coverUrl, sizes: '384x384', type: 'image/png' },
        { src: coverUrl, sizes: '512x512', type: 'image/png' }
      ]
    });
    navigator.mediaSession.playbackState = state.isPlaying ? 'playing' : 'paused';
    updateMediaSessionPosition();
  } catch (e) {
    console.warn("MediaSession metadata error:", e);
  }
}

function updateMediaSessionPosition() {
  if (!('mediaSession' in navigator) || !('setPositionState' in navigator.mediaSession)) return;
  try {
    if (activePlayer && activePlayer.duration && !isNaN(activePlayer.duration) && activePlayer.duration > 0) {
      navigator.mediaSession.setPositionState({
        duration: activePlayer.duration,
        playbackRate: activePlayer.playbackRate || 1,
        position: Math.min(Math.max(activePlayer.currentTime || 0, 0), activePlayer.duration)
      });
    }
  } catch (e) {}
}

// --- State Persistence (Save & Restore last played track) ---
let lastSavedStateTime = 0;
let lastProgressSavedPos = 0;
let lastMediaSessionProgressUpdate = 0;

// Queue entries carry the raw Yandex track payload (`t.track`), which makes the
// serialised session balloon to hundreds of KB and get re-stringified every
// 1.5 s. Only the fields playback actually needs are persisted.
function slimQueueEntry(t) {
  if (!t) return t;
  // Two shapes reach this function. Queue entries are raw Yandex objects
  // (artists / coverUri / durationMs at the top level), but savePlaybackState
  // passes state.currentTrack, which updateTrackUI normalized into
  // {id, title, artist, cover, ...} with the raw payload nested under .track.
  // Reading only the plural fields silently wrote artists:'' and durationMs:0
  // for the currently-playing track, so every cold start restored a blank
  // artist line and a zero duration. Fall back through both shapes.
  const raw = (t.track && typeof t.track === 'object') ? t.track : null;
  const artistName = formatArtistName(t.artists)
    || (typeof t.artist === 'string' ? t.artist : '')
    || formatArtistName(raw?.artists)
    || (typeof raw?.artist === 'string' ? raw.artist : '');
  return {
    id: t.id,
    title: t.title,
    version: t.version || raw?.version || '',
    artists: artistName,
    durationMs: t.durationMs || raw?.durationMs || 0,
    coverUri: t.coverUri || t.cover || raw?.coverUri || raw?.cover || '',
    explicit: !!(t.explicit ?? raw?.explicit),
    isLiberty: !!(t.isLiberty ?? raw?.isLiberty),
    audioSource: t.audioSource || raw?.audioSource || 'yandex',
    albumId: getTrackAlbum(t)?.id || 0,
    artistId: getTrackArtistId(t),
    // Android-only: a downloaded track plays from a local file path, and
    // playTrack's offline gate reads rawTrack.offlineUrl. Stripping it here made
    // a restored "downloads" queue unplayable after a restart — the mini-player
    // showed the track, but pressing Play did nothing and said nothing, because
    // the stream re-resolution needs a token and the offline shortcut was gone.
    // A local path is not a secret and is meaningless off-device, so persisting
    // it is safe.
    ...(t.offlineUrl ? { offlineUrl: t.offlineUrl } : {}),
    ...(t.offlineFileName ? { offlineFileName: t.offlineFileName } : {}),
    ...(raw?.offlineUrl && !t.offlineUrl ? { offlineUrl: raw.offlineUrl } : {}),
    ...(raw?.offlineFileName && !t.offlineFileName ? { offlineFileName: raw.offlineFileName } : {})
  };
}

function savePlaybackState(force = false) {
  if (!state.currentTrack || !state.currentTrack.id) return;
  const now = Date.now();
  if (!force && now - lastSavedStateTime < 1500) return;
  lastSavedStateTime = now;

  try {
    const activeMood = localStorage.getItem('ym_active_vibe_mood') || (typeof getWaveStats === 'function' ? getWaveStats().mood : null);
    const dataToSave = {
      track: slimQueueEntry(state.currentTrack),
      currentTime: activePlayer ? (activePlayer.currentTime || 0) : 0,
      duration: activePlayer ? (activePlayer.duration || 0) : 0,
      queue: (state.queue || []).map(slimQueueEntry),
      queueIndex: state.queueIndex || 0,
      queueMode: state.queueMode || 'library',
      currentStation: state.currentStation || 'user:onyourwave',
      playbackContext: state.playbackContext || null,
      vibeMood: activeMood,
      // Persist batch attribution so feedback keeps working right after a restart.
      vibeBatchId: state.vibeBatchId || null,
      vibeBatchByTrack: state.vibeBatchByTrack || {},
      isShuffle: !!state.isShuffle,
      isRepeat: !!state.isRepeat,
      timestamp: now
    };
    localStorage.setItem('ym_last_session', JSON.stringify(dataToSave));
  } catch (e) {
    // QuotaExceededError used to fail silently, which killed session restore
    // with no diagnostic. Recover by dropping the queue payload.
    try {
      const fallback = {
        track: slimQueueEntry(state.currentTrack),
        currentTime: activePlayer ? (activePlayer.currentTime || 0) : 0,
        duration: activePlayer ? (activePlayer.duration || 0) : 0,
        queue: [],
        queueIndex: 0,
        // Keep the real mode and station. Forcing 'library' while playbackContext
        // still said "ИГРАЕТ ИЗ ВОЛНЫ" produced a self-contradictory session:
        // after restart the header claimed the Wave, Next had no queue to
        // advance through, and — because vibeBatchId was dropped — sendFeedback
        // bailed on its batch-id gate, so Rotor got no more feedback and the
        // station quietly stopped learning.
        queueMode: state.queueMode || 'library',
        currentStation: state.currentStation || 'user:onyourwave',
        playbackContext: state.playbackContext || null,
        vibeMood: localStorage.getItem('ym_active_vibe_mood') || null,
        // Small, and exactly what feedback attribution needs to survive.
        vibeBatchId: state.vibeBatchId || null,
        vibeBatchByTrack: state.vibeBatchByTrack || {},
        isShuffle: !!state.isShuffle,
        isRepeat: !!state.isRepeat,
        timestamp: Date.now()
      };
      localStorage.setItem('ym_last_session', JSON.stringify(fallback));
      console.warn('Session state exceeded storage quota; saved without queue.');
    } catch (e2) {
      console.warn('Could not persist playback state:', e2 && e2.message);
    }
  }
}

function restorePlaybackState() {
  try {
    const raw = localStorage.getItem('ym_last_session');
    if (!raw) return;
    const session = JSON.parse(raw);
    if (!session || !session.track || !session.track.id) return;

    state.queue = session.queue || [];
    state.queueIndex = session.queueIndex || 0;
    state.queueMode = session.queueMode || 'library';
    state.currentStation = session.currentStation || 'user:onyourwave';
    // Restore Rotor batch attribution so feedback is not silently dropped after
    // a restart (the gate in sendFeedback needs a batch id).
    state.vibeBatchId = session.vibeBatchId || null;
    // A blob saved by an older, uncapped build can arrive oversized. Trim it on
    // the way in so the quota fallback cannot fire on the very next save.
    const restoredAttr = session.vibeBatchByTrack || {};
    const attrKeys = Object.keys(restoredAttr);
    if (attrKeys.length > VIBE_BATCH_ATTRIBUTION_LIMIT) {
      state.vibeBatchByTrack = {};
      attrKeys.slice(attrKeys.length - VIBE_BATCH_ATTRIBUTION_LIMIT)
        .forEach(k => { state.vibeBatchByTrack[k] = restoredAttr[k]; });
    } else {
      state.vibeBatchByTrack = restoredAttr;
    }
    if (session.playbackContext) {
      state.playbackContext = session.playbackContext;
      updatePlaybackContextHeader(session.playbackContext.subtitle, session.playbackContext.title);
    }
    const savedMood = session.vibeMood || (session.playbackContext?.title?.includes('•') ? session.playbackContext.title.split('•')[1]?.trim() : null) || localStorage.getItem('ym_active_vibe_mood');
    if (savedMood && typeof syncVibeMoodUI === 'function') {
      syncVibeMoodUI(savedMood);
    }
    state.isShuffle = !!session.isShuffle;
    state.isRepeat = !!session.isRepeat;

    const btnShuffle = document.getElementById('btn-full-shuffle');
    const btnRepeat = document.getElementById('btn-full-repeat');
    if (btnShuffle) {
      if (state.isShuffle) btnShuffle.classList.add('active');
      else btnShuffle.classList.remove('active');
    }
    if (btnRepeat) {
      if (state.isRepeat) btnRepeat.classList.add('active');
      else btnRepeat.classList.remove('active');
    }

    state.isPlaying = false;
    const track = session.track;
    // session.track was slimmed by slimQueueEntry for storage, so it carries
    // coverUri/artists — not the cover/artist shape updateTrackUI expects. Pass
    // it through raw and updateTrackUI read `trackInfo.cover.includes(...)` on
    // undefined, throwing a TypeError that restorePlaybackState's try/catch
    // swallowed: the mini-player never reappeared and the saved position was
    // lost on every cold start. Rebuild the full shape here, mirroring
    // playQueueTrack.
    let restoredArtist = 'Unknown';
    if (typeof track.artists === 'string') {
      restoredArtist = track.artists;
    } else if (Array.isArray(track.artists)) {
      restoredArtist = track.artists.map(a => (a && a.name) || a).join(', ') || 'Unknown';
    } else if (typeof track.artist === 'string') {
      restoredArtist = track.artist;
    }
    let restoredCover = track.coverUri || track.cover || PLACEHOLDER_COVER;
    restoredCover = FckCatalog.image(restoredCover) || PLACEHOLDER_COVER;
    if (!restoredCover.startsWith('http') && restoredCover !== PLACEHOLDER_COVER) {
      restoredCover = `https://${restoredCover}`;
    }
    updateTrackUI({
      id: String(track.id),
      title: track.title,
      artist: restoredArtist,
      cover: restoredCover,
      explicit: !!track.explicit,
      isLiberty: !!track.isLiberty,
      artistId: track.artistId || null,
      track, audioSource: track.audioSource || (track.isLiberty ? 'FckCensorData' : 'yandex'),
    });
    updatePlayButtons();

    const savedTime = session.currentTime || 0;
    const duration = session.duration || 0;
    if (duration > 0 && dom.timeTotal) {
      dom.timeTotal.textContent = formatTime(duration);
    }
    if (dom.timeCurrent) {
      dom.timeCurrent.textContent = formatTime(savedTime);
    }
    if (dom.progressSlider && duration > 0) {
      dom.progressSlider.value = (savedTime / duration) * 100;
      setSliderProgress((savedTime / duration) * 100);
    }
    if (dom.miniProgress && duration > 0) {
      dom.miniProgress.style.width = `${(savedTime / duration) * 100}%`;
    }

    // Pre-stage stream URL into activePlayer without autoplaying
    const restoredTrack = state.currentTrack;
    const restoredStream = track.offlineUrl
      ? Promise.resolve({streamUrl:track.offlineUrl,isLiberty:track.isLiberty,audioSource:track.audioSource})
      : fetchTrackStream(track.id);
    restoredStream.then(data => {
      if (state.currentTrack !== restoredTrack) return;
      if (data && data.streamUrl) {
        applyResolvedAudioSource(track.id, data);
        activePlayer.src = data.streamUrl;
        activePlayer.currentTime = savedTime;
      }
    }).catch(() => {});

    setTimeout(preloadNextTrack, 1000);
  } catch (e) {
    console.warn("Could not restore playback session:", e);
  }
}

window.addEventListener('beforeunload', () => savePlaybackState(true));
window.addEventListener('pagehide', () => savePlaybackState(true));
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') savePlaybackState(true);
});

function syncPlayerLikeButton(isLiked) {
  if (!dom.btnLike) return;
  const heartIcon = dom.btnLike.querySelector('use');
  if (heartIcon) heartIcon.setAttribute('href', isLiked ? 'player-icons.svg#heart-fill' : 'player-icons.svg#heart');
  dom.btnLike.classList.toggle('is-liked', !!isLiked);
  dom.btnLike.setAttribute('aria-label', isLiked ? 'Убрать из коллекции' : 'Добавить в коллекцию');
}

function animatePlayerLikeFeedback() {
  if (!dom.btnLike) return;
  dom.btnLike.classList.remove('like-feedback');
  // Restart the small glyph animation when the user quickly toggles twice.
  void dom.btnLike.offsetWidth;
  dom.btnLike.classList.add('like-feedback');
}

function updateFullTitleMarquee() {
  const viewport = dom.fullTitle;
  const content = viewport?.querySelector('.player-title-marquee');
  if (!viewport || !content) return;
  viewport.classList.remove('marquee-active');
  viewport.style.removeProperty('--player-title-shift');
  const overflow = Math.ceil(content.getBoundingClientRect().width - viewport.clientWidth);
  if (overflow > 4) {
    viewport.style.setProperty('--player-title-shift', `${overflow}px`);
    viewport.classList.add('marquee-active');
  }
}

function updateTrackUI(trackInfo) {
  // Defensive: a caller that hands over a partially-shaped track (e.g. a slimmed
  // session entry with coverUri instead of cover) must degrade to the
  // placeholder, not throw. A throw here is caught far away by
  // restorePlaybackState's try/catch and silently kills the rest of the restore.
  if (!trackInfo || typeof trackInfo !== 'object') return;
  if (!trackInfo.cover) trackInfo.cover = PLACEHOLDER_COVER;
  state.currentTrack = trackInfo;
  const waveCardArt = document.getElementById('wave-card-art');
  if (waveCardArt) {
    waveCardArt.onerror = () => { waveCardArt.hidden = true; };
    waveCardArt.src = trackInfo.cover;
    waveCardArt.hidden = trackInfo.cover === PLACEHOLDER_COVER;
  }
  rememberHomeRecentTrack(trackInfo);

  const badgeHtml = renderTrackBadges(trackInfo);
  dom.miniTitle.innerHTML = `<span class="track-title-text">${escapeHtml(trackInfo.title)}</span>${badgeHtml}`;
  dom.miniArtist.textContent = trackInfo.artist;
  dom.miniCover.src = trackInfo.cover;
  
  dom.fullTitle.innerHTML = `<span class="player-title-marquee"><span class="track-title-text">${escapeHtml(trackInfo.title)}</span>${badgeHtml}</span>`;
  requestAnimationFrame(updateFullTitleMarquee);
  renderArtistLinks(dom.fullArtist,trackInfo,trackInfo.artist);
  
  if (trackInfo.cover.includes('1000x1000')) {
    dom.fullCover.src = trackInfo.cover;
    if (state.isPlaying) {
      dom.fullCover.classList.add('playing');
    } else {
      dom.fullCover.classList.remove('playing');
    }
  } else {
    dom.fullCover.src = trackInfo.cover.replace('100x100', '400x400');
  }
  
  // Instantly reset progress bar
  if (dom.progressSlider) {
    dom.progressSlider.value = 0;
    setSliderProgress(0);
  }
  if (dom.miniProgress) dom.miniProgress.style.width = '0%';
  if (dom.timeCurrent) dom.timeCurrent.textContent = "0:00";
  if (dom.timeTotal) dom.timeTotal.textContent = "0:00";
  
  syncDynamicBackground();
  
  // The legacy .blob layers are permanently hidden (app.css: display:none
  // !important) — the canvas aura replaced them. Setting backgroundImage on two
  // invisible nodes on every track change was pure dead work.

  // Dynamic Full Player Colorful Cover Backdrop
  const fullPlayerBg = document.getElementById('full-player-bg');
  if (fullPlayerBg && trackInfo.cover) {
    let coverHigh = trackInfo.cover;
    if (coverHigh.includes('%%')) coverHigh = coverHigh.replace('%%', '400x400');
    if (coverHigh.includes('100x100')) coverHigh = coverHigh.replace('100x100', '400x400');
    if (!coverHigh.startsWith('http') && coverHigh && coverHigh !== PLACEHOLDER_COVER) {
      coverHigh = `https://${coverHigh}`;
    }
    fullPlayerBg.style.backgroundImage = `url("${coverHigh}")`;
  }

  if (typeof updateVibeAmbientAura === 'function') {
    updateVibeAmbientAura(trackInfo.cover);
  }

  dom.miniPlayer.classList.remove('hidden');
  
  // Update like button
  const isLiked = state.likedTrackIds && state.likedTrackIds.has(String(trackInfo.id));
  syncPlayerLikeButton(isLiked);

  // Update MediaSession notification & save state
  updateMediaSession(trackInfo);
  updatePlaybackContextHeader();
  savePlaybackState();

  // Fetch this track's lyrics and decide whether the button may be shown.
  // Fire-and-forget: a slow or missing response must never delay the UI.
  if (typeof loadLyricsForCurrentTrack === 'function') loadLyricsForCurrentTrack();
  if (queuePanel && !queuePanel.classList.contains('hidden')) renderQueuePanel();
}

// Like Button Logic
dom.btnLike = document.getElementById('btn-like');
if (dom.btnLike) {
  dom.btnLike.addEventListener('animationend', (event) => {
    if (event.target?.classList?.contains('player-glyph')) dom.btnLike.classList.remove('like-feedback');
  });
  dom.btnLike.addEventListener('click', async (e) => {
    e.stopPropagation();
    if (!state.currentTrack || !state.currentTrack.id || !state.token) return;
    
    const trackId = String(state.currentTrack.id);
    const isLiked = state.likedTrackIds ? state.likedTrackIds.has(trackId) : false;
    const action = isLiked ? 'unlike' : 'like';
    const previousTracks = [...state.tracks];
    dom.btnLike.disabled = true;
    animatePlayerLikeFeedback();
    
    // Optimistic UI update
    if (isLiked) {
      state.likedTrackIds.delete(trackId);
      syncPlayerLikeButton(false);
      state.tracks = state.tracks.filter(t => String(t.id) !== trackId);
      renderTracks();
    } else {
      state.likedTrackIds.add(trackId);
      syncPlayerLikeButton(true);
      // inject to library
      state.tracks.unshift({
        id: trackId,
        title: state.currentTrack.title,
        artists: state.currentTrack.artist,
        coverUri: state.currentTrack.cover || PLACEHOLDER_COVER,
        explicit: state.currentTrack.explicit,
        isLiberty: state.currentTrack.isLiberty,
        artistId: state.currentTrack.artistId,
        track: state.currentTrack.track || state.currentTrack
      });
      renderTracks();
    }
    syncNativeMedia();
    
    try {
      const res = await YandexClient.like(trackId, action, state.token);
      if (res && res.success === false) {
        throw new Error('Like rejected by API');
      }
    } catch (e) {
      console.error('Like failed', e);
      // Revert on failure
      if (isLiked) {
        state.likedTrackIds.add(trackId);
        syncPlayerLikeButton(true);
      } else {
        state.likedTrackIds.delete(trackId);
        syncPlayerLikeButton(false);
      }
      state.tracks = previousTracks;
      renderTracks();
      showToast('Не удалось изменить коллекцию. Попробуйте ещё раз.');
    } finally {
      dom.btnLike.disabled = false;
    }
  });
}

// True only when the plain Wave station owns the player. Must stay in step
// with the guard in startVibe(): that function decides whether a click toggles
// playback or starts a fresh session, and the icon has to promise the same
// thing. A track from a library/album/playlist must not paint the Wave button
// as "now playing".
function isPlainVibePlaying() {
  return state.queueMode === 'vibe'
    && (!state.currentStation || state.currentStation === 'user:onyourwave')
    && state.queue.length > 0
    && state.queueIndex < state.queue.length;
}

function updatePlayButtons() {
    const icon = state.isPlaying ? 'pause' : 'play';
    dom.fullPlayer?.classList.toggle('is-playing', !!state.isPlaying);
    dom.fullPlayer?.classList.toggle('is-paused', !state.isPlaying);
    dom.miniPlayer?.classList.toggle('is-playing', !!state.isPlaying);
    dom.miniPlayer?.classList.toggle('is-paused', !state.isPlaying);
    if (state.isPlaying) startAuraLoop();
    dom.miniBtnPlay.innerHTML = playerIconSvg(icon);
    dom.miniBtnPlay.setAttribute('aria-label', state.isPlaying ? 'Пауза' : 'Продолжить');
    dom.fullBtnPlay.innerHTML = playerIconSvg(icon);
    dom.fullBtnPlay.setAttribute('aria-label', state.isPlaying ? 'Пауза' : 'Воспроизвести');
    const wavePlaying = state.isPlaying && isPlainVibePlaying();
    dom.vibePlayBtn.innerHTML = playerIconSvg(wavePlaying ? 'pause' : 'play');
    dom.vibePlayBtn.setAttribute('aria-label', wavePlaying ? 'Приостановить Мою Волну' : 'Запустить Мою Волну');
    const waveCard = document.getElementById('wave-card');
    if (waveCard) {
      waveCard.classList.toggle('is-playing', wavePlaying);
      waveCard.classList.toggle('is-paused', !wavePlaying);
    }

    // Dynamic 3D Cover Pop / Recede on Play/Pause
    if (dom.fullCover) {
      if (state.isPlaying) {
        dom.fullCover.classList.add('playing');
      } else {
        dom.fullCover.classList.remove('playing');
      }
    }
  }

// Audio Events for Both Dual Players
function bindAudioPlayerEvents(player) {
  player.addEventListener('play', (e) => {
    if (e.target !== activePlayer) return;
    state.mediaStopped = false;
    state.isPlaying = true;
      if (window.AndroidBridge && typeof window.AndroidBridge.requestNotificationPermission === 'function') {
        window.AndroidBridge.requestNotificationPermission();
      }
      lastAudioSampleTime = activePlayer.currentTime || 0;
    lastAudioCurrentTrackId = state.currentTrack?.id || 'current';
    updatePlayButtons();
    updateProgress();
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'playing';
    savePlaybackState(true);
    syncNativeMedia(state.currentTrack?.title, state.currentTrack?.artist, true, (activePlayer.currentTime || 0) * 1000, (activePlayer.duration || 0) * 1000, state.currentTrack?.cover);
    if (typeof applyEqualizerSettings === 'function') applyEqualizerSettings();
  });
  player.addEventListener('pause', (e) => {
    if (e.target !== activePlayer) return;
    if (typeof recordListeningProgress === 'function') recordListeningProgress();
    lastAudioSampleTime = null;
    state.isPlaying = false;
    updatePlayButtons();
    updateProgress();
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'paused';
    savePlaybackState(true);
    syncNativeMedia(state.currentTrack?.title, state.currentTrack?.artist, false, (activePlayer.currentTime || 0) * 1000, (activePlayer.duration || 0) * 1000, state.currentTrack?.cover);
    if (typeof scheduleAccountStatsSync === 'function') scheduleAccountStatsSync();
  });
  player.addEventListener('timeupdate', (e) => {
    if (e.target !== activePlayer) return;
    if (typeof recordListeningProgress === 'function') recordListeningProgress();
    checkAndTriggerCrossfade();
    updateProgress();
    const now = Date.now();
    if (now - lastMediaSessionProgressUpdate >= 1000) {
      lastMediaSessionProgressUpdate = now;
      updateMediaSessionPosition();
    }
  });
  player.addEventListener('durationchange', (e) => {
    if (e.target !== activePlayer) return;
    updateProgress();
    syncNativeMedia(state.currentTrack?.title, state.currentTrack?.artist, state.isPlaying, (activePlayer.currentTime || 0) * 1000, (activePlayer.duration || 0) * 1000, state.currentTrack?.cover);
  });
  player.addEventListener('ended', (e) => {
    if (e.target !== activePlayer) return;
    if (isCrossfading) {
      if (activeCrossfade && activeCrossfade.outgoingPlayer === e.target) {
        finishCrossfade(activeCrossfade.outgoingPlayer, activeCrossfade.incomingPlayer, activeCrossfade.nextTrackInfo);
      }
      return;
    }
    const dur = activePlayer.duration || activePlayer.currentTime;
    if (dur && lastAudioSampleTime !== null && dur > lastAudioSampleTime) {
      const rem = dur - lastAudioSampleTime;
      if (rem > 0 && rem < 900 && typeof accumulateListeningSeconds === 'function') {
        accumulateListeningSeconds(rem);
      }
    }
    lastAudioSampleTime = null;
    lastAudioCurrentTrackId = null;

    if (typeof recordTrackFinished === 'function') recordTrackFinished();
    if (state.queueMode === 'vibe') {
      const durSec = Math.floor(activePlayer.duration || activePlayer.currentTime || 180);
      sendFeedback('trackFinished', state.queue[state.queueIndex]?.id, durSec, Math.floor(activePlayer.duration || durSec));
    }
    state.isPlaying = false;
    updatePlayButtons();
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'none';
    syncNativeMedia(state.currentTrack?.title, state.currentTrack?.artist, false, 0, 0, state.currentTrack?.cover);
    playNext(false);
  });

  // Mid-playback failure recovery. Yandex stream URLs are signed and expire, and
  // a connection can also drop for ordinary network reasons. Without an 'error'
  // listener the element just went quiet: the button stayed on pause, no toast,
  // no retry — from the user's side the player had stopped working. Re-resolve
  // the stream once (forcing a fresh signed URL), and if that fails too, say so
  // and move on rather than sitting dead.
  player.addEventListener('error', () => {
    if (player !== activePlayer) return;
    if (isCrossfading) return;
    const track = state.currentTrack;
    if (!track || !track.id) return;
    // A downloaded track plays from local storage; a fresh network URL would not
    // help there, so report instead of retrying.
    if (track.offlineUrl || track.track?.offlineUrl) {
      state.isPlaying = false;
      updatePlayButtons();
      showToast('Не удалось воспроизвести загруженный трек', 'bi-exclamation-circle', 'error');
      return;
    }

    const alreadyRetried = streamRetryForTrackId === String(track.id);
    streamRetryForTrackId = String(track.id);

    if (alreadyRetried) {
      state.isPlaying = false;
      updatePlayButtons();
      showToast('Не удалось воспроизвести трек', 'bi-exclamation-circle', 'error');
      // Keep the failed track selected so the user can retry after restoring connectivity.
      return;
    }

    (async () => {
      try {
        const pos = player.currentTime || 0;
        const data = await fetchTrackStream(String(track.id), true);
        if (state.currentTrack !== track || player !== activePlayer) return;
        if (!data || !data.streamUrl) throw new Error('no stream url');
        player.src = data.streamUrl;
        player.currentTime = pos;
        await player.play();
        state.isPlaying = true;
        updatePlayButtons();
      } catch (e) {
        state.isPlaying = false;
        updatePlayButtons();
        showToast('Не удалось воспроизвести трек', 'bi-exclamation-circle', 'error');

      }
    })();
  });
}

// Track we already retried once, so a persistently broken track cannot loop
// between error -> retry -> error forever.
let streamRetryForTrackId = null;

bindAudioPlayerEvents(playerA);
bindAudioPlayerEvents(playerB);

// Format time utility
function formatTime(seconds) {
  if (isNaN(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

// The fullscreen slider is a bare <input type=range> with
// -webkit-appearance:none, which strips Blink's built-in played-segment fill.
// The CSS paints that fill from a --progress custom property instead, so every
// writer of slider.value has to publish the percentage here too — otherwise
// the thumb moves but the track behind it stays flat.
function setSliderProgress(percent) {
  if (!dom.progressSlider) return;
  const p = Number(percent);
  const clamped = Number.isFinite(p) ? Math.min(100, Math.max(0, p)) : 0;
  dom.progressSlider.style.setProperty('--progress', clamped + '%');
}

function updateProgress() {
  if (activePlayer && activePlayer.duration && !isNaN(activePlayer.duration)) {
    const current = activePlayer.currentTime || 0;
    const duration = activePlayer.duration;
    const percent = (current / duration) * 100;

    if (dom.progressSlider && !state.isDraggingSlider) {
      dom.progressSlider.value = percent;
      setSliderProgress(percent);
    }
    if (dom.miniProgress) {
      dom.miniProgress.style.width = `${percent}%`;
    }
    if (dom.timeCurrent) {
      dom.timeCurrent.textContent = formatTime(current);
    }
    if (dom.timeTotal && dom.timeTotal.textContent === "0:00") {
      dom.timeTotal.textContent = formatTime(duration);
    }
    // No-ops unless the lyrics panel is open, so the rAF cost is one branch.
    if (typeof updateLyricsHighlight === 'function') updateLyricsHighlight();

    // savePlaybackState() throttles itself to 1.5 s, but calling it from the
    // animation loop still ran a full JSON.stringify many times per second.
    // Persist the position once every 5 s instead — that is plenty for session
    // restore, and the unload/visibility handlers still force an immediate save.
    if (typeof savePlaybackState === 'function' && current - lastProgressSavedPos >= 5) {
      lastProgressSavedPos = current;
      savePlaybackState();
    }
  }
}

// Seeking logic
if (dom.progressSlider) {
  dom.progressSlider.addEventListener('input', (e) => {
    state.isDraggingSlider = true;
    // Follow the thumb while scrubbing: updateProgress deliberately skips the
    // slider during a drag, so without this the fill would freeze mid-gesture.
    setSliderProgress(e.target.value);
    const duration = activePlayer?.duration;
    if (duration && !isNaN(duration)) {
      dom.timeCurrent.textContent = formatTime((e.target.value / 100) * duration);
    }
  });
  
  dom.progressSlider.addEventListener('change', (e) => {
    state.isDraggingSlider = false;
    const duration = activePlayer?.duration;
    if (duration && !isNaN(duration)) {
      activePlayer.currentTime = (e.target.value / 100) * duration;
      lastAudioSampleTime = activePlayer.currentTime;
      syncNativeMedia(state.currentTrack?.title, state.currentTrack?.artist, state.isPlaying, (activePlayer.currentTime || 0) * 1000, duration * 1000, state.currentTrack?.cover);
    }
  });
}

// Vibe Logic & Playback Memory
const VIBE_HISTORY_KEY = 'ym_vibe_history';
function loadVibeHistory() {
  try {
    const raw = localStorage.getItem(VIBE_HISTORY_KEY);
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) return new Set(arr.map(String));
    }
  } catch (e) {}
  return new Set();
}

function saveVibeHistory() {
  try {
    const arr = Array.from(state.vibeHistory || []).slice(-1000);
    localStorage.setItem(VIBE_HISTORY_KEY, JSON.stringify(arr));
  } catch (e) {}
}

state.vibeHistory = loadVibeHistory();

// --- Anti-loop deduplication engine ---
// Rotor is free to recommend a track we already played. We keep a persisted,
// ordered history and never enqueue anything that is in it, unless the whole
// candidate batch is already known — then we fall back to the least-recently
// played candidates so playback never stalls.
const VIBE_DEDUP_LIMIT = 1000; // how many history ids we consider "recent enough" to avoid

function vibeHistoryAdd(trackId) {
  if (!trackId) return;
  state.vibeHistory = state.vibeHistory || new Set();
  const id = String(trackId);
  // Re-insert at the tail so the ordering reflects "most recently played".
  state.vibeHistory.delete(id);
  state.vibeHistory.add(id);
  while (state.vibeHistory.size > VIBE_DEDUP_LIMIT) {
    const iter = state.vibeHistory.values();
    state.vibeHistory.delete(iter.next().value);
  }
  if (typeof saveVibeHistory === 'function') saveVibeHistory();
}

function vibeIsKnown(trackId) {
  return !!(state.vibeHistory && state.vibeHistory.has(String(trackId)));
}

/**
 * Filter a freshly fetched Rotor batch against everything we must not repeat.
 * @param {Array} candidates raw normalised tracks from YandexClient.getVibe
 * @param {Set<string>} extraIds additional ids to exclude (e.g. current queue)
 * @param {number} lookback how many trailing history entries count as "too recent"
 */
function dedupeVibeBatch(candidates, extraIds, lookback = VIBE_DEDUP_LIMIT) {
  const list = Array.isArray(candidates) ? candidates.filter(t => t && t.id) : [];
  if (list.length === 0) return [];

  const historyArr = Array.from(state.vibeHistory || []);
  const recent = new Set(historyArr.slice(-Math.max(lookback, 1)).map(String));
  const blocked = new Set(recent);
  if (extraIds) extraIds.forEach(id => blocked.add(String(id)));

  let fresh = list.filter(t => !blocked.has(String(t.id)));
  if (fresh.length > 0) return fresh;

  // Everything is a repeat. Relax in stages so playback keeps going, but always
  // prefer the candidates we have not heard for the longest time (they are at
  // the head of the history array, so a plain order-preserving filter scores best).
  const older = new Set(historyArr.slice(0, Math.max(0, historyArr.length - lookback)).map(String));
  fresh = list.filter(t => !older.has(String(t.id)));
  if (fresh.length > 0) return fresh;

  // Absolute last resort: only avoid the track that is playing right now.
  return list;
}

// Cap on the track->batch attribution map. Insertion order in a JS object is
// stable for string keys, so evicting from the front drops the oldest
// attributions — exactly the ones that can no longer matter, because Rotor
// feedback for a track only fires while it is in the queue or just played.
const VIBE_BATCH_ATTRIBUTION_LIMIT = 1000;

function rememberVibeBatch(tracks, batchId) {
  if (!batchId) return;
  state.vibeBatchId = batchId;
  state.vibeBatchByTrack = state.vibeBatchByTrack || {};
  (tracks || []).forEach(t => {
    if (t && t.id) state.vibeBatchByTrack[String(t.id)] = batchId;
  });

  // This map is persisted into ym_last_session and read straight back on
  // restore, so without a cap it grew by one entry per recommended track
  // forever — across every restart — until the session blob tripped the
  // QuotaExceeded fallback and silently dropped the queue. Bound it the same way
  // vibeHistory is bounded.
  const keys = Object.keys(state.vibeBatchByTrack);
  const excess = keys.length - VIBE_BATCH_ATTRIBUTION_LIMIT;
  for (let i = 0; i < excess; i++) {
    delete state.vibeBatchByTrack[keys[i]];
  }
}

function vibeBatchForTrack(trackId) {
  const byTrack = state.vibeBatchByTrack || {};
  if (trackId && byTrack[String(trackId)]) return byTrack[String(trackId)];
  return state.vibeBatchId || null;
}

// Cold-start guard for Rotor: a fresh `user:onyourwave` station returns an
// empty sequence until playback feedback has warmed it up. Apply the saved
// mood first (so this fetch never races reapplySavedVibeMood), retry with
// relaxed settings, and as a last resort seed the wave from the user's own
// collection. Returns the raw getVibe payload plus the resolved `station`.
async function resolveVibeBatch(station) {
  const isEmpty = d => !d || (!d.shadowbanned && (!d.tracks || !d.tracks.length));
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

  if (state.token && YandexClient && YandexClient.setVibeSettings) {
    const savedMood = localStorage.getItem('ym_active_vibe_mood');
    const chip = savedMood
      ? Array.from(document.querySelectorAll('.vibe-chip')).find(c => c.textContent.trim() === savedMood)
      : null;
    const moodKey = (chip && chip.getAttribute('data-mood')) || 'all';
    const settings = VIBE_MOOD_SETTINGS_MAP[moodKey] || { moodEnergy: 'all', diversity: 'default' };
    try {
      await YandexClient.setVibeSettings(settings.moodEnergy, settings.diversity, state.token);
    } catch (e) {
      console.warn('Could not pre-apply vibe mood:', e);
    }
  }

  let data = await YandexClient.getVibe(state.token, null, station);

  if (isEmpty(data)) {
    // A narrow saved mood is the usual reason for an empty cold batch —
    // relax Rotor and retry.
    await wait(400);
    try {
      await YandexClient.setVibeSettings('all', 'default', state.token);
    } catch (e) {
      console.warn('Could not relax vibe settings:', e);
    }
    data = await YandexClient.getVibe(state.token, null, station);
  }

  if (isEmpty(data)) {
    // Rotor may still be warming up after the first feedback-less fetch.
    await wait(800);
    data = await YandexClient.getVibe(state.token, null, station);
  }

  if (isEmpty(data)) {
    // Seed from the user's own collection: a track: station works even when
    // onyourwave has no history yet, and its playback warms Rotor up.
    const seed = (state.tracks || []).find(t => t && t.id);
    if (seed) {
      const seedId = String(seed.id);
      const seedStation = 'track:' + seedId;
      try {
        const seeded = await YandexClient.getVibe(state.token, seedId, seedStation);
        if (seeded && seeded.tracks && seeded.tracks.length > 0) {
          showToast('Волна разогревается — начинаю с вашего трека', 'bi-broadcast');
          return { ...seeded, station: seedStation };
        }
      } catch (e) {
        console.warn('Vibe cold-start seed failed:', e);
      }
    }
  }

  // Pass through getVibe's exact shape — startVibe consumes its own client's
  // normalized tracks, so no re-mapping here.
  return { ...(data || { tracks: [], shadowbanned: false }), station };
}

async function startVibe(forceRestart = false) {
  // Without a token Rotor answers every request with 400, and the cold-start
  // guard retries several times before surfacing a generic error. Ask for auth
  // instead: one modal, zero wasted requests.
  if (!state.token) {
    dom.authModal.classList.remove('hidden');
    showToast('Войдите, чтобы запустить Волну', 'bi-person-lock');
    return;
  }
  if (!forceRestart && state.queueMode === 'vibe' && (!state.currentStation || state.currentStation === 'user:onyourwave') && state.queue.length > 0 && state.queueIndex < state.queue.length && activePlayer.getAttribute('src')) {
    // If already in standard Vibe mode, just toggle play/pause
    if (state.isPlaying) return activePlayer.pause();
    return activePlayer.play();
  }
  if (forceRestart) {
    resetCrossfadeState();
    if (typeof YandexClient !== 'undefined' && YandexClient.resetWaveSession) {
      YandexClient.resetWaveSession();
    }
  }
  
  // Otherwise, stop current track and start a fresh Vibe session
  activePlayer.pause();
  const startingPlaybackRequest = playbackRequestId;
  state.currentStation = 'user:onyourwave';
  updatePlaybackContextHeader('ИГРАЕТ ИЗ ВОЛНЫ', 'Моя Волна');
  dom.vibePlayBtn.innerHTML = uiIconSvg('refresh', 'ui-glyph vibe-loading-glyph');
  
  try {
    let data = await resolveVibeBatch(state.currentStation || 'user:onyourwave');
    if (startingPlaybackRequest !== playbackRequestId) return;
    // A track-seeded wave arrives on a different station — reflect it in the UI.
    if (data.station && data.station !== state.currentStation) {
      state.currentStation = data.station;
      const seedId = data.station.split(':')[1];
      const seedTrack = (state.tracks || []).find(t => t && String(t.id) === seedId);
      updatePlaybackContextHeader('ВОЛНА ПО ТРЕКУ', seedTrack?.title || 'Моя Волна');
    }

    if (data.shadowbanned) {
      showToast('Яндекс ограничил аккаунт. Попробуйте сменить станцию', 'bi-exclamation-triangle');
      dom.vibePlayBtn.innerHTML = playerIconSvg('play');
      return;
    }
    
    let tracks = data.tracks || [];
    // Avoid everything already played. Falls back gracefully inside the helper.
    let freshTracks = dedupeVibeBatch(tracks, null, VIBE_DEDUP_LIMIT);
    
    if (freshTracks.length > 0) {
      state.queueMode = 'vibe';
      rememberVibeBatch(freshTracks, data.batchId);
      state.queue = freshTracks;
      state.queueIndex = 0;
      
      const firstTrack = state.queue[0];
      sendFeedback('radioStarted', firstTrack.id, 0);
      playQueueTrack(firstTrack);

      // Pre-fill queue with next tracks in background
      setTimeout(() => {
        fetchMoreVibeTracks().catch(() => {});
      }, 1200);
    } else {
      // Rotor returned nothing usable (empty batch or shadowban without a hint).
      // Never leave the button stuck on the spinner.
      showToast('Волна не вернула треки. Попробуйте ещё раз', 'bi-exclamation-circle');
      dom.vibePlayBtn.innerHTML = playerIconSvg('play');
    }
  } catch (e) {
    console.error("Vibe start error", e);
    showToast('Ошибка загрузки Волны', 'bi-exclamation-circle');
    dom.vibePlayBtn.innerHTML = playerIconSvg('play');
  }
}

async function fetchMoreVibeTracks() {
  if (state.isFetchingVibe) return;
  state.isFetchingVibe = true;
  // Captured before the awaits: if the user switches the mood while this
  // refill is in flight, state.moodRequestSeq moves on and every track below
  // belongs to the previous mood. Appending them would undo the switch.
  const requestSeq = state.moodRequestSeq;
  try {
    const station = state.currentStation || 'user:onyourwave';
    // Use the track that actually played/is playing (registered with Rotor feedback)
    const currentTr = state.currentTrack || state.queue[state.queueIndex];
    const trackForQueue = currentTr ? currentTr.id : null;
    let data = await YandexClient.getVibe(state.token, trackForQueue, station);
    if (requestSeq !== state.moodRequestSeq || state.queueMode !== 'vibe' || state.currentStation !== station) return;

    const existingIds = new Set(state.queue.map(t => String(t.id)));
    let freshTracks = dedupeVibeBatch(data && data.tracks, existingIds);

    // If Rotor returned duplicates, request fresh recommendation batch without queue
    if (freshTracks.length === 0) {
      data = await YandexClient.getVibe(state.token, null, station);
      if (requestSeq !== state.moodRequestSeq || state.queueMode !== 'vibe' || state.currentStation !== station) return;
      freshTracks = dedupeVibeBatch(data && data.tracks, existingIds);
    }

    // If still empty, ask with a seeded queue anchored on an older track
    if (freshTracks.length === 0) {
      const anchor = state.queue[Math.max(0, state.queueIndex - 5)];
      data = await YandexClient.getVibe(state.token, anchor ? anchor.id : null, station);
      if (requestSeq !== state.moodRequestSeq || state.queueMode !== 'vibe' || state.currentStation !== station) return;
      freshTracks = dedupeVibeBatch(data && data.tracks, existingIds);
    }

    if (freshTracks.length > 0) {
      rememberVibeBatch(freshTracks, data && data.batchId);
      state.queue = state.queue.concat(freshTracks);
      // Prune played tracks far in the past to avoid unbounded queue growth.
      // History (persisted, 1000 entries) is what actually prevents repeats,
      // so dropping old queue entries here is now safe.
      if (state.queueIndex > 25) {
        const dropCount = state.queueIndex - 10;
        state.queue.splice(0, dropCount);
        state.queueIndex -= dropCount;
      }
    }
  } catch(e) {
    console.error("Failed to fetch more vibe tracks", e);
  } finally {
    state.isFetchingVibe = false;
  }
}

async function startTrackVibe(seedTrack) {
  if (!seedTrack) return;
  const rawTrack = seedTrack.track || seedTrack;
  const trackId = String(rawTrack.id || seedTrack.id || '');
  const trackTitle = rawTrack.title || seedTrack.title || 'Трек';
  let artistName = '';
  if (typeof seedTrack.artists === 'string') {
    artistName = seedTrack.artists;
  } else if (Array.isArray(seedTrack.artists)) {
    artistName = seedTrack.artists.map(a => a.name || a).join(', ');
  } else if (rawTrack.artists) {
    artistName = rawTrack.artists.map(a => a.name || a).join(', ');
  }

  // When the seed is the track that is playing right now, playback must keep
  // running: pausing for the network round-trip and then playQueueTrack()
  // restarted it from 0:00, which is exactly what "Волна по треку" used to do
  // to the user's current position. Build the new queue underneath the live
  // audio instead and let the natural 'ended' handler advance into it.
  const seedIsLive = state.isPlaying && state.currentTrack
    && String(state.currentTrack.id) === trackId;

  if (!seedIsLive) {
    activePlayer.pause();
  }
  state.queueMode = 'vibe';
  state.currentStation = 'track:' + trackId;
  updatePlaybackContextHeader('ВОЛНА ПО ТРЕКУ', trackTitle);
  showToast(`Запущена Волна по треку: ${trackTitle}`);

  try {
    const data = await YandexClient.getVibe(state.token, null, state.currentStation);
    if (data.shadowbanned) {
      showToast('Яндекс вернул пустую Волну');
    }

    state.vibeBatchByTrack = {};
    rememberVibeBatch([{ id: trackId }], data.batchId);

    let coverUrl = seedTrack.coverUri || rawTrack.coverUri || '';
    coverUrl = FckCatalog.image(coverUrl) || PLACEHOLDER_COVER;
    if (!coverUrl) coverUrl = PLACEHOLDER_COVER;

    const isExplicit = Boolean(seedTrack.explicit || rawTrack.explicit || rawTrack.contentWarning === 'explicit');
    const isLiberty = Boolean(seedTrack.isLiberty || rawTrack.isLiberty);

    // Reuse the live track object so the player keeps its identity (cover,
    // raw API object) while the queue is rebuilt around it.
    const initialTrack = seedIsLive ? state.currentTrack : {
      id: trackId,
      title: trackTitle,
      artists: artistName,
      coverUri: coverUrl,
      explicit: isExplicit,
      isLiberty: isLiberty,
      track: rawTrack
    };

    // The seed track is intentionally first, so exclude it before deduping.
    const excluded = new Set([String(trackId)]);
    let waveTracks = dedupeVibeBatch(data.tracks, excluded, 100);
    rememberVibeBatch(waveTracks, data.batchId);
    state.queue = [initialTrack, ...waveTracks];
    state.queueIndex = 0;

    if (seedIsLive) {
      // Don't re-announce a session/track that Rotor already knows is playing;
      // just make sure the first real Wave track is ready to take over.
      updatePlayButtons();
      if (typeof preloadNextTrack === 'function') preloadNextTrack();
    } else {
      sendFeedback('radioStarted', trackId, 0);
      playQueueTrack(initialTrack);
    }
  } catch (err) {
    console.error('Error starting track wave:', err);
    showToast('Ошибка запуска Волны по треку');
    state.queue = [seedTrack];
    state.queueIndex = 0;
    if (!seedIsLive) playQueueTrack(seedTrack);
  }
}

// UI Play Toggles
function handlePlayToggle(e) {
  if (e && e.stopPropagation) e.stopPropagation();
  if (!state.currentTrack) return;
  clearNoisyAutoResume();
  if (state.isPlaying) {
    activePlayer.pause();
  } else {
    if (!activePlayer.getAttribute('src') || activePlayer.error) {
      playQueueTrack(state.currentTrack.track || state.currentTrack);
      return;
    }
    activePlayer.play().catch(error => { if (error.name === 'AbortError') return; state.isPlaying = false; updatePlayButtons(); showToast('Не удалось начать воспроизведение. Попробуйте ещё раз.'); });
  }
}

dom.miniBtnPlay.addEventListener('click', handlePlayToggle);
dom.fullBtnPlay.addEventListener('click', handlePlayToggle);
dom.vibePlayBtn.addEventListener('click', startVibe);
const vibeTitleAction = document.querySelector('.vibe-title');
if (vibeTitleAction) {
  vibeTitleAction.setAttribute('role', 'button');
  vibeTitleAction.setAttribute('tabindex', '0');
  vibeTitleAction.setAttribute('aria-label', 'Запустить Мою Волну');
  vibeTitleAction.addEventListener('click', () => dom.vibePlayBtn.click());
  vibeTitleAction.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      dom.vibePlayBtn.click();
    }
  });
}

if (dom.miniBtnNext) dom.miniBtnNext.addEventListener('click', (e) => { e.stopPropagation(); playNext(); });

const btnFullNext = document.getElementById('btn-full-next');
const btnFullPrev = document.getElementById('btn-full-prev');
if (btnFullNext) btnFullNext.addEventListener('click', playNext);
if (btnFullPrev) btnFullPrev.addEventListener('click', playPrev);

const btnShuffle = document.getElementById('btn-full-shuffle');
const btnRepeat = document.getElementById('btn-full-repeat');
if (btnShuffle) btnShuffle.addEventListener('click', () => {
  state.isShuffle = !state.isShuffle;
  if (state.isShuffle) {
    btnShuffle.classList.add('active');
  } else {
    btnShuffle.classList.remove('active');
  }
  state.nextShuffleIndex = null;
  preloadNextTrack();
});
if (btnRepeat) btnRepeat.addEventListener('click', () => {
  state.isRepeat = !state.isRepeat;
  if (state.isRepeat) {
    btnRepeat.classList.add('active');
  } else {
    btnRepeat.classList.remove('active');
  }
  preloadNextTrack();
});

// Search
const searchInput = document.getElementById('search-input');
const searchResults = document.getElementById('search-results');
const searchDiscovery = document.getElementById('search-discovery');
const searchStatus = document.getElementById('search-status');
const searchClearButton = document.getElementById('btn-clear-search');
const searchHistoryClearButton = document.getElementById('btn-clear-search-history');
const SEARCH_HISTORY_KEY = 'ym_search_history_v1';
let searchTimeout;
let searchRequestId = 0;
let popularChartPromise = null;

function getSearchHistory() {
  try {
    const stored = JSON.parse(localStorage.getItem(SEARCH_HISTORY_KEY) || '[]');
    return Array.isArray(stored) ? stored.filter(value => typeof value === 'string') : [];
  } catch (_) {
    return [];
  }
}

function saveSearchHistory(query) {
  const clean = String(query || '').trim();
  if (clean.length < 2) return;
  const history = [clean, ...getSearchHistory().filter(item => item.toLocaleLowerCase() !== clean.toLocaleLowerCase())].slice(0, 8);
  try { localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(history)); } catch (_) {}
  renderSearchHistory();
}

function renderSearchHistory() {
  const list = document.getElementById('search-recent-list');
  if (!list) return;
  const history = getSearchHistory();
  if (searchHistoryClearButton) searchHistoryClearButton.hidden = history.length === 0;
  const heading = document.getElementById('search-recent-heading');
  if (heading) heading.hidden = history.length === 0;
  list.innerHTML = history.map(query =>
    `<button type="button" class="search-recent-item" data-search-suggestion="${escapeHtml(query)}"><svg class="ui-glyph" aria-hidden="true"><use href="ui-icons.svg#history"></use></svg><span>${escapeHtml(query)}</span><svg class="ui-glyph recent-arrow" aria-hidden="true"><use href="ui-icons.svg#search"></use></svg></button>`
  ).join('');
}

function renderPopularChart(tracks) {
  const section = document.getElementById('search-popular-section');
  const list = document.getElementById('search-popular-list');
  if (!section || !list) return;
  list.innerHTML = tracks.slice(0, 8).map(track => `
    <button type="button" class="search-popular-item" data-search-suggestion="${escapeHtml(`${track.title} ${track.artists}`.trim())}">
      <span class="search-popular-rank">${Number(track.position) || '•'}</span>
      <img src="${escapeHtml(track.coverUri || PLACEHOLDER_COVER)}" alt="" loading="lazy" onerror="this.onerror=null;this.src='cover-placeholder.svg'">
      <span class="search-popular-meta"><strong>${escapeHtml(track.title)}</strong><small>${escapeHtml(track.artists || 'Яндекс Чарт')}</small></span>
      <svg class="ui-glyph" aria-hidden="true"><use href="ui-icons.svg#search"></use></svg>
    </button>`).join('');
  section.hidden = tracks.length === 0;
}

function loadPopularChart() {
  if (!state.token) {
    renderPopularChart([]);
    return Promise.resolve();
  }
  if (popularChartPromise) return popularChartPromise;
  popularChartPromise = YandexClient.getTasteRecommendations(state.token)
    .then(tracks => renderPopularChart(Array.isArray(tracks) ? tracks : []))
    .catch(error => {
      console.warn('Could not load personalized recommendations:', error);
      renderPopularChart([]);
      popularChartPromise = null;
    });
  return popularChartPromise;
}

function setSearchStatus(message, visible = true) {
  if (!searchStatus) return;
  searchStatus.textContent = message;
  searchStatus.hidden = !visible;
}

function runSearch(query) {
  const requestId = ++searchRequestId;
  setSearchStatus('Ищем…');
  searchResults.innerHTML = '';
  searchDiscovery.hidden = true;
  YandexClient.search(query, state.token).then(data => {
    if (requestId !== searchRequestId || searchInput.value.trim() !== query) return;
    const groups = renderSearchResults(data || {});
    setSearchStatus(groups ? '' : 'Ничего не найдено', !groups);
    saveSearchHistory(query);
  }).catch(error => {
    if (requestId !== searchRequestId) return;
    console.warn('Search failed:', error);
    setSearchStatus('Не удалось выполнить поиск. Попробуйте ещё раз.');
  });
}

if (searchInput) {
  renderSearchHistory();
  loadPopularChart();
  searchInput.addEventListener('input', event => {
    clearTimeout(searchTimeout);
    searchRequestId++;
    const query = event.target.value.trim();
    if (searchClearButton) searchClearButton.hidden = !query;
    searchResults.innerHTML = '';
    if (!query) {
      searchRequestId++;
      setSearchStatus('', false);
      searchDiscovery.hidden = false;
      return;
    }
    searchDiscovery.hidden = true;
    setSearchStatus('Ищем…');
    searchTimeout = setTimeout(() => runSearch(query), 350);
  });
  searchInput.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || !searchInput.value.trim()) return;
    event.preventDefault();
    clearTimeout(searchTimeout);
    runSearch(searchInput.value.trim());
    searchInput.blur();
  });
}

document.getElementById('search-discovery')?.addEventListener('click', event => {
  const suggestion = event.target.closest('[data-search-suggestion]');
  if (!suggestion || !searchInput) return;
  searchInput.value = suggestion.dataset.searchSuggestion || '';
  searchInput.dispatchEvent(new Event('input', { bubbles: true }));
});
searchClearButton?.addEventListener('click', () => {
  if (!searchInput) return;
  searchInput.value = '';
  searchInput.dispatchEvent(new Event('input', { bubbles: true }));
  searchInput.focus();
});
searchHistoryClearButton?.addEventListener('click', () => {
  try { localStorage.removeItem(SEARCH_HISTORY_KEY); } catch (_) {}
  renderSearchHistory();
});
function appendSearchGroup(title, entries, type, onSelect) {
  if (!entries.length) return 0;
  const heading = document.createElement('h2');
  heading.className = 'search-result-heading';
  heading.textContent = title;
  searchResults.appendChild(heading);
  entries.forEach(entry => {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'track-item search-result-item';
    row.setAttribute('aria-label', `${entry.title || entry.name}, ${title}`);
    const image = document.createElement('img');
    image.src = entry.coverUri || PLACEHOLDER_COVER;
    image.alt = '';
    image.loading = 'lazy';
    if (type === 'artists') image.classList.add('search-artist-cover');
    const meta = document.createElement('span');
    meta.className = 'track-info';
    const name = document.createElement('span');
    name.className = 'track-title';
    name.textContent = entry.title || entry.name || 'Без названия';
    const detail = document.createElement('span');
    detail.className = 'track-artist';
    detail.textContent = entry.subtitle || entry.artistsText || entry.typeLabel || '';
    meta.append(name, detail);
    row.append(image, meta);
    if (type === 'tracks') {
      row._trackData = entry;
      const more = document.createElement('span');
      more.className = 'track-dots';
      more.setAttribute('role', 'button');
      more.setAttribute('aria-label', 'Действия с треком');
      more.innerHTML = '<svg class="ui-glyph" aria-hidden="true"><use href="ui-icons.svg#more"></use></svg>';
      row.appendChild(more);
      row.addEventListener('click', event => {
        if (event.target.closest('.track-dots')) return;
        const trackIndex = entries.indexOf(entry);
        state.queueMode = 'library';
        state.queue = entries.slice();
        state.queueIndex = trackIndex;
        playTrack(entry.id, entry.title, entry.artists || '', entry.coverUri || PLACEHOLDER_COVER,
          Boolean(entry.explicit), Boolean(entry.isLiberty));
      });
    } else {
      const chevron = document.createElement('svg');
      chevron.className = 'ui-glyph search-result-chevron';
      chevron.setAttribute('aria-hidden', 'true');
      chevron.innerHTML = '<use href="ui-icons.svg#next"></use>';
      row.appendChild(chevron);
      row.addEventListener('click', () => onSelect(entry));
    }
    searchResults.appendChild(row);
  });
  return entries.length;
}

function renderSearchResults(data) {
  searchResults.innerHTML = '';
  const result = data.result || {};
  const tracks = (Array.isArray(data.tracks) ? data.tracks : result.tracks?.results || []).map(item => {
    const raw = item.track || item;
    const artists = typeof item.artists === 'string' ? item.artists : formatArtistName(item.artists || raw.artists);
    const coverUri = item.coverUri || raw.coverUri || raw.albums?.[0]?.coverUri || '';
    return {
      ...item, id: item.id ?? raw.id, title: item.title || raw.title || '', artists, coverUri,
      explicit: Boolean(item.explicit || raw.explicit || raw.contentWarning === 'explicit'),
      track: raw
    };
  });
  const artists = Array.isArray(data.artists) ? data.artists : result.artists?.results || [];
  const albums = Array.isArray(data.albums) ? data.albums : result.albums?.results || [];
  const playlists = Array.isArray(data.playlists) ? data.playlists : result.playlists?.results || [];
  const artistEntries = artists.slice(0, 4).map(artist => ({
    ...artist, title: artist.name, typeLabel: 'Исполнитель'
  }));
  const albumEntries = albums.slice(0, 5).map(item => {
    const album = item.album || item;
    return {
      ...album,
      coverUri: album.coverUri || (album.cover?.uri ? `https://${album.cover.uri.replace('%%', '400x400')}` : ''),
      subtitle: [formatArtistName(album.artists), album.year, 'Альбом'].filter(Boolean).join(' · ')
    };
  });
  const trackEntries = tracks.slice(0, 30).map(track => ({
    ...track,
    artists: track.artists || formatArtistName(track.track?.artists),
    artistsText: `${track.artists || formatArtistName(track.track?.artists) || 'Артист'} · Трек`
  }));
  const playlistEntries = playlists.slice(0, 5).map(item => {
    const playlist = item.playlist || item;
    return {
      ...playlist, kind: playlist.kind ?? item.kind,
      subtitle: `${playlist.trackCount || 0} ${getTrackCountWord(playlist.trackCount || 0)} · Плейлист`
    };
  });
  let rendered = 0;
  rendered += appendSearchGroup('Артисты', artistEntries, 'artists', artist => openArtist(artist.id));
  rendered += appendSearchGroup('Альбомы', albumEntries, 'albums', album => openAlbum(album.id, album.title, album.coverUri));
  rendered += appendSearchGroup('Треки', trackEntries, 'tracks');
  rendered += appendSearchGroup('Плейлисты', playlistEntries, 'playlists', playlist => openPlaylist(playlist.kind, playlist.title, playlist.uid));
  return rendered;
}

// Artist Logic
const artistModal = document.getElementById('view-artist');
const btnCloseArtist = document.getElementById('btn-close-artist');
const artistHeaderBg = document.getElementById('artist-header-bg');
const artistPageName = document.getElementById('artist-page-name');
const artistTracksList = document.getElementById('artist-tracks-list');
const btnArtistPlay = document.getElementById('btn-artist-play');
const btnArtistAllTracks = document.getElementById('btn-artist-all-tracks');
let currentArtistTracks = [];
let currentArtistId = null;
let currentArtistTrackPage = 0;
let currentArtistHasMoreTracks = false;
let currentArtistCoverUri = '';
let currentArtistAllTracks = [];
const ARTIST_TRACK_PAGE_SIZE = 100;

if (btnCloseArtist) {
  btnCloseArtist.addEventListener('click', () => {
    navigateBack();
  });
}

function getTrackCountWord(count) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod100 >= 11 && mod100 <= 19) return 'треков';
  if (mod10 === 1) return 'трек';
  if (mod10 >= 2 && mod10 <= 4) return 'трека';
  return 'треков';
}

function createArtistTrackRow(track, index, trackSet = 'popular') {
  const div = document.createElement('div');
  div.className = 'track-item';
  const isExplicit = track.explicit || track.contentWarning === 'explicit';
  const badgeHtml = renderTrackBadges(track);
  div._trackData = track;
  div.innerHTML = `
    <img src="${track.coverUri || PLACEHOLDER_COVER}" alt="cover">
    <div class="track-info">
      <div class="track-title"><span class="track-title-text">${escapeHtml(track.title)}</span>${badgeHtml}</div>
      <div class="track-artist">${escapeHtml(track.artists || artistPageName.textContent)}</div>
    </div>
    <button type="button" class="icon-btn track-dots" aria-label="Действия с треком"><svg class="ui-glyph" aria-hidden="true"><use href="ui-icons.svg#more"></use></svg></button>
  `;
  div.addEventListener('click', (event) => {
    if (event.target.closest('.track-dots')) return;
    const all = trackSet === 'all';
    playArtistQueue(all ? currentArtistAllTracks : currentArtistTracks,index,all);
  });
  return div;
}

function renderArtistTrackRows(tracks, startIndex = 0, trackSet = 'popular') {
  const target = trackSet === 'all' ? artistAllTracksList : artistTracksList;
  if (!target) return;
  tracks.forEach((track, index) => target.appendChild(createArtistTrackRow(track, startIndex + index, trackSet)));
}

// Album Logic (Dedicated Page)
const btnCloseAlbum = document.getElementById('btn-close-album');
const albumHeaderTitle = document.getElementById('album-header-title');
const albumPageCover = document.getElementById('album-page-cover');
const albumPageName = document.getElementById('album-page-name');
const albumPageArtist = document.getElementById('album-page-artist');
const albumPageMeta = document.getElementById('album-page-meta');
const albumCoverBackdrop = document.getElementById('album-cover-backdrop');
const albumTracksList = document.getElementById('album-tracks-list');
const btnAlbumPlay = document.getElementById('btn-album-play');
let currentAlbumTracks = [];
let currentAlbumId = null;
let currentAlbumArtistId = null;

if (btnCloseAlbum) {
  btnCloseAlbum.addEventListener('click', () => {
    navigateBack();
  });
}

if (albumPageArtist) {
  albumPageArtist.addEventListener('click', () => {
    if (currentAlbumArtistId) {
      openArtist(currentAlbumArtistId);
    }
  });
}

let albumRequestId = 0;
async function openAlbum(id, title, coverUri, silent=false) {
  currentAlbumId=String(id);
  const savedScroll=document.getElementById("view-album").scrollTop;
  const requestId = ++albumRequestId;
  if(!silent){navigateToView('view-album');
  albumPageName.textContent = title || 'Альбом';
  if (albumHeaderTitle) albumHeaderTitle.textContent = title || 'Альбом';
  albumPageCover.src = coverUri || PLACEHOLDER_COVER;
  if (albumCoverBackdrop) albumCoverBackdrop.style.backgroundImage = coverUri ? `url("${coverUri}")` : '';
  if (albumPageArtist) albumPageArtist.textContent = '...';
  if (albumPageMeta) albumPageMeta.textContent = 'Альбом';
  albumTracksList.innerHTML = '<div style="text-align:center; padding: 20px;">Загрузка треков...</div>';
  currentAlbumTracks = [];
  currentAlbumArtistId = null;
  }
  try {
    const data = await YandexClient.getAlbum(id, state.token);
    if (requestId !== albumRequestId) return;

    albumPageName.textContent = data.title || title;
    if (albumHeaderTitle) albumHeaderTitle.textContent = data.title || title;
    if (data.coverUri) {
      albumPageCover.src = data.coverUri;
      if (albumCoverBackdrop) albumCoverBackdrop.style.backgroundImage = `url("${data.coverUri}")`;
    }

    if (data.artists && data.artists.length > 0) {
      if (albumPageArtist) {
        albumPageArtist.textContent = data.artists.map(a => a.name).join(', ');
        albumPageArtist.style.display = 'block';
      }
      currentAlbumArtistId = data.artists[0].id;
    } else if (albumPageArtist) {
      albumPageArtist.textContent = '';
      albumPageArtist.style.display = 'none';
    }

    const yearStr = data.year ? `${data.year} • ` : '';
    const trackCount = data.trackCount || (data.tracks ? data.tracks.length : 0);
    if (albumPageMeta) {
      albumPageMeta.textContent = `${yearStr}${trackCount} ${getTrackCountWord(trackCount)}`;
    }

    currentAlbumTracks = data.tracks || [];
    if(silent)requestAnimationFrame(()=>document.getElementById("view-album").scrollTop=savedScroll);
    albumTracksList.innerHTML = '';

    currentAlbumTracks.forEach((t, i) => {
      const div = document.createElement('div');
      div.className = 'track-item';
      const isExplicit = t.explicit || t.contentWarning === 'explicit';
      const badgeHtml = renderTrackBadges(t);
      div._trackData = t;
      div.innerHTML = `
        <img src="${t.coverUri || PLACEHOLDER_COVER}" loading="lazy" alt="cover">
        <div class="track-info">
          <div class="track-title"><span class="track-title-text">${escapeHtml(t.title)}</span>${badgeHtml}</div>
          <div class="track-artist">${escapeHtml(t.artists)}</div>
        </div>
        <button type="button" class="icon-btn track-dots" aria-label="Действия с треком"><svg class="ui-glyph" aria-hidden="true"><use href="ui-icons.svg#more"></use></svg></button>
      `;
      div.onclick = (e) => {
        if (e.target.classList.contains('track-dots') || e.target.closest('.track-dots')) return;
        state.queueMode = 'album';
        updatePlaybackContextHeader('ИГРАЕТ ИЗ АЛЬБОМА', albumPageName.textContent || 'Альбом');
        state.queue = currentAlbumTracks.slice();
        state.queueIndex = i;
        playQueueTrack(state.queue[state.queueIndex]);
      };
      albumTracksList.appendChild(div);
    });

    if (currentAlbumTracks.length === 0) {
      albumTracksList.innerHTML = '<p style="text-align:center; color:#aaa;">В альбоме нет треков</p>';
    }
  } catch (e) {
    console.error(e);
    albumTracksList.innerHTML = '<div style="text-align:center; color:red; padding: 20px;">Ошибка загрузки альбома</div>';
  }
}

if (btnAlbumPlay) {
  btnAlbumPlay.addEventListener('click', () => {
    if (currentAlbumTracks.length === 0) return;
    state.queueMode = 'album';
    updatePlaybackContextHeader('ИГРАЕТ ИЗ АЛЬБОМА', albumPageName.textContent || 'Альбом');
    state.queue = currentAlbumTracks.slice();
    state.queueIndex = 0;
    playQueueTrack(state.queue[0]);
  });
}

// Playlist Logic (Dedicated Page)
const btnClosePlaylist = document.getElementById('btn-close-playlist');
const playlistHeaderTitle = document.getElementById('playlist-header-title');
const playlistPageCover = document.getElementById('playlist-page-cover');
const playlistPageName = document.getElementById('playlist-page-name');
const playlistTracksList = document.getElementById('playlist-tracks-list');
const btnPlaylistPlay = document.getElementById('btn-playlist-play');
const playlistQueueMenu = document.getElementById('playlist-queue-menu');
playlistQueueMenu?.querySelectorAll('[data-playlist-queue]').forEach(button => {
  button.onclick = () => {
    playlistQueueMenu.open = false;
    if (!currentPlaylistTracks.length) return showToast('В плейлисте пока нет треков');
    enqueuePlayback(currentPlaylistTracks,button.dataset.playlistQueue);
  };
});

let currentPlaylistTracks = [];

[[document.getElementById('view-album'), albumHeaderTitle, albumPageName], [document.getElementById('view-playlist'), playlistHeaderTitle, playlistPageName]].forEach(([view, header, title]) => {
  if (!view || !header || !title) return;
  view.addEventListener('scroll', () => {
    header.classList.toggle('is-visible', view.scrollTop > 190);
  }, { passive: true });
});

if (btnClosePlaylist) {
  btnClosePlaylist.addEventListener('click', () => {
    navigateBack();
  });
}

let playlistRequestId = 0;
let openPlaylistIdentity = null;
async function openPlaylist(kind, title, ownerUid = null, silent = false) {
  openPlaylistIdentity={kind,title,ownerUid};
  const savedScroll=document.getElementById("view-playlist").scrollTop;
  if (!silent && playlistQueueMenu) playlistQueueMenu.open = false;
  const requestId = ++playlistRequestId;
  if(!silent)navigateToView('view-playlist');
  if(!silent){
  playlistPageName.textContent = title || 'Плейлист';
  if (playlistHeaderTitle) playlistHeaderTitle.textContent = title || 'Плейлист';
  playlistPageCover.src = PLACEHOLDER_COVER;
  playlistTracksList.innerHTML = '<div style="text-align:center; padding: 20px;">Загрузка...</div>';
  currentPlaylistTracks = [];
  }
  try {
    const data = await YandexClient.getPlaylist(kind, state.token, ownerUid);
    if (requestId !== playlistRequestId) return;

    playlistPageName.textContent = data.title || title;
    if (playlistHeaderTitle) playlistHeaderTitle.textContent = data.title || title;
    if (data.coverUri) {
      playlistPageCover.src = data.coverUri;
    }

    currentPlaylistTracks = data.tracks || [];
    playlistTracksList.innerHTML = '';

    currentPlaylistTracks.forEach((t, i) => {
      const div = document.createElement('div');
      div.className = 'track-item';
      div._trackData = t;
      const isExplicit = t.explicit || t.contentWarning === 'explicit';
      const badgeHtml = renderTrackBadges(t);
      div.innerHTML = `
        <img src="${t.coverUri || PLACEHOLDER_COVER}" alt="cover">
        <div class="track-info">
          <div class="track-title"><span class="track-title-text">${escapeHtml(t.title)}</span>${badgeHtml}</div>
          <div class="track-artist">${escapeHtml(t.artists)}</div>
        </div>
        <button type="button" class="icon-btn track-dots" aria-label="Действия с треком"><svg class="ui-glyph" aria-hidden="true"><use href="ui-icons.svg#more"></use></svg></button>
      `;
      div.onclick = (e) => {
        if (e.target.classList.contains('track-dots') || e.target.closest('.track-dots')) return;
        state.queueMode = 'playlist';
        updatePlaybackContextHeader('ИГРАЕТ ИЗ ПЛЕЙЛИСТА', playlistPageName.textContent || 'Плейлист');
        state.queue = currentPlaylistTracks.slice();
        state.queueIndex = i;
        playQueueTrack(state.queue[state.queueIndex]);
      };
      playlistTracksList.appendChild(div);
    });

    if(silent)document.getElementById('view-playlist').scrollTop=savedScroll;
    if (currentPlaylistTracks.length === 0) {
      playlistTracksList.innerHTML = '<p style="text-align:center; color:#aaa;">В плейлисте нет треков</p>';
    }
  } catch (e) {
    console.error(e);
    if(!silent)playlistTracksList.innerHTML = '<div style="text-align:center; padding:20px;">Ошибка загрузки. Откройте плейлист повторно.</div>';
  }
}

if (btnPlaylistPlay) {
  btnPlaylistPlay.addEventListener('click', () => {
    if (currentPlaylistTracks.length === 0) return;
    state.queueMode = 'playlist';
    updatePlaybackContextHeader('ИГРАЕТ ИЗ ПЛЕЙЛИСТА', playlistPageName.textContent || 'Плейлист');
    state.queue = currentPlaylistTracks.slice();
    state.queueIndex = 0;
    playQueueTrack(state.queue[0]);
  });
}

function renderArtistPhotos(data) {
  const controls = document.getElementById('artist-photo-controls');
  const photos = [...new Set([data.coverUri,...(data.photos || [])].map(url => FckCatalog.image(url)).filter(Boolean))];
  let index = 0;
  function show() {
    artistHeaderBg.style.backgroundImage = photos[index] ? `url("${photos[index]}")` : '';
    controls.querySelector('span').textContent = `${index+1} / ${photos.length}`;
  }
  controls.hidden = photos.length < 2;
  controls.querySelectorAll('[data-photo]').forEach(button => {
    button.onclick = () => {
      index = (index + Number(button.dataset.photo) + photos.length) % photos.length;
      show();
    };
  });
  show();
}

let artistRequestId = 0;
async function openArtist(id,silent=false) {
  const savedScroll=document.getElementById("view-artist").scrollTop;
  const requestId = ++artistRequestId;
  if(!silent){navigateToView('view-artist');
  currentArtistId = null;
  currentArtistTracks = [];
  currentArtistTrackPage = 0;
  if (btnArtistAllTracks) {
    btnArtistAllTracks.hidden = true;
    btnArtistAllTracks.disabled = true;
  }
  artistPageName.textContent = "Загрузка...";
  artistTracksList.innerHTML = '<div style="text-align:center; padding: 20px;">Загрузка...</div>';
  }
  try {
    const data = await YandexClient.getArtist(id, state.token);
    if (requestId !== artistRequestId) return;

    if (data.error) {
      artistPageName.textContent = "Ошибка";
      return;
    }

    artistPageName.textContent = data.name;
    currentArtistCoverUri = data.coverUri || '';
    renderArtistPhotos(data);

    currentArtistId = String(id);
    if(silent)requestAnimationFrame(()=>document.getElementById("view-artist").scrollTop=savedScroll);
    currentArtistTrackPage = 0;
    currentArtistHasMoreTracks = false;
    currentArtistTracks = data.tracks || [];
    artistTracksList.innerHTML = '';
    renderArtistTrackRows(currentArtistTracks);
    if (btnArtistAllTracks) {
      btnArtistAllTracks.hidden = currentArtistTracks.length === 0;
      btnArtistAllTracks.disabled = false;
      btnArtistAllTracks.textContent = 'Все треки';
    }

    const artistAlbumsList = document.getElementById('artist-albums-list');
    if (artistAlbumsList) {
      artistAlbumsList.innerHTML = '';
      const albums = data.albums || [];
      if (albums.length === 0) {
        artistAlbumsList.innerHTML = '<p style="color:#aaa;">Нет альбомов</p>';
      } else {
        albums.forEach(al => {
          const aDiv = document.createElement('div');
          aDiv.className = 'artist-album-card';
          aDiv.setAttribute('role', 'button');
          aDiv.setAttribute('tabindex', '0');
          aDiv.setAttribute('aria-label', `Открыть альбом ${al.title || ''}`);
          aDiv.innerHTML = `
            <img src="${al.coverUri || PLACEHOLDER_COVER}" loading="lazy" alt="Обложка альбома">
            <span class="artist-album-title" title="${escapeHtml(al.title)}">${escapeHtml(al.title)}</span>
            <span class="artist-album-year">${al.year || 'Альбом'}</span>
          `;
          const open = () => openAlbum(al.id, al.title, al.coverUri);
          aDiv.onclick = open;
          aDiv.onkeydown = (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); } };
          artistAlbumsList.appendChild(aDiv);
        });
      }
    }

  } catch (err) {
    console.error(err);
    artistPageName.textContent = "Сетевая ошибка";
  }
}

const artistTracksView = document.getElementById('view-artist-tracks');
const btnCloseArtistTracks = document.getElementById('btn-close-artist-tracks');
const artistTracksPageName = document.getElementById('artist-tracks-page-name');
const artistTracksPageCover = document.getElementById('artist-tracks-page-cover');
const artistTracksCoverBackdrop = document.getElementById('artist-tracks-cover-backdrop');
const artistTracksPageMeta = document.getElementById('artist-tracks-page-meta');
const artistTracksPageHeader = document.getElementById('artist-tracks-header-title');
const artistAllTracksList = document.getElementById('artist-all-tracks-list');
const btnArtistTracksMore = document.getElementById('btn-artist-tracks-more');

if (artistTracksView && artistTracksPageHeader && artistTracksPageName) {
  artistTracksView.addEventListener('scroll', () => {
    artistTracksPageHeader.classList.toggle('is-visible', artistTracksView.scrollTop > 190);
  }, { passive: true });
}

if (btnCloseArtistTracks) btnCloseArtistTracks.addEventListener('click', navigateBack);

async function loadArtistTracksPage(reset = false) {
  if (!currentArtistId || !artistAllTracksList || !btnArtistTracksMore) return;
  const requestedPage = reset ? 0 : currentArtistTrackPage;
  btnArtistTracksMore.disabled = true;
  btnArtistTracksMore.textContent = 'Загрузка…';
  btnArtistTracksMore.hidden = false;
  try {
    const data = await YandexClient.getArtistTracks(currentArtistId, state.token, requestedPage, ARTIST_TRACK_PAGE_SIZE);
    const fetched = data.tracks || [];
    if (reset) {
      currentArtistAllTracks = [];
      artistAllTracksList.innerHTML = '';
    }
    const seen = new Set(currentArtistAllTracks.map((track) => String(track.id)));
    const uniqueTracks = fetched.filter((track) => !seen.has(String(track.id)));
    const firstIndex = currentArtistAllTracks.length;
    currentArtistAllTracks = currentArtistAllTracks.concat(uniqueTracks);
    renderArtistTrackRows(uniqueTracks, firstIndex, 'all');
    currentArtistTrackPage = requestedPage + 1;
    const total = Number(data.pager?.total || data.pager?.totalCount || 0);
    currentArtistHasMoreTracks = fetched.length > 0 && (total
      ? currentArtistTrackPage * ARTIST_TRACK_PAGE_SIZE < total
      : fetched.length >= ARTIST_TRACK_PAGE_SIZE);
    if (artistTracksPageMeta) {
      const count = total || currentArtistAllTracks.length;
      artistTracksPageMeta.textContent = `${count} ${getTrackCountWord(count)}`;
    }
    btnArtistTracksMore.textContent = 'Показать ещё';
    btnArtistTracksMore.hidden = !currentArtistHasMoreTracks;
    if (!currentArtistAllTracks.length) {
      artistAllTracksList.innerHTML = '<p class="detail-empty-state">Треки артиста не найдены</p>';
      btnArtistTracksMore.hidden = true;
    }
  } catch (error) {
    console.error('Artist tracks loading failed:', error);
    showToast('Не удалось загрузить треки артиста', 'bi-wifi-off');
    btnArtistTracksMore.textContent = 'Повторить';
    btnArtistTracksMore.hidden = false;
  } finally {
    btnArtistTracksMore.disabled = false;
  }
}

function openArtistTracks() {
  if (!currentArtistId) return;
  if (artistTracksPageName) artistTracksPageName.textContent = artistPageName.textContent || 'Артист';
  if (artistTracksPageHeader) artistTracksPageHeader.textContent = artistPageName.textContent || 'Все треки';
  if (artistTracksPageCover) artistTracksPageCover.src = currentArtistCoverUri || PLACEHOLDER_COVER;
  if (artistTracksCoverBackdrop) artistTracksCoverBackdrop.style.backgroundImage = currentArtistCoverUri ? `url("${currentArtistCoverUri}")` : '';
  if (artistTracksPageMeta) artistTracksPageMeta.textContent = 'По популярности';
  if (artistAllTracksList) artistAllTracksList.innerHTML = '<p class="detail-loading-state">Загружаем треки…</p>';
  currentArtistAllTracks = [];
  currentArtistTrackPage = 0;
  navigateToView('view-artist-tracks');
  loadArtistTracksPage(true);
}

if (btnArtistAllTracks) {
  btnArtistAllTracks.addEventListener('click', openArtistTracks);
}
if (btnArtistTracksMore) {
  btnArtistTracksMore.addEventListener('click', () => {
    if (btnArtistTracksMore.textContent === 'Повторить') loadArtistTracksPage(true);
    else loadArtistTracksPage(false);
  });
}
if (btnArtistPlay) {
  btnArtistPlay.addEventListener('click', () => {
    if (currentArtistTracks.length > 0) {
      playArtistQueue(currentArtistTracks,0,false);
    }
  });
}

// Open/Close Full Player
function wakePlayerAura() {
  startAuraLoop();
  // Recheck after the panel transition so the next frame targets its canvas
  // with the final visible bounds instead of the still-hidden frame bounds.
  setTimeout(startAuraLoop, 420);
}

dom.fullCover?.addEventListener('pointerdown', () => {
  if (!dom.fullPlayer.classList.contains('translateY-100')) wakePlayerAura();
}, { passive: true });

dom.miniPlayer.addEventListener('click', (e) => {
  if (e.target.closest('.mini-controls')) return;
  dom.fullPlayer.classList.remove('translateY-100');
  wakePlayerAura();
});
dom.btnClosePlayer.addEventListener('click', () => {
  dom.fullPlayer.classList.add('translateY-100');
});

// ==========================================
// Synchronized Lyrics
// ==========================================

// Parse an LRC document into [{time, text}] sorted by time. LRC lines look like
//   [mm:ss.xx]text
// and may carry several timestamps for one line. Everything else ([ar:...],
// [ti:...] metadata tags, bare lines without a timestamp) is handled too: a tag
// renders as metadata, and a line with no timestamp at all means the track only
// has plain text — the caller then falls back to unsynchronized rendering.
function parseLrc(text) {
  if (!text || typeof text !== 'string') return [];
  const lines = [];
  let sawTimestamp = false;

  text.split(/\r?\n/).forEach(raw => {
    const line = raw.trim();
    if (!line) return;

    // Pull every [..] prefix off the front of the line.
    const stamps = [];
    let rest = line;
    let m;
    const stampRe = /^\[([^\]]*)\]/;
    while ((m = rest.match(stampRe)) !== null) {
      const inner = m[1];
      rest = rest.slice(m[0].length);
      // Time stamps are [mm:ss.xx] or [mm:ss]; metadata is [key:value].
      const time = /^\d{1,3}:\d{1,2}(?:[.:]\d{1,3})?$/.test(inner) ? lrcTimeToSeconds(inner) : null;
      if (time !== null) {
        stamps.push(time);
        sawTimestamp = true;
      } else if (/^[A-Za-z]\w*:/.test(inner)) {
        // [ar:Artist] / [ti:Title] / [al:Album] — metadata, skip the value.
        // The key must start with a LETTER: with the old /^\w+:/ a malformed
        // timestamp such as [99:99] (seconds >= 60, so not a time) matched here
        // too and leaked into the panel as an empty metadata chip.
        lines.push({ time: null, text: '', meta: inner });
      }
      // Anything else in brackets is garbage (a broken timestamp, an unknown
      // tag). Drop it rather than showing it.
    }
    rest = rest.trim();

    if (stamps.length > 0) {
      stamps.forEach(t => lines.push({ time: t, text: rest }));
    } else if (rest) {
      lines.push({ time: null, text: rest });
    }
  });

  if (!sawTimestamp) return [];
  // Stable sort by time, keeping untimed lines where the source had them
  // relative to the timed ones. The old comparator mapped every `time === null`
  // to -1, which hoisted ALL untimed text above ALL timed lines — in a mixed
  // enhanced-LRC document an inline comment sitting between two verses jumped to
  // the very top of the panel.
  return lines
    .map((ln, i) => ({ ln, i }))
    .sort((a, b) => {
      if (a.ln.time === null && b.ln.time === null) return a.i - b.i;
      if (a.ln.time === null) {
        // Untimed line: place it after the last timed line that preceded it.
        for (let k = a.i - 1; k >= 0; k--) {
          if (lines[k].time !== null) return lines[k].time - b.ln.time || a.i - b.i;
        }
        return -1;
      }
      if (b.ln.time === null) {
        for (let k = b.i - 1; k >= 0; k--) {
          if (lines[k].time !== null) return a.ln.time - lines[k].time || a.i - b.i;
        }
        return 1;
      }
      return a.ln.time - b.ln.time || a.i - b.i;
    })
    .map(x => x.ln);
}

function lrcTimeToSeconds(str) {
  const match = String(str).match(/^(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?$/);
  if (!match) return null;
  const mins = Number(match[1]);
  const secs = Number(match[2]);
  const fraction = match[3] ? Number(`0.${match[3]}`) : 0;
  if (!Number.isFinite(mins) || !Number.isFinite(secs) || secs >= 60) return null;
  // A three-digit minute field passes the regex, so "999:00" used to be accepted
  // as a 16-hour mark. No real track runs that long; cap it well above any
  // plausible album length so a typo is rejected rather than silently producing
  // a line that can never activate.
  if (mins > 200) return null;
  return mins * 60 + secs + fraction;
}

// Render the current state.lyricsLines into the panel. Synchronized lines get
// an index attribute so the playback loop can find and highlight the active one
// without re-rendering the whole list on every frame.
function renderLyrics() {
  if (!dom.fullLyricsLines) return;
  dom.fullLyricsLines.innerHTML = '';
  state.lyricsActiveIndex = -1;

  if (!state.lyricsLines || state.lyricsLines.length === 0) {
    dom.fullLyricsLines.innerHTML = `<div class="lyrics-empty"><i class="bi bi-music-note-beamed"></i><span>Текст недоступен для этого трека</span></div>`;
    return;
  }

  const frag = document.createDocumentFragment();
  state.lyricsLines.forEach((ln, i) => {
    const div = document.createElement('div');
    if (ln.meta) {
      div.className = 'lyric-line meta';
      div.textContent = ln.meta;
    } else if (ln.text) {
      div.className = 'lyric-line';
      div.dataset.index = String(i);
      div.textContent = ln.text;
    } else {
      div.className = 'lyric-line empty';
    }
    frag.appendChild(div);
  });
  dom.fullLyricsLines.appendChild(frag);
}

async function loadLyricsForCurrentTrack() {
  const track = state.currentTrack;

  // The button is a permanent toggle, NOT gated on whether lyrics load.
  // Hiding it on a failed/empty fetch was the reported "no lyrics button": a
  // transient network error would remove it for the rest of the session. The
  // panel itself explains the absence ("Текст недоступен"), which is honest and
  // keeps the control where the user expects it.
  if (dom.btnLyrics && track && track.id) dom.btnLyrics.classList.remove('hidden');

  if (!track || !track.id || !state.token) {
    ylog('LYRICS', `skip track=${track?.id || 'none'} token=${state.token ? 'yes' : 'no'}`);
    state.lyricsLines = [];
    if (state.lyricsOpen) renderLyrics();
    return;
  }
  const trackId = String(track.id);
  const durationMs = Number(track.durationMs || track.track?.durationMs || 0);

  // The panel is already open from the previous track, so show a spinner until
  // this one's text arrives instead of leaving stale lines on screen.
  const seq = ++state.lyricsRequestSeq;
  if (state.lyricsOpen && dom.fullLyricsLines) {
    dom.fullLyricsLines.innerHTML = '<div class="lyrics-loading"><i class="bi bi-arrow-repeat"></i><span>Загружаю текст…</span></div>';
  }

  let result = null;
  try {
    result = await YandexClient.getLyrics(trackId, state.token, true, durationMs);
  } catch (e) {
    ylogError('LYRICS', `request exception track=${trackId}: ${e?.message || e}`);
    result = null;
  }
  // A newer track started while this was in flight — drop the stale result.
  if (seq !== state.lyricsRequestSeq) return;
  if (String(state.currentTrack?.id) !== trackId) return;

  state.lyricsTrackId = trackId;

  if (!result || !result.text) {
    ylogError('LYRICS', `empty result track=${trackId}`);
    state.lyricsLines = [];
    if (state.lyricsOpen) renderLyrics();
    return;
  }

  // Synchronized LRC parses to timed lines; if the track only had plain TEXT
  // (no timestamps), fall back to one line per paragraph, unhighlighted.
  const parsed = result.sync ? parseLrc(result.text) : [];
  ylog('LYRICS', `loaded track=${trackId} sync=${result.sync} chars=${result.text.length} lines=${parsed.length}`);
  if (parsed.length > 0) {
    state.lyricsLines = parsed;
  } else {
    state.lyricsLines = result.text
      .split(/\r?\n/)
      .map(s => s.trim())
      .filter(Boolean)
      .map(s => ({ time: null, text: s }));
  }

  if (state.lyricsOpen) {
    renderLyrics();
    updateLyricsHighlight();
  }
}

function toggleLyrics(force) {
  const willOpen = typeof force === 'boolean' ? force : !state.lyricsOpen;
  state.lyricsOpen = willOpen;
  if (!dom.fullLyrics || !dom.fullCover) return;

  if (willOpen) {
    dom.fullLyrics.classList.remove('hidden');
    dom.fullCover.style.opacity = '0';
    dom.fullPlayer.classList.add('lyrics-mode');
    if (btnLyricsIcon) btnLyricsIcon.setAttribute('href', 'player-icons.svg#close');
    // Reopening the panel is an explicit "show me where we are": cancel any
    // pending auto-scroll pause and listen for manual scrolls from here on.
    lyricsUserScrolledAt = 0;
    if (dom.fullLyricsLines && !dom.fullLyricsLines.dataset.scrollBound) {
      dom.fullLyricsLines.dataset.scrollBound = '1';
      dom.fullLyricsLines.addEventListener('wheel', noteLyricsUserScroll, { passive: true });
      dom.fullLyricsLines.addEventListener('touchmove', noteLyricsUserScroll, { passive: true });
    }
    // The panel may open while a fetch for the CURRENT track is still in flight,
    // and state.lyricsLines would still hold the PREVIOUS track's text — reading
    // it as the current song's lyrics is worse than saying it is loading.
    // lyricsTrackId is stamped only once a result is accepted.
    const currentId = String(state.currentTrack?.id || '');
    if (currentId && state.lyricsTrackId !== currentId && dom.fullLyricsLines) {
      dom.fullLyricsLines.innerHTML = '<div class="lyrics-loading"><i class="bi bi-arrow-repeat"></i><span>Загружаю текст…</span></div>';
      state.lyricsActiveIndex = -1;
    } else {
      renderLyrics();
      updateLyricsHighlight();
    }
  } else {
    dom.fullLyrics.classList.add('hidden');
    dom.fullCover.style.opacity = '';
    dom.fullPlayer.classList.remove('lyrics-mode');
    // bi-music-note-text does not exist in Bootstrap Icons 1.11.3 — it
    // rendered as an empty glyph, so the button looked invisible.
    if (btnLyricsIcon) btnLyricsIcon.setAttribute('href', 'player-icons.svg#lyrics');
  }
}

let btnLyricsIcon = null;
if (dom.btnLyrics) {
  btnLyricsIcon = dom.btnLyrics.querySelector('use');
  dom.btnLyrics.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleLyrics();
  });
}

// Highlight the line whose timestamp has passed, and keep it scrolled into
// view. Called from the playback loop; cheap because it only touches the DOM
// when the active index actually changes.
// Auto-scroll must yield to the reader. Scrolling up to re-read a line used to be
// yanked straight back to the active line on the next highlight change, which
// makes the panel unusable for anyone who wants to read ahead. A manual scroll
// pauses auto-follow for a few seconds; it resumes on its own, or immediately
// when the panel is reopened.
let lyricsUserScrolledAt = 0;
const LYRICS_AUTOSCROLL_PAUSE_MS = 5000;

function noteLyricsUserScroll() {
  lyricsUserScrolledAt = Date.now();
}

function updateLyricsHighlight() {
  if (!state.lyricsOpen || !state.lyricsLines || state.lyricsLines.length === 0) return;
  if (!activePlayer || typeof activePlayer.currentTime !== 'number') return;

  const now = activePlayer.currentTime;
  let idx = -1;
  for (let i = 0; i < state.lyricsLines.length; i++) {
    const t = state.lyricsLines[i].time;
    if (t !== null && t <= now) idx = i;
  }
  if (idx === state.lyricsActiveIndex || idx < 0) return;
  state.lyricsActiveIndex = idx;

  if (!dom.fullLyricsLines) return;
  const nodes = dom.fullLyricsLines.querySelectorAll('.lyric-line[data-index]');
  nodes.forEach(n => n.classList.remove('active'));
  // data-index matches the position in lyricsLines for sung lines, but the node
  // list skips meta/empty entries, so find by attribute rather than by position.
  const activeNode = dom.fullLyricsLines.querySelector(`.lyric-line[data-index="${idx}"]`);
  if (activeNode) {
    activeNode.classList.add('active');
    const paused = Date.now() - lyricsUserScrolledAt < LYRICS_AUTOSCROLL_PAUSE_MS;
    if (paused) return;
    try {
      activeNode.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (e) {}
  }
}


// Click artist name in full player -> go to artist profile
if (dom.fullArtist) {
  dom.fullArtist.style.cursor = 'pointer';
  dom.fullArtist.title = 'Перейти к артисту';
  dom.fullArtist.addEventListener('click', async (e) => {
    e.stopPropagation();
    const current = state.currentTrack?.track || state.currentTrack || state.queue[state.queueIndex];
    let artistId = state.currentTrack?.artistId ||
                   current?.artistId ||
                   current?.track?.artists?.[0]?.id ||
                   (Array.isArray(current?.artists) ? current.artists[0]?.id : null);

    if (!artistId) {
      artistId = getTrackArtistId(state.currentTrack);
      if (!artistId) showToast('Для этого трека нет данных об артисте');
    }

    if (artistId) {
      dom.fullPlayer.classList.add('translateY-100');
      openArtist(artistId);
    }
  });
}

// Dynamic BG Toggle
dom.toggleDynamicBg.checked = localStorage.getItem('ym_dynamic_bg') !== 'false';
dom.toggleDynamicBg.addEventListener('change', () => {
  localStorage.setItem('ym_dynamic_bg', String(dom.toggleDynamicBg.checked));
  syncDynamicBackground();
});

// Color Picker Logic
const ACCENT_COLOR_KEY = 'ym_accent_color';
function applyAccentColor(color) {
  if (!color) return;
  document.documentElement.style.setProperty('--accent-color', color);
}
// Restore the previously chosen accent instead of losing it on every reload.
(function initAccentColor() {
  const saved = localStorage.getItem(ACCENT_COLOR_KEY);
  if (saved) applyAccentColor(saved);
})();

dom.colorBtns.forEach(btn => {
  const color = btn.getAttribute('data-color');
  if (color && color === localStorage.getItem(ACCENT_COLOR_KEY)) {
    dom.colorBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
  btn.addEventListener('click', () => {
    dom.colorBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const picked = btn.getAttribute('data-color');
    applyAccentColor(picked);
    try { localStorage.setItem(ACCENT_COLOR_KEY, picked); } catch (e) {}
  });
});

// --- Init ---
// The Wave-aura module state must exist BEFORE restorePlaybackState() runs:
// restoring a session calls updateTrackUI -> updateVibeAmbientAura, which reads
// vibeAuraCoverUrl / vibeAuraReducedMotion. When these were declared further
// down the file (in the aura section), the init-time call hit the temporal dead
// zone, threw a ReferenceError, and restorePlaybackState's try/catch swallowed
// it — so the saved position, progress bar and time labels were silently lost
// on every cold start. Declaring the state here (the functions are hoisted)
// removes that window.
let vibeAuraCanvas = null;
let vibeAuraCtx = null;
let vibeAuraWidth = 0;
let vibeAuraHeight = 0;
let playerAuraCanvas = null;
let playerAuraCtx = null;
let playerAuraWidth = 0;
let playerAuraHeight = 0;
let vibeAuraAnimFrame = null;
let vibeAuraCoverUrl = '';
let vibeAuraPaletteRequest = 0;
let auraCurrentColors = [];
let auraTargetColors = [];
const vibeAuraReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;

// The uid whose counters currently live in ym_wave_stats. Stats are per-account,
// but localStorage is per-device: on a shared device the second account used to
// inherit the first one's lifetime totals and then push them upward as its own
// (sync merges with Math.max), permanently inflating both. resolveStatsUid()
// sets this once the account is known, and getWaveStats() uses it to reject a
// blob belonging to somebody else.
//
// Declared here, not beside getWaveStats, because savePlaybackState() reads it
// through getWaveStats() during restorePlaybackState() — which runs before that
// point in the file. A `let` read before its declaration is a TDZ
// ReferenceError, and savePlaybackState's outer catch has a silent fallback that
// would swallow it without a trace.
let waveStatsOwnerUid = null;

dom.fullPlayer.classList.add('translateY-100');

// Setup System Media Controls & Restore Last Session
setupMediaSession();
restorePlaybackState();

// Auto Login
if (state.token) {
  fetchLibrary(state.token);
} else {
  setTimeout(() => dom.authModal.classList.remove('hidden'), 500);
}

// Collection sub-navigation: tracks, playlists, and successful downloads.
const segTracks = document.getElementById('seg-tracks');
const segPlaylists = document.getElementById('seg-playlists');
const segDownloads = document.getElementById('seg-downloads');
const viewLibraryTracks = document.getElementById('library-tracks-view');
const viewLibraryPlaylists = document.getElementById('library-playlists-view');
const viewLibraryDownloads = document.getElementById('library-downloads-view');

function selectLibrarySegment(selected) {
  const controls = [
    [segTracks, 'tracks'],
    [segPlaylists, 'playlists'],
    [segDownloads, 'downloads']
  ];
  controls.forEach(([button, key]) => {
    if (!button) return;
    const active = key === selected;
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', String(active));
  });
  if (viewLibraryTracks) viewLibraryTracks.hidden = selected !== 'tracks';
  if (viewLibraryPlaylists) viewLibraryPlaylists.hidden = selected !== 'playlists';
  if (viewLibraryDownloads) viewLibraryDownloads.hidden = selected !== 'downloads';
  if (selected === 'playlists') fetchPlaylists();
  if (selected === 'downloads') renderDownloadedTracks();
  applyLibrarySearchFilter();
}

if (segTracks && segPlaylists && segDownloads) {
  segTracks.addEventListener('click', () => selectLibrarySegment('tracks'));
  segPlaylists.addEventListener('click', () => selectLibrarySegment('playlists'));
  segDownloads.addEventListener('click', () => selectLibrarySegment('downloads'));
}
const createPlaylistModal = document.getElementById('create-playlist-modal');
let playlistCreatePending = false;
const createPlaylistInput = document.getElementById('create-playlist-name');
document.getElementById('btn-create-playlist')?.addEventListener('click', () => {
  if (!state.token) {
    showToast('Войдите в аккаунт, чтобы создать плейлист');
    return;
  }
  createPlaylistInput.value = '';
  createPlaylistModal?.classList.remove('hidden');
  setTimeout(() => createPlaylistInput?.focus(), 80);
});
function closeCreatePlaylistModal() {
  createPlaylistModal?.classList.add('hidden');
}
document.getElementById('cancel-create-playlist')?.addEventListener('click', closeCreatePlaylistModal);
createPlaylistModal?.addEventListener('click', event => {
  if (event.target === createPlaylistModal) closeCreatePlaylistModal();
});
document.getElementById('create-playlist-form')?.addEventListener('submit', async event => {
  event.preventDefault();
  const title = createPlaylistInput?.value.trim();
  const submit = document.getElementById('confirm-create-playlist');
  if (!title || playlistCreatePending) return;
  playlistCreatePending = true;
  if (submit) submit.disabled = true;
  try {
    const result = await YandexClient.createPrivatePlaylist(title, state.token);
    if (result?.kind == null || result.error) throw new Error('create failed');
    closeCreatePlaylistModal();
    showToast('Плейлист создан');
    state.playlistsLoaded = false;
    await fetchPlaylists();
  } catch (error) {
    console.warn('Could not create playlist:', error);
    showToast('Не удалось создать плейлист');
  } finally {
    playlistCreatePending = false;
    if (submit) submit.disabled = false;
  }
});

function renderDownloadedTracks() {
  const list = document.getElementById('downloaded-tracks-list');
  if (!list) return;
  const tracks = getDownloadedTrackRegistry().filter(track => track && track.id && track.fileName);
  const count = document.getElementById('downloaded-tracks-count');
  if (count) count.textContent = `${tracks.length} ${getTrackCountWord(tracks.length)}`;
  if (!tracks.length) {
    list.innerHTML = '<div class="empty-state"><i class="bi bi-download"></i><p>\u0417\u0434\u0435\u0441\u044c \u043f\u043e\u044f\u0432\u044f\u0442\u0441\u044f \u0437\u0430\u0433\u0440\u0443\u0436\u0435\u043d\u043d\u044b\u0435 \u0442\u0440\u0435\u043a\u0438</p></div>';
    return;
  }
  list.innerHTML = tracks.map(track =>
    '<div class="track-item downloaded-track-item" data-track-id="' + escapeHtml(track.id) + '" data-file-name="' + escapeHtml(track.fileName) + '">' +
      '<img src="' + escapeHtml(track.coverUri || PLACEHOLDER_COVER) + '" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'cover-placeholder.svg\'">' +
      '<div class="track-info"><div class="track-title">' + escapeHtml(track.title || '\u041d\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043d\u044b\u0439 \u0442\u0440\u0435\u043a') + renderTrackBadges(track) + '</div>' +
      '<div class="track-artist">' + escapeHtml(track.artist || '\u041d\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043d\u044b\u0439 \u0430\u0440\u0442\u0438\u0441\u0442') +
      (track.toCache ? ' (\u043a\u044d\u0448)' : ` (${track.codec === 'flac-mp4' ? 'FLAC · M4A' : String(track.codec || String(track.fileName).split('.').pop() || 'MP3').toUpperCase()})`) + '</div></div>' +
      '<button type="button" class="downloaded-track-action" data-action="play" aria-label="\u0412\u043e\u0441\u043f\u0440\u043e\u0438\u0437\u0432\u0435\u0441\u0442\u0438"><svg class="player-glyph" aria-hidden="true"><use href="player-icons.svg#play"></use></svg></button>' +
      '<span class="offline-mark" role="img" aria-label="\u0414\u043e\u0441\u0442\u0443\u043f\u0435\u043d \u0431\u0435\u0437 \u0438\u043d\u0442\u0435\u0440\u043d\u0435\u0442\u0430"><svg class="ui-glyph" aria-hidden="true"><use href="ui-icons.svg#check"></use></svg></span>' +
    '</div>'
  ).join('');
  list.querySelectorAll('.downloaded-track-item').forEach(row => {
    const trackId = row.dataset.trackId;
    const fileName = row.dataset.fileName;
    row.querySelector('[data-action="play"]')?.addEventListener('click', () => playDownloadedTrack(trackId, fileName));
  });
  applyLibrarySearchFilter();
}

function playDownloadedTrack(trackId, fileName) {
  const bridge = window.AndroidBridge;
  if (!bridge || typeof bridge.getDownloadedTrackUrl !== 'function') {
    showToast('\u041e\u0444\u043b\u0430\u0439\u043d-\u0432\u043e\u0441\u043f\u0440\u043e\u0438\u0437\u0432\u0435\u0434\u0435\u043d\u0438\u0435 \u0434\u043e\u0441\u0442\u0443\u043f\u043d\u043e \u0432 \u043f\u0440\u0438\u043b\u043e\u0436\u0435\u043d\u0438\u0438', 'bi-exclamation-circle');
    return;
  }
  state.queue = getDownloadedTrackRegistry().map(track => {
    let offlineUrl = '';
    try { offlineUrl = bridge.getDownloadedTrackUrl(track.fileName) || ''; } catch (_) {}
    return {
      id: String(track.id), title: track.title, artists: track.artist || '', offlineUrl,
      offlineFileName: track.fileName, coverUri: track.coverUri || PLACEHOLDER_COVER,
      explicit: track.explicit, isLiberty: track.isLiberty, audioSource: track.audioSource,
      artistId: track.artistId, albumId: track.albumId
    };
  }).filter(track => track.offlineUrl);
  state.queueMode = 'downloads';
  state.queueIndex = state.queue.findIndex(track =>
    String(track.id) === String(trackId) && track.offlineFileName === fileName
  );
  if (state.queueIndex < 0) {
    showToast('\u0417\u0430\u0433\u0440\u0443\u0436\u0435\u043d\u043d\u044b\u0439 \u0444\u0430\u0439\u043b \u043d\u0435 \u043d\u0430\u0439\u0434\u0435\u043d \u043d\u0430 \u0443\u0441\u0442\u0440\u043e\u0439\u0441\u0442\u0432\u0435', 'bi-exclamation-triangle');
    return;
  }
  updatePlaybackContextHeader('\u041e\u0424\u041b\u0410\u0419\u041d-\u041f\u0420\u041e\u0421\u041b\u0423\u0428\u0418\u0412\u0410\u041d\u0418\u0415', '\u0417\u0430\u0433\u0440\u0443\u0437\u043a\u0438');
  playQueueTrack(state.queue[state.queueIndex]);
}

function deleteDownloadedTrack(trackId, fileName) {
  const record = getDownloadedTrackRegistry().find(track =>
    String(track.id) === String(trackId) && track.fileName === fileName
  );
  if (!record) return;
  const bridge = window.AndroidBridge;
  if (!bridge || typeof bridge.deleteDownloadedTrack !== 'function') {
    showToast('\u0423\u0434\u0430\u043b\u0435\u043d\u0438\u0435 \u0437\u0430\u0433\u0440\u0443\u0437\u043e\u043a \u0434\u043e\u0441\u0442\u0443\u043f\u043d\u043e \u0432 \u043f\u0440\u0438\u043b\u043e\u0436\u0435\u043d\u0438\u0438', 'bi-exclamation-circle');
    return;
  }
  let deleted = false;
  try { deleted = Boolean(bridge.deleteDownloadedTrack(record.fileName)); } catch (_) {}
  if (!deleted) {
    showToast('\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u0443\u0434\u0430\u043b\u0438\u0442\u044c \u0444\u0430\u0439\u043b \u0437\u0430\u0433\u0440\u0443\u0437\u043a\u0438', 'bi-exclamation-triangle');
    return;
  }
  const remaining = getDownloadedTrackRegistry().filter(track =>
    !(String(track.id) === String(trackId) && track.fileName === record.fileName)
  );
  localStorage.setItem(DOWNLOADED_TRACKS_KEY, JSON.stringify(remaining));
  if (!remaining.some(track => String(track.id) === String(trackId))) {
    localStorage.removeItem('ym_downloaded_track:' + String(trackId));
  }
  localStorage.removeItem(downloadStorageKey(record.fileName));
  renderDownloadedTracks();
  // The library list draws its own "Загружено" check badge from
  // isTrackDownloaded(), so it has to be rebuilt too — refreshing only the
  // Downloads pane left the badge on the Tracks pane claiming a file that no
  // longer exists on the device.
  if (typeof renderTracks === 'function') renderTracks();
  if (state.currentTrack && String(state.currentTrack.id) === String(trackId) &&
      state.currentTrack.track?.offlineFileName === record.fileName) {
    activePlayer.pause(); state.isPlaying = false; updatePlayButtons();
  }
}

let playlistsFetchPending=null;
async function fetchPlaylists() {
  if(playlistsFetchPending)return playlistsFetchPending;
  playlistsFetchPending=renderPlaylistsFromServer();
  try{return await playlistsFetchPending;}finally{playlistsFetchPending=null;}
}
async function renderPlaylistsFromServer() {
  const plList = document.getElementById('playlists-list');
  const scroll=plList.closest('.view')?.scrollTop || 0;
  if(!plList.children.length)plList.innerHTML = '<div style="text-align:center; padding:20px;">Загрузка…</div>';
  try {
    const data = await YandexClient.getPlaylists(state.token);
    plList.innerHTML = '';
    const list = (data && Array.isArray(data.playlists)) ? data.playlists : [];
    // Only latch the flag once there is something to show. With an empty
    // account (or a transient empty response) it used to stick, so playlists
    // created afterwards never appeared until a full app restart.
    state.playlistsLoaded = true;
    if (list.length > 0) {
      list.forEach(pl => {
        const div = document.createElement('div');
        div.className = 'track-item';
        div.innerHTML = `
          <img src="${pl.coverUri || PLACEHOLDER_COVER}" alt="cover" style="width: 60px; height: 60px; border-radius: 8px;">
          <div class="track-info">
            <div class="track-title">${escapeHtml(pl.title)}</div>
            <div class="track-artist">${pl.trackCount || 0} ${getTrackCountWord(pl.trackCount || 0)}</div>
          </div>
          <i class="bi bi-chevron-right" style="color: var(--text-secondary);"></i>
        `;
        div.onclick = () => openPlaylist(pl.kind, pl.title, pl.uid);
        plList.appendChild(div);
      });
    } else {
      plList.innerHTML = '<p style="text-align:center; color:#aaa;">Нет плейлистов</p>';
    }
  applyLibrarySearchFilter();
  const view=plList.closest('.view');if(view)view.scrollTop=scroll;
  } catch(e) {
    console.error(e);
    if(!state.playlistsLoaded)plList.innerHTML = '<p style="text-align:center;">Ошибка загрузки. Нажмите «Плейлисты», чтобы повторить.</p>';
  }
}

// Library Local Search
// Library search.
//
// The filter used to be applied by walking the rendered rows and setting
// display on each. That worked until anything re-rendered the list — liking a
// track, switching a mood chip, coming back from an artist page — because
// renderTracks() rebuilds innerHTML from scratch and every display:none was
// lost while the query stayed visible in the input. The list then showed
// everything, looking as though search had silently stopped working.
//
// So the query now lives in state and renderTracks re-applies it after building
// the rows. Typing still only toggles display (cheap, no rebuild per
// keystroke); the state copy is what makes the filter survive re-renders.
const libSearch = document.getElementById('library-search-input');

function applyLibrarySearchFilter() {
  const query = (state.librarySearchQuery || '').toLowerCase().trim();
  let totalVisible = 0;
  document.querySelectorAll('#tracks-list, #playlists-list, #downloaded-tracks-list').forEach(list => {
    const rows = [...list.querySelectorAll('.track-item')];
    const visible = rows.filter(item => {
      const title = item.querySelector('.track-title')?.textContent.toLowerCase() || '';
      const artist = item.querySelector('.track-artist')?.textContent.toLowerCase() || '';
      const match = !query || title.includes(query) || artist.includes(query);
      item.style.display = match ? '' : 'none';
      return match;
    }).length;
    totalVisible += visible;

    let emptyEl = list.querySelector('.library-search-empty');
    if (query && rows.length && visible === 0) {
      if (!emptyEl) {
        emptyEl = document.createElement('div');
        emptyEl.className = 'empty-state library-search-empty';
        emptyEl.innerHTML = '<i class="bi bi-search"></i><p></p>';
        list.appendChild(emptyEl);
      }
      emptyEl.querySelector('p').textContent = `Ничего не найдено по запросу «${state.librarySearchQuery.trim()}»`;
    } else if (emptyEl) {
      emptyEl.remove();
    }
  });
  return totalVisible;
}

if (libSearch) {
  libSearch.addEventListener('input', (e) => {
    state.librarySearchQuery = e.target.value;
    applyLibrarySearchFilter();
  });
}

// --- Track Downloads ---
//
// The native side hands the URL to the system DownloadManager, which owns the
// transfer and posts its own progress notification. So there is no progress
// callback here on purpose — the only feedback this layer owes the user is that
// the request was accepted (or why it was not).

function formatDownloadQualityLabel() {
  const q = String(localStorage.getItem('ym_audio_quality') || '320');
  return q === '1000' ? 'FLAC' : 'MP3';
}

function downloadStorageKey(fileName) {
  return `ym_downloaded:${fileName}`;
}

function downloadVariantKey(trackId, toCache, quality = '') {
  return `${String(trackId)}:${toCache ? 'cache' : 'library'}:${toCache ? 'nq' : (quality || 'lossless')}`;
}

const DOWNLOADED_TRACKS_KEY = 'ym_downloaded_tracks_v1';
const pendingDownloadMetadata = new Map();
const activeDownloadIds = new Set();

function getDownloadedTrackRegistry() {
  try {
    const value = JSON.parse(localStorage.getItem(DOWNLOADED_TRACKS_KEY) || '[]');
    return Array.isArray(value) ? value : [];
  } catch (_) {
    return [];
  }
}

function isTrackDownloaded(trackId, artist, title) {
  if (trackId && localStorage.getItem(`ym_downloaded_track:${String(trackId)}`) === '1') return true;
  if (trackId && getDownloadedTrackRegistry().some(item => String(item.id) === String(trackId))) return true;
  return Boolean(artist && title && localStorage.getItem(
    downloadStorageKey(buildDownloadFileName(artist, title, 'flac'))
  ) === '1');
}

function hasDownloadedVariant(trackId, toCache, quality) {
  const extension = quality === 'lossless' ? '.flac' : '.mp3';
  return getDownloadedTrackRegistry().some(item =>
    String(item.id) === String(trackId) && Boolean(item.toCache) === Boolean(toCache) &&
    (toCache || item.quality === quality || (!item.quality && String(item.fileName || '').toLowerCase().endsWith(extension)))
  );
}

function setDownloadButtonsProgress(percent, active) {
  ['as-btn-download', 'as-btn-download-cache'].forEach((id) => {
    const button = document.getElementById(id);
    if (!button) return;
    button.classList.toggle('download-active', active);
    button.style.setProperty('--download-progress', `${Math.max(0, Math.min(100, percent))}%`);
  });
}

window.onTrackDownloadProgress = function(fileName, percent, done, error) {
  if (error) {
    const metadata = pendingDownloadMetadata.get(fileName);
    if (metadata) activeDownloadIds.delete(downloadVariantKey(metadata.id, metadata.toCache, metadata.quality));
    pendingDownloadMetadata.delete(fileName);
    setDownloadButtonsProgress(0, false);
    showToast(`Ошибка загрузки: ${error}`, 'bi-exclamation-triangle');
    return;
  }
  setDownloadButtonsProgress(percent, !done);
  if (done) {
    const metadata = pendingDownloadMetadata.get(fileName);
    pendingDownloadMetadata.delete(fileName);
    if (metadata) {
      activeDownloadIds.delete(downloadVariantKey(metadata.id, metadata.toCache, metadata.quality));
      localStorage.setItem(downloadStorageKey(fileName), '1');
      localStorage.setItem(`ym_downloaded_track:${metadata.id}`, '1');
      const records = getDownloadedTrackRegistry().filter(item =>
        !(String(item.id) === String(metadata.id) && item.fileName === fileName)
      );
      records.unshift({ ...metadata, fileName, completedAt: Date.now() });
      try { localStorage.setItem(DOWNLOADED_TRACKS_KEY, JSON.stringify(records)); } catch (_) {}
      if (document.getElementById('library-downloads-view')?.hidden === false) {
        renderDownloadedTracks();
      }
    }
    showToast(`Файл загружен: ${fileName}`, 'bi-check-circle-fill', 'success');
    if (typeof renderTracks === 'function') renderTracks();
  }
};

// Filenames come from track titles, which can carry any character. Strip the
// ones that are illegal in a path or that the native guard rejects.
function buildDownloadFileName(artist, title, ext, trackId) {
  const clean = (s) => String(s || '').replace(/[\\/:*?"<>|\x00-\x1f]/g, ' ').replace(/\s+/g, ' ').trim();
  const a = clean(artist);
  const t = clean(title) || 'track';
  const base = a ? `${a} - ${t}` : t;
  const idSuffix = trackId ? ` [${clean(trackId).slice(0, 18)}]` : '';
  return `${base.slice(0, Math.max(1, 120 - idSuffix.length))}${idSuffix}.${ext}`;
}

// The stream URL encodes the codec in its path (get-flac vs get-mp3), which is
// the only reliable signal — Liberty DB entries are always MP3.
function detectAudioFormat(streamUrl) {
  const url = String(streamUrl || '');
  if (url.includes('/get-flac/') || url.includes('.flac')) {
    return { ext: 'flac', mime: 'audio/flac' };
  }
  return { ext: 'mp3', mime: 'audio/mpeg' };
}

// Resolve one track's stream URL and hand it to DownloadManager. Deliberately
// silent so the batch path can enqueue a whole library without a toast per
// track; downloadTrackToDevice() wraps this with user-facing feedback.
async function enqueueTrackDownload(track, artistName, trackId, toCache, qualityOverride) {
  if (!trackId || !state.token) return false;
  if (!(window.AndroidBridge && typeof window.AndroidBridge.downloadTrack === 'function')) return false;
  const preferred=Number(localStorage.getItem('ym_audio_quality')||320);
  const downloadQuality = toCache ? 'nq' : (qualityOverride || (preferred===1000?'lossless':preferred>=320?'hq':preferred>=192?'nq':'lq'));
  if (hasDownloadedVariant(trackId, toCache, downloadQuality)) return true;
  const activeKey = downloadVariantKey(trackId, toCache, downloadQuality);
  if (activeDownloadIds.has(activeKey)) return true;
  activeDownloadIds.add(activeKey);

  let streamUrl;
  let downloadInfo;
  try {
    // Request exact codecs: MP3 for lossy, FLAC (native or M4A container) for lossless.
    downloadInfo = await YandexClient.getDownloadInfo(trackId, state.token, downloadQuality);
    // getDownloadInfo follows the PC client and returns `url`; the playback
    // resolver uses the older `streamUrl` field.
    streamUrl = downloadInfo && (downloadInfo.url || downloadInfo.streamUrl);
    let streamHost = 'none';
    try {
      streamHost = streamUrl ? new URL(streamUrl).hostname : 'none';
    } catch (_) {
      streamHost = 'invalid';
    }
    ylog('DOWNLOAD', `file info resolved track=${trackId} quality=${downloadQuality} host=${streamHost}`);
  } catch (e) {
    activeDownloadIds.delete(activeKey);
    ylogError('DOWNLOAD', `stream resolve failed track=${trackId}: ${e?.message || e}`);
    return false;
  }

  if (!streamUrl) {
    activeDownloadIds.delete(activeKey);
    ylogError('DOWNLOAD', `empty stream URL track=${trackId}`);
    return false;
  }
  // The native guard only accepts https; a relative URL would be rejected there.
  if (!/^https:\/\//i.test(streamUrl)) {
    activeDownloadIds.delete(activeKey);
    ylogError('DOWNLOAD', `unsupported stream scheme track=${trackId}`);
    return false;
  }

  const { ext, mime } = downloadInfo.codec === 'flac-mp4'
    ? { ext: 'm4a', mime: 'audio/mp4' }
    : downloadInfo.codec === 'flac' ? { ext: 'flac', mime: 'audio/flac' } : ['m4a','ogg','wav'].includes(downloadInfo.codec)?{ext:downloadInfo.codec,mime:downloadInfo.codec==='m4a'?'audio/mp4':downloadInfo.codec==='ogg'?'audio/ogg':'audio/wav'} : detectAudioFormat(streamUrl);
  const title = track.title || track.track?.title || 'Трек';
  const artist = artistName || (typeof track.artists === 'string' ? track.artists : '') || '';
  const publicFileName = buildDownloadFileName(artist, title, ext, trackId);
  // Keep cache and Music downloads distinct even if both happen to use the
  // same codec; the native bridge can then resolve/delete by filename safely.
  const fileName = toCache
    ? publicFileName.replace(/(\.[^.]+)$/, ' [cache]$1')
    : publicFileName;
  let coverUri = track.coverUri || track.cover || track.track?.coverUri ||
    track.track?.cover || track.track?.albums?.[0]?.coverUri || '';
  coverUri = FckCatalog.image(coverUri) || PLACEHOLDER_COVER;
  if (coverUri && !coverUri.startsWith('http')) coverUri = `https://${coverUri}`;
  pendingDownloadMetadata.set(fileName, {
    id: String(trackId),
    title: String(title),
    artist: String(artist),
    coverUri,
    mime, codec: downloadInfo.codec || ext,
    toCache: Boolean(toCache),
    quality: downloadQuality,
    artistId: getTrackArtistId(track), albumId: getTrackAlbum(track)?.id,
    explicit: Boolean(track.explicit || track.track?.contentWarning === 'explicit'),
    isLiberty: Boolean(downloadInfo.isLiberty), audioSource: downloadInfo.isLiberty ? (downloadInfo.source || 'FckCensorData') : 'yandex'
  });
  activeDownloadIds.add(activeKey);

  try {
    const ok = Boolean(window.AndroidBridge.downloadTrack(streamUrl, fileName, mime, toCache, downloadInfo.keyBase64 || ''));
    if (!ok) {
      pendingDownloadMetadata.delete(fileName);
      activeDownloadIds.delete(activeKey);
    }
    ylog('DOWNLOAD', `bridge enqueue track=${trackId} ok=${ok} cache=${Boolean(toCache)} file=${fileName}`);
    return ok;
  } catch (e) {
    pendingDownloadMetadata.delete(fileName);
    activeDownloadIds.delete(activeKey);
    ylogError('DOWNLOAD', `bridge exception track=${trackId}: ${e?.message || e}`);
    return false;
  }
}

async function downloadTrackToDevice(track, artistName, trackId, toCache) {
  if (!trackId) return;
  if (!state.token) {
    showToast('Сначала войдите в аккаунт', 'bi-exclamation-circle');
    return;
  }
  if (!(window.AndroidBridge && typeof window.AndroidBridge.downloadTrack === 'function')) {
    showToast('Скачивание доступно только в приложении', 'bi-exclamation-circle');
    return;
  }

  showToast('Получаю ссылку на аудио…', 'bi-cloud-arrow-down');
  let ok = false;
  try {
    ok = await enqueueTrackDownload(track, artistName, trackId, toCache);
  } catch (e) {
    ylogError('DOWNLOAD', `download preparation failed track=${trackId}: ${e?.message || e}`);
  }

  if (ok) {
    showToast(
      toCache ? `Скачиваю в кэш: ${track.title || 'Трек'}` : `Скачиваю в «Музыку»: ${track.title || 'Трек'}`,
      'bi-download',
      'success'
    );
  } else {
    showToast('Скачивание не началось', 'bi-exclamation-triangle');
  }
}

// Download every track in the collection. Stream URLs are resolved a few at a
// time: firing a few hundred download-info requests at once would trip Yandex
// rate limiting and fail the whole batch. Enqueueing itself is cheap, so the
// bottleneck is URL resolution, which is what the pool bounds.
let libraryDownloadRunning = false;

async function enqueueTrackDownloadWithRetry(track, artistName, trackId, toCache, quality) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const ok = await enqueueTrackDownload(track, artistName, trackId, toCache, quality);
    if (ok) return true;
    if (attempt < 2) {
      await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
    }
  }
  return false;
}

function openBulkDownloadSheet() {
  const sheet = document.getElementById('bulk-download-sheet');
  const content = document.getElementById('bulk-download-sheet-content');
  if (!sheet || libraryDownloadRunning) return;
  sheet.style.display = 'block';
  sheet.setAttribute('aria-hidden', 'false');
  setTimeout(() => { if (content) content.style.transform = 'translateY(0)'; }, 10);
}

function closeBulkDownloadSheet() {
  const sheet = document.getElementById('bulk-download-sheet');
  const content = document.getElementById('bulk-download-sheet-content');
  if (content) content.style.transform = 'translateY(100%)';
  if (sheet) sheet.setAttribute('aria-hidden', 'true');
  setTimeout(() => { if (sheet) sheet.style.display = 'none'; }, 300);
}

document.getElementById('bulk-download-backdrop')?.addEventListener('click', closeBulkDownloadSheet);
document.querySelectorAll('[data-bulk-download]').forEach(button => {
  button.addEventListener('click', () => {
    const mode = button.dataset.bulkDownload;
    closeBulkDownloadSheet();
    downloadWholeLibrary(document.getElementById('btn-download-all'), mode);
  });
});

async function downloadWholeLibrary(btn, mode = 'flac') {
  if (libraryDownloadRunning) {
    showToast('Скачивание уже идёт…', 'bi-hourglass-split');
    return;
  }
  if (!state.token) {
    showToast('Сначала войдите в аккаунт', 'bi-exclamation-circle');
    return;
  }
  if (!(window.AndroidBridge && typeof window.AndroidBridge.downloadTrack === 'function')) {
    showToast('Скачивание доступно только в приложении', 'bi-exclamation-circle');
    return;
  }

  const tracks = state.tracks || [];
  if (tracks.length === 0) {
    showToast('В коллекции нет треков', 'bi-exclamation-circle');
    return;
  }

  const toCache = mode === 'cache';
  const quality = mode === 'mp3' || toCache ? 'nq' : 'lossless';
  const formatLabel = toCache ? 'кэш приложения' : mode.toUpperCase();
  libraryDownloadRunning = true;
  if (btn) {
    btn.disabled = true;
    btn.classList.add('downloading');
    btn.title = `Скачиваю коллекцию в ${formatLabel}…`;
  }
  showToast(`Скачиваю ${tracks.length} треков: ${formatLabel}…`, 'bi-cloud-arrow-down');

  // Yandex/CDN frequently resets one of several simultaneous large audio
  // connections. Serializing the requests is slower but reliable and avoids
  // losing half of a collection download.
  const CONCURRENCY = 1;
  let cursor = 0;
  let ok = 0;
  let failed = 0;

  const worker = async () => {
    while (cursor < tracks.length) {
      const i = cursor++;
      const t = tracks[i];
      if (!t) continue;
      const raw = t.track || t;
      const id = String(raw.id || t.id || '');
      if (!id) { failed++; continue; }

      let artist = t.artists;
      if (Array.isArray(artist)) artist = artist.map(a => a && (a.name || a)).filter(Boolean).join(', ');
      else if (raw.artists) artist = raw.artists.map(a => a && a.name).filter(Boolean).join(', ');
      if (typeof artist !== 'string') artist = '';

      const enqueued = await enqueueTrackDownloadWithRetry(t, artist, id, toCache, quality);
      if (enqueued) ok++; else failed++;
      await new Promise((resolve) => setTimeout(resolve, 700));
    }
  };

  try {
    await Promise.all(Array.from({ length: Math.min(CONCURRENCY, tracks.length) }, worker));
  } catch (e) {
    console.error('Library download failed:', e);
  }

  libraryDownloadRunning = false;
  if (btn) {
    btn.disabled = false;
    btn.classList.remove('downloading');
    btn.title = 'Скачать все треки';
  }

  showToast(
    failed === 0
      ? `Передано на скачивание: ${ok}`
      : `Скачано ${ok}, не удалось ${failed}`,
    failed === 0 ? 'bi-check2-circle' : 'bi-exclamation-triangle',
    failed === 0 ? 'success' : 'warn'
  );
}

// --- Action Sheet (Three Dots) & Playlist Chooser ---
let activeMenuTrack = null;

function openActionSheet(track) {
  if (!track) return;
  activeMenuTrack = track;
  
  for (const [id,placement] of [['as-btn-play-next','next'],['as-btn-queue-add','end']]) {
    const button = document.getElementById(id);
    if (button) button.onclick = () => {closeActionSheet();enqueuePlayback([track],placement);};
  }
  const actionSheet = document.getElementById('action-sheet');
  const actionSheetContent = document.getElementById('action-sheet-content');
  const asCover = document.getElementById('as-cover');
  const asTitle = document.getElementById('as-title');
  const asArtist = document.getElementById('as-artist');
  const asBtnArtist = document.getElementById('as-btn-artist');
  const asBtnLike = document.getElementById('as-btn-like');
  const asLikeText = document.getElementById('as-like-text');
  const asBtnPlaylist = document.getElementById('as-btn-playlist');
  const asBtnReport = document.getElementById('as-btn-report');
  const asReportText = document.getElementById('as-report-text');

  let coverUrl = track.coverUri || track.cover || track.track?.coverUri || track.track?.cover || track.track?.albums?.[0]?.coverUri || '';
  coverUrl = FckCatalog.image(coverUrl) || PLACEHOLDER_COVER;
  if (coverUrl && !coverUrl.startsWith('http') && coverUrl !== PLACEHOLDER_COVER) {
    coverUrl = `https://${coverUrl}`;
  }
  if (!coverUrl) coverUrl = PLACEHOLDER_COVER;
  if (asCover) asCover.src = coverUrl;
  if (asTitle) asTitle.textContent = track.title || 'Трек';
  
  const artistName = formatArtistName(track.artists) || track.artist || formatArtistName(track.track?.artists) || '';
  if (asArtist) asArtist.textContent = artistName;

  if (asReportText) asReportText.textContent = 'Сообщить о цензуре';

  const trackId = String(track.track?.id || track.id || '');
  const artistId = getTrackArtistId(track);

  const album = getTrackAlbum(track);
  const albumButton = document.getElementById('as-btn-album');
  if (albumButton) {
    albumButton.hidden = !album?.id;
    albumButton.onclick = () => {
      closeActionSheet();
      dom.fullPlayer.classList.add('translateY-100');
      openAlbum(album.id, album.title || '', album.coverUri || '');
    };
  }

  // Track Vibe (Волна по треку)
  const asBtnTrackVibe = document.getElementById('as-btn-track-vibe');
  if (asBtnTrackVibe && trackId) {
    asBtnTrackVibe.style.display = 'flex';
    asBtnTrackVibe.onclick = () => {
      closeActionSheet();
      startTrackVibe(track);
    };
  }

  // Downloads. Both buttons share one handler; only the destination differs.
  // The label reflects the quality the user picked in settings, because
  // getStreamUrl already honours ym_audio_quality — so a lossless user gets a
  // FLAC file and everyone else an MP3 at their chosen bitrate.
  const asBtnDownload = document.getElementById('as-btn-download');
  const asBtnDownloadCache = document.getElementById('as-btn-download-cache');
  const asDownloadText = document.getElementById('as-download-text');

  const isNative = window.AndroidBridge && typeof window.AndroidBridge.downloadTrack === 'function';
  if (asDownloadText) {
    asDownloadText.textContent = isNative
      ? `Скачать трек (${FckCatalog.audioFor(trackId)&&(Number(localStorage.getItem('ym_audio_quality'))!==1000||['flac','flac-mp4'].includes(FckCatalog.audioFor(trackId).codec))?(FckCatalog.audioFor(trackId).codec==='flac-mp4'?'FLAC · M4A':String(FckCatalog.audioFor(trackId).codec||'mp3').toUpperCase())+' · подмена':formatDownloadQualityLabel()})`
      : 'Скачать трек (только в приложении)';
  }
  const showDownloads = isNative && Boolean(trackId);
  if (asBtnDownload) asBtnDownload.style.display = showDownloads ? 'flex' : 'none';
  if (asBtnDownloadCache) asBtnDownloadCache.style.display = showDownloads ? 'flex' : 'none';

  if (showDownloads) {
    const startDownload = (toCache) => downloadTrackToDevice(track, artistName, trackId, toCache);
    asBtnDownload.onclick = () => {
      closeActionSheet();
      startDownload(false);
    };
    asBtnDownloadCache.onclick = () => {
      closeActionSheet();
      startDownload(true);
    };
  }

  if (asBtnArtist) {
    if (artistId) {
      asBtnArtist.style.display = 'flex';
      asBtnArtist.onclick = () => {
        closeActionSheet();
        openArtist(artistId);
        dom.fullPlayer.classList.add('translateY-100');
      };
    } else {
      asBtnArtist.style.display = 'none';
    }
  }

  if (asBtnLike && trackId) {
    asBtnLike.style.display = 'flex';
    const isLiked = state.likedTrackIds ? state.likedTrackIds.has(trackId) : false;
    const actionHeart = asBtnLike.querySelector('svg use');
    if (actionHeart) {
      actionHeart.setAttribute('href', isLiked ? 'player-icons.svg#heart-fill' : 'ui-icons.svg#heart');
      actionHeart.parentElement.style.color = isLiked ? '#d79787' : '';
    }
    asLikeText.textContent = isLiked ? 'Удалить из коллекции' : 'Добавить в коллекцию';

    asBtnLike.onclick = async () => {
      if (asBtnLike.disabled) return;
      asBtnLike.disabled = true;
      closeActionSheet();
      const wasLiked = isLiked;
      const applyUI = (liked) => {
        if (state.likedTrackIds) {
          if (liked) state.likedTrackIds.add(trackId);
          else state.likedTrackIds.delete(trackId);
        }
        if (liked) {
          state.tracks = state.tracks.filter(t => String(t.id) !== trackId);
          state.tracks.unshift({ id: trackId, title: track.title, artists: artistName, coverUri: track.coverUri, explicit: track.explicit || track.track?.explicit, isLiberty: track.isLiberty, track: track.track || track });
        } else {
          state.tracks = state.tracks.filter(t => String(t.id) !== trackId);
        }
        renderTracks();
        if (state.currentTrack && String(state.currentTrack.id) === trackId) {
          syncPlayerLikeButton(liked);
        }
      };
      try {
        applyUI(!wasLiked);
        const res = await YandexClient.like(trackId, wasLiked ? 'unlike' : 'like', state.token);
        if (res && res.success === false) {
          // fetch() does not reject on 4xx/5xx, so a failed like used to look
          // successful forever. Put the UI back.
          applyUI(wasLiked);
          showToast('Не удалось изменить коллекцию', 'bi-exclamation-circle');
        }
      } catch (e) {
        console.error(e);
        applyUI(wasLiked);
        showToast('Сетевая ошибка', 'bi-wifi-off');
      } finally {
        asBtnLike.disabled = false;
      }
    };
  }

  // Copy track link
  const asBtnShare = document.getElementById('as-btn-share');
  if (asBtnShare && trackId) {
    asBtnShare.onclick = () => {
      const shareUrl = `https://music.yandex.ru/track/${trackId}`;
      copyToClipboard(shareUrl);
      showToast('Ссылка на трек скопирована');
      closeActionSheet();
    };
  }

  // Add to playlist
  if (asBtnPlaylist) {
    // Without a real track id the API call would be sent with an empty
    // track-ids list and produce a bogus result.
    if (trackId) {
      asBtnPlaylist.onclick = () => {
        closeActionSheet();
        openPlaylistChooser(trackId);
      };
    } else {
      asBtnPlaylist.style.display = 'none';
    }
  }

  if(asBtnReport)asBtnReport.disabled=false;
  // Report censorship
  if (asBtnReport && trackId) {
asBtnReport.onclick = async () => {
      if(asBtnReport.disabled)return;
      asReportText.textContent = 'Отправляется...';
      try {
        asBtnReport.disabled = true;
        await FckReports.report(trackId, 'track', false);
        asReportText.textContent = 'Сообщение зарегистрировано в FckCensor';
        setTimeout(() => closeActionSheet(), 1400);
      } catch(err) {
        asBtnReport.disabled = false;
        asReportText.textContent = 'Ошибка отправки — повторить';
        setTimeout(() => { if (asReportText) asReportText.textContent = 'Сообщить о цензуре'; }, 2000);
      }
    };
  }

  if (actionSheet) { actionSheet.style.display = 'block'; actionSheet.setAttribute('aria-hidden','false'); }
  setTimeout(() => {
    if (actionSheetContent) actionSheetContent.style.transform = 'translateY(0)';
  }, 10);
}

function closeActionSheet() {
  const actionSheet = document.getElementById('action-sheet');
  const actionSheetContent = document.getElementById('action-sheet-content');
  if (actionSheet) actionSheet.setAttribute('aria-hidden','true');
  if (actionSheetContent) actionSheetContent.style.transform = 'translateY(100%)';
  setTimeout(() => {
    if (actionSheet) actionSheet.style.display = 'none';
  }, 300);
}

// Playlist Chooser Logic
async function openPlaylistChooser(trackId) {
  const chooser = document.getElementById('playlist-chooser');
  const content = document.getElementById('playlist-chooser-content');
  const list = document.getElementById('playlist-chooser-list');
  
  chooser.style.display = 'block';
  chooser.setAttribute('aria-hidden','false');
  setTimeout(() => { content.style.transform = 'translateY(0)'; }, 10);
  list.innerHTML = '<div style="text-align:center; padding: 20px;">Загрузка плейлистов...</div>';
  
  try {
    const data = await YandexClient.getPlaylists(state.token);
    list.innerHTML = '';
    
    if (data.playlists && data.playlists.length > 0) {
      data.playlists.forEach(pl => {
        const item = document.createElement('div');
        item.className = 'track-item';
        item.style.padding = '10px';
        item.style.borderRadius = '8px';
        item.style.background = 'rgba(255,255,255,0.05)';
        item.innerHTML = `
          <img src="${pl.coverUri || PLACEHOLDER_COVER}" style="width: 44px; height: 44px; border-radius: 6px; margin-right: 12px; object-fit: cover;">
          <div style="flex: 1;">
            <div style="font-weight: bold; font-size: 15px;">${escapeHtml(pl.title)}</div>
            <div style="font-size: 12px; color: var(--text-secondary);">${pl.trackCount} треков</div>
          </div>
          <i class="bi bi-plus-circle" style="font-size: 20px; color: var(--accent-color);"></i>
        `;
        item.onclick = async () => {
          if(item.dataset.pending)return;
          item.dataset.pending='1';
          const savedItem=item.innerHTML;
          item.innerHTML = '<div style="padding: 10px; color: #fff;">Добавление...</div>';
          try {
            const addData = await YandexClient.addTrackToPlaylist(pl.kind, trackId, null, state.token);
            if (addData && addData.success) {
              showToast(`Трек добавлен в плейлист "${pl.title}"`, 'bi-check2-circle');
            } else {
              showToast('Не удалось добавить трек: ' + (addData?.error || 'Ошибка'), 'bi-exclamation-circle');
              item.innerHTML=savedItem;delete item.dataset.pending;return;
            }
          } catch(err) {
            showToast('Сетевая ошибка при добавлении в плейлист', 'bi-wifi-off');
            item.innerHTML=savedItem;delete item.dataset.pending;return;
          }
          closePlaylistChooser();
          closeActionSheet();
        };
        list.appendChild(item);
      });
    } else {
      list.innerHTML = '<p style="text-align:center; color:#aaa;">Нет доступных плейлистов</p>';
    }
  } catch(e) {
    list.innerHTML = '<p style="text-align:center; color:red;">Ошибка загрузки</p>';
  }
}

function closePlaylistChooser() {
  const chooser = document.getElementById('playlist-chooser');
  chooser?.setAttribute('aria-hidden','true');
  const content = document.getElementById('playlist-chooser-content');
  if (content) content.style.transform = 'translateY(100%)';
  setTimeout(() => {
    if (chooser) chooser.style.display = 'none';
  }, 300);
}

document.getElementById('playlist-chooser-bg')?.addEventListener('click', closePlaylistChooser);
document.getElementById('playlist-chooser-cancel')?.addEventListener('click', closePlaylistChooser);
document.getElementById('action-sheet-bg')?.addEventListener('click', closeActionSheet);
document.getElementById('as-btn-cancel')?.addEventListener('click', closeActionSheet);

// Button on full player header
const btnTrackMenu = document.getElementById('btn-track-menu');
if (btnTrackMenu) {
  btnTrackMenu.addEventListener('click', () => {
    const current = state.currentTrack || state.queue[state.queueIndex];
    if (current) {
      const isExplicit = current.explicit || current.contentWarning === 'explicit';
      const cover = current.cover || current.coverUri || current.track?.coverUri || current.track?.albums?.[0]?.coverUri || PLACEHOLDER_COVER;
      const trackData = {
        id: current.id,
        title: current.title,
        artists: current.artists || current.artist || (current.track?.artists || []).map(a => a.name).join(', '),
        coverUri: cover,
        explicit: isExplicit,
        isLiberty: current.isLiberty,
        artistId: getTrackArtistId(current),
        track: current.track || current
      };
      openActionSheet(trackData);
    }
  });
}

// Global click delegate for track items three-dots
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('track-dots') || e.target.closest('.track-dots')) {
    e.stopPropagation();
    const trackItem = e.target.closest('.track-item');
    if (!trackItem) return;
    
    if (trackItem._trackData) {
      openActionSheet(trackItem._trackData);
      return;
    }
    
    const titleEl = trackItem.querySelector('.track-title');
    const artistEl = trackItem.querySelector('.track-artist');
    const imgEl = trackItem.querySelector('img');
    
    let titleText = '';
    if (titleEl) {
      titleText = Array.from(titleEl.childNodes).filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();
    }
    
    const trackData = {
      title: titleText || 'Unknown',
      artists: artistEl ? artistEl.textContent : '',
      coverUri: imgEl ? imgEl.src : PLACEHOLDER_COVER
    };
    openActionSheet(trackData);
  }
});

// ==========================================
// Wave Screen Stats & Moods + Cloud Account Sync
// ==========================================
const WAVE_STATS_KEY = 'ym_wave_stats';
const STATS_PLAYLIST_PREFIX = '_ym_stats:';
let syncPlaylistKind = null;
// Cloud history-playlist sync state (declared here so it is initialised long
// before any of the async sync paths can touch it).
let pendingSyncTracks = [];
let syncTracksTimeout = null;
let syncedTrackIds = new Set();
const SYNCED_TRACK_IDS_LIMIT = 3000;
let syncResolveAttempts = 0;
let syncRetries = 0;
// Set when the account-side stats sync is known to be failing, so the UI can
// stop pretending the counters are safe in the cloud.
let statsSyncFailed = false;
let lastAudioSampleTime = null;
let lastAudioCurrentTrackId = null;

// Day key in the USER's local time, not UTC.
//
// `new Date().toISOString().slice(0,10)` is a UTC date, so for a Moscow listener
// (UTC+3) the daily counters rolled over at 03:00 local — everything heard
// between midnight and 3am was booked to the previous day, and "Треков сегодня"
// kept growing from last evening. The server cannot know the timezone, so the
// client owns this boundary and sends the date along with the counters.
function localDateKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

// NOTE: `waveStatsOwnerUid` itself is declared up in the "--- Init ---" block,
// because savePlaybackState() -> getWaveStats() reads it during
// restorePlaybackState(), which runs before this point in the file. A `let` read
// before its declaration is a TDZ ReferenceError, and savePlaybackState's outer
// catch has a silent fallback that would mask it. Do not re-declare it here.
function emptyWaveStats(today) {
  return {
    date: today,
    todayTracks: 0,
    todaySeconds: 0,
    totalTracks: 0,
    totalSeconds: 0,
    // Must be a real chip label. 'Моя Волна' matched none of the five mood
    // chips, so syncVibeMoodUI fell through to its default branch and the
    // Настроение card advertised a mood the user could never select.
    mood: 'Всё подряд'
  };
}

function getWaveStats() {
  const today = localDateKey();
  try {
    const raw = localStorage.getItem(WAVE_STATS_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      // Ownership check. Only a blob that is positively stamped with a DIFFERENT
      // uid is discarded: an unstamped blob is either legacy (predates stamping)
      // or from a session where the uid never resolved, and wiping those would
      // destroy a returning owner's own counters.
      if (waveStatsOwnerUid && data.uid && String(data.uid) !== String(waveStatsOwnerUid)) {
        ylog('SYNC', `discarding wave stats owned by another uid (${data.uid} != ${waveStatsOwnerUid})`);
        const fresh = emptyWaveStats(today);
        fresh.uid = waveStatsOwnerUid;
        try { localStorage.setItem(WAVE_STATS_KEY, JSON.stringify(fresh)); } catch (e) {}
        return fresh;
      }
      // Legacy shape migration: older builds stored {tracks, seconds} with no
      // split between "today" and "all time". The old counters were lifetime
      // values, so carry them into the totals only — copying them into *today*
      // inflated the daily figure by the entire history on upgrade.
      if (data.tracks !== undefined && data.totalTracks === undefined) {
        data.totalTracks = data.tracks || 0;
        data.totalSeconds = data.seconds || 0;
        data.todayTracks = 0;
        data.todaySeconds = 0;
      }
      // Day rollover: reset the daily counters. Persist immediately so the
      // stored date is consistent and a later save cannot write stale values.
      if (data.date !== today) {
        data.date = today;
        data.todayTracks = 0;
        data.todaySeconds = 0;
        try { localStorage.setItem(WAVE_STATS_KEY, JSON.stringify(data)); } catch (e) {}
      }
      return data;
    }
  } catch (e) {}
  const fresh = emptyWaveStats(today);
  if (waveStatsOwnerUid) fresh.uid = waveStatsOwnerUid;
  return fresh;
}

function saveWaveStats(stats) {
  try {
    // Stamp the owner so the next account on this device cannot inherit these
    // counters. Done here rather than at every call site because every write
    // funnels through this function.
    if (waveStatsOwnerUid && !stats.uid) stats.uid = waveStatsOwnerUid;
    localStorage.setItem(WAVE_STATS_KEY, JSON.stringify(stats));
    waveStatsDirty = false;
  } catch (e) {}
}

// The rAF loop calls accumulateListeningSeconds every frame. Writing to
// localStorage and repainting 5 DOM nodes 60-120x/second was the single biggest
// source of jank and battery drain. Accumulate in memory and persist at most
// once a second — getWaveStats() re-reads storage, so the pending delta has to
// be kept here or it would be thrown away.
let waveStatsDirty = false;
let lastWaveStatsPersist = 0;
let pendingSeconds = 0;

function accumulateListeningSeconds(sec) {
  if (!sec || sec <= 0) return;
  pendingSeconds += sec;
  waveStatsDirty = true;

  const now = Date.now();
  if (now - lastWaveStatsPersist >= 1000) {
    flushWaveStats();
  }
}

function flushWaveStats() {
  if (!waveStatsDirty && pendingSeconds === 0) return;
  const stats = getWaveStats();
  if (pendingSeconds > 0) {
    stats.todaySeconds = (stats.todaySeconds || 0) + pendingSeconds;
    stats.totalSeconds = (stats.totalSeconds || 0) + pendingSeconds;
    pendingSeconds = 0;
  }
  saveWaveStats(stats);
  lastWaveStatsPersist = Date.now();
  if (!document.hidden) updateWaveStatsDisplay();
}

function recordListeningProgress(forcedSeconds = 0) {
  if (forcedSeconds > 0) {
    accumulateListeningSeconds(forcedSeconds);
    if (typeof scheduleAccountStatsSync === 'function') scheduleAccountStatsSync();
    return;
  }

  if (!activePlayer || !state.isPlaying || activePlayer.paused) {
    lastAudioSampleTime = null;
    return;
  }

  const curTrackId = state.currentTrack?.id || 'current';
  const curPos = activePlayer.currentTime;
  if (typeof curPos !== 'number' || isNaN(curPos)) return;

  if (lastAudioCurrentTrackId !== curTrackId) {
    lastAudioCurrentTrackId = curTrackId;
    lastAudioSampleTime = curPos;
    return;
  }

  if (lastAudioSampleTime === null) {
    lastAudioSampleTime = curPos;
    return;
  }

  const delta = curPos - lastAudioSampleTime;
  lastAudioSampleTime = curPos;

  if (delta > 0 && delta < 900) {
    accumulateListeningSeconds(delta);
    if (typeof scheduleAccountStatsSync === 'function') scheduleAccountStatsSync();
  } else if (delta < 0) {
    lastAudioSampleTime = curPos;
  }
}

function recordTrackFinished() {
  const stats = getWaveStats();
  stats.todayTracks = (stats.todayTracks || 0) + 1;
  stats.totalTracks = (stats.totalTracks || 0) + 1;
  saveWaveStats(stats);
  updateWaveStatsDisplay();
  if (typeof scheduleAccountStatsSync === 'function') scheduleAccountStatsSync(true);
}

function formatDurationStats(totalSec) {
  if (!totalSec || totalSec <= 0) return '0 мин';
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  if (hours > 0) {
    return `${hours} ч ${mins} мин`;
  }
  return `${mins || 1} мин`;
}

function updateWaveStatsDisplay() {
  const stats = getWaveStats();
  const elTracks = document.getElementById('vibe-stat-tracks');
  const elTime = document.getElementById('vibe-stat-time');
  const elMood = document.getElementById('vibe-stat-mood');
  const elTotalTracks = document.getElementById('vibe-stat-total-tracks');
  const elTotalTime = document.getElementById('vibe-stat-total-time');

  // Top 3 original cards
  if (elTracks) elTracks.textContent = stats.todayTracks || 0;
  if (elTime) elTime.textContent = formatDurationStats(stats.todaySeconds || 0);
  if (elMood) elMood.textContent = stats.mood || 'Всё подряд';

  // Separate total cards below
  if (elTotalTracks) elTotalTracks.textContent = stats.totalTracks || 0;
  if (elTotalTime) elTotalTime.textContent = formatDurationStats(stats.totalSeconds || 0);

  const syncWarning = document.getElementById('vibe-sync-warning');
  if (syncWarning) syncWarning.classList.add('hidden');
}

async function syncWaveStatsFromAccount() {
  if (!state.token) {
    ylog('SYNC', 'skipped: no token');
    return;
  }

  await syncWaveHistoryPlaylist();
}

// The uid is resolved on-device because Yandex rejects the server's datacenter
// IP — the bot cannot call account/status itself. Prefer the value already
// fetched during login; fall back to a device-side lookup (which caches).
async function resolveStatsUid() {
  const adopt = (uid) => {
    const s = String(uid);
    waveStatsOwnerUid = s;
    return s;
  };
  const fromUser = state.user && (state.user.uid || state.user.id);
  if (fromUser) return adopt(fromUser);
  if (YandexClient.cachedUid) return adopt(YandexClient.cachedUid);
  if (!state.token || !YandexClient.getUid) return null;
  try {
    const uid = await YandexClient.getUid(state.token);
    return uid ? adopt(uid) : null;
  } catch (e) {
    ylogError('SYNC', 'could not resolve uid on device: ' + (e && e.message ? e.message : e));
    return null;
  }
}

async function syncStatsFromServer() {
  if (!state.token || !YandexClient.getServerStats) {
    ylog('SYNC', 'skipped: no token or stats client unavailable');
    return;
  }
  const uid = await resolveStatsUid();
  if (!uid) {
    ylog('SYNC', 'skipped: uid unavailable');
    return;
  }
  try {
    const remote = await YandexClient.getServerStats(uid);
    if (!remote || typeof remote !== 'object' || remote.error) {
      // An empty object means the user simply has no stats yet: push the local
      // counters up instead of treating it as a sync failure.
      await pushStatsToServer(uid);
      return;
    }

    const local = getWaveStats();
    const today = localDateKey();

    local.totalTracks = Math.max(local.totalTracks || 0, remote.totalTracks || 0);
    local.totalSeconds = Math.max(local.totalSeconds || 0, remote.totalSeconds || 0);
    if (remote.date === today) {
      local.todayTracks = Math.max(local.todayTracks || 0, remote.todayTracks || 0);
      local.todaySeconds = Math.max(local.todaySeconds || 0, remote.todaySeconds || 0);
    }
    saveWaveStats(local);
    updateWaveStatsDisplay();

    // The local copy may have been ahead (e.g. listening happened offline), so
    // write the merged result back rather than only pulling.
    await pushStatsToServer(uid);

    if (statsSyncFailed) ylog('SYNC', 'server stats sync recovered');
    statsSyncFailed = false;
  } catch (e) {
    ylogError('SYNC', 'read stats from server failed: ' + (e && e.message ? e.message : e));
    statsSyncFailed = true;
    // Repaint so the "статистика не синхронизируется" warning actually shows.
    // Without this, a failure during the first sync of a session — while the
    // user sits idle on the Wave tab — left the banner hidden and the counters
    // looking safely backed up when they were only on-device.
    updateWaveStatsDisplay();
  }
}

async function pushStatsToServer(uidHint) {
  if (!state.token || !YandexClient.saveServerStats) return false;
  const uid = uidHint || await resolveStatsUid();
  if (!uid) {
    ylog('SYNC', 'write skipped: uid unavailable');
    return false;
  }
  try {
    const stats = getWaveStats();
    await YandexClient.saveServerStats(uid, {
      totalTracks: stats.totalTracks || 0,
      totalSeconds: stats.totalSeconds || 0,
      todayTracks: stats.todayTracks || 0,
      todaySeconds: stats.todaySeconds || 0,
      date: stats.date || localDateKey()
    });
    if (statsSyncFailed) ylog('SYNC', 'server stats sync recovered');
    statsSyncFailed = false;
    updateWaveStatsDisplay();
    return true;
  } catch (e) {
    ylogError('SYNC', 'write stats to server failed: ' + (e && e.message ? e.message : e));
    statsSyncFailed = true;
    updateWaveStatsDisplay();
    return false;
  }
}

// Resolve (creating it if needed) the hidden account playlist that stores the
// Wave history. Its title carries no counters — only the marker prefix.
async function syncWaveHistoryPlaylist() {
  if (!state.token || !YandexClient.getUserPlaylistsRaw) return;
  try {
    const playlists = await YandexClient.getUserPlaylistsRaw(state.token);
    const statPl = (playlists || []).find(p => p.title && p.title.startsWith(STATS_PLAYLIST_PREFIX));
    if (statPl) {
      syncPlaylistKind = statPl.kind;

      // Restore previously played Wave tracks so the Wave never repeats after a reinstall
      if (YandexClient.getPlaylist) {
        const plData = await YandexClient.getPlaylist(statPl.kind, state.token);
        if (plData && plData.tracks && plData.tracks.length > 0) {
          state.vibeHistory = state.vibeHistory || new Set();
          // The playlist is newest-first (tracks are inserted at position 0),
          // so reverse it to get the chronological order the dedup engine expects.
          const ordered = plData.tracks.slice().reverse();
          ordered.forEach(tr => {
            if (tr && tr.id) state.vibeHistory.add(String(tr.id));
            if (tr && tr.id) syncedTrackIds.add(String(tr.id));
          });
          // Trim to the dedup window, keeping the most recent entries.
          while (state.vibeHistory.size > VIBE_DEDUP_LIMIT) {
            const iter = state.vibeHistory.values();
            state.vibeHistory.delete(iter.next().value);
          }
          if (typeof saveVibeHistory === 'function') saveVibeHistory();
        }
      }
      return;
    }

    const created = await YandexClient.createPrivatePlaylist(STATS_PLAYLIST_PREFIX + 'wave-history', state.token);
    if (created && created.kind) {
      syncPlaylistKind = created.kind;
      ylog('SYNC', 'created wave history playlist kind=' + created.kind);
    } else {
      ylogError('SYNC', 'could not create wave history playlist');
    }
  } catch (e) {
    // Dedup history is a nice-to-have: losing it only means the Wave may repeat
    // a few tracks, so it must not raise the "stats not syncing" warning.
    ylogError('SYNC', 'wave history playlist sync failed: ' + (e && e.message ? e.message : e));
  }
}

// Add played track to account sync playlist in background
function addTrackToCloudSync(trackId, albumId) {
  if (!state.token || !trackId) return;
  const id = String(trackId);
  if (syncedTrackIds.has(id)) return;
  pendingSyncTracks.push({ id, albumId: String(albumId || 0) });
  if (syncTracksTimeout) return;
  syncTracksTimeout = setTimeout(flushCloudSyncQueue, 8000);
}

async function flushCloudSyncQueue() {
  syncTracksTimeout = null;
  if (!pendingSyncTracks.length) return;
  // Resolve the target playlist BEFORE draining the buffer. The old code
  // splice()d the queue first and then bailed out when the playlist was not
  // known yet, silently throwing the whole batch away.
  if (!syncPlaylistKind || !YandexClient.addTrackToPlaylist) {
    // Bounded waiting: the playlist is created by scheduleAccountStatsSync, but
    // if that never happens we must not retry forever.
    if (syncResolveAttempts >= 8) {
      pendingSyncTracks = [];
      syncResolveAttempts = 0;
      return;
    }
    syncResolveAttempts++;
    syncTracksTimeout = setTimeout(flushCloudSyncQueue, 4000);
    return;
  }
  syncResolveAttempts = 0;
  const toSend = pendingSyncTracks.splice(0, pendingSyncTracks.length);
  try {
    for (const t of toSend) {
      await YandexClient.addTrackToPlaylist(syncPlaylistKind, t.id, t.albumId, state.token);
      syncedTrackIds.add(t.id);
    }
    while (syncedTrackIds.size > SYNCED_TRACK_IDS_LIMIT) {
      const iter = syncedTrackIds.values();
      syncedTrackIds.delete(iter.next().value);
    }
  } catch (e) {
    console.warn("Cloud sync add track error:", e);
    // Re-queue only what we failed to push (succeeded ids are already recorded),
    // capped so the buffer cannot grow without bound, and retry a limited
    // number of times instead of forever.
    const failed = toSend.filter(t => !syncedTrackIds.has(t.id));
    if (syncRetries < 4) {
      syncRetries++;
      pendingSyncTracks = failed.concat(pendingSyncTracks).slice(0, 500);
      if (!syncTracksTimeout) syncTracksTimeout = setTimeout(flushCloudSyncQueue, 15000);
    } else {
      syncRetries = 0;
      pendingSyncTracks = [];
    }
  }
}

let syncTimeout = null;
function scheduleAccountStatsSync(immediate = false) {
  if (syncTimeout) {
    if (!immediate) return;
    clearTimeout(syncTimeout);
    syncTimeout = null;
  }
  syncTimeout = setTimeout(async () => {
    syncTimeout = null;
    if (!state.token) return;
    await pushStatsToServer();
  }, immediate ? 100 : 20000);
}

// Global Lifecycle Listeners for Accurate Background Tracking
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    recordListeningProgress();
    flushWaveStats();
    updateWaveStatsDisplay();
    // renderAuraFrame() parks itself while the document is hidden, so the aura
    // needs an explicit nudge to come back — otherwise it stays frozen until the
    // next view navigation happens to call startAuraLoop().
    if (typeof startAuraLoop === 'function') startAuraLoop();
  } else {
    // Persist whatever is still pending before the WebView can be frozen.
    flushWaveStats();
  }
});
window.addEventListener('focus', () => {
  recordListeningProgress();
  flushWaveStats();
  updateWaveStatsDisplay();
});
window.addEventListener('beforeunload', () => {
  recordListeningProgress();
  flushWaveStats();
  scheduleAccountStatsSync(true);
});
window.addEventListener('pagehide', () => {
  flushWaveStats();
  scheduleAccountStatsSync(true);
});

function syncVibeMoodUI(moodName) {
  const targetMood = moodName || (typeof getWaveStats === 'function' ? getWaveStats().mood : null) || 'Всё подряд';
  const chips = document.querySelectorAll('.vibe-chip');
  let matched = false;
  chips.forEach(chip => {
    const text = chip.textContent.trim();
    if (text === targetMood) {
      chip.classList.add('active');
      matched = true;
      try {
        chip.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      } catch (e) {}
    } else {
      chip.classList.remove('active');
    }
  });

  if (!matched && chips.length > 0) {
    chips[0].classList.add('active');
  }

  const currentMoodLabel = document.getElementById('vibe-current-mood');
  if (currentMoodLabel) currentMoodLabel.textContent = targetMood;
  const moodCaption = document.getElementById('wave-card-caption');
  if (moodCaption) moodCaption.textContent = `${targetMood} · музыка под ваш вкус`;
  const moodKey = Array.from(chips).find(chip => chip.classList.contains('active'))?.dataset.mood || 'all';
  const moodColors = { all: '#bfc2bf', energy: '#d0a671', calm: '#9eb4be', happy: '#d1b878', discover: '#afa2c2' };
  document.getElementById('wave-card')?.style.setProperty('--wave-mood', moodColors[moodKey] || moodColors.all);

  const elMood = document.getElementById('vibe-stat-mood');
  if (elMood) elMood.textContent = targetMood;

  const subEl = document.querySelector('.vibe-subtitle');
  if (subEl) {
    if (targetMood && targetMood !== 'Всё подряд') {
      subEl.textContent = `Настроение: ${targetMood}`;
    } else if (state.currentStation && state.currentStation.startsWith('track:')) {
      subEl.textContent = `Волна по треку: ${state.currentTrack?.title || ''}`;
    } else {
      subEl.textContent = 'Музыка, которая вам понравится';
    }
  }
}

const VIBE_MOOD_SETTINGS_MAP = {
  'all': { moodEnergy: 'all', diversity: 'default' },
  'energy': { moodEnergy: 'active', diversity: 'default' },
  'calm': { moodEnergy: 'calm', diversity: 'default' },
  'happy': { moodEnergy: 'fun', diversity: 'default' },
  'discover': { moodEnergy: 'all', diversity: 'discover' }
};

function initVibeMoodChips() {
  initHomeScreen();
  const stats = getWaveStats();
  const savedMood = localStorage.getItem('ym_active_vibe_mood') || stats.mood || 'Всё подряд';
  syncVibeMoodUI(savedMood);

  const chips = document.querySelectorAll('.vibe-chip');
  chips.forEach(chip => {
    chip.addEventListener('click', async () => {
      const moodRequestId = ++state.moodRequestSeq;
      const moodPlaybackRequest = playbackRequestId;
      const moodName = chip.textContent.trim();
      const moodKey = chip.getAttribute('data-mood') || 'all';
      const curStats = getWaveStats();
      curStats.mood = moodName;
      saveWaveStats(curStats);
      localStorage.setItem('ym_active_vibe_mood', moodName);
      syncVibeMoodUI(moodName);
      updateWaveStatsDisplay();

      const settings = VIBE_MOOD_SETTINGS_MAP[moodKey] || { moodEnergy: 'all', diversity: 'default' };

      // Отправляем настройки в Яндекс Ротор
      if (state.token && YandexClient.setVibeSettings) {
        try {
          const res = await YandexClient.setVibeSettings(settings.moodEnergy, settings.diversity, state.token);
          if (moodRequestId !== state.moodRequestSeq) return;
          if (res && res.success === false) {
            showToast(`Ротор не принял настроение «${moodName}»`, 'bi-exclamation-circle');
          } else {
            showToast(`Настроение: ${moodName}`, 'bi-check2-circle');
          }
        } catch (e) {
          console.warn('Failed to update vibe settings:', e);
          showToast('Не удалось применить настроение', 'bi-wifi-off');
        }
      } else {
        // Without a token the mood is only stored locally — say so instead of
        // silently showing a selected chip that Rotor knows nothing about.
        showToast(`Настроение: ${moodName} (применится после входа)`, 'bi-exclamation-circle');
      }

      if (state.queueMode === 'vibe' && (!state.currentStation || state.currentStation === 'user:onyourwave')) {
        updatePlaybackContextHeader('ИГРАЕТ ИЗ ВОЛНЫ', moodName === 'Всё подряд' ? 'Моя Волна' : `Моя Волна • ${moodName}`);

        // Start a track from the new mood right away. The old code kept the
        // currently playing (old-mood) track at the head of the rebuilt queue
        // and only preloaded, so the new mood was first heard after the rest of
        // the queue drained — "takes effect after several songs".
        //
        // A background refill may be in flight with the OLD settings. Instead
        // of bailing out, mark its result stale: fetchMoreVibeTracks appends to
        // state.queue, which would push old-mood tracks back in behind the new
        // ones.
        if (moodRequestId !== state.moodRequestSeq || moodPlaybackRequest !== playbackRequestId) return;
        state.isFetchingVibe = false;
        try {
          const data = await YandexClient.getVibe(state.token, null, 'user:onyourwave');
          if (moodRequestId !== state.moodRequestSeq || moodPlaybackRequest !== playbackRequestId || state.queueMode !== 'vibe') return;
          if (data && data.tracks && data.tracks.length > 0) {
            let nextTracks = dedupeVibeBatch(data.tracks, null, 100);
            rememberVibeBatch(nextTracks, data.batchId);
            if (nextTracks.length === 0) return;
            state.queue = nextTracks;
            state.queueIndex = 0;
            const firstTrack = state.queue[0];
            sendFeedback('radioStarted', firstTrack.id, 0);
            playQueueTrack(firstTrack);
          }
        } catch (err) {
          console.warn('Failed to reload vibe queue for new mood:', err);
        }
      }
    });
  });
}

// The selected mood lives on the Rotor account server-side, but if it is ever
// reset there (or the user signs into another account) the chip would claim one
// mood while Rotor played another. Re-apply it once per session.
async function reapplySavedVibeMood() {
  if (!state.token || !YandexClient || !YandexClient.setVibeSettings) return;
  const savedMood = localStorage.getItem('ym_active_vibe_mood') || getWaveStats().mood;
  if (!savedMood) return;
  const chip = Array.from(document.querySelectorAll('.vibe-chip'))
    .find(c => c.textContent.trim() === savedMood);
  const moodKey = (chip && chip.getAttribute('data-mood')) || 'all';
  const settings = VIBE_MOOD_SETTINGS_MAP[moodKey] || { moodEnergy: 'all', diversity: 'default' };
  try {
    await YandexClient.setVibeSettings(settings.moodEnergy, settings.diversity, state.token);
  } catch (e) {
    console.warn('Could not re-apply saved vibe mood:', e);
  }
}

// ==========================================
// Web Audio API Equalizer & Audio Quality
// ==========================================
let eqAudioCtx = null;
let eqFilters = [];
let eqSourceA = null;
let eqSourceB = null;
let vibeAuraAnalyser = null;
let vibeAuraFreqData = null;

const EQ_FREQUENCIES = [60, 230, 910, 3600, 14000];
const EQ_PRESETS = {
  flat: [0, 0, 0, 0, 0],
  bass: [7, 5, 0, 0, -1],
  rock: [5, 3, -1, 3, 5],
  pop: [-1, 2, 4, 3, -1],
  electronic: [6, 4, 0, 2, 5],
  vocal: [-2, -1, 5, 3, 1],
  jazz: [3, 2, -1, 2, 3],
  custom: null
};

function initEqualizerAudioNode() {
  if (eqAudioCtx) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    try {
      eqAudioCtx = new AudioContextClass({ latencyHint: 'playback' });
    } catch (_) {
      eqAudioCtx = new AudioContextClass();
    }

    eqFilters = EQ_FREQUENCIES.map((freq, idx) => {
      const filter = eqAudioCtx.createBiquadFilter();
      if (idx === 0) {
        filter.type = 'lowshelf';
      } else if (idx === EQ_FREQUENCIES.length - 1) {
        filter.type = 'highshelf';
      } else {
        filter.type = 'peaking';
        filter.Q.value = 1.0;
      }
      filter.frequency.value = freq;
      filter.gain.value = 0;
      return filter;
    });

    for (let i = 0; i < eqFilters.length - 1; i++) {
      eqFilters[i].connect(eqFilters[i + 1]);
    }
    eqFilters[eqFilters.length - 1].connect(eqAudioCtx.destination);

    if (playerA && !eqSourceA) {
      eqSourceA = eqAudioCtx.createMediaElementSource(playerA);
      eqSourceA.connect(eqFilters[0]);
    }
    if (playerB && !eqSourceB) {
      eqSourceB = eqAudioCtx.createMediaElementSource(playerB);
      eqSourceB.connect(eqFilters[0]);
    }
  } catch (e) {
    console.warn("Equalizer Web Audio init warning:", e);
  }
}

function ensureVibeAudioAnalysis() {
  // Never hijack <audio> into software Web Audio unless the user enabled EQ.
  // Keeping native <audio> playback eliminates crackling, pops, and high CPU load.
  if (!eqAudioCtx) return;
  try {
    if (eqAudioCtx.state === 'suspended') {
      eqAudioCtx.resume().catch(() => {});
    }
    if (eqAudioCtx && !vibeAuraAnalyser) {
      vibeAuraAnalyser = eqAudioCtx.createAnalyser();
      vibeAuraAnalyser.fftSize = 64;
      vibeAuraAnalyser.smoothingTimeConstant = 0.78;
      vibeAuraFreqData = new Uint8Array(vibeAuraAnalyser.frequencyBinCount);
      const output = eqFilters[eqFilters.length - 1];
      if (output) {
        output.disconnect(eqAudioCtx.destination);
        output.connect(vibeAuraAnalyser);
        vibeAuraAnalyser.connect(eqAudioCtx.destination);
      }
    }
  } catch (e) {
    // If inserting the analyser failed after disconnecting the EQ output,
    // restore the original signal path so playback never becomes silent.
    try {
      const output = eqFilters[eqFilters.length - 1];
      if (output && eqAudioCtx) output.connect(eqAudioCtx.destination);
    } catch (_) {}
    console.warn('Vibe audio analysis unavailable:', e);
  }
}

// ym_eq_bands was the only unguarded JSON.parse in the app. A corrupt value
// (or a valid but non-array one, e.g. "{}") threw inside
// initEqualizerAndQualityUI during DOMContentLoaded; because that handler body
// has no try/catch, every statement after it — the aura, gestures, home
// releases, the in-app updater — silently never ran, leaving a half-initialized
// app with no console error to point at the cause. Declared as a function so it
// hoists ahead of both callers.
function readEqBands() {
  const fallback = [0, 0, 0, 0, 0];
  try {
    const raw = localStorage.getItem('ym_eq_bands');
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length !== 5) return fallback;
    const nums = parsed.map(n => {
      const v = Number(n);
      if (!Number.isFinite(v)) return 0;
      return Math.max(-12, Math.min(12, Math.round(v)));
    });
    return nums;
  } catch (e) {
    // Corrupt storage: fall back to a flat response and rewrite it so the bad
    // value cannot keep throwing on every launch.
    try { localStorage.setItem('ym_eq_bands', JSON.stringify(fallback)); } catch (_) {}
    return fallback;
  }
}

function applyEqualizerSettings() {
  const isEnabled = localStorage.getItem('ym_eq_enabled') === 'true';
  const bands = readEqBands();

  if (isEnabled && !eqAudioCtx) {
    initEqualizerAudioNode();
  }

  if (eqAudioCtx && eqAudioCtx.state === 'suspended') {
    eqAudioCtx.resume().catch(() => {});
  }

  eqFilters.forEach((filter, i) => {
    const gainVal = isEnabled ? (bands[i] || 0) : 0;
    try {
      filter.gain.setValueAtTime(gainVal, eqAudioCtx?.currentTime || 0);
    } catch (e) {}
  });
}

function initEqualizerAndQualityUI() {
  const toggle = document.getElementById('toggle-equalizer');
  const controls = document.getElementById('eq-controls');
  const presetSelect = document.getElementById('setting-eq-preset');
  const tracks = [0, 1, 2, 3, 4].map(i => document.getElementById(`eq-track-${i}`));
  const hiddenInputs = [0, 1, 2, 3, 4].map(i => document.getElementById(`eq-band-${i}`));
  const valLabels = [0, 1, 2, 3, 4].map(i => document.getElementById(`eq-val-${i}`));
  const fillBars = [0, 1, 2, 3, 4].map(i => document.getElementById(`eq-fill-${i}`));
  const thumbs = [0, 1, 2, 3, 4].map(i => document.getElementById(`eq-thumb-${i}`));

  const isEnabled = localStorage.getItem('ym_eq_enabled') === 'true';
  const savedPreset = localStorage.getItem('ym_eq_preset') || 'flat';
  let bands = readEqBands();

  // setupYmSelect returns a {get value / set value} handle; writing `.value`
  // onto the raw DOM element instead does nothing (it is not a form control).
  // These hold the handles so the dropdown label can actually be driven.
  let presetSelectWidget = null;
  let qualitySelectWidget = null;

  function updateSliderVisual(i, val) {
    const sl = hiddenInputs[i];
    const lbl = valLabels[i];
    const fill = fillBars[i];
    const thumb = thumbs[i];
    const num = parseInt(val, 10) || 0;
    if (sl) sl.value = num;

    if (lbl) {
      lbl.textContent = (num > 0 ? `+${num}` : `${num}`) + ' dB';
      lbl.classList.remove('boost', 'cut');
      if (num > 0) lbl.classList.add('boost');
      else if (num < 0) lbl.classList.add('cut');
    }

    const ratio = Math.max(0, Math.min(1, (num + 12) / 24));
    const topPx = 11 + (1 - ratio) * 118;

    if (thumb) {
      thumb.style.top = `${topPx}px`;
    }

    if (fill) {
      if (num > 0) {
        fill.style.top = `${topPx}px`;
        fill.style.height = `${70 - topPx}px`;
        fill.style.background = 'var(--accent-color, #f4f6fb)';
      } else if (num < 0) {
        fill.style.top = `70px`;
        fill.style.height = `${topPx - 70}px`;
        fill.style.background = '#4da3ff';
      } else {
        fill.style.top = `70px`;
        fill.style.height = '0px';
      }
    }
  }

  // Initial populate of sliders and fills
  bands.forEach((val, i) => {
    updateSliderVisual(i, val);
  });

  // Pointer drag handling on custom tracks
  function setBandFromPointer(i, clientY) {
    const track = tracks[i];
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const padding = 11;
    const trackHeight = rect.height - padding * 2;
    const clampedY = Math.max(rect.top + padding, Math.min(rect.bottom - padding, clientY));
    const ratio = 1 - (clampedY - (rect.top + padding)) / trackHeight;
    const val = Math.round(-12 + ratio * 24);
    bands[i] = val;
    updateSliderVisual(i, val);
    // A manual drag moves the sound off any named preset — the dropdown must
    // say so. This used to write .value onto the DOM node, which is a no-op, so
    // the label stayed on the old preset after the user dragged a slider.
    if (presetSelectWidget) presetSelectWidget.value = 'custom';
    localStorage.setItem('ym_eq_preset', 'custom');
    localStorage.setItem('ym_eq_bands', JSON.stringify(bands));
    applyEqualizerSettings();
  }

  tracks.forEach((track, i) => {
    if (!track) return;
    track.addEventListener('pointerdown', (e) => {
      track.setPointerCapture(e.pointerId);
      track.classList.add('dragging');
      setBandFromPointer(i, e.clientY);
    });
    track.addEventListener('pointermove', (e) => {
      if (track.hasPointerCapture(e.pointerId)) {
        setBandFromPointer(i, e.clientY);
      }
    });
    const release = (e) => {
      if (track.hasPointerCapture(e.pointerId)) {
        track.releasePointerCapture(e.pointerId);
      }
      track.classList.remove('dragging');
    };
    track.addEventListener('pointerup', release);
    track.addEventListener('pointercancel', release);
  });

  if (toggle) {
    toggle.checked = isEnabled;
    if (controls) {
      if (isEnabled) controls.classList.remove('disabled');
      else controls.classList.add('disabled');
    }
    toggle.addEventListener('change', () => {
      const en = toggle.checked;
      localStorage.setItem('ym_eq_enabled', en ? 'true' : 'false');
      if (controls) {
        if (en) controls.classList.remove('disabled');
        else controls.classList.add('disabled');
      }
      if (eqAudioCtx && eqAudioCtx.state === 'suspended') {
        eqAudioCtx.resume().catch(() => {});
      }
      initEqualizerAudioNode();
      applyEqualizerSettings();
      showToast(en ? 'Эквалайзер включен' : 'Эквалайзер выключен');
    });
  }

  if (presetSelect) {
    presetSelectWidget = setupYmSelect(presetSelect, (p) => {
      localStorage.setItem('ym_eq_preset', p);
      if (EQ_PRESETS[p]) {
        bands = [...EQ_PRESETS[p]];
        localStorage.setItem('ym_eq_bands', JSON.stringify(bands));
        bands.forEach((val, i) => {
          updateSliderVisual(i, val);
        });
      }
      applyEqualizerSettings();
    });
    // Reflect the persisted preset. Without this the sliders restore correctly
    // (bands are read from ym_eq_bands) while the dropdown still reads "Flat".
    if (presetSelectWidget) presetSelectWidget.value = savedPreset;
  }

// Audio Quality Setting
  const qualitySelect = document.getElementById('setting-audio-quality');
  const qualityLabel = document.getElementById('audio-quality-label');
  const savedQuality = localStorage.getItem('ym_audio_quality') || '320';
  const qualityText = (q) => (String(q) === '1000' ? 'Lossless (FLAC)' : `${q} kbps`);
  if (qualitySelect) {
    qualitySelectWidget = setupYmSelect(qualitySelect, (q) => {
      localStorage.setItem('ym_audio_quality', q);
      if (qualityLabel) qualityLabel.textContent = qualityText(q);
      showToast(`Качество звука: ${qualityText(q)}`, 'bi-check2-circle');
    });
    // Same story: the separate quality label was updated from savedQuality, but
    // the dropdown itself kept showing the first option after a reload.
    if (qualitySelectWidget) qualitySelectWidget.value = savedQuality;
    if (qualityLabel) qualityLabel.textContent = qualityText(savedQuality);
  }

  // Crossfade Setting
  const toggleCrossfade = document.getElementById('toggle-crossfade');
  const crossfadeDurationWrap = document.getElementById('crossfade-duration-wrap');
  const crossfadeSlider = document.getElementById('crossfade-slider');
  const crossfadeVal = document.getElementById('crossfade-val');

  if (toggleCrossfade) {
    toggleCrossfade.checked = crossfadeEnabled;
    if (crossfadeDurationWrap) {
      crossfadeDurationWrap.style.display = crossfadeEnabled ? 'flex' : 'none';
    }
    toggleCrossfade.addEventListener('change', () => {
      crossfadeEnabled = toggleCrossfade.checked;
      localStorage.setItem('ym_crossfade_enabled', crossfadeEnabled ? 'true' : 'false');
      if (crossfadeDurationWrap) {
        crossfadeDurationWrap.style.display = crossfadeEnabled ? 'flex' : 'none';
      }
      showToast(crossfadeEnabled ? `Кроссфейд включен (${crossfadeSec} сек)` : 'Кроссфейд отключен');
    });
  }

  if (crossfadeSlider) {
    crossfadeSlider.value = crossfadeSec;
    if (crossfadeVal) crossfadeVal.textContent = `${crossfadeSec} сек`;
    crossfadeSlider.addEventListener('input', () => {
      crossfadeSec = parseInt(crossfadeSlider.value, 10);
      if (crossfadeVal) crossfadeVal.textContent = `${crossfadeSec} сек`;
    });
    crossfadeSlider.addEventListener('change', () => {
      crossfadeSec = parseInt(crossfadeSlider.value, 10);
      localStorage.setItem('ym_crossfade_sec', String(crossfadeSec));
      if (crossfadeVal) crossfadeVal.textContent = `${crossfadeSec} сек`;
      showToast(`Длительность кроссфейда: ${crossfadeSec} сек`);
    });
  }
}

// ==========================================
// Installed app version
// ==========================================
function getAppVersionInfo() {
  // Fallbacks must stay in sync with android:versionCode / android:versionName
  // in AndroidManifest.xml. They previously read 4 / '1.0.3', which made a
  // failed bridge lookup silently claim an ancient version and could hide or
  // fake an update.
  let versionCode = 53;
  let versionName = '2.0';
  if (window.AndroidBridge) {
    if (typeof window.AndroidBridge.getVersionCode === 'function') {
      try {
        const code = window.AndroidBridge.getVersionCode();
        if (code) versionCode = code;
      } catch (e) {}
    }
    if (typeof window.AndroidBridge.getVersionName === 'function') {
      try {
        const name = window.AndroidBridge.getVersionName();
        if (name) versionName = name;
      } catch (e) {}
    }
  }
  return { versionCode, versionName };
}

function initAppVersion() {
  const label = document.getElementById('app-version-label');
  if (label) label.textContent = `v${getAppVersionInfo().versionName}`;
}

// ==========================================
// Home Screen: Personalized New Releases (Новинки и Премьеры)
// ==========================================
let homeReleasesCache = null;
let homeReleasesCacheTime = 0;
const HOME_RELEASES_TTL_MS = 30 * 60 * 1000; // 30 минут
let homeReleasesLoading = false;

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function loadHomeNewReleases(force = false) {
  const container = document.getElementById('vibe-releases-track-list');
  const refreshBtn = document.getElementById('btn-refresh-releases');
  if (!container) return;

  if (homeReleasesLoading) return;

  // Инвалидируем кэш по TTL (30 минут)
  const now = Date.now();
  const cacheExpired = (now - homeReleasesCacheTime) > HOME_RELEASES_TTL_MS;

  if (!force && homeReleasesCache && homeReleasesCache.length > 0 && !cacheExpired) {
    renderHomeReleases(homeReleasesCache);
    return;
  }

  homeReleasesLoading = true;
  if (refreshBtn) refreshBtn.classList.add('spinning');

  // Render Skeleton Placeholders
  container.innerHTML = Array.from({ length: 6 }).map(() => `
    <div class="release-card release-card-skeleton">
      <div class="release-cover-wrap skeleton-box"></div>
      <div class="release-meta">
        <div class="skeleton-box" style="height: 14px; width: 85%; margin-bottom: 6px;"></div>
        <div class="skeleton-box" style="height: 11px; width: 60%;"></div>
      </div>
    </div>
  `).join('');

  try {
    const data = await YandexClient.getFeed(state.token);
    const tracks = (data && Array.isArray(data.tracks)) ? data.tracks : [];
    
    if (tracks.length > 0) {
      homeReleasesCache = tracks;
      homeReleasesCacheTime = Date.now(); // Сохраняем время загрузки
      renderHomeReleases(tracks);
    } else {
      container.innerHTML = `
        <div style="padding: 24px 16px; color: var(--text-secondary); font-size: 13px; width: 100%; text-align: center;">
          Новинки формируются на основе вашей коллекции. Включите Мою Волну!
        </div>
      `;
    }
  } catch (err) {
    console.warn("Failed to load new releases:", err);
    if (!homeReleasesCache) {
      container.innerHTML = `
        <div style="padding: 24px 16px; color: var(--text-secondary); font-size: 13px; width: 100%; text-align: center;">
          Не удалось загрузить новинки
        </div>
      `;
    }
  } finally {
    homeReleasesLoading = false;
    if (refreshBtn) refreshBtn.classList.remove('spinning');
  }
}

function renderHomeReleases(tracks) {
  const container = document.getElementById('vibe-releases-track-list');
  if (!container) return;

  container.innerHTML = '';
  tracks.forEach((t, idx) => {
    const card = document.createElement('div');
    card.className = 'release-card';
    card.setAttribute('data-track-id', t.id);

    const coverUrl = t.coverUri || PLACEHOLDER_COVER;
    let shortTag = t.source || 'Новинка';
    if (shortTag.includes(':')) shortTag = shortTag.split(':')[0].trim();
    if (shortTag.length > 15) shortTag = shortTag.slice(0, 14) + '…';
    const tagBadge = shortTag ? `<span class="release-badge-tag">${escapeHtml(shortTag)}</span>` : '';
    const libertyBadge = renderTrackBadges(t);

    card.innerHTML = `
      <div class="release-cover-wrap">
        <img src="${coverUrl}" class="release-cover-img" loading="lazy" alt="${escapeHtml(t.title)}">
        <div class="release-play-btn">${playerIconSvg('play')}</div>
        ${tagBadge}
        ${libertyBadge}
      </div>
      <div class="release-meta">
        <div class="release-title" title="${escapeHtml(t.title)}">${escapeHtml(t.title)}</div>
        <div class="release-artist" title="${escapeHtml(t.artists)}">${escapeHtml(t.artists)}</div>
      </div>
    `;

    card.addEventListener('click', () => {
      state.queue = [...tracks];
      state.queueIndex = idx;
      state.queueMode = 'feed';
      updatePlaybackContextHeader('НОВИНКИ И ПРЕМЬЕРЫ', t.title);
      playQueueTrack(t);
      showToast(`Играет: ${t.title}`);
    });

    container.appendChild(card);
  });
}

function initHomeNewReleases() {
  const refreshBtn = document.getElementById('btn-refresh-releases');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      loadHomeNewReleases(true);
    });
  }
  loadHomeNewReleases();
}

// ==========================================
// Vibe Ambient Fluid Aura & Visualizer Bands (low-overhead rendering)
// ==========================================
// NOTE: the module state (vibeAuraCanvas, vibeAuraCoverUrl,
// vibeAuraReducedMotion, ...) is declared up in the "--- Init ---" block, not
// here, because restorePlaybackState() touches it before this point in the file
// is reached. Do not re-declare it below — that is a duplicate-binding
// SyntaxError.

function initVibeAmbientAura() {
  vibeAuraCanvas = document.getElementById('vibe-ambient-canvas');
  if (!vibeAuraCanvas) return;
  vibeAuraCtx = vibeAuraCanvas.getContext('2d');
  playerAuraCanvas = document.getElementById('player-ambient-canvas');
  playerAuraCtx = playerAuraCanvas?.getContext('2d') || null;

  function resizeAura() {
    const parent = vibeAuraCanvas.parentElement || document.getElementById('view-vibe') || document.body;
    const rect = parent.getBoundingClientRect();
    vibeAuraWidth = Math.max(rect.width, window.innerWidth || 360);
    vibeAuraHeight = 580;

    // A soft haze is deliberately rendered at CSS resolution; upscaling this
    // blurred layer is cheaper and visually indistinguishable on device.
    // The aura is intentionally soft; half-resolution avoids spending most of
    // a mobile frame shading pixels that blur and blend into one another.
    const dpr = Math.min(window.devicePixelRatio || 1, 0.55);
    vibeAuraCanvas.width = Math.round(vibeAuraWidth * dpr);
    vibeAuraCanvas.height = Math.round(vibeAuraHeight * dpr);
    if (vibeAuraCtx) {
      vibeAuraCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    if (playerAuraCanvas) {
      const playerRect = playerAuraCanvas.getBoundingClientRect();
      playerAuraWidth = Math.max(1, playerRect.width || window.innerWidth || 360);
      playerAuraHeight = Math.max(1, playerRect.height || window.innerHeight || 800);
      playerAuraCanvas.width = Math.round(playerAuraWidth * dpr);
      playerAuraCanvas.height = Math.round(playerAuraHeight * dpr);
      playerAuraCtx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  window.addEventListener('resize', resizeAura);
  resizeAura();

  startAuraLoop();
}

function updateVibeAmbientAura(coverUrl) {
  if (!coverUrl || coverUrl === PLACEHOLDER_COVER) {
    vibeAuraCoverUrl = '';
    auraTargetColors = [];
    auraCurrentColors = [];
    return;
  }
  let cover = String(coverUrl);
  if (cover.includes('%%')) cover = cover.replace('%%', '400x400');
  if (!cover.startsWith('http')) cover = `https://${cover}`;
  if (cover === vibeAuraCoverUrl) return;

  vibeAuraCoverUrl = cover;
  const requestId = ++vibeAuraPaletteRequest;
  const image = new Image();
  image.crossOrigin = 'anonymous';
  image.onload = () => {
    if (requestId !== vibeAuraPaletteRequest || cover !== vibeAuraCoverUrl) return;
    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = 24;
    sampleCanvas.height = 24;
    const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });
    if (!sampleCtx) return;
    try {
      sampleCtx.drawImage(image, 0, 0, sampleCanvas.width, sampleCanvas.height);
      const pixels = sampleCtx.getImageData(0, 0, sampleCanvas.width, sampleCanvas.height).data;
      const candidates = [];
      for (let i = 0; i < pixels.length; i += 4) {
        const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2], alpha = pixels[i + 3] / 255;
        if (alpha < 0.65) continue;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        const saturation = max ? (max - min) / max : 0;
        const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        if (luminance < 18) continue;
        candidates.push({
          r, g, b,
          score: saturation * 1.5 + Math.min(luminance / 255, 1) * 0.25
        });
      }
      candidates.sort((a, b) => b.score - a.score);
      const selected = [];
      for (const color of candidates) {
        if (selected.every((chosen) => {
          const distance = Math.hypot(color.r - chosen.r, color.g - chosen.g, color.b - chosen.b);
          return distance > 38;
        })) {
          selected.push(color);
        }
        if (selected.length === 3) break;
      }
      if (!selected.length && candidates.length) selected.push(candidates[0]);
      auraTargetColors = selected.slice(0, 3).map(({ r, g, b }) => ({ r, g, b }));
      startAuraLoop();
    } catch (error) {
      // A cross-origin image without CORS headers cannot be sampled safely.
      // Keep the aura empty instead of drawing the cover or inventing colors.
      if (requestId === vibeAuraPaletteRequest) auraTargetColors = [];
    }
  };
  image.onerror = () => {
    if (requestId === vibeAuraPaletteRequest) auraTargetColors = [];
  };
  image.src = cover;
}

function getAudioSpectrumData() {
  let bass = 0;
  let mids = 0;
  let highs = 0;

  if (!vibeAuraAnalyser && eqAudioCtx) ensureVibeAudioAnalysis();
  if (vibeAuraAnalyser && vibeAuraFreqData && state.isPlaying && activePlayer && !activePlayer.paused) {
    vibeAuraAnalyser.getByteFrequencyData(vibeAuraFreqData);
    const count = vibeAuraFreqData.length;
    const bandMean = (from, to) => {
      let total = 0, n = 0;
      for (let i = from; i <= to && i < count; i++) { total += vibeAuraFreqData[i]; n++; }
      return n ? total / n / 255 : 0;
    };
    bass = bandMean(0, 3);
    mids = bandMean(4, 11);
    highs = bandMean(12, 24);
    const level = Math.min(1, bass * 0.56 + mids * 0.29 + highs * 0.15);
    return { bass, mids, highs, pulse: 1.0 + level * 0.32, level };
  }

  if (state.isPlaying && activePlayer && !activePlayer.paused) {
    const fallbackTime = Date.now() * 0.0024;
    const fallbackBass = (0.5 + 0.5 * Math.sin(fallbackTime * 1.7)) * 0.18;
    const fallbackMids = (0.5 + 0.5 * Math.cos(fallbackTime * 2.3)) * 0.12;
    return {
      bass: fallbackBass,
      mids: fallbackMids,
      highs: 0.08,
      pulse: 1.0 + fallbackBass * 0.22,
      level: fallbackBass
    };
  }

  const t = Date.now() * 0.0012;
  return {
    bass: 0.04,
    mids: 0.04,
    highs: 0.04,
    pulse: 1.0 + Math.sin(t) * 0.018,
    level: 0
  };
}

function auraViewIsActive() {
  const vibeView = document.getElementById('view-vibe');
  const fullPlayer = document.getElementById('full-player');
  const playerOpen = !!(fullPlayer && !fullPlayer.classList.contains('translateY-100'));
  return playerOpen || !!(vibeView && vibeView.classList.contains('active'));
}

function startAuraLoop() {
  if (vibeAuraAnimFrame) return;
  vibeAuraAnimFrame = requestAnimationFrame(renderAuraFrame);
}

function renderAuraFrame() {
  // Soft, flowing color haze; unlike the old visualizer this draws no hard rings or ribbons.
  vibeAuraAnimFrame = 0;
  if (!vibeAuraCtx || !vibeAuraCanvas) return;

  // Stop the loop when there is nothing to draw. The reschedule used to happen
  // BEFORE this check, so the frame callback kept re-queueing itself at the
  // display refresh rate (~61 rAF/s measured) while the user sat on Collection or
  // Settings — an empty loop burning CPU and battery on mobile, and the canvas
  // was not even visible. startAuraLoop() is called on every navigation, so
  // returning here is safe: the loop resumes the moment the Wave screen reopens.
  // Same reasoning for a hidden/backgrounded document.
  if (!auraViewIsActive() || document.hidden) return;

  const fullPlayer = document.getElementById('full-player');
  const playerIsOpen = !!(fullPlayer && !fullPlayer.classList.contains('translateY-100') && playerAuraCtx && playerAuraCanvas);
  const canvas = playerIsOpen ? playerAuraCanvas : vibeAuraCanvas;
  const ctx = playerIsOpen ? playerAuraCtx : vibeAuraCtx;
  const width = playerIsOpen ? playerAuraWidth : vibeAuraWidth;
  const height = playerIsOpen ? playerAuraHeight : vibeAuraHeight;
  if (!ctx || !width || !height) return;

  const now = Date.now();
  const audio = vibeAuraReducedMotion
    ? { bass: 0, mids: 0, highs: 0, pulse: 1, level: 0 }
    : getAudioSpectrumData();
  ctx.clearRect(0, 0, width, height);
  const hero = playerIsOpen ? null : document.querySelector('.vibe-hero');
  const heroRect = hero?.getBoundingClientRect();
  const canvasRect = canvas.getBoundingClientRect();
  const cx = width * 0.5;
  const cy = playerIsOpen ? height * 0.48 : (heroRect ? heroRect.top - canvasRect.top + heroRect.height * 0.54 : height * 0.4);
  const radius = Math.min(width * (playerIsOpen ? 0.56 : 0.68), height * (playerIsOpen ? 0.42 : 0.58)) * (1 + audio.level * 0.24);
  const phase = vibeAuraReducedMotion ? 0 : now * 0.00042;
  const pools = [
    { dx: 0, dy: 0, sx: 1.08, sy: 0.82, opacity: 0.3, phase: 0 },
    { dx: -0.32, dy: -0.06, sx: 0.8, sy: 1.0, opacity: 0.21, phase: 2.1 },
    { dx: 0.32, dy: 0.04, sx: 0.86, sy: 0.76, opacity: 0.21, phase: 4.0 }
  ];

  // Always keep a restrained ambient motion even when cover art is unavailable,
  // opaque to canvas sampling, or reduced-motion is enabled. Use sampled art
  // colors whenever available; otherwise fall back to a calm blue-violet glow.
  const auraColors = auraTargetColors.length
    ? auraTargetColors
    : [{ r: 112, g: 130, b: 190 }];
  if (auraCurrentColors.length !== auraColors.length) {
    auraCurrentColors = auraColors.map((color) => ({ ...color }));
  } else if (!vibeAuraReducedMotion) {
    auraCurrentColors = auraCurrentColors.map((color, index) => ({
      r: color.r + (auraColors[index].r - color.r) * 0.055,
      g: color.g + (auraColors[index].g - color.g) * 0.055,
      b: color.b + (auraColors[index].b - color.b) * 0.055
    }));
  }

  ctx.globalCompositeOperation = 'screen';
  pools.forEach((pool, index) => {
    const x = cx + pool.dx * width * 0.38 + Math.sin(phase + pool.phase + audio.mids * 2) * width * (0.04 + audio.mids * 0.06);
    const y = cy + pool.dy * height + Math.cos(phase * 0.8 + pool.phase + audio.highs) * height * (0.035 + audio.highs * 0.04);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(phase + pool.phase) * 0.2);
    ctx.scale(pool.sx, pool.sy);
    const gradient = ctx.createRadialGradient(0, 0, radius * 0.025, 0, 0, radius);
    const color = auraCurrentColors[index % auraCurrentColors.length];
    const rgb = `${Math.round(color.r)},${Math.round(color.g)},${Math.round(color.b)}`;
    const reactiveOpacity = pool.opacity * (0.72 + audio.level * 0.9);
    gradient.addColorStop(0, 'rgba(' + rgb + ',' + reactiveOpacity + ')');
    gradient.addColorStop(0.22, 'rgba(' + rgb + ',' + (reactiveOpacity * 0.72) + ')');
    gradient.addColorStop(0.5, 'rgba(' + rgb + ',' + (reactiveOpacity * 0.28) + ')');
    gradient.addColorStop(1, 'rgba(' + rgb + ',0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
  ctx.globalCompositeOperation = 'destination-in';
  const auraMask = ctx.createRadialGradient(cx, cy, radius * 0.18, cx, cy, radius * 1.18);
  auraMask.addColorStop(0, 'rgba(255,255,255,1)');
  auraMask.addColorStop(0.52, 'rgba(255,255,255,.94)');
  auraMask.addColorStop(0.82, 'rgba(255,255,255,.42)');
  auraMask.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = auraMask;
  ctx.fillRect(0, 0, width, height);
  ctx.globalCompositeOperation = 'source-over';

  // Slow fluid motion does not need display-rate updates. Cap at 10 fps and
  // leave a still frame while paused to keep compositor time for audio.
  if (!vibeAuraReducedMotion && state.isPlaying) {
    vibeAuraAnimFrame = setTimeout(() => {
      vibeAuraAnimFrame = 0;
      startAuraLoop();
    }, 100);
  }
}

// ==========================================
// 120Hz Gesture Engine (Full Player, Mini Player, Artist & Album)
// ==========================================
function initSwipeGestures() {
  const fullPlayer = dom.fullPlayer;
  const miniPlayer = dom.miniPlayer;

  // 1. Full Player Gestures (Silky 120Hz Drag Down to Close + Cover Swipe)
  if (fullPlayer) {
    let startX = 0, startY = 0, startTime = 0;
    let isSwiping = false;
    let swipeDirection = null; // 'v' or 'h'

    fullPlayer.addEventListener('touchstart', (e) => {
      if (e.target.closest('button, #progress-slider, #full-lyrics, #queue-panel')) {
        return;
      }
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      startTime = Date.now();
      isSwiping = true;
      swipeDirection = null;
    }, { passive: true });

    fullPlayer.addEventListener('touchmove', (e) => {
      if (!isSwiping) return;
      const dx = e.touches[0].clientX - startX;
      const dy = e.touches[0].clientY - startY;

      if (!swipeDirection) {
        if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) {
          swipeDirection = 'v';
        } else if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
          swipeDirection = 'h';
        }
      }

      // Drag down to close (120Hz smooth tracking)
      if (swipeDirection === 'v') {
        if (dy > 0) {
          const dampedY = Math.pow(dy, 0.96);
          fullPlayer.style.transition = 'none';
          fullPlayer.style.transform = `translate3d(0, ${dampedY}px, 0)`;
          fullPlayer.style.opacity = Math.max(0.65, 1 - (dampedY / (window.innerHeight || 800)) * 0.45);
        }
      }
      // Horizontal swipe over cover
      else if (swipeDirection === 'h' && dom.fullCover) {
        dom.fullCover.style.transition = 'none';
        dom.fullCover.style.transform = `translate3d(${dx * 0.75}px, 0, 0) scale(${Math.max(0.88, 1 - Math.abs(dx) / 1200)})`;
        dom.fullCover.style.opacity = Math.max(0.4, 1 - Math.abs(dx) / 380);
      }
    }, { passive: true });

    const endHandler = (e) => {
      if (!isSwiping) return;
      isSwiping = false;
      const dx = (e.changedTouches ? e.changedTouches[0].clientX : 0) - startX;
      const dy = (e.changedTouches ? e.changedTouches[0].clientY : 0) - startY;
      const duration = Math.max(Date.now() - startTime, 1);
      const velocityY = dy / duration;
      const velocityX = dx / duration;

      if (swipeDirection === 'v') {
        if (dy > 110 || (dy > 40 && velocityY > 0.35)) {
          // Smooth 120Hz dismiss
          fullPlayer.style.transition = 'transform 0.38s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.38s ease';
          fullPlayer.style.transform = 'translate3d(0, 100%, 0)';
          fullPlayer.style.opacity = '0';
          setTimeout(() => {
            fullPlayer.classList.add('translateY-100');
            fullPlayer.style.transform = '';
            fullPlayer.style.transition = '';
            fullPlayer.style.opacity = '';
          }, 380);
          if (navigator.vibrate) navigator.vibrate(10);
        } else {
          // Smooth 120Hz snap back
          fullPlayer.style.transition = 'transform 0.32s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.32s ease';
          fullPlayer.style.transform = 'translate3d(0, 0, 0)';
          fullPlayer.style.opacity = '1';
          setTimeout(() => {
            fullPlayer.style.transform = '';
            fullPlayer.style.transition = '';
            fullPlayer.style.opacity = '';
          }, 320);
        }
      } else if (swipeDirection === 'h') {
        if (dom.fullCover) {
          if (dx < -60 || (dx < -25 && velocityX < -0.3)) {
            // Next track
            dom.fullCover.style.transition = 'transform 0.24s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.24s ease';
            dom.fullCover.style.transform = 'translate3d(-100px, 0, 0) scale(0.85)';
            dom.fullCover.style.opacity = '0';
            playNext();
            setTimeout(() => {
              dom.fullCover.style.transition = 'none';
              dom.fullCover.style.transform = 'translate3d(80px, 0, 0) scale(0.9)';
              dom.fullCover.style.opacity = '0';
              requestAnimationFrame(() => {
                dom.fullCover.style.transition = 'transform 0.34s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.34s ease';
                dom.fullCover.style.transform = 'translate3d(0, 0, 0) scale(1)';
                dom.fullCover.style.opacity = '1';
              });
            }, 180);
            if (navigator.vibrate) navigator.vibrate(15);
          } else if (dx > 60 || (dx > 25 && velocityX > 0.3)) {
            // Prev track
            dom.fullCover.style.transition = 'transform 0.24s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.24s ease';
            dom.fullCover.style.transform = 'translate3d(100px, 0, 0) scale(0.85)';
            dom.fullCover.style.opacity = '0';
            playPrev();
            setTimeout(() => {
              dom.fullCover.style.transition = 'none';
              dom.fullCover.style.transform = 'translate3d(-80px, 0, 0) scale(0.9)';
              dom.fullCover.style.opacity = '0';
              requestAnimationFrame(() => {
                dom.fullCover.style.transition = 'transform 0.34s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.34s ease';
                dom.fullCover.style.transform = 'translate3d(0, 0, 0) scale(1)';
                dom.fullCover.style.opacity = '1';
              });
            }, 180);
            if (navigator.vibrate) navigator.vibrate(15);
          } else {
            dom.fullCover.style.transition = 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s ease';
            dom.fullCover.style.transform = 'translate3d(0, 0, 0) scale(1)';
            dom.fullCover.style.opacity = '1';
          }
        }
      }
      swipeDirection = null;
    };

    fullPlayer.addEventListener('touchend', endHandler, { passive: true });
    fullPlayer.addEventListener('touchcancel', endHandler, { passive: true });
  }

  // 2. Mini Player Gestures (Interactive 120Hz Slide + Swipe Up to Open)
  if (miniPlayer) {
    let mStartX = 0, mStartY = 0, mStartTime = 0;
    let mIsDragging = false;
    const miniContent = miniPlayer.querySelector('.mini-player-content') || miniPlayer;

    miniPlayer.addEventListener('touchstart', (e) => {
      if (e.target.closest('.mini-controls')) return;
      mStartX = e.touches[0].clientX;
      mStartY = e.touches[0].clientY;
      mStartTime = Date.now();
      mIsDragging = true;
    }, { passive: true });

    miniPlayer.addEventListener('touchmove', (e) => {
      if (!mIsDragging) return;
      const mDx = e.touches[0].clientX - mStartX;
      const mDy = e.touches[0].clientY - mStartY;

      if (Math.abs(mDx) > Math.abs(mDy) && Math.abs(mDx) > 8) {
        miniContent.style.transition = 'none';
        miniContent.style.transform = `translate3d(${mDx * 0.85}px, 0, 0)`;
        miniContent.style.opacity = Math.max(0.35, 1 - Math.abs(mDx) / 260);
      }
    }, { passive: true });

    const miniEndHandler = (e) => {
      if (!mIsDragging) return;
      mIsDragging = false;
      const mDx = (e.changedTouches ? e.changedTouches[0].clientX : 0) - mStartX;
      const mDy = (e.changedTouches ? e.changedTouches[0].clientY : 0) - mStartY;
      const duration = Math.max(Date.now() - mStartTime, 1);
      const velocityX = mDx / duration;

      if (mDy < -45 && Math.abs(mDy) > Math.abs(mDx)) {
        // Swipe Up -> Open Full Player smoothly
        miniContent.style.transform = '';
        miniContent.style.opacity = '';
        dom.fullPlayer.classList.remove('translateY-100');
        wakePlayerAura();
        if (navigator.vibrate) navigator.vibrate(10);
      } else if (Math.abs(mDx) > 45 || (Math.abs(mDx) > 20 && Math.abs(velocityX) > 0.3)) {
        if (mDx < 0) {
          // Slide out left -> Next Track
          miniContent.style.transition = 'transform 0.22s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.22s ease';
          miniContent.style.transform = 'translate3d(-100%, 0, 0)';
          miniContent.style.opacity = '0';
          playNext();
          setTimeout(() => {
            miniContent.style.transition = 'none';
            miniContent.style.transform = 'translate3d(60px, 0, 0)';
            miniContent.style.opacity = '0';
            requestAnimationFrame(() => {
              miniContent.style.transition = 'transform 0.30s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.30s ease';
              miniContent.style.transform = 'translate3d(0, 0, 0)';
              miniContent.style.opacity = '1';
            });
          }, 160);
        } else {
          // Slide out right -> Prev Track
          miniContent.style.transition = 'transform 0.22s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.22s ease';
          miniContent.style.transform = 'translate3d(100%, 0, 0)';
          miniContent.style.opacity = '0';
          playPrev();
          setTimeout(() => {
            miniContent.style.transition = 'none';
            miniContent.style.transform = 'translate3d(-60px, 0, 0)';
            miniContent.style.opacity = '0';
            requestAnimationFrame(() => {
              miniContent.style.transition = 'transform 0.30s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.30s ease';
              miniContent.style.transform = 'translate3d(0, 0, 0)';
              miniContent.style.opacity = '1';
            });
          }, 160);
        }
        if (navigator.vibrate) navigator.vibrate(15);
      } else {
        // Snap back
        miniContent.style.transition = 'transform 0.26s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.26s ease';
        miniContent.style.transform = 'translate3d(0, 0, 0)';
        miniContent.style.opacity = '1';
      }
    };

    miniPlayer.addEventListener('touchend', miniEndHandler, { passive: true });
    miniPlayer.addEventListener('touchcancel', miniEndHandler, { passive: true });
  }

  // 3. Artist & Album Views Gestures (Smooth 120Hz Swipe Right to Back)
  ['view-artist', 'view-artist-tracks', 'view-album', 'view-search'].forEach((viewId) => {
    const viewEl = document.getElementById(viewId);
    if (!viewEl) return;

    let vStartX = 0, vStartY = 0, vStartTime = 0;
    let vIsSwiping = false;

    viewEl.addEventListener('touchstart', (e) => {
      // Horizontal album/search carousels own rightward swipes; treating those
      // as page-back closes the artist view before the carousel can scroll.
      if (e.target instanceof Element && e.target.closest(
        '#artist-albums-list, [data-horizontal-scroll], .releases-carousel, .vibe-mood-chips, .collection-tag-row'
      )) {
        vIsSwiping = false;
        return;
      }
      vStartX = e.touches[0].clientX;
      vStartY = e.touches[0].clientY;
      vStartTime = Date.now();
      vIsSwiping = false;
    }, { passive: true });

    viewEl.addEventListener('touchmove', (e) => {
      const vDx = e.touches[0].clientX - vStartX;
      const vDy = e.touches[0].clientY - vStartY;

      if (!vIsSwiping) {
        // Trigger swipe back if moving right and horizontal dominance
        if (vDx > 12 && Math.abs(vDx) > Math.abs(vDy) * 1.3) {
          vIsSwiping = true;
        }
      }

      if (vIsSwiping && vDx > 0) {
        viewEl.style.transition = 'none';
        viewEl.style.transform = `translate3d(${vDx}px, 0, 0)`;
        viewEl.style.boxShadow = '-12px 0 35px rgba(0,0,0,0.6)';
      }
    }, { passive: true });

    const vEndHandler = (e) => {
      if (!vIsSwiping) return;
      vIsSwiping = false;
      const vDx = (e.changedTouches ? e.changedTouches[0].clientX : 0) - vStartX;
      const duration = Math.max(Date.now() - vStartTime, 1);
      const velocityX = vDx / duration;

      if (vDx > 85 || (vDx > 35 && velocityX > 0.35)) {
        // Smoothly dismiss to the right and navigate back
        viewEl.style.transition = 'transform 0.28s cubic-bezier(0.16, 1, 0.3, 1)';
        viewEl.style.transform = 'translate3d(100%, 0, 0)';
        setTimeout(() => {
          navigateBack();
          viewEl.style.transform = '';
          viewEl.style.transition = '';
          viewEl.style.boxShadow = '';
        }, 280);
        if (navigator.vibrate) navigator.vibrate(10);
      } else {
        // Snap back
        viewEl.style.transition = 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)';
        viewEl.style.transform = 'translate3d(0, 0, 0)';
        setTimeout(() => {
          viewEl.style.transform = '';
          viewEl.style.transition = '';
          viewEl.style.boxShadow = '';
        }, 250);
      }
    };

    viewEl.addEventListener('touchend', vEndHandler, { passive: true });
    viewEl.addEventListener('touchcancel', vEndHandler, { passive: true });
  });
}

// Search controls live in a named function so both init paths share them. The
// android build uses plain <script> tags, so DOMContentLoaded still fires and
// this is not strictly required here — but the web build injects app.js after
// DOMContentLoaded has already fired, where only the readyState fallback runs.
// Keeping the two copies structurally identical means a future port cannot
// silently drop the search bindings again. The guard makes it idempotent.
let searchControlsBound = false;
function initSearchControls() {
  if (searchControlsBound) return;
  searchControlsBound = true;

  // Global Search Triggers (Spotify & Yandex Music style in top-right)
  const handleOpenSearch = () => {
    navigateToView('view-search');
    dom.navBtns.forEach(b => b.classList.remove('active'));
    loadPopularChart();
  };
  const btnVibeSearch = document.getElementById('btn-vibe-search');
  if (btnVibeSearch) btnVibeSearch.addEventListener('click', handleOpenSearch);
  const btnLibSearch = document.getElementById('btn-library-search');
  if (btnLibSearch) btnLibSearch.addEventListener('click', handleOpenSearch);

  // Search Back Button -> Return to previous view
  const btnCloseSearch = document.getElementById('btn-close-search');
  if (btnCloseSearch) {
    btnCloseSearch.addEventListener('click', () => {
      navigateBack();
    });
  }
}

// Initialize once. The previous readyState + DOMContentLoaded pair could both
// run when the script loaded during `interactive`, duplicating touch handlers,
// EQ controls, network refreshes and canvas resize listeners.
let appDomInitialized = false;
function initializeAppDom() {
  if (appDomInitialized) return;
  appDomInitialized = true;
  window.addEventListener('resize', () => requestAnimationFrame(updateFullTitleMarquee));
  initSearchControls();
  initVibeMoodChips();
  updateWaveStatsDisplay();
  initEqualizerAndQualityUI();
  initAppVersion();
  initHomeNewReleases();
  initVibeAmbientAura();
  initSwipeGestures();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeAppDom, { once: true });
} else {
  initializeAppDom();
}

// Lazy audio context unlock on first user click/touch
const unlockAudioCtx = () => {
  if (localStorage.getItem('ym_eq_enabled') === 'true') {
    initEqualizerAudioNode();
    applyEqualizerSettings();
  }
  window.removeEventListener('click', unlockAudioCtx);
  window.removeEventListener('touchstart', unlockAudioCtx);
};
window.addEventListener('click', unlockAudioCtx, { once: true });
window.addEventListener('touchstart', unlockAudioCtx, { once: true });


function refreshVisiblePlaylists(force=false){
  if(!state.token||document.hidden)return;
  const visible=id=>{const el=document.getElementById(id);return el&&!el.classList.contains('hidden')&&getComputedStyle(el).display!=='none';};
  if(!force&&Date.now()-PlaylistState.listAt<30000)return;
  if(visible('view-library')&&segPlaylists?.classList.contains('active'))fetchPlaylists();
  if(visible('view-playlist')&&openPlaylistIdentity){const p=openPlaylistIdentity;openPlaylist(p.kind,p.title,p.ownerUid,true);}
}
window.addEventListener('playlists-changed',()=>refreshVisiblePlaylists(true));
window.addEventListener('online',()=>refreshVisiblePlaylists(true));
document.addEventListener('visibilitychange', () => {
  if (document.hidden && isCrossfading && activeCrossfade) {
    finishCrossfade(activeCrossfade.outgoingPlayer, activeCrossfade.incomingPlayer, activeCrossfade.nextTrackInfo);
  }
  refreshVisiblePlaylists();
});
setInterval(()=>refreshVisiblePlaylists(),30000);

document.querySelector('.nav-btn[data-target="view-library"]')?.addEventListener('click',()=>queueMicrotask(()=>refreshVisiblePlaylists()));

// --- System Audio Effects & Extended Wave Settings (Rotor sessions) ---
(function initFinalReleaseFeatures() {
  // 1. System Audio Effects button in Settings
  const btnAudioFx = document.getElementById('btn-system-audio-effects');
  if (btnAudioFx) {
    btnAudioFx.addEventListener('click', () => {
      if (window.AndroidBridge && typeof window.AndroidBridge.openSystemAudioEffects === 'function') {
        const res = window.AndroidBridge.openSystemAudioEffects();
        if (res === 0) showToast('Системные звуковые эффекты недоступны на этом устройстве', 'bi-exclamation-circle');
      } else {
        showToast('Доступно только в Android-приложении', 'bi-info-circle');
      }
    });
  }

  // 2. Rotor Wave queue provider (anti-repeat)
  if (typeof YandexClient !== 'undefined') {
    YandexClient.waveQueueProvider = () => (state.queue || []).map(t => t && t.id).filter(Boolean);
  }

  // 3. Extended Wave Settings sheet
  const WAVE_SETTINGS_FALLBACK = {
    activity: [
      { seed: 'activity:workout', name: 'Тренировка' },
      { seed: 'activity:work-background', name: 'Работа' },
      { seed: 'activity:driving', name: 'В дороге' },
      { seed: 'activity:wake-up', name: 'Просыпаюсь' },
      { seed: 'activity:fall-asleep', name: 'Засыпаю' }
    ],
    diversity: [
      { seed: 'settingDiversity:favorite', name: 'Любимое' },
      { seed: 'settingDiversity:discover', name: 'Незнакомое' },
      { seed: 'settingDiversity:popular', name: 'Популярное' }
    ],
    moodEnergy: [
      { seed: 'settingMoodEnergy:active', name: 'Бодрое' },
      { seed: 'settingMoodEnergy:fun', name: 'Весёлое' },
      { seed: 'settingMoodEnergy:calm', name: 'Спокойное' },
      { seed: 'settingMoodEnergy:sad', name: 'Грустное' }
    ],
    language: [
      { seed: 'settingLanguage:russian', name: 'Русский' },
      { seed: 'settingLanguage:not-russian', name: 'Иностранный' },
      { seed: 'settingLanguage:without-words', name: 'Без слов' }
    ]
  };
  const WAVE_GROUP_LABELS = [
    ['activity', 'По занятию'],
    ['diversity', 'По характеру'],
    ['moodEnergy', 'По настроению'],
    ['language', 'По языку']
  ];

  let waveOptions = null;
  let selectedWaveSeeds = {};
  try {
    selectedWaveSeeds = JSON.parse(localStorage.getItem('ym_wave_custom_seeds') || '{}') || {};
  } catch (_) { selectedWaveSeeds = {}; }

  function applySeedsToClient() {
    const seeds = Object.values(selectedWaveSeeds).filter(Boolean);
    if (typeof YandexClient !== 'undefined') {
      YandexClient.waveSeeds = seeds;
    }
    const labels = [];
    const opts = waveOptions || WAVE_SETTINGS_FALLBACK;
    for (const [group] of WAVE_GROUP_LABELS) {
      const s = selectedWaveSeeds[group];
      if (!s) continue;
      const item = (opts[group] || []).find(x => x.seed === s);
      if (item) labels.push(item.name);
    }
    if (labels.length > 0) {
      const summary = labels.join(' · ');
      const curEl = document.getElementById('vibe-current-mood');
      if (curEl) curEl.textContent = labels.length === 1 ? labels[0] : `${labels.length} фильтра`;
      const capEl = document.getElementById('wave-card-caption');
      if (capEl) capEl.textContent = `${summary} · музыка под ваш вкус`;
    }
  }
  applySeedsToClient();

  const sheet = document.getElementById('wave-settings-sheet');
  const body = document.getElementById('wave-settings-body');
  const btnOpen = document.getElementById('btn-wave-settings');
  const btnBackdrop = document.getElementById('wave-settings-backdrop');
  const btnReset = document.getElementById('btn-wave-settings-reset');
  const btnApply = document.getElementById('btn-wave-settings-apply');

  function renderWaveSheet() {
    if (!body) return;
    const opts = waveOptions || WAVE_SETTINGS_FALLBACK;
    body.replaceChildren();
    for (const [group, title] of WAVE_GROUP_LABELS) {
      const items = opts[group] || [];
      if (!items.length) continue;
      const sec = document.createElement('section');
      sec.className = 'wave-settings-group';
      const h3 = document.createElement('h3');
      h3.textContent = title;
      const row = document.createElement('div');
      row.className = 'wave-settings-chips';
      items.forEach(item => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'wave-setting-chip' + (selectedWaveSeeds[group] === item.seed ? ' active' : '');
        chip.textContent = item.name;
        chip.addEventListener('click', () => {
          selectedWaveSeeds[group] = selectedWaveSeeds[group] === item.seed ? null : item.seed;
          renderWaveSheet();
        });
        row.appendChild(chip);
      });
      sec.append(h3, row);
      body.appendChild(sec);
    }
  }

  if (btnOpen && sheet) {
    btnOpen.addEventListener('click', async () => {
      renderWaveSheet();
      sheet.hidden = false;
      if (!waveOptions && state.token && typeof YandexClient !== 'undefined' && YandexClient.getWaveSettings) {
        const fetched = await YandexClient.getWaveSettings(state.token);
        if (fetched && (fetched.activity.length || fetched.diversity.length || fetched.moodEnergy.length || fetched.language.length)) {
          waveOptions = fetched;
          if (!sheet.hidden) renderWaveSheet();
        }
      }
    });
  }
  if (btnBackdrop && sheet) btnBackdrop.addEventListener('click', () => { sheet.hidden = true; });
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      selectedWaveSeeds = {};
      renderWaveSheet();
    });
  }
  if (btnApply && sheet) {
    btnApply.addEventListener('click', async () => {
      sheet.hidden = true;
      localStorage.setItem('ym_wave_custom_seeds', JSON.stringify(selectedWaveSeeds));
      applySeedsToClient();
      if (typeof YandexClient !== 'undefined' && YandexClient.resetWaveSession) {
        YandexClient.resetWaveSession();
      }
      const activeCount = Object.values(selectedWaveSeeds).filter(Boolean).length;
      if (activeCount === 0 && typeof syncVibeMoodUI === 'function') {
        syncVibeMoodUI('Всё подряд');
      }
      showToast(activeCount ? 'Настройки Волны применены' : 'Настройки Волны сброшены', 'bi-check2-circle');
      if (state.queueMode === 'vibe' && typeof startVibe === 'function') {
        try { await startVibe(true); } catch (_) {}
      }
    });
  }

  // 4. Wave Shake / Refresh button (#19)
  const btnVibeRefresh = document.getElementById('btn-vibe-refresh');
  if (btnVibeRefresh) {
    btnVibeRefresh.addEventListener('click', async (e) => {
      e.stopPropagation();
      if (!state.token) {
        showToast('Войдите в аккаунт для обновления Волны', 'bi-person-lock');
        return;
      }
      btnVibeRefresh.classList.add('is-spinning');
      btnVibeRefresh.disabled = true;
      try {
        if (typeof YandexClient !== 'undefined' && YandexClient.resetWaveSession) {
          YandexClient.resetWaveSession();
        }
        state.currentStation = 'user:onyourwave';
        if (typeof startVibe === 'function') {
          await startVibe(true);
        }
        showToast('Волна обновлена', 'bi-arrow-clockwise');
      } catch (err) {
        showToast('Не удалось обновить Волну', 'bi-wifi-off');
      } finally {
        setTimeout(() => {
          btnVibeRefresh.classList.remove('is-spinning');
          btnVibeRefresh.disabled = false;
        }, 450);
      }
    });
  }
})();
