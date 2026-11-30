/* MINERA EASY — service worker: fala com o servidor, guarda a sessão e abre abas. */
importScripts('config.js');

const K_SESSAO = 'mx_sessao';
const K_DEVICE = 'mx_device';
const VALIDADE_SESSAO_MS = 7 * 24 * 60 * 60 * 1000; // sem revalidar por 7 dias, o painel trata como grátis até voltar a validar

const ler = (k) => new Promise((res) => chrome.storage.local.get(k, (o) => res(o[k])));
const gravar = (o) => new Promise((res) => chrome.storage.local.set(o, res));
const apagar = (k) => new Promise((res) => chrome.storage.local.remove(k, res));

function gerarUid() {
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
}
function nomeNavegador() {
  const ua = (self.navigator && navigator.userAgent) || '';
  const so = /Windows/.test(ua) ? 'Windows' : /Mac OS X/.test(ua) ? 'Mac' : /CrOS/.test(ua) ? 'ChromeOS' : /Android/.test(ua) ? 'Android' : /Linux/.test(ua) ? 'Linux' : 'Sistema';
  const nav = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Brave/.test(ua) ? 'Brave' : 'Chrome';
  return nav + ' no ' + so;
}
async function dispositivo() {
  let d = await ler(K_DEVICE);
  if (!d || !d.uid) { d = { uid: gerarUid(), nome: nomeNavegador() }; await gravar({ [K_DEVICE]: d }); }
  d.nome = nomeNavegador();
  return d;
}

/* chamada à API; "rota" = auth | cerebro | (qualquer arquivo em /api) */
async function api(rota, corpo, comToken = true) {
  const s = await ler(K_SESSAO);
  const dados = Object.assign({}, corpo);
  dados.versao = chrome.runtime.getManifest().version; // o servidor barra versão antiga (tela "Atualize para continuar")
  if (comToken && s && s.token) dados.token = s.token;
  if (rota === 'auth' && ['entrar', 'registrar'].includes(dados.acao)) dados.dispositivo = await dispositivo();
  let r, j;
  try {
    r = await fetch(MX_CONFIG.API + '/' + rota + '.php', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados),
    });
  } catch (e) {
    return { ok: false, erro: 'Sem conexão com o servidor. Verifique sua internet e tente de novo.', offline: true };
  }
  try { j = await r.json(); } catch (e) {
    // o servidor respondeu, mas não com JSON (erro de PHP, bloqueio do .htaccess, página de erro da hospedagem...)
    return { ok: false, erro: 'O servidor respondeu com erro (HTTP ' + r.status + ') em ' + rota + '.php. Se continuar, fale com o suporte informando este número.', http: r.status };
  }
  if (j && j.sessao_invalida) { await apagar(K_SESSAO); }
  if (j && j.atualizar) await gravar({ mx_atualizar: j.atualizar }); // o painel escuta e mostra a atualização obrigatória
  return j;
}

async function salvarSessao(j) {
  await gravar({ [K_SESSAO]: { token: j.token, usuario: j.usuario, compra: j.compra, em: Date.now() } });
}

async function renovar(forcar) {
  const s = await ler(K_SESSAO);
  if (!s || !s.token) return null;
  const j = await api('auth', { acao: 'sessao', forcar: !!forcar });
  if (j && j.ok) {
    await gravar({ [K_SESSAO]: { token: s.token, usuario: j.usuario, compra: j.compra, em: Date.now() } });
    return j;
  }
  return j;
}

async function imagemParaDataUrl(url) {
  try {
    const r = await fetch(url);
    if (!r.ok) return '';
    const blob = await r.blob();
    if (blob.size > 900000) return '';
    const buf = new Uint8Array(await blob.arrayBuffer());
    let bin = '';
    for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
    return 'data:' + (blob.type || 'image/jpeg') + ';base64,' + btoa(bin);
  } catch (e) { return ''; }
}

chrome.runtime.onMessage.addListener((msg, sender, responder) => {
  (async () => {
    switch (msg && msg.tipo) {
      case 'api': {
        const j = await api(msg.rota, msg.corpo, msg.comToken !== false);
        if (msg.rota === 'auth' && msg.corpo && msg.corpo.acao === 'entrar' && j && j.ok) await salvarSessao(j);
        if (msg.rota === 'auth' && msg.corpo && msg.corpo.acao === 'sair') await apagar(K_SESSAO);
        if (msg.rota === 'auth' && msg.corpo && msg.corpo.acao === 'sessao' && j && j.ok) {
          const s = await ler(K_SESSAO);
          if (s) await gravar({ [K_SESSAO]: Object.assign({}, s, { usuario: j.usuario, compra: j.compra, em: Date.now() }) });
        }
        responder(j); break;
      }
      case 'sessao': {
        let s = await ler(K_SESSAO);
        if (!s) { responder(null); break; }
        if (Date.now() - (s.em || 0) > VALIDADE_SESSAO_MS) {
          const j = await renovar(true);
          const novo = await ler(K_SESSAO);
          if (!novo) { responder(null); break; } // sessão inválida: renovar já apagou
          // "vencida" vale só para esta resposta — nunca é gravada, para não rebaixar de vez
          s = j && j.ok ? novo : Object.assign({}, novo, { vencida: true });
        }
        responder(s); break;
      }
      case 'renovar': responder(await renovar(msg.forcar)); break;
      case 'sair': {
        await api('auth', { acao: 'sair' });
        await apagar(K_SESSAO);
        responder({ ok: true }); break;
      }
      case 'dispositivo': responder(await dispositivo()); break;
      case 'abrir': chrome.tabs.create({ url: msg.url }); responder({ ok: true }); break;
      case 'imagem': responder({ dataUrl: await imagemParaDataUrl(msg.url) }); break;
      default: responder(null);
    }
  })();
  return true; // resposta assíncrona
});

/* confere o plano de tempos em tempos (se o login foi derrubado, o painel avisa) */
chrome.alarms && chrome.alarms.create && chrome.alarms.create('mx-renovar', { periodInMinutes: 180 });
chrome.alarms && chrome.alarms.onAlarm.addListener((a) => { if (a.name === 'mx-renovar') renovar(); });
chrome.runtime.onInstalled.addListener(() => { renovar(); });

/* Clique no ícone: se já está na Biblioteca, abre o app por cima; senão abre a Biblioteca (o app assume a tela sozinho). */
const URL_BIBLIOTECA = 'https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=BR&media_type=all';
chrome.action.onClicked.addListener(async (tab) => {
  // a Meta manda alguns usuários para web.facebook.com (ou outro subdomínio) em vez de www
  if (tab && tab.url && /^https:\/\/([a-z0-9-]+\.)?facebook\.com\/ads\/library/i.test(tab.url)) {
    try { await chrome.tabs.sendMessage(tab.id, { tipo: 'abrirApp' }); return; } catch (e) { /* página sem o app: recarrega abaixo */ }
    chrome.tabs.update(tab.id, { url: URL_BIBLIOTECA });
    return;
  }
  chrome.tabs.create({ url: URL_BIBLIOTECA });
});
