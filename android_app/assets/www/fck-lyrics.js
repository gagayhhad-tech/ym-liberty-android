'use strict';
const FckLyrics = {
  cache: new Map(),
  acceptable(text) {
    return typeof text === 'string' && text.trim() && !/(?:нужен|подключите|оформите|доступн.{0,15}с|только с).{0,30}(?:плюс|подписк)|yandex plus|subscribe to.{0,15}plus/i.test(text);
  },
  norm(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/\(feat\.?[^)]*\)|\[[^\]]*\]/gi, ' ')
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim();
  },
  resolveTrackMeta(trackOrId) {
    const id = String(trackOrId?.id || trackOrId || '');
    const raw = FckCatalog.raw(trackOrId) || {};
    let title = raw.title || trackOrId?.title || '';
    let artists = Array.isArray(raw.artists) ? raw.artists.map(a => a?.name || a).filter(Boolean) : [];
    let durationMs = Number(raw.durationMs || trackOrId?.durationMs || 0);

    if ((!title || !artists.length) && typeof state !== 'undefined' && id) {
      const candidates = [
        state.currentTrack,
        ...(Array.isArray(state.queue) ? state.queue : []),
        ...(Array.isArray(state.tracks) ? state.tracks : [])
      ];
      const found = candidates.find(t => t && String(t.id) === id);
      if (found) {
        if (!title) title = found.title || found.track?.title || '';
        if (!artists.length) {
          if (typeof found.artist === 'string' && found.artist) artists = found.artist.split(/\s*,\s*/).filter(Boolean);
          else if (typeof found.artists === 'string' && found.artists) artists = found.artists.split(/\s*,\s*/).filter(Boolean);
          else if (Array.isArray(found.artists)) artists = found.artists.map(a => a?.name || a).filter(Boolean);
          else if (Array.isArray(found.track?.artists)) artists = found.track.artists.map(a => a?.name || a).filter(Boolean);
        }
        if (!durationMs) durationMs = Number(found.durationMs || found.track?.durationMs || 0);
      }
    }
    return { id, title: String(title || '').trim(), artists, durationMs };
  },
  matchesCandidate(meta, candTitle, candArtist, candDurationSec) {
    const wantTitle = this.norm(meta.title);
    const gotTitle = this.norm(candTitle);
    if (!wantTitle || !gotTitle) return false;
    const titleOk = gotTitle === wantTitle || (wantTitle.length >= 4 && gotTitle.includes(wantTitle)) || (gotTitle.length >= 4 && wantTitle.includes(gotTitle));
    if (!titleOk) return false;

    const wantArtists = meta.artists.map(a => this.norm(a)).filter(Boolean);
    const gotArtist = this.norm(candArtist);
    if (wantArtists.length && gotArtist) {
      const artistOk = wantArtists.some(a => gotArtist.includes(a) || a.includes(gotArtist));
      if (!artistOk) return false;
    }
    if (meta.durationMs > 0 && candDurationSec > 0) {
      if (Math.abs(candDurationSec - meta.durationMs / 1000) > 15) return false;
    }
    return true;
  },
  async get(url) {
    if (typeof FckNative !== 'undefined') return (await FckFiles.request('lyrics', url)).text;
    const r = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!r.ok) throw Error('Lyrics unavailable');
    return r.text();
  },
  async fallback(trackOrId) {
    const meta = this.resolveTrackMeta(trackOrId);
    if (!meta.title) return null;
    const primaryArtist = meta.artists[0] || '';
    const cacheKey = `${meta.id}|${meta.title}|${primaryArtist}`;
    if (this.cache.has(cacheKey)) return this.cache.get(cacheKey);

    let text = null;
    // 1. Exact lookup on LRCLIB
    try {
      const params = new URLSearchParams({ track_name: meta.title });
      if (primaryArtist) params.set('artist_name', primaryArtist);
      if (meta.durationMs > 0) params.set('duration', String(Math.round(meta.durationMs / 1000)));
      const exact = JSON.parse(await this.get('https://lrclib.net/api/get?' + params.toString()));
      if (exact && !exact.instrumental && this.matchesCandidate(meta, exact.trackName, exact.artistName, exact.duration)) {
        if (this.acceptable(exact.syncedLyrics)) text = exact.syncedLyrics;
        else if (this.acceptable(exact.plainLyrics)) text = exact.plainLyrics;
      }
    } catch (_) {}

    // 2. Filtered search on LRCLIB
    if (!text) {
      try {
        const params = new URLSearchParams({ track_name: meta.title });
        if (primaryArtist) params.set('artist_name', primaryArtist);
        const results = JSON.parse(await this.get('https://lrclib.net/api/search?' + params.toString()));
        for (const r of (Array.isArray(results) ? results : [])) {
          if (r.instrumental) continue;
          if (!this.matchesCandidate(meta, r.trackName, r.artistName, r.duration)) continue;
          if (this.acceptable(r.syncedLyrics)) { text = r.syncedLyrics; break; }
          if (!text && this.acceptable(r.plainLyrics)) text = r.plainLyrics;
        }
      } catch (_) {}
    }

    // 3. Strictly verified Genius fallback
    if (!text && primaryArtist) {
      try {
        const query = `${meta.title} ${primaryArtist}`;
        const json = JSON.parse(await this.get('https://genius.com/api/search/song?q=' + encodeURIComponent(query)));
        const hits = (json.response?.sections || []).flatMap(s => s.hits || []);
        const hit = hits.find(h => h?.result?.url && this.matchesCandidate(meta, h.result.title, h.result.primary_artist?.name || h.result.artist_names || '', 0));
        const url = hit?.result?.url;
        if (url && new URL(url).hostname === 'genius.com') {
          const doc = new DOMParser().parseFromString(await this.get(url), 'text/html');
          doc.querySelectorAll('[data-exclude-from-selection="true"]').forEach(n => n.remove());
          text = [...doc.querySelectorAll('[data-lyrics-container="true"]')]
            .map(n => { n.querySelectorAll('br').forEach(b => b.replaceWith('\n')); return n.textContent.trim(); })
            .filter(Boolean)
            .join('\n\n');
        }
      } catch (_) {}
    }

    const result = this.acceptable(text) ? { text, sync: /\[\d{1,3}:\d{1,2}/.test(text) } : null;
    this.cache.set(cacheKey, result);
    return result;
  }
};
const fckYandexLyrics = YandexClient.getLyrics.bind(YandexClient);
// Keep the vanilla TEXT retry within the vanilla implementation.
YandexClient.getLyrics = async function(id, token, sync = true, duration = 0) {
  let result = null;
  if (!FckLocal.custom(id)) {
    try { result = await fckYandexLyrics(id, token, sync, duration); } catch (_) {}
  }
  if (FckLyrics.acceptable(result?.text)) return result;
  return FckLyrics.fallback({ id, durationMs: duration });
};
