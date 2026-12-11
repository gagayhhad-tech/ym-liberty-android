// --- Pure JS MD5 Implementation (RFC 1321) ---
function md5(string) {
  function rotateLeft(lValue, iShiftBits) { return (lValue << iShiftBits) | (lValue >>> (32 - iShiftBits)); }
  function addUnsigned(lX, lY) {
    var lX4 = lX & 0x40000000, lY4 = lY & 0x40000000, lX8 = lX & 0x80000000, lY8 = lY & 0x80000000;
    var lResult = (lX & 0x3FFFFFFF) + (lY & 0x3FFFFFFF);
    if (lX4 & lY4) return lResult ^ 0x80000000 ^ lX8 ^ lY8;
    if (lX4 | lY4) return (lResult & 0x40000000) ? (lResult ^ 0xC0000000 ^ lX8 ^ lY8) : (lResult ^ 0x40000000 ^ lX8 ^ lY8);
    return lResult ^ lX8 ^ lY8;
  }
  function F(x, y, z) { return (x & y) | ((~x) & z); }
  function G(x, y, z) { return (x & z) | (y & (~z)); }
  function H(x, y, z) { return x ^ y ^ z; }
  function I(x, y, z) { return y ^ (x | (~z)); }
  function FF(a, b, c, d, x, s, ac) { return addUnsigned(rotateLeft(addUnsigned(addUnsigned(a, F(b, c, d)), addUnsigned(x, ac)), s), b); }
  function GG(a, b, c, d, x, s, ac) { return addUnsigned(rotateLeft(addUnsigned(addUnsigned(a, G(b, c, d)), addUnsigned(x, ac)), s), b); }
  function HH(a, b, c, d, x, s, ac) { return addUnsigned(rotateLeft(addUnsigned(addUnsigned(a, H(b, c, d)), addUnsigned(x, ac)), s), b); }
  function II(a, b, c, d, x, s, ac) { return addUnsigned(rotateLeft(addUnsigned(addUnsigned(a, I(b, c, d)), addUnsigned(x, ac)), s), b); }
  function convertToWordArray(string) {
    var lMessageLength = string.length;
    var lNumberOfWords = (((lMessageLength + 8) - ((lMessageLength + 8) % 64)) / 64 + 1) * 16;
    var lWordArray = Array(lNumberOfWords - 1);
    for (var i = 0; i < lNumberOfWords; i++) lWordArray[i] = 0;
    for (var i = 0; i < lMessageLength; i++) {
      lWordArray[i >> 2] |= (string.charCodeAt(i) & 255) << ((i % 4) * 8);
    }
    lWordArray[lMessageLength >> 2] |= 0x80 << ((lMessageLength % 4) * 8);
    lWordArray[lNumberOfWords - 2] = lMessageLength << 3;
    lWordArray[lNumberOfWords - 1] = lMessageLength >>> 29;
    return lWordArray;
  }
  function wordToHex(lValue) {
    var WordToHexValue = '';
    for (var lCount = 0; lCount <= 3; lCount++) {
      var lByte = (lValue >>> (lCount * 8)) & 255;
      WordToHexValue += ('0' + lByte.toString(16)).slice(-2);
    }
    return WordToHexValue;
  }
  var x = convertToWordArray(string);
  var a = 0x67452301, b = 0xEFCDAB89, c = 0x98BADCFE, d = 0x10325476;
  var S11=7, S12=12, S13=17, S14=22, S21=5, S22=9, S23=14, S24=20, S31=4, S32=11, S33=16, S34=23, S41=6, S42=10, S43=15, S44=21;
  for (var k = 0; k < x.length; k += 16) {
    var AA = a, BB = b, CC = c, DD = d;
    a = FF(a, b, c, d, x[k+0], S11, 0xD76AA478); d = FF(d, a, b, c, x[k+1], S12, 0xE8C7B756); c = FF(c, d, a, b, x[k+2], S13, 0x242070DB); b = FF(b, c, d, a, x[k+3], S14, 0xC1BDCEEE);
    a = FF(a, b, c, d, x[k+4], S11, 0xF57C0FAF); d = FF(d, a, b, c, x[k+5], S12, 0x4787C62A); c = FF(c, d, a, b, x[k+6], S13, 0xA8304613); b = FF(b, c, d, a, x[k+7], S14, 0xFD469501);
    a = FF(a, b, c, d, x[k+8], S11, 0x698098D8); d = FF(d, a, b, c, x[k+9], S12, 0x8B44F7AF); c = FF(c, d, a, b, x[k+10], S13, 0xFFFF5BB1); b = FF(b, c, d, a, x[k+11], S14, 0x895CD7BE);
    a = FF(a, b, c, d, x[k+12], S11, 0x6B901122); d = FF(d, a, b, c, x[k+13], S12, 0xFD987193); c = FF(c, d, a, b, x[k+14], S13, 0xA679438E); b = FF(b, c, d, a, x[k+15], S14, 0x49B40821);
    a = GG(a, b, c, d, x[k+1], S21, 0xF61E2562); d = GG(d, a, b, c, x[k+6], S22, 0xC040B340); c = GG(c, d, a, b, x[k+11], S23, 0x265E5A51); b = GG(b, c, d, a, x[k+0], S24, 0xE9B6C7AA);
    a = GG(a, b, c, d, x[k+5], S21, 0xD62F105D); d = GG(d, a, b, c, x[k+10], S22, 0x02441453); c = GG(c, d, a, b, x[k+15], S23, 0xD8A1E681); b = GG(b, c, d, a, x[k+4], S24, 0xE7D3FBC8);
    a = GG(a, b, c, d, x[k+9], S21, 0x21E1CDE6); d = GG(d, a, b, c, x[k+14], S22, 0xC33707D6); c = GG(c, d, a, b, x[k+3], S23, 0xF4D50D87); b = GG(b, c, d, a, x[k+8], S24, 0x455A14ED);
    a = GG(a, b, c, d, x[k+13], S21, 0xA9E3E905); d = GG(d, a, b, c, x[k+2], S22, 0xFCEFA3F8); c = GG(c, d, a, b, x[k+7], S23, 0x676F02D9); b = GG(b, c, d, a, x[k+12], S24, 0x8D2A4C8A);
    a = HH(a, b, c, d, x[k+5], S31, 0xFFFA3942); d = HH(d, a, b, c, x[k+8], S32, 0x8771F681); c = HH(c, d, a, b, x[k+11], S33, 0x6D9D6122); b = HH(b, c, d, a, x[k+14], S34, 0xFDE5380C);
    a = HH(a, b, c, d, x[k+1], S31, 0xA4BEEA44); d = HH(d, a, b, c, x[k+4], S32, 0x4BDECFA9); c = HH(c, d, a, b, x[k+7], S33, 0xF6BB4B60); b = HH(b, c, d, a, x[k+10], S34, 0xBEBFBC70);
    a = HH(a, b, c, d, x[k+13], S31, 0x289B7EC6); d = HH(d, a, b, c, x[k+0], S32, 0xEAA127FA); c = HH(c, d, a, b, x[k+3], S33, 0xD4EF3085); b = HH(b, c, d, a, x[k+6], S34, 0x04881D05);
    a = HH(a, b, c, d, x[k+9], S31, 0xD9D4D039); d = HH(d, a, b, c, x[k+12], S32, 0xE6DB99E5); c = HH(c, d, a, b, x[k+15], S33, 0x1FA27CF8); b = HH(b, c, d, a, x[k+2], S34, 0xC4AC5665);
    a = II(a, b, c, d, x[k+0], S41, 0xF4292244); d = II(d, a, b, c, x[k+7], S42, 0x432AFF97); c = II(c, d, a, b, x[k+14], S43, 0xAB9423A7); b = II(b, c, d, a, x[k+5], S44, 0xFC93A039);
    a = II(a, b, c, d, x[k+12], S41, 0x655B59C3); d = II(d, a, b, c, x[k+3], S42, 0x8F0CCC92); c = II(c, d, a, b, x[k+10], S43, 0xFFEFF47D); b = II(b, c, d, a, x[k+1], S44, 0x85845DD1);
    a = II(a, b, c, d, x[k+8], S41, 0x6FA87E4F); d = II(d, a, b, c, x[k+15], S42, 0xFE2CE6E0); c = II(c, d, a, b, x[k+6], S43, 0xA3014314); b = II(b, c, d, a, x[k+13], S44, 0x4E0811A1);
    a = II(a, b, c, d, x[k+4], S41, 0xF7537E82); d = II(d, a, b, c, x[k+11], S42, 0xBD3AF235); c = II(c, d, a, b, x[k+2], S43, 0x2AD7D2BB); b = II(b, c, d, a, x[k+9], S44, 0xEB86D391);
    a = addUnsigned(a, AA); b = addUnsigned(b, BB); c = addUnsigned(c, CC); d = addUnsigned(d, DD);
  }
  return (wordToHex(a) + wordToHex(b) + wordToHex(c) + wordToHex(d)).toLowerCase();
}

