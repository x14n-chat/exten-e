/* MINERA EASY — captura os anúncios que a própria Biblioteca da Meta carrega na página.
   Roda no contexto da página (MAIN) desde o início. Não faz nenhuma requisição própria:
   só "escuta" o que o Facebook já baixou e avisa o painel. */
(() => {
  if (window.__mxHook) return;
  window.__mxHook = true;

  const buffer = new Map();   // id -> anúncio normalizado
  let fila = [];
  let agendado = false;

  /* Canal com o painel: um nonce evita que outras mensagens da página sejam confundidas
     com as nossas. Não é segredo contra a própria página (este script roda no mundo dela) —
     a defesa continua sendo escapar tudo na renderização do painel. */
  const ORIGEM = location.origin;
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  const nonce = Array.from(bytes, (x) => x.toString(16).padStart(2, '0')).join('');

  function garantirNonce() {
    try {
      const d = document.documentElement;
      if (!d) return false;
      if (d.dataset.mxNonce !== nonce) d.dataset.mxNonce = nonce;
      return true;
    } catch (e) { return false; }
  }
  garantirNonce();
  // document_start: o <html> pode ainda não existir; publica assim que aparecer
  (function publicarNonce(tentativas) {
    if (garantirNonce() || tentativas > 100) return;
    setTimeout(() => publicarNonce(tentativas + 1), 10);
  })(0);

  function enviar(dados) {
    garantirNonce(); // a Meta às vezes troca o <html> inteiro; o atributo precisa voltar
    window.postMessage(Object.assign({ nonce }, dados), ORIGEM);
  }

  const num = (v) => (v == null || v === '' ? 0 : Number(v) || 0);

  function normalizar(x) {
    const s = x.snapshot || {};
    const cards = Array.isArray(s.cards) ? s.cards : [];
    const c0 = cards[0] || {};
    const vids = Array.isArray(s.videos) ? s.videos : [];
    const imgs = Array.isArray(s.images) ? s.images : [];
    const txt = (s.body && s.body.text) || c0.body || '';
    let fmt = String(s.display_format || '').toUpperCase();
    if (!fmt) fmt = vids.length ? 'VIDEO' : cards.length > 1 ? 'CAROUSEL' : 'IMAGE';
    if (fmt === 'DCO' || fmt === 'MULTI_IMAGES') fmt = cards.length > 1 ? 'CAROUSEL' : fmt;
    return {
      id: String(x.ad_archive_id),
      pid: String(x.page_id || s.page_id || ''),
      pagina: s.page_name || x.page_name || '',
      avatar: s.page_profile_picture_url || '',
      ini: num(x.start_date),
      fim: num(x.end_date) || null,
      ativo: x.is_active !== false,
      vars: Math.max(1, num(x.collation_count) || 1),
      plat: Array.isArray(x.publisher_platform) ? x.publisher_platform : [],
      fmt,
      texto: String(txt).slice(0, 4000),
      titulo: s.title || c0.title || '',
      link: s.link_url || c0.link_url || '',
      cta: s.cta_text || c0.cta_text || '',
      ctaTipo: s.cta_type || c0.cta_type || '',
      thumb: (vids[0] && vids[0].video_preview_image_url) || (imgs[0] && (imgs[0].resized_image_url || imgs[0].original_image_url)) ||
             c0.resized_image_url || c0.original_image_url || '',
      video: (vids[0] && (vids[0].video_hd_url || vids[0].video_sd_url)) || '',
      tl: String(txt).length,
    };
  }

  function achar(no, prof) {
    if (!no || typeof no !== 'object' || prof > 60) return;
    if (Array.isArray(no)) { for (let i = 0; i < no.length; i++) achar(no[i], prof + 1); return; }
    if (no.ad_archive_id && (no.snapshot || no.page_id || no.start_date)) {
      const id = String(no.ad_archive_id);
      if (!buffer.has(id)) { const a = normalizar(no); buffer.set(id, a); fila.push(a); agendar(); }
      return;
    }
    for (const k in no) { const v = no[k]; if (v && typeof v === 'object') achar(v, prof + 1); }
  }

  function agendar() {
    if (agendado) return;
    agendado = true;
    setTimeout(() => {
      agendado = false;
      if (!fila.length) return;
      const lote = fila; fila = [];
      enviar({ __mx: 'anuncios', anuncios: lote });
    }, 150);
  }

  function lerTexto(t) {
    if (!t || t.indexOf('ad_archive_id') === -1) return;
    t = t.replace(/^for \(;;\);/, '');
    try { achar(JSON.parse(t), 0); return; } catch (e) { /* pode vir em várias linhas JSON */ }
    const linhas = t.split('\n');
    for (const l of linhas) {
      if (l.indexOf('ad_archive_id') === -1) continue;
      try { achar(JSON.parse(l), 0); } catch (e) { /* ignora linha inválida */ }
    }
  }

  /* 1) respostas de rede (rolagem carrega mais anúncios) */
  const ehGraph = (u) => typeof u === 'string' && /graphql|ads\/library|async\/search/i.test(u);

  const fetchOriginal = window.fetch;
  window.fetch = function (...args) {
    const p = fetchOriginal.apply(this, args);
    try {
      const alvo = args[0];
      const url = typeof alvo === 'string' ? alvo : (alvo && alvo.url) || '';
      if (ehGraph(url)) p.then((r) => r.clone().text().then(lerTexto).catch(() => {})).catch(() => {});
    } catch (e) { /* nunca atrapalha a página */ }
    return p;
  };

  const xhrOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (m, url, ...r) {
    try {
      if (ehGraph(String(url))) this.addEventListener('load', () => { try { lerTexto(this.responseText); } catch (e) {} });
    } catch (e) {}
    return xhrOpen.call(this, m, url, ...r);
  };

  /* 2) primeiros resultados vêm embutidos no HTML da página */
  const vistos = new WeakSet();
  function varrerScripts() {
    document.querySelectorAll('script[type="application/json"], script:not([src])').forEach((s) => {
      if (vistos.has(s)) return;
      vistos.add(s);
      const t = s.textContent;
      if (t && t.length > 200 && t.indexOf('ad_archive_id') !== -1) {
        try { achar(JSON.parse(t), 0); } catch (e) {
          // script comum com JSON dentro: tenta achar o trecho
          const i = t.indexOf('{'), j = t.lastIndexOf('}');
          if (i >= 0 && j > i) { try { achar(JSON.parse(t.slice(i, j + 1)), 0); } catch (e2) {} }
        }
      }
    });
  }
  const iniciarVarredura = () => {
    varrerScripts();
    // observa o documento (não o <html>): a Meta às vezes troca o <html> inteiro e o observador antigo ficava cego
    new MutationObserver(() => varrerScripts()).observe(document, { childList: true, subtree: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciarVarredura);
  else iniciarVarredura();

  /* 3) o painel pede o que já foi capturado / pede para zerar */
  window.addEventListener('message', (ev) => {
    if (ev.source !== window || ev.origin !== ORIGEM || !ev.data) return;
    if (ev.data.nonce !== nonce) return; // pedido sem o canal atual: ignora
    if (ev.data.__mxpedido === 'tudo') {
      enviar({ __mx: 'anuncios', anuncios: Array.from(buffer.values()), completo: true });
    } else if (ev.data.__mxpedido === 'zerar') {
      buffer.clear(); fila = [];
    }
  });
})();
