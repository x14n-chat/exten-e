/* MINERA EASY — service worker: fala com o servidor (versão) e abre abas. */
importScripts('config.js');

/* Chamada à API. Sem contas, nenhuma credencial é enviada; o servidor só precisa
   responder versão e palavras prontas. */
async function api(rota, corpo) {
  const dados = Object.assign({}, corpo);
  dados.versao = chrome.runtime.getManifest().version; // o servidor pode barrar versão antiga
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
  if (j && j.atualizar) chrome.storage.local.set({ mx_atualizar: j.atualizar }); // o painel mostra a atualização obrigatória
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
      case 'api': responder(await api(msg.rota, msg.corpo)); break;
      case 'abrir': chrome.tabs.create({ url: msg.url }); responder({ ok: true }); break;
      case 'sn-download': {
        const clean=(x)=>String(x||'sem-nome').normalize('NFKD').replace(/[^a-zA-Z0-9_-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,70)||'sem-nome';
        let u;try{u=new URL(msg.url);}catch{responder({ok:false});break;}
        if(u.protocol!=='https:'||!/(^|\\.)fbcdn\\.net$/i.test(u.hostname)){responder({ok:false});break;}
        const ext=msg.video?'mp4':(/\\.png(?:$|\\?)/i.test(u.pathname)?'png':'jpg');
        try{await chrome.downloads.download({url:u.href,filename:'Minera-Snip/'+clean(msg.colecao)+'/'+clean(msg.pagina)+'/'+clean(msg.id)+'.'+ext,conflictAction:'uniquify',saveAs:false});responder({ok:true});}catch(e){responder({ok:false});}break;
      }
      case 'imagem': responder({ dataUrl: await imagemParaDataUrl(msg.url) }); break;
      default: responder(null);
    }
  })();
  return true; // resposta assíncrona
});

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