// Yandex signs lyrics requests with HMAC-SHA256(message=trackId+timestamp,
// key=the lyrics secret). The Android client uses the same construction.
function utf8Bytes(value) {
  if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(value);
  const encoded = unescape(encodeURIComponent(value));
  const bytes = new Uint8Array(encoded.length);
  for (let i = 0; i < encoded.length; i++) bytes[i] = encoded.charCodeAt(i);
  return bytes;
}

function concatBytes(a, b) {
  const result = new Uint8Array(a.length + b.length);
  result.set(a, 0);
  result.set(b, a.length);
  return result;
}

function sha256(bytes) {
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b,
    0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01,
    0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7,
    0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc,
    0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152,
    0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
    0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc,
    0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819,
    0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08,
    0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f,
    0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
    0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];
  const bitLength = bytes.length * 8;
  const paddedLength = ((bytes.length + 9 + 63) >> 6) << 6;
  const padded = new Uint8Array(paddedLength);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 8, Math.floor(bitLength / 0x100000000));
  view.setUint32(padded.length - 4, bitLength >>> 0);

  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
  let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
  const w = new Uint32Array(64);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < padded.length; offset += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(offset + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i++) {
      const s1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + s1 + ch + K[i] + w[i]) >>> 0;
      const s0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (s0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
  }

  const result = new Uint8Array(32);
  const out = [h0, h1, h2, h3, h4, h5, h6, h7];
  for (let i = 0; i < out.length; i++) {
    result[i * 4] = out[i] >>> 24;
    result[i * 4 + 1] = out[i] >>> 16;
    result[i * 4 + 2] = out[i] >>> 8;
    result[i * 4 + 3] = out[i];
  }
  return result;
}

