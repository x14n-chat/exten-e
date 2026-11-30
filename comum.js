/* MINERA EASY — utilidades compartilhadas pelos content scripts. */
var mxMsg = (m) => new Promise((res) => { try { chrome.runtime.sendMessage(m, (r) => res(chrome.runtime.lastError ? null : r)); } catch (e) { res(null); } });
var mxApi = (rota, corpo) => mxMsg({ tipo: 'api', rota, corpo }).then((r) => r || { ok: false, erro: 'Não consegui falar com a extensão. Recarregue a página.' });
var mxEsc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