function bytesToBase64(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function hexToBase64(hex) {
  const bytes = new Uint8Array((hex || '').match(/.{1,2}/g).map((part) => parseInt(part, 16)));
  return bytesToBase64(bytes);
}

function hmacSha256Base64(message, secret) {
  let key = utf8Bytes(secret);
  if (key.length > 64) key = sha256(key);
  const block = new Uint8Array(64);
  block.set(key);
  const inner = new Uint8Array(64);
  const outer = new Uint8Array(64);
  for (let i = 0; i < 64; i++) {
    inner[i] = block[i] ^ 0x36;
    outer[i] = block[i] ^ 0x5c;
  }
  const innerHash = sha256(concatBytes(inner, utf8Bytes(message)));
  return bytesToBase64(sha256(concatBytes(outer, innerHash)));
}

// --- Direct Client-Side Yandex API (All traffic from User's IP) ---
const isLocal = typeof window !== 'undefined' && (
  window.location.hostname === 'localhost' ||
  window.location.hostname === '127.0.0.1' ||
  (window.location.origin && window.location.origin.includes('localhost:3000'))
);

function yandexDiag(message, error = false) {
  try {
    const bridge = typeof window !== 'undefined' ? window.AndroidBridge : null;
    const method = error ? 'logError' : 'logLine';
    if (bridge && typeof bridge[method] === 'function') {
      bridge[method]('Yandex', String(message));
    }
  } catch (_) {}
  (error ? console.warn : console.log)('[Yandex]', message);
}

// Android API calls use a native worker: file-origin WebView requests carry
// Origin:null, which the API can reject. Tokens stay in request headers and
// are never placed in URLs or diagnostic logs.
const browserFetch = fetch.bind(globalThis);
const yandexNativeRequests = new Map();
let yandexNativeSequence = 0;
window.onYandexResponse = function(id, status, body, error) {
  const pending = yandexNativeRequests.get(id);
  if (!pending) return;
  yandexNativeRequests.delete(id);
  pending.cleanup();
  if (error || !status) pending.reject(new Error(error || 'Запрос к Яндексу не выполнен'));
  else pending.resolve(new Response([204,205,304].includes(status) ? null : body, {status, headers:{'Content-Type':'application/json'}}));
};
function yandexFetch(url, options = {}) {
  const bridge = window.AndroidBridge;
  if (!String(url).startsWith('https://api.music.yandex.net/') || typeof bridge?.requestYandex !== 'function') {
    return browserFetch(url, options);
  }
  return new Promise((resolve, reject) => {
    const id = `ym-${Date.now()}-${++yandexNativeSequence}`;
    const signal = options.signal;
    let timer;
    const abort = () => {
      if (!yandexNativeRequests.has(id)) return;
      yandexNativeRequests.delete(id);
      clearTimeout(timer);
      signal?.removeEventListener('abort', abort);
      reject(new DOMException('Request cancelled', 'AbortError'));
    };
    yandexNativeRequests.set(id, {resolve,reject,cleanup:()=>{clearTimeout(timer);signal?.removeEventListener('abort',abort);}});
    signal?.addEventListener('abort',abort,{once:true});
    timer = setTimeout(abort, 25000);
    if (signal?.aborted) { abort(); return; }
    try {
      const headers = Object.fromEntries(new Headers(options.headers || {}).entries());
      const accepted = bridge.requestYandex(id, JSON.stringify({url:String(url),method:options.method || 'GET',headers,body:options.body == null ? '' : String(options.body)}));
      if (!accepted) throw new Error('Не удалось отправить запрос к Яндексу');
    } catch (error) {
      const pending = yandexNativeRequests.get(id);
      yandexNativeRequests.delete(id);
      pending?.cleanup();
      reject(error);
    }
  });
}

const yandexStreamRedirects=new Map();let yandexStreamRedirectSequence=0;
window.onFckStreamResolved=(id,result)=>{const pending=yandexStreamRedirects.get(id);if(!pending)return;yandexStreamRedirects.delete(id);clearTimeout(pending.timer);result.error?pending.reject(Error(result.error)):pending.resolve(result.url);};
function resolveYandexAudio(url){
  if(typeof FckNative==='undefined'||typeof FckNative.resolveStream!=='function'||new URL(url).hostname!=='api.music.yandex.net')return Promise.resolve(url);
  return new Promise((resolve,reject)=>{const id='audio-'+Date.now()+'-'+(++yandexStreamRedirectSequence),timer=setTimeout(()=>{yandexStreamRedirects.delete(id);reject(Error('Аудиосервер не ответил'));},15000);yandexStreamRedirects.set(id,{resolve,reject,timer});FckNative.resolveStream(id,url);});
}

const YandexClient = {
  CLIENT_ID: '23cabbbdc6cd418abb4b39c32c41195d',
  CLIENT_SECRET: '53bc75238f0c4d08a118e51fe9203300',
  libertyCache: null,
  libertyCacheTime: 0,
  cachedUid: null,

  async getLibertyList() {
    await FckCatalog.ready();
    return Object.fromEntries(Object.entries(FckCatalog.audio).map(([id, entry]) => [id, entry.url]));
  },

  getHeaders(token) {
    const raw = (token || '').replace(/^OAuth\s+/i, '').replace(/^Bearer\s+/i, '').trim();
    return {
      'Authorization': raw ? `OAuth ${raw}` : '',
      'X-Yandex-Music-Client': 'YandexMusicAndroid/24023621',
      'Accept': 'application/json'
    };
  },

  async getAccountStatus(token) {
    if (isLocal) {
      const libData = await this.getLibrary(token);
      return libData.user || {};
    }
    const res = await yandexFetch('https://api.music.yandex.net/account/status', {
      headers: this.getHeaders(token)
    });
    const data = await res.json();
    if (!res.ok || data.error) throw new Error(data.error || 'Status error');
    const account = data.result?.account || {};
    this.cachedUid = account.uid;
    return {
      uid: account.uid,
      login: account.login,
      fullName: account.fullName || account.displayName || account.login,
      name: account.fullName || account.displayName || account.login,
      hasPlus: Boolean(data.result?.plus?.hasPlus)
    };
  },

  async getUid(token) {
    if (this.cachedUid) return this.cachedUid;
    const status = await this.getAccountStatus(token);
    return status.uid;
  },

  async getStreamUrl(trackId, token, qualityOverride = null) {
    const idStr = String(trackId);
    const requestedQuality = qualityOverride ? parseInt(qualityOverride, 10) : null;
    yandexDiag(`stream start track=${idStr} local=${isLocal}`);
    if (isLocal) {
      const res = await yandexFetch(`/api/stream?trackId=${encodeURIComponent(idStr)}&token=${encodeURIComponent(token || '')}`);
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || 'Stream error');
      if (data.streamUrl && !data.streamUrl.startsWith('/api/proxy-audio')) {
        data.streamUrl = `/api/proxy-audio?url=${encodeURIComponent(data.streamUrl)}`;
      }
      return data;
    }

    // 1. Check Liberty DB
    const libertyList = await this.getLibertyList();
    // Liberty DB contains MP3 links only. Never use one when the caller
    // explicitly requested lossless audio.
    if (requestedQuality !== 1000 && libertyList && libertyList[idStr]) {
      return {
        trackId: idStr,
        streamUrl: libertyList[idStr],
        isLiberty: true
      };
    }

    // 2. Modern signed /get-file-info (transports=raw): 1-step direct stream,
    // real 320 kbps / FLAC-MP4, and bypasses legacy download-info promo stubs.
    const targetBitrate = requestedQuality || parseInt(localStorage.getItem('ym_audio_quality') || '320', 10);
    const wantsLossless = targetBitrate >= 1000;
    if (token) {
      try {
        const ts = Math.floor(Date.now() / 1000);
        const quality = wantsLossless ? 'lossless' : (targetBitrate >= 256 ? 'hq' : 'nq');
        const codecs = wantsLossless ? 'flac,flac-mp4,mp3' : 'mp3';
        const transports = 'raw';
        const sign = hmacSha256Base64(
          `${ts}${idStr}${quality}${codecs.replaceAll(',', '')}${transports}`,
          'kzqU4XhfCaY6B6JTHODeq5'
        ).slice(0, -1);
        const fileInfoUrl = `https://api.music.yandex.net/get-file-info?ts=${ts}&trackId=${encodeURIComponent(idStr)}&quality=${quality}&codecs=${encodeURIComponent(codecs)}&transports=${transports}&sign=${encodeURIComponent(sign)}`;
        const fiRes = await yandexFetch(fileInfoUrl, {
          headers: {
            ...this.getHeaders(token),
            'X-Yandex-Music-Client': 'YandexMusicDesktopAppWindows/2.2.0',
            'X-Yandex-Music-Frontend': 'new',
            'X-Yandex-Music-Without-Invocation-Info': '1',
            Accept: 'application/json'
          }
        });
        if (fiRes.ok) {
          const fiData = await fiRes.json();
          const info = fiData && fiData.downloadInfo;
          if (info && info.url && info.transport !== 'encraw' && !info.key) {
            yandexDiag(`stream ready (file-info) track=${idStr} codec=${info.codec || 'unknown'} bitrate=${info.bitrate || 0}`);
            return {
              trackId: idStr,
              streamUrl: await resolveYandexAudio(info.url),
              isLiberty: false,
              codec: info.codec || '',
              bitrate: info.bitrate || 0
            };
          }
        }
      } catch (e) {
        yandexDiag(`file-info stream fallback track=${idStr}: ${e?.message || e}`);
      }
    }

    // 3. Legacy Official Track Download Info (fallback)
    const res = await yandexFetch(`https://api.music.yandex.net/tracks/${idStr}/download-info`, {
      headers: this.getHeaders(token)
    });
    const data = await res.json();
    yandexDiag(`download-info track=${idStr} http=${res.status} options=${Array.isArray(data.result) ? data.result.length : 0}`);
    if (!res.ok || data.error) throw new Error(data.error || 'Download info error');

    const options = data.result || [];
    if (!options.length) throw new Error('No download info available');
    const nonPreviewOptions = options.filter(o => !o.preview);
    const fullOptions = nonPreviewOptions.length ? nonPreviewOptions : options;

    // Yandex ships mp3 and flac variants. Pick the best option for the requested
    // quality without ever ending up with a codec/URL mismatch: the endpoint is
    // /get-mp3 for lossy and /get-flac for lossless, so the codec decides the URL.
    const byCodec = (codec) => fullOptions.filter(o => o.codec === codec);
    const mp3Options = byCodec('mp3');
    const flacOptions = byCodec('flac');

    let pool;
    if (wantsLossless && flacOptions.length > 0) {
      pool = flacOptions;
    } else if (mp3Options.length > 0) {
      pool = mp3Options;
    } else if (flacOptions.length > 0) {
      pool = flacOptions;
    } else {
      pool = fullOptions;
    }

    const effectiveTarget = wantsLossless && pool === flacOptions ? 9999 : targetBitrate;
    pool = pool.slice().sort((a, b) => {
      const diffA = Math.abs((a.bitrateInKbps || 0) - effectiveTarget);
      const diffB = Math.abs((b.bitrateInKbps || 0) - effectiveTarget);
      if (diffA !== diffB) return diffA - diffB;
      return (b.bitrateInKbps || 0) - (a.bitrateInKbps || 0);
    });
    const selected = pool[0] || options[0];
    yandexDiag(`stream option track=${idStr} codec=${selected.codec || 'unknown'} bitrate=${selected.bitrateInKbps || 'unknown'}`);

    const xmlRes = await yandexFetch(selected.downloadInfoUrl, {
      headers: this.getHeaders(token)
    });
    const xmlText = await xmlRes.text();
    yandexDiag(`download-info xml track=${idStr} http=${xmlRes.status} bytes=${xmlText.length}`);

    const parseField = (field) => {
      const m = xmlText.match(new RegExp(`<${field}>([^<]+)<\/${field}>`));
      return m ? m[1] : null;
    };

    const host = parseField('host');
    const path = parseField('path');
    const ts = parseField('ts');
    const s = parseField('s');

    if (!host || !path || !ts || !s) throw new Error('XML parsing failed');

    // This is the public signing key used by Yandex for the legacy
    // download-info -> direct audio URL flow. It is different from the key
    // used by the lyrics endpoint.
    const hash = md5('XGRlBW9FXlekgbPrRHuSiA' + path.slice(1) + s);
    const endpoint = selected.codec === 'flac' ? 'get-flac' : 'get-mp3';
    const directStreamUrl = `https://${host}/${endpoint}/${hash}/${ts}${path}`;
    yandexDiag(`stream ready track=${idStr} host=${host} endpoint=${endpoint}`);

    return {
      trackId: idStr,
      streamUrl: await resolveYandexAudio(directStreamUrl),
      isLiberty: false
    };
  },

  async getDownloadInfo(trackId, token, quality = 'lossless') {
    const idStr = String(trackId);
    const ts = Math.floor(Date.now() / 1000);
    const codecs = quality === 'lossless' ? 'flac,flac-mp4' : 'mp3';
    const codecSign = codecs.replaceAll(',', '');
    const transports = 'encraw';
    const sign = hmacSha256Base64(
      `${ts}${idStr}${quality}${codecSign}${transports}`,
      'kzqU4XhfCaY6B6JTHODeq5'
    ).slice(0, -1);
    const url = `https://api.music.yandex.net/get-file-info?ts=${ts}&trackId=${encodeURIComponent(idStr)}&quality=${encodeURIComponent(quality)}&codecs=${encodeURIComponent(codecs)}&transports=${transports}&sign=${encodeURIComponent(sign)}`;
    let res;
    let lastError;
    for (let attempt = 0; attempt < 3; attempt++) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);
      try {
        res = await yandexFetch(url, {
          signal: controller.signal,
          headers: {
            ...this.getHeaders(token),
            // /get-file-info is the desktop download API used by the PC client.
            'X-Yandex-Music-Client': 'YandexMusicDesktopAppWindows/2.2.0',
            'X-Yandex-Music-Frontend': 'new',
            'X-Yandex-Music-Without-Invocation-Info': '1',
            Accept: 'application/json'
          }
        });
        if (res.status !== 429 && res.status < 500) break;
        lastError = new Error(`File info HTTP ${res.status}`);
      } catch (error) {
        lastError = error;
      } finally {
        clearTimeout(timeout);
      }
      await new Promise((resolve) => setTimeout(resolve, 700 * (attempt + 1)));
    }
    if (!res) throw lastError || new Error('File info request failed');
    const data = await res.json();
    yandexDiag(`file-info track=${idStr} quality=${quality} http=${res.status}`);
    if (!res.ok || !data.downloadInfo) {
      throw new Error(data.error || `File info error ${res.status}`);
    }
    const info = data.downloadInfo;
    if (!info.url || !info.key) throw new Error('File info has no URL or key');
    if (quality === 'lossless' && !['flac','flac-mp4'].includes(info.codec)) throw new Error('FLAC для этого трека недоступен');
    if (quality !== 'lossless' && info.codec !== 'mp3') throw new Error('MP3 для этого трека недоступен');
    return {
      url: info.url,
      keyBase64: hexToBase64(info.key),
      codec: info.codec || '',
      trackId: idStr
    };
  },

  async getLibrary(token) {
    if (isLocal) {
      const res = await yandexFetch(`/api/library?token=${encodeURIComponent(token || '')}`);
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || 'Library error');
      return data;
    }

    const status = await this.getAccountStatus(token);
    const uid = status.uid;
    const [likesRes, libertyTracks] = await Promise.all([
      yandexFetch(`https://api.music.yandex.net/users/${uid}/likes/tracks`, { headers: this.getHeaders(token) }),
      this.getLibertyList()
    ]);
    const likesData = await likesRes.json();
    if (!likesRes.ok || likesData.error) throw new Error("Library request failed");
    const trackShorts = likesData.result?.library?.tracks || [];
    if (!trackShorts.length) return { tracks: [], user: status, totalLiked: 0 };

    const trackIds = trackShorts.map(t => t.id);
    const chunkSize = 200;
    const tracks = [];

    for (let i = 0; i < trackIds.length; i += chunkSize) {
      const chunk = trackIds.slice(i, i + chunkSize);
      const tracksRes = await yandexFetch('https://api.music.yandex.net/tracks', {
        method: 'POST',
        headers: {
          ...this.getHeaders(token),
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: `track-ids=${chunk.join(',')}`
      });
      const tracksData = await tracksRes.json();
      const chunkTracks = (tracksData.result || []).map(t => {
        const cover = t.coverUri
          ? 'https://' + t.coverUri.replace('%%', '400x400')
          : t.albums?.[0]?.coverUri
          ? 'https://' + t.albums[0].coverUri.replace('%%', '400x400')
          : '';
        return {
          id: t.id,
          title: t.title,
          version: t.version || '',
          artists: (t.artists || []).map(a => a.name).join(', '),
          durationMs: t.durationMs || 0,
          coverUri: cover,
          explicit: Boolean(t.contentWarning === 'explicit' || t.explicit),
          isLiberty: Boolean(libertyTracks && libertyTracks[String(t.id)]),
          track: t
        };
      });
      tracks.push(...chunkTracks);
    }

    return {
      user: status,
      totalLiked: trackShorts.length,
      tracks
    };
  },

  waveSeeds: [],
  waveQueueProvider: null,
  _waveSession: null,

  resetWaveSession() {
    this._waveSession = null;
  },

  _mapRotorSequence(seq, libertyTracks) {
    return (seq || []).filter(t => {
      if (!t || !t.track || t.type === 'ad' || t.type === 'promo') return false;
      const tr = t.track;
      const title = String(tr.title || '');
      if (title === 'Музыкальное Upgrade') return false;
      if (tr.type === 'ad' || tr.type === 'promo') return false;
      if ((!tr.artists || !tr.artists.length) && /итоги года|распаковк|upgrade/i.test(title)) return false;
      return true;
    }).map(t => {
      const tr = t.track;
      const cover = tr.coverUri
        ? 'https://' + tr.coverUri.replace('%%', '400x400')
        : tr.albums?.[0]?.coverUri
        ? 'https://' + tr.albums[0].coverUri.replace('%%', '400x400')
        : '';
      return {
        id: tr.id,
        title: tr.title,
        version: tr.version || '',
        artists: (tr.artists || []).map(a => a.name).join(', '),
        durationMs: tr.durationMs || 0,
        coverUri: cover,
        explicit: Boolean(tr.contentWarning === 'explicit' || tr.explicit),
        isLiberty: Boolean(libertyTracks && libertyTracks[String(tr.id)]),
        track: tr
      };
    });
  },

  _rememberSessionTracks(result) {
    if (!this._waveSession || !result) return;
    const seen = new Set(this._waveSession.received || []);
    for (const item of result.sequence || []) {
      const id = item && item.track && item.track.id;
      if (id != null && !seen.has(String(id))) {
        seen.add(String(id));
        this._waveSession.received.push(String(id));
      }
    }
    if (this._waveSession.received.length > 200) {
      this._waveSession.received = this._waveSession.received.slice(-200);
    }
  },

  async _waveSessionBatch(token, seeds, queueIds) {
    const key = seeds.join('|');
    const headers = { ...this.getHeaders(token), 'Content-Type': 'application/json' };
    const current = this._waveSession;
    const sameSession = !!(current && current.key === key && current.token === token);
    const ids = [];
    const seenIds = new Set();
    [...(sameSession ? current.received : []), ...(queueIds || [])].forEach(id => {
      if (id === null || id === undefined || id === '') return;
      const k = String(id);
      if (seenIds.has(k)) return;
      seenIds.add(k);
      ids.push(k);
    });
    const queue = ids.slice(-100);
    if (sameSession) {
      try {
        const res = await yandexFetch(`https://api.music.yandex.net/rotor/session/${encodeURIComponent(current.id)}/tracks`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ queue })
        });
        if (res.ok) {
          const data = await res.json();
          const result = data && data.result;
          if (result && !result.unknownSession && !result.terminated && (result.sequence || []).length > 0) {
            this._rememberSessionTracks(result);
            return result;
          }
        }
      } catch (e) {
        console.warn('Rotor session tracks failed, starting a new session:', e);
      }
    }
    const res = await yandexFetch('https://api.music.yandex.net/rotor/session/new', {
      method: 'POST',
      headers,
      body: JSON.stringify({ seeds, queue, includeTracksInResponse: true })
    });
    if (!res.ok) throw new Error(`rotor session new HTTP ${res.status}`);
    const data = await res.json();
    const result = data && data.result;
    if (!result || !result.radioSessionId) throw new Error('rotor session missing id');
    this._waveSession = { id: result.radioSessionId, key, token, received: [] };
    this._rememberSessionTracks(result);
    return result;
  },

  async getWaveSettings(token) {
    if (isLocal || !token) return null;
    try {
      const res = await yandexFetch('https://api.music.yandex.net/rotor/wave/settings?seeds=user%3Aonyourwave', {
        headers: { ...this.getHeaders(token), 'Accept-Language': 'ru' }
      });
      if (!res.ok) return null;
      const data = await res.json();
      const result = data && data.result;
      if (!result) return null;
      const out = { activity: [], diversity: [], moodEnergy: [], language: [] };
      for (const block of result.blocks || []) {
        if (block && block.type && block.type !== 'contexts') continue;
        for (const raw of block.items || []) {
          const item = raw && raw.station ? raw.station : raw;
          const id = item && item.id;
          if (!id || !id.type || !id.tag || !item.name) continue;
          if (id.type === 'user') continue;
          out.activity.push({ seed: `${id.type}:${id.tag}`, name: item.name });
        }
      }
      const restrictions = result.settingRestrictions || {};
      const prefix = { diversity: 'settingDiversity', moodEnergy: 'settingMoodEnergy', language: 'settingLanguage' };
      for (const key of ['diversity', 'moodEnergy', 'language']) {
        for (const v of (restrictions[key] && restrictions[key].possibleValues) || []) {
          if (!v || v.unspecified || !v.name) continue;
          if (['all', 'default', 'any'].includes(String(v.value))) continue;
          out[key].push({ seed: v.serializedSeed || `${prefix[key]}:${v.value}`, name: v.name });
        }
      }
      return out;
    } catch (e) {
      console.warn('Wave settings unavailable:', e);
      return null;
    }
  },

  async getVibe(token, queueTrackId, station = 'user:onyourwave') {
    if(FckLocal.custom(queueTrackId)||FckLocal.custom(String(station).replace(/^track:/,'')))throw Error('Волна недоступна для локального трека');
    const queueParam = queueTrackId ? `&queue=${encodeURIComponent(queueTrackId)}` : '';
    const cleanStation = station || 'user:onyourwave';
    if (isLocal) {
      const res = await yandexFetch(`/api/vibe?token=${encodeURIComponent(token || '')}&station=${encodeURIComponent(cleanStation)}${queueParam}`);
      return res.json();
    }

    if (cleanStation === 'user:onyourwave' && token) {
      try {
        const seeds = ['user:onyourwave', ...(this.waveSeeds || [])];
        let queueIds = [];
        try { queueIds = typeof this.waveQueueProvider === 'function' ? (this.waveQueueProvider() || []) : []; } catch (_) {}
        if (queueTrackId && !queueIds.map(String).includes(String(queueTrackId))) queueIds.push(queueTrackId);
        const [result, libertyList] = await Promise.all([
          this._waveSessionBatch(token, seeds, queueIds),
          this.getLibertyList()
        ]);
        const sessionTracks = this._mapRotorSequence(result.sequence || [], libertyList);
        if (sessionTracks.length > 0) {
          return { shadowbanned: false, tracks: sessionTracks, batchId: result.batchId, viaSession: true, lastTrackId: sessionTracks[sessionTracks.length - 1].id };
        }
      } catch (e) {
        console.warn('Rotor session unavailable, falling back to station endpoint:', e);
        this._waveSession = null;
      }
    }

    const url = `https://api.music.yandex.net/rotor/station/${cleanStation}/tracks?settings2=true${queueParam}`;
    const [res, libertyTracks] = await Promise.all([
      yandexFetch(url, { headers: this.getHeaders(token) }),
      this.getLibertyList()
    ]);
    const data = await res.json();
    const seq = data.result?.sequence || [];
    const tracks = this._mapRotorSequence(seq, libertyTracks);
    return {
      shadowbanned: tracks.length === 0 && seq.length > 0,
      tracks,
      batchId: data.result?.batchId,
      lastTrackId: tracks.length ? tracks[tracks.length - 1].id : null
    };
  },

  async sendFeedback(type, trackId, batchId, duration, token, station = 'user:onyourwave', trackLengthSeconds) {
    if(FckLocal.custom(trackId))return {local:true};
    const cleanStation = station || 'user:onyourwave';
    if (isLocal) {
      return yandexFetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, batchId, trackId, type, duration, station: cleanStation, trackLengthSeconds })
      });
    }

    const session = this._waveSession;
    if (cleanStation === 'user:onyourwave' && session && session.token === token) {
      const event = { type, timestamp: new Date().toISOString() };
      if (type !== 'radioStarted') event.trackId = String(trackId);
      if (type === 'trackFinished' || type === 'skip') {
        event.totalPlayedSeconds = duration !== undefined ? duration : 0;
      }
      try {
        const res = await yandexFetch(`https://api.music.yandex.net/rotor/session/${encodeURIComponent(session.id)}/feedback`, {
          method: 'POST',
          headers: { ...this.getHeaders(token), 'Content-Type': 'application/json' },
          body: JSON.stringify({ event, batchId: batchId || undefined, from: 'mobile-radio-user-onyourwave' })
        });
        if (res.ok) return res;
      } catch (e) {
        console.warn('Rotor session feedback failed:', e);
      }
    }

    const body = {
      type,
      timestamp: new Date().toISOString(),
      trackId: String(trackId),
      from: cleanStation.startsWith('track:') ? 'mobile-radio-track' : 'mobile-radio-user-onyourwave'
    };
    // Rotor expects the position only for events that meaningfully carry one.
    if (type === 'trackFinished' || type === 'skip') {
      body.totalPlayedSeconds = duration !== undefined ? duration : 0;
    }
    // Without the track length Rotor cannot tell a full listen from a skip.
    if (type === 'trackFinished' && trackLengthSeconds > 0) {
      body.trackLengthSeconds = Math.round(trackLengthSeconds);
    }
    const batchParam = batchId ? `?batch-id=${encodeURIComponent(batchId)}` : '';
    return yandexFetch(`https://api.music.yandex.net/rotor/station/${cleanStation}/feedback${batchParam}`, {
      method: 'POST',
      headers: {
        ...this.getHeaders(token),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });
  },

  async setVibeSettings(moodEnergy = 'all', diversity = 'default', token, language = 'any') {
    if (!token) return { success: false };
    if (isLocal) {
      try {
        const res = await yandexFetch('/api/vibe?action=settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token, moodEnergy, diversity, language })
        });
        return res.json();
      } catch (e) {
        console.warn('Vibe settings local error:', e);
        return { success: false };
      }
    }

    try {
      const res = await yandexFetch('https://api.music.yandex.net/rotor/station/user:onyourwave/settings3', {
        method: 'POST',
        headers: {
          ...this.getHeaders(token),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          moodEnergy: moodEnergy || 'all',
          diversity: diversity || 'default',
          language: language || 'any',
          type: 'rotor'
        })
      });
      return { success: res.ok };
    } catch (e) {
      console.warn('Vibe settings error:', e);
      return { success: false };
    }
  },

  async search(query, token) {
    if (isLocal) {
      const res = await yandexFetch(`/api/search?query=${encodeURIComponent(query)}&token=${encodeURIComponent(token || '')}`);
      return res.json();
    }

    const [res, libertyTracks] = await Promise.all([
      yandexFetch(`https://api.music.yandex.net/search?text=${encodeURIComponent(query)}&type=all&page=0&nocorrect=false`, { headers: this.getHeaders(token) }),
      this.getLibertyList()
    ]);
    const data = await res.json();
    if (!res.ok || data.error) throw new Error("Search request failed");
    const tracks = (data.result?.tracks?.results || []).map(t => {
      const cover = t.coverUri
        ? 'https://' + t.coverUri.replace('%%', '400x400')
        : t.albums?.[0]?.coverUri
        ? 'https://' + t.albums[0].coverUri.replace('%%', '400x400')
        : '';
      return {
        id: t.id,
        title: t.title,
        version: t.version || '',
        artists: (t.artists || []).map(a => a.name).join(', '),
        durationMs: t.durationMs || 0,
        coverUri: cover,
        explicit: Boolean(t.contentWarning === 'explicit' || t.explicit),
        isLiberty: Boolean(libertyTracks && libertyTracks[String(t.id)]),
        track: t
      };
    });
    const artists = (data.result?.artists?.results || []).map(a => ({
      id: a.id,
      name: a.name,
      coverUri: a.cover?.uri ? 'https://' + a.cover.uri.replace('%%', '400x400') : ''
    }));
    const albums = (data.result?.albums?.results || []).map(a => ({
      id: a.id,
      title: a.title,
      artists: (a.artists || []).map(artist => artist.name).filter(Boolean),
      year: a.year || a.releaseDate?.slice?.(0, 4) || '',
      coverUri: a.coverUri
        ? 'https://' + a.coverUri.replace('%%', '400x400')
        : a.cover?.uri
          ? 'https://' + a.cover.uri.replace('%%', '400x400')
          : ''
    }));
    const playlists = (data.result?.playlists?.results || []).map(item => {
      const playlist = item.playlist || item;
      return {
        uid: playlist.uid || playlist.owner?.uid,
        kind: playlist.kind,
        title: playlist.title,
        trackCount: playlist.trackCount || 0,
        coverUri: playlist.cover?.uri
          ? 'https://' + playlist.cover.uri.replace('%%', '400x400')
          : playlist.coverUri
            ? 'https://' + playlist.coverUri.replace('%%', '400x400')
            : ''
      };
    }).filter(playlist => playlist.kind != null);
    return { tracks, artists, albums, playlists };
  },

  async getTasteRecommendations(token) {
    if (!token) return [];
    const landingResponse = await yandexFetch('https://api.music.yandex.net/landing3?blocks=personalplaylists', {
      headers: this.getHeaders(token)
    });
    if (!landingResponse.ok) throw new Error(`Personal recommendations failed: ${landingResponse.status}`);
    const landing = await landingResponse.json();
    const block = (landing.result?.blocks || []).find(item =>
      item.type === 'personal-playlists' || item.type === 'personalplaylists'
    );
    const entities = block?.entities || [];
    console.info('[Yandex] personalized search block:', Boolean(block), 'entries:', entities.length);
    for (const entity of entities) {
      const data = entity.data || entity;
      const candidates = [data, data.data, data.playlist, data.data?.playlist, entity];
      const playlist = candidates.find(candidate => candidate && candidate.kind != null) || data;
      const kind = playlist.kind;
      const uid = playlist.uid || playlist.owner?.uid || data.uid || data.owner?.uid;
      console.info('[Yandex] personalized candidate:', entity.type || 'unknown', 'keys:', Object.keys(playlist).join(','), 'hasUid:', Boolean(uid), 'hasKind:', kind != null, 'ready:', playlist.ready);
      if (kind == null || playlist.ready === false) continue;
      try {
        const playlistUid = uid || await this.getUid(token);
        if (!playlistUid) continue;
        const response = await yandexFetch(`https://api.music.yandex.net/users/${encodeURIComponent(playlistUid)}/playlists/${encodeURIComponent(kind)}`, {
          headers: this.getHeaders(token)
        });
        if (!response.ok) continue;
        const playlistData = await response.json();
        const result = playlistData.result || {};
        const tracks = (result.tracks || []).map((entry, index) => {
          const track = entry.track || entry;
          const coverUri = track.coverUri || track.albums?.[0]?.coverUri || '';
          return {
            id: track.id,
            title: track.title || '',
            artists: (track.artists || []).map(artist => artist.name).filter(Boolean).join(', '),
            coverUri: coverUri ? `https://${coverUri.replace('%%', '200x200')}` : '',
            position: index + 1
          };
        }).filter(track => track.id && track.title);
        if (tracks.length) return tracks;
      } catch (_) {}
    }
    return [];
  },

  async getArtist(artistId, token) {
    if (isLocal) {
      const res = await yandexFetch(`/api/artist?id=${encodeURIComponent(artistId)}&token=${encodeURIComponent(token || '')}`);
      return res.json();
    }

    const [res, libertyTracks] = await Promise.all([
      yandexFetch(`https://api.music.yandex.net/artists/${artistId}/brief-info`, { headers: this.getHeaders(token) }),
      this.getLibertyList()
    ]);
    const data = await res.json();
    if (!res.ok || data.error) throw new Error("Artist request failed");
    const artist = data.result?.artist || {};
    const popularTracks = (data.result?.popularTracks || []).map(t => {
      const cover = t.coverUri
        ? 'https://' + t.coverUri.replace('%%', '400x400')
        : t.albums?.[0]?.coverUri
        ? 'https://' + t.albums[0].coverUri.replace('%%', '400x400')
        : '';
      return {
        id: t.id,
        title: t.title,
        version: t.version || '',
        artists: (t.artists || []).map(a => a.name).join(', '),
        durationMs: t.durationMs || 0,
        coverUri: cover,
        explicit: Boolean(t.contentWarning === 'explicit' || t.explicit),
        isLiberty: Boolean(libertyTracks && libertyTracks[String(t.id)]),
        track: t
      };
    });

    const rawAlbums = data.result?.albums || [];
    const alsoAlbums = data.result?.alsoAlbums || [];
    const mergedAlbums = [...rawAlbums, ...alsoAlbums];
    const uniqueAlbums = [];
    const albumIds = new Set();
    mergedAlbums.forEach(a => {
      if (!albumIds.has(a.id)) {
        uniqueAlbums.push(a);
        albumIds.add(a.id);
      }
    });

    const albums = uniqueAlbums.map(a => ({
      id: a.id,
      title: a.title,
      year: a.year,
      trackCount: a.trackCount,
      coverUri: a.coverUri ? 'https://' + a.coverUri.replace('%%', '400x400') : ''
    }));

    const artistCover = artist.cover?.uri ? 'https://' + artist.cover.uri.replace('%%', '1000x1000') : '';

    return {
      id: artist.id,
      name: artist.name,
      coverUri: artistCover,
      photos: (data.result?.allCovers || []).filter(cover => cover.type === 'from-artist-photos').map(cover => FckCatalog.image(cover.uri)).filter(Boolean),
      tracks: popularTracks,
      albums
    };
  },

  async getArtistTracks(artistId, token, page = 0, pageSize = 100) {
    if (isLocal) {
      const res = await yandexFetch(`/api/artist-tracks?id=${encodeURIComponent(artistId)}&page=${page}&pageSize=${pageSize}&token=${encodeURIComponent(token || '')}`);
      return res.json();
    }

    const [res, libertyTracks] = await Promise.all([
      yandexFetch(`https://api.music.yandex.net/artists/${encodeURIComponent(artistId)}/tracks?page=${page}&page-size=${pageSize}`, { headers: this.getHeaders(token) }),
      this.getLibertyList()
    ]);
    if (!res.ok) throw new Error(`Artist tracks request failed (${res.status})`);
    const data = await res.json();
    const result = data.result || {};
    const tracks = (result.tracks || []).map((entry) => {
      const track = entry.track || entry;
      const album = track.albums?.[0];
      const coverUri = track.coverUri || album?.coverUri || '';
      return {
        id: track.id,
        title: track.title || '',
        version: track.version || '',
        artists: (track.artists || []).map((artist) => artist.name).join(', '),
        durationMs: track.durationMs || 0,
        coverUri: coverUri ? `https://${coverUri.replace(/^https?:\/\//, '').replace('%%', '400x400')}` : '',
        explicit: Boolean(track.contentWarning === 'explicit' || track.explicit),
        isLiberty: Boolean(libertyTracks && libertyTracks[String(track.id)]),
        track
      };
    }).filter((track) => track.id != null && track.title);
    return { tracks, pager: result.pager || data.pager || null };
  },

  async getAlbum(albumId, token) {
    if (isLocal) {
      const res = await yandexFetch(`/api/album?id=${encodeURIComponent(albumId)}&token=${encodeURIComponent(token || '')}`);
      return res.json();
    }

    const [res, libertyTracks] = await Promise.all([
      yandexFetch(`https://api.music.yandex.net/albums/${albumId}/with-tracks`, { headers: this.getHeaders(token) }),
      this.getLibertyList()
    ]);
    const data = await res.json();
    if (!res.ok || data.error) throw new Error("Album request failed");
    const album = data.result || {};
    const rawTracks = (album.volumes || []).flat();
    const tracks = rawTracks.map(t => {
      const cover = t.coverUri
        ? 'https://' + t.coverUri.replace('%%', '400x400')
        : album.coverUri
        ? 'https://' + album.coverUri.replace('%%', '400x400')
        : '';
      return {
        id: t.id,
        title: t.title,
        version: t.version || '',
        artists: (t.artists || []).map(a => a.name).join(', '),
        durationMs: t.durationMs || 0,
        coverUri: cover,
        explicit: Boolean(t.contentWarning === 'explicit' || t.explicit),
        isLiberty: Boolean(libertyTracks && libertyTracks[String(t.id)]),
        track: t
      };
    });
    return {
      id: album.id,
      title: album.title,
      artists: album.artists || [],
      year: album.year,
      volumes: (album.volumes || []).map(disk => disk.map(t => ({ id: t.id, title: t.title }))),
      coverUri: album.coverUri ? 'https://' + album.coverUri.replace('%%', '400x400') : 'cover-placeholder.svg',
      tracks
    };
  },

  async getPlaylists(token) {
    if (isLocal) {
      const res = await yandexFetch(`/api/playlists?token=${encodeURIComponent(token || '')}`);
      const data = await res.json();
      if (data.playlists) {
        data.playlists = data.playlists.filter(p => !p.title || !p.title.startsWith('_ym_stats:'));
      }
      return data;
    }

    const uid = await this.getUid(token);
    const res = await yandexFetch(`https://api.music.yandex.net/users/${uid}/playlists/list`, {
      headers: this.getHeaders(token)
    });
    const data = await res.json();
    const playlists = (data.result || [])
      .filter(p => !p.title || !p.title.startsWith('_ym_stats:'))
      .map(p => ({
        uid: p.uid || p.owner?.uid || uid,
        revision:p.revision,
        kind: p.kind,
        title: p.title,
        trackCount: p.trackCount,
        coverUri: p.cover?.uri ? 'https://' + p.cover.uri.replace('%%', '400x400') : (p.ogImage ? 'https://' + p.ogImage.replace('%%', '400x400') : 'cover-placeholder.svg')
      }));
    return { playlists };
  },

  async getUserPlaylistsRaw(token) {
    if (isLocal) {
      try {
        const res = await yandexFetch(`/api/playlists?raw=1&token=${encodeURIComponent(token || '')}`);
        const data = await res.json();
        return data.playlists || [];
      } catch(e) {
        return [];
      }
    }
    const uid = await this.getUid(token);
    const res = await yandexFetch(`https://api.music.yandex.net/users/${uid}/playlists/list`, {
      headers: this.getHeaders(token)
    });
    const data = await res.json();
    return data.result || [];
  },

  async createPrivatePlaylist(title, token) {
    if (isLocal) {
      try {
        const res = await yandexFetch('/api/playlists', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'create', title, token })
        });
        return res.json();
      } catch(e) {
        return null;
      }
    }
    const uid = await this.getUid(token);
    const params = new URLSearchParams();
    params.append('title', title);
    params.append('visibility', 'private');
    const res = await yandexFetch(`https://api.music.yandex.net/users/${uid}/playlists/create`, {
      method: 'POST',
      headers: {
        ...this.getHeaders(token),
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: params.toString()
    });
    const data = await res.json();
    if (!res.ok || data.error) throw new Error("Create playlist request failed");
    return data.result;
  },

  async renamePlaylist(kind, newTitle, token) {
    if (isLocal) {
      try {
        const res = await yandexFetch('/api/playlists', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'rename', kind, title: newTitle, token })
        });
        return res.json();
      } catch(e) {
        return null;
      }
    }
    const uid = await this.getUid(token);
    const params = new URLSearchParams();
    params.append('value', newTitle);
    const res = await yandexFetch(`https://api.music.yandex.net/users/${uid}/playlists/${kind}/name`, {
      method: 'POST',
      headers: {
        ...this.getHeaders(token),
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: params.toString()
    });
    const data = await res.json();
    return data.result;
  },

  async getPlaylist(kind, token, ownerUid = null) {
    if (isLocal) {
      const res = await yandexFetch(`/api/playlist?kind=${encodeURIComponent(kind)}&token=${encodeURIComponent(token || '')}`);
      return res.json();
    }

    const uid = ownerUid || await this.getUid(token);
    const [res, libertyTracks] = await Promise.all([
      yandexFetch(`https://api.music.yandex.net/users/${uid}/playlists/${kind}`, { headers: this.getHeaders(token) }),
      this.getLibertyList()
    ]);
    const data = await res.json();
    if (!res.ok || data.error) throw new Error("Playlist request failed");
    const pl = data.result || {};
    const rawTracks = pl.tracks || [];
    const trackIds = rawTracks.map(t => t.id || t.track?.id).filter(Boolean);
    let tracks = [];

    if (trackIds.length > 0) {
      const hasFullTracks = rawTracks[0]?.track?.title || rawTracks[0]?.title;
      if (hasFullTracks) {
        tracks = rawTracks.map(item => {
          const t = item.track || item;
          const cover = t.coverUri
            ? 'https://' + t.coverUri.replace('%%', '400x400')
            : t.albums?.[0]?.coverUri
            ? 'https://' + t.albums[0].coverUri.replace('%%', '400x400')
            : '';
          return {
            id: t.id,
            title: t.title,
            version: t.version || '',
            artists: (t.artists || []).map(a => a.name).join(', '),
            durationMs: t.durationMs || 0,
            coverUri: cover,
            explicit: Boolean(t.contentWarning === 'explicit' || t.explicit),
            isLiberty: Boolean(libertyTracks && libertyTracks[String(t.id)]),
            track: t
          };
        });
      } else {
        const chunkSize = 200;
        for (let i = 0; i < trackIds.length; i += chunkSize) {
          const chunk = trackIds.slice(i, i + chunkSize);
          const tracksRes = await yandexFetch('https://api.music.yandex.net/tracks', {
            method: 'POST',
            headers: {
              ...this.getHeaders(token),
              'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: `track-ids=${chunk.join(',')}`
          });
          const tracksData = await tracksRes.json();
          const batch = (tracksData.result || []).map(t => {
            const cover = t.coverUri
              ? 'https://' + t.coverUri.replace('%%', '400x400')
              : t.albums?.[0]?.coverUri
              ? 'https://' + t.albums[0].coverUri.replace('%%', '400x400')
              : '';
            return {
              id: t.id,
              title: t.title,
              version: t.version || '',
              artists: (t.artists || []).map(a => a.name).join(', '),
              durationMs: t.durationMs || 0,
              coverUri: cover,
              explicit: Boolean(t.contentWarning === 'explicit' || t.explicit),
              isLiberty: Boolean(libertyTracks && libertyTracks[String(t.id)]),
              track: t
            };
          });
          tracks.push(...batch);
        }
      }
    }

    return {
      uid,kind,revision:pl.revision,trackCount:pl.trackCount,
      title: pl.title,
      coverUri: pl.cover?.uri ? 'https://' + pl.cover.uri.replace('%%', '400x400') : 'cover-placeholder.svg',
      tracks
    };
  },

  async addTrackToPlaylist(kind, trackId, albumId, token) {
    if (isLocal) {
      const res = await yandexFetch('/api/playlist-add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, trackId, albumId, token })
      });
      return res.json();
    }

    const uid = await this.getUid(token);
    const plRes = await yandexFetch(`https://api.music.yandex.net/users/${uid}/playlists/${kind}`, { headers: this.getHeaders(token) });
    const plData = await plRes.json();
    const revision = plData.result?.revision || 0;

    const trackObj = { id: String(trackId) };
    if (albumId) trackObj.albumId = String(albumId);

    const diff = JSON.stringify([{ op: 'insert', at: 0, tracks: [trackObj] }]);
    const res = await yandexFetch(`https://api.music.yandex.net/users/${uid}/playlists/${kind}/change-relative`, {
      method: 'POST',
      headers: {
        ...this.getHeaders(token),
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: `diff=${encodeURIComponent(diff)}&revision=${revision}`
    });
    const changed=await res.json();
    return { success: res.ok&&!changed.error, playlist: changed.result ? {...changed.result, coverUri:FckCatalog.image(changed.result)} : null };
  },

  async like(trackId, action, token) {
    if (isLocal) {
      const res = await yandexFetch('/api/like', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trackId, action, token })
      });
      return res.json();
    }

    const uid = await this.getUid(token);
    const endpoint = action === 'like' ? 'add-multiple' : 'remove';
    const res = await yandexFetch(`https://api.music.yandex.net/users/${uid}/likes/tracks/${endpoint}`, {
      method: 'POST',
      headers: {
        ...this.getHeaders(token),
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: `track-ids=${trackId}`
    });
    return { success: res.ok };
  },

  async getFeed(token) {
    if (isLocal) {
      const res = await yandexFetch(`/api/feed?token=${encodeURIComponent(token || '')}`);
      return res.json();
    }

    try {
      const libertyTracks = await this.getLibertyList();
      const extractedTracks = [];
      const seenTrackIds = new Set();

      function addTrack(t, source = 'Новинка') {
        if (!t || !t.id) return;
        const idStr = String(t.id);
        if (seenTrackIds.has(idStr)) return;
        seenTrackIds.add(idStr);

        const cover = t.coverUri
          ? 'https://' + t.coverUri.replace('%%', '400x400')
          : t.albums?.[0]?.coverUri
          ? 'https://' + t.albums[0].coverUri.replace('%%', '400x400')
          : '';

        extractedTracks.push({
          id: idStr,
          title: t.title,
          version: t.version || '',
          artists: (t.artists || []).map(a => a.name).join(', '),
          durationMs: t.durationMs || 0,
          coverUri: cover,
          explicit: Boolean(t.contentWarning === 'explicit' || t.explicit),
          isLiberty: Boolean(libertyTracks && libertyTracks[idStr]),
          source: source,
          track: t
        });
      }

      // 1. Официальный плейлист редакции Яндекса «Громкие новинки месяца» (103372440:1175)
      try {
        const plRes = await yandexFetch('https://api.music.yandex.net/users/103372440/playlists/1175', {
          headers: this.getHeaders(token)
        });
        const plData = await plRes.json();
        const items = plData.result?.tracks || [];
        for (const item of items.slice(0, 30)) {
          const t = item.track || item;
          addTrack(t, 'Новинка');
        }
      } catch (plErr) {
        console.warn('Feed 1175 error:', plErr);
      }

      // 2. Если мало треков, дополняем «Громкие новинки: поп» (103372440:2440)
      if (extractedTracks.length < 15) {
        try {
          const popRes = await yandexFetch('https://api.music.yandex.net/users/103372440/playlists/2440', {
            headers: this.getHeaders(token)
          });
          const popData = await popRes.json();
          const items = popData.result?.tracks || [];
          for (const item of items.slice(0, 20)) {
            const t = item.track || item;
            addTrack(t, 'Новинка');
          }
        } catch (popErr) {
          console.warn('Feed 2440 error:', popErr);
        }
      }

      return {
        tracks: extractedTracks.slice(0, 30),
        generatedPlaylists: []
      };
    } catch (e) {
      console.error('getFeed error:', e);
      return { tracks: [], generatedPlaylists: [] };
    }
  },


  async authDeviceCode() {
    if (isLocal) {
      const res = await yandexFetch('/api/auth?action=code');
      return res.json();
    }

    const body = new URLSearchParams({
      client_id: this.CLIENT_ID,
      client_secret: this.CLIENT_SECRET,
      device_id: 'ym_client_' + Math.random().toString(36).substring(2, 12),
      device_name: 'Yandex Music Mobile'
    });
    const res = await yandexFetch('https://oauth.yandex.ru/device/code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString()
    });
    return res.json();
  },

  async authDevicePoll(device_code) {
    if (isLocal) {
      const res = await yandexFetch(`/api/auth?action=poll&device_code=${encodeURIComponent(device_code)}`);
      return res.json();
    }

    const body = new URLSearchParams({
      grant_type: 'device_code',
      code: device_code,
      client_id: this.CLIENT_ID,
      client_secret: this.CLIENT_SECRET
    });
    try {
      const res = await yandexFetch('https://oauth.yandex.ru/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString()
      });
      const data = await res.json();
      if (data.access_token) {
        return { status: 'success', access_token: data.access_token };
      }
      if (data.error === 'authorization_pending') {
        return { status: 'pending' };
      }
      return { status: 'error', error: data.error, error_description: data.error_description };
    } catch(e) {
      return { status: 'pending' };
    }
  },

  // --- Per-user listening stats on the YM Liberty server (keyed by uid) ---
  //
  // The server cannot resolve the uid itself: Yandex rejects requests coming
  // from datacenter IPs (the bot runs on Vercel in fra1), which is why every
  // other call in this client is made straight from the user's device. So the
  // uid is resolved here, on-device, and sent as a plain identifier.
  STATS_API_BASE: 'https://ym-liberty-bot.vercel.app',

  async getServerStats(uid) {
    if (!uid) throw new Error('no uid');
    const url = `${this.STATS_API_BASE}/api/stats?uid=${encodeURIComponent(uid)}&_t=${Date.now()}`;
    const res = await yandexFetch(url);
    if (!res.ok) throw new Error('stats HTTP ' + res.status);
    return res.json();
  },

  async saveServerStats(uid, stats) {
    if (!uid) throw new Error('no uid');
    const res = await yandexFetch(`${this.STATS_API_BASE}/api/stats`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uid, ...(stats || {}) })
    });
    if (!res.ok) throw new Error('stats HTTP ' + res.status);
    return res.json();
  },

  // --- Lyrics ---
  //
  // Yandex serves lyrics in two steps:
  //   1. GET tracks/{id}/lyrics?format=LRC&timeStamp=&sign= -> { downloadUrl }
  //   2. GET {downloadUrl}                                  -> the LRC text
  //
  // The sign is base64(trackId + timeStamp + salt), with timeStamp in whole
  // seconds. This is the scheme the official Android client uses (LyricsHttpApi
  // + the sign helper in its decompiled code); the web client signs differently
  // (HMAC-SHA256), so the Android one is what works with the mobile API host.
  // Lyrics requests use a different key from audio URL signing.
  LYRICS_SALT: 'p93jhgh689SBReK6ghtw62',

  // LRC gives timestamped lines; TEXT is the unsynchronized fallback.
  async getLyrics(trackId, token, preferSync = true, durationMs = 0) {
    if (!token || !trackId) {
      console.warn('Lyrics skipped: missing track or token');
      return null;
    }
    const idStr = String(trackId);
    console.warn('Lyrics request start:', idStr, preferSync ? 'LRC' : 'TEXT');
    const timeStamp = Math.floor(Date.now() / 1000);
    const duration = Math.max(0, Number(durationMs) || 0);
    const sign = hmacSha256Base64(idStr + timeStamp, this.LYRICS_SALT);
    const format = preferSync ? 'LRC' : 'TEXT';
    yandexDiag(`lyrics start track=${idStr} format=${format} durationMs=${duration}`);

    let info;
    try {
      const res = await yandexFetch(
        `https://api.music.yandex.net/tracks/${encodeURIComponent(idStr)}/lyrics?format=${format}&durationMs=${encodeURIComponent(duration)}&timeStamp=${timeStamp}&sign=${encodeURIComponent(sign)}`,
        { headers: this.getHeaders(token) }
      );
      yandexDiag(`lyrics response track=${idStr} format=${format} http=${res.status}`);
      if (!res.ok) {
        console.warn('Lyrics request failed:', res.status, format);
        return preferSync ? fckYandexLyrics(trackId, token, false, duration) : null;
      }
      const data = await res.json();
      info = data.result || null;
      yandexDiag(`lyrics payload track=${idStr} format=${format} keys=${info ? Object.keys(info).join(',') : 'none'}`);
    } catch (e) {
      console.warn('Lyrics request error:', e?.message || e);
      return preferSync ? fckYandexLyrics(trackId, token, false, duration) : null;
    }
    if (!info) return null;

    // Yandex has used both a downloadable document and inline text in this
    // endpoint. Prefer inline text so a changed CDN response cannot hide lyrics.
    const inlineText = [info.text, info.lyrics, info.fullLyrics, info.result?.text,
      info.result?.lyrics, info.result?.fullLyrics].find(value => typeof value === 'string' && value.trim());
    if (inlineText) {
      return {
        lyricId: info.lyricId || info.lyricsId || info.externalLyricId || null,
        writers: Array.isArray(info.writers) ? info.writers : [],
        sync: format === 'LRC' && /\[\d{1,3}:\d{1,2}/.test(inlineText),
        text: inlineText
      };
    }

    const downloadUrl = info.downloadUrl || info.url || info.result?.downloadUrl || info.result?.url;
    if (!downloadUrl) {
      return preferSync ? fckYandexLyrics(trackId, token, false, duration) : null;
    }

    try {
      const textRes = await yandexFetch(downloadUrl, { headers: { Accept: 'text/plain,*/*' } });
      yandexDiag(`lyrics cdn track=${idStr} format=${format} http=${textRes.status}`);
      if (!textRes.ok) return preferSync ? fckYandexLyrics(trackId, token, false, duration) : null;
      const text = await textRes.text();
      if (!text.trim()) return preferSync ? fckYandexLyrics(trackId, token, false, duration) : null;
      return {
        lyricId: info.lyricId || info.lyricsId || info.externalLyricId || null,
        writers: Array.isArray(info.writers) ? info.writers : [],
        sync: format === 'LRC' && /\[\d{1,3}:\d{1,2}/.test(text),
        text
      };
    } catch (e) {
      return preferSync ? fckYandexLyrics(trackId, token, false, duration) : null;
    }
  }
};

installFckCatalog(YandexClient);
