/* MINERA SNIP — aplicativo em tela cheia que assume a Biblioteca de Anúncios da Meta. */
(() => {
  if (window.__mxPainel) return;
  window.__mxPainel = true;

  /* ───────── utilidades ───────── */
  const esc = mxEsc;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const sget = (k) => new Promise((r) => chrome.storage.local.get(k, (o) => r(o[k])));
  const sset = (o) => new Promise((r) => chrome.storage.local.set(o, r));
  const sdel = (k) => new Promise((r) => chrome.storage.local.remove(k, r));
  const urlOk = (u) => (/^https?:\/\//i.test(u || '') ? u : '');
  const diasDe = (a) => (a.ini ? Math.max(0, Math.floor(((a.fim || Date.now() / 1000) - a.ini) / 86400)) : 0);
  const hostDe = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
  const dataBR = (s) => (s ? new Date(s * 1000).toLocaleDateString('pt-BR') : '—');
  const PAISES = [['BR', 'Brasil'], ['PT', 'Portugal'], ['US', 'Estados Unidos'], ['MX', 'México'], ['ES', 'Espanha'], ['AR', 'Argentina'], ['CO', 'Colômbia'], ['CL', 'Chile'], ['ALL', 'Todos os países']];
  const nomePais = (c) => (PAISES.find((p) => p[0] === c) || [0, c])[1];
  const FMT = { VIDEO: 'Vídeo', IMAGE: 'Imagem', CAROUSEL: 'Carrossel', DCO: 'Dinâmico', DPA: 'Catálogo', MULTI_IMAGES: 'Imagens' };
  const CLASSE = { pagamento: 'Checkout', construtor: 'Página de construtor', loja: 'Loja', site: 'Site', whatsapp: 'WhatsApp', instagram: 'Instagram', app: 'App', social: 'Rede social', marketplace: 'Marketplace', sem_link: 'Sem link' };
  const CAT_ICO = { whatsapp: 't_wa', instagram: 't_ig', app: 't_app', sem_link: 't_sl', social: 't_so', marketplace: 't_mk', site: 'externo', loja: 'externo', pagamento: 'externo', construtor: 'externo' };
  const svg = (d, cheio) => `<svg viewBox="0 0 24 24"${cheio ? ' class="cheio"' : ''}>${d}</svg>`;
  const I = {
    busca: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    link: svg('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
    olhoOff: svg('<path d="M3 3l18 18"/><path d="M6.5 6.8C4.2 8.2 2.6 10.4 2 12c1 2 5 6 10 6 1.4 0 2.7-.3 3.9-.8M10.6 6.1A10.9 10.9 0 0 1 12 6c5 0 9 4 10 6a13 13 0 0 1-3 3.8"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'),
    olho: svg('<path d="M2 12c1-2 5-6 10-6s9 4 10 6c-1 2-5 6-10 6S3 14 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    estrela: svg('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'),
    estrelaC: svg('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>', true),
    marca: svg('<path d="M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z"/>'),
    marcaC: svg('<path d="M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z"/>', true),
    banir: svg('<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>'),
    play: svg('<path d="M8 5v14l11-7z"/>', true),
    cal: svg('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/>'),
    copiar: svg('<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15"/>'),
    magia: svg('<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>'),
    x: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    lista: svg('<rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M9 8h6M9 12h6M9 16h3"/>'),
    ajustes: svg('<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>'),
    video: svg('<rect x="3" y="6" width="13" height="12" rx="3"/><path d="m16 10 5-3v10l-5-3"/>'),
    imagem: svg('<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="m4 18 5-5 4 4 3-3 4 4"/>'),
    grade: svg('<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>'),
    grupo: svg('<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5a6 6 0 0 1 12 0"/><circle cx="17" cy="9.5" r="2.5"/><path d="M16.5 14.2A5 5 0 0 1 21 19.5"/>'),
    mais: svg('<path d="M12 5v14M5 12h14"/>'),
    chev: svg('<path d="m6 9 6 6 6-6"/>'),
    baixar: svg('<path d="M12 4v11"/><path d="m7.5 11 4.5 4.5 4.5-4.5"/><path d="M5 20h14"/>'),
    externo: svg('<path d="M14 4h6v6"/><path d="M20 4 10.5 13.5"/><path d="M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10"/>'),
    expandir: svg('<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>'),
    parar: svg('<rect x="6.5" y="6.5" width="11" height="11" rx="2.5"/>', true),
    pontos: svg('<circle cx="5.5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="18.5" cy="12" r="1.7"/>', true),
    detalhes: svg('<rect x="4.5" y="3.5" width="15" height="17" rx="3"/><path d="M8.5 9h7M8.5 13h7M8.5 17h4"/>'),
    monitor: svg('<rect x="3" y="4.5" width="18" height="12" rx="2.5"/><path d="M8.5 20h7M12 16.5V20"/>'),
    celular: svg('<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>'),
    pessoa: svg('<circle cx="12" cy="8" r="3.6"/><path d="M5 20a7 7 0 0 1 14 0"/>'),
    voltar: svg('<path d="M15 5l-7 7 7 7"/>'),
    presente: svg('<rect x="3.5" y="8" width="17" height="4.5" rx="1.5"/><path d="M12 8v12.5M5 12.5v6.2a1.8 1.8 0 0 0 1.8 1.8h10.4a1.8 1.8 0 0 0 1.8-1.8v-6.2"/><path d="M12 8C10.5 8 8 7.4 8 5.5a2 2 0 0 1 3.4-1.4C12 4.7 12 8 12 8zM12 8c1.5 0 4-.6 4-2.5a2 2 0 0 0-3.4-1.4C12 4.7 12 8 12 8z"/>'),
    suporte: svg('<path d="M4 13v-1a8 8 0 0 1 16 0v1"/><rect x="3" y="13" width="4" height="6" rx="1.8"/><rect x="17" y="13" width="4" height="6" rx="1.8"/>'),
    t_wa: svg('<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9c0 3 3 6 6 6l1-1.5-2-1-1 .7c-1-.4-2-1.4-2.4-2.4l.7-1-1-2z"/>'),
    t_ig: svg('<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><circle cx="17" cy="7" r=".6"/>'),
    t_app: svg('<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>'),
    t_sl: svg('<path d="M10 14a4 4 0 0 0 5.7 0l1.5-1.5M14 10a4 4 0 0 0-5.7 0L6.8 11.5"/><path d="M4 4l16 16"/>'),
    t_so: svg('<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>'),
    t_mk: svg('<path d="M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0"/>'),
    t_gm: svg('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h2M13 8h2M9 12h2M13 12h2M10 21v-4h4v4"/>'),
  };
  let logoN = 0;
  const logo = () => `<svg class="mx-mark" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="#f5faf8"/><g stroke="#0b4145" stroke-width="3.2" stroke-linecap="round" fill="none"><circle cx="24" cy="24" r="16"/><path d="M24 4v10M24 34v10M4 24h10M34 24h10"/></g><path d="M29 12L13 26h10l-5 12 17-17H25z" fill="#ff6900"/></svg>`;
  const LOGO_TXT = '<span class="wm">minera<b>snip</b></span>';
  const flag = (c) => `<span class="flag">${c === 'ALL' ? '🌐' : esc(c)}</span>`;
  const TILES = [['whatsapp', 'WhatsApp', 't_wa', 'wa'], ['instagram', 'Instagram', 't_ig', 'ig'], ['app', 'Apps', 't_app', 'ap'], ['site', 'Sites', 'externo', 'sl'], ['sem_link', 'Sem link', 't_sl', 'sl']];
  const TILES2 = [['pagamento', 'Checkout', 'externo', 'sl'], ['social', 'Redes sociais', 't_so', 'so'], ['marketplace', 'Marketplace', 't_mk', 'mk']];
  const WHITE = ['geral', 'pdf', 'dominios'];

  /* ───────── estado ───────── */
  const F0 = () => ({ diasMin: '', diasMax: '', anMin: '', varMin: '', fmt: '', texto: '', destino: '', precoMax: '', nivel: '', agrupar: '', ordem: '', verOcultos: false,
                      bloq: { pagamento: false, whatsapp: false, instagram: false, app: false, site: false, sem_link: false, social: false, marketplace: false } });
  let fechadoNaSessao = false;
  try { fechadoNaSessao = sessionStorage.getItem('mx_fechado') === '1'; } catch (e) { /* sem storage */ }
  const E = {
    tela: 'home', aberto: !fechadoNaSessao, pop: '',
    abas: [], ativa: null, live: new Map(), coletando: false, parar: false,
    salvos: {}, ocultos: new Set(), bloqueados: {}, produto: '', modelConfig: {produto:'',publico:'',preco:''}, projetos:{}, comparados:new Map(), tema:'dark', minhas: [],
    cats: null, idioma: 'pt', tipoKw: 'todos', catAberta: {}, visao: 'anuncios', midia: 'all', mostrar: 48, pid: '', maisBloq: false, anunAberto: false,
    form: { pais: 'BR', status: 'active', midia: 'all', alvo: '1000' },
    F: F0(), D: F0(), fAberto: false,
  };
  const clonar = (o) => JSON.parse(JSON.stringify(o));
  const CHAVES_F = ['diasMin', 'diasMax', 'anMin', 'varMin', 'fmt', 'texto', 'destino', 'precoMax', 'nivel', 'agrupar'];
  const abaAtiva = () => E.abas.find((t) => String(t.id) === String(E.ativa)) || null;
  const categoria = (a) => {
    const h = hostDe(a.link);
    if (/whatsapp/i.test(a.cta || '') || /^(?:send_whatsapp_message|whatsapp_message)$/i.test(a.ctaTipo || '')) return 'whatsapp';
    if (!h) return 'sem_link';
    if (Snip.checkout(a.link)) return 'pagamento';
    if (/(^|\.)(whatsapp\.com|wa\.me|whatsapp\.net)$/i.test(h)) return 'whatsapp';
    if (/instagram/i.test(h)) return 'instagram';
    if (/play\.google|apps\.apple|itunes\.apple/i.test(h)) return 'app';
    if (/facebook|fb\.me|tiktok|youtube|youtu\.be|twitter|(^|\.)x\.com$|linkedin|pinterest/i.test(h)) return 'social';
    if (/mercadolivre|mercadolibre|shopee|amazon|aliexpress/i.test(h)) return 'marketplace';
    return 'site';
  };
  const mapas = (T) => {
    if (T._m) return T;
    T._m = new Map(T.ads.map((a) => [a.id, a]));
    const cont = new Map();
    T.ads.forEach((a) => cont.set(a.pid, (cont.get(a.pid) || 0) + 1));
    T._n = new Map(T.ads.map((a) => [a.id, { d: diasDe(a), v: a.vars || 1, np: cont.get(a.pid) || 0, c: categoria(a), h: hostDe(a.link), s: Snip.score(a, cont.get(a.pid) || 1), n: Snip.niche(a), g: false }]));
    return T;
  };
  const salvarAbas = () => sset({ mx_abas: JSON.parse(JSON.stringify(E.abas, (k, v) => (k[0] === '_' ? undefined : v))) });

  /* ───────── casca (shadow DOM) — sobe já no document_start para cobrir a página da Meta ───────── */
  const host = document.createElement('div');
  host.id = 'mx-host';
  const estiloHost = () => {
    host.style.cssText = E.aberto
      ? 'all:initial;position:fixed;inset:0;z-index:2147483647;display:block;background:#070806'
      : 'all:initial;position:fixed;right:0;bottom:0;width:0;height:0;z-index:2147483647;display:block';
    try { document.documentElement.style.overflow = E.aberto ? 'hidden' : ''; } catch (e) { /* ok */ }
    const r = host.shadowRoot && host.shadowRoot.querySelector('.mx-root');
    if (r) { r.classList.toggle('fechado', !E.aberto); const g = r.querySelector('#gav'); if (g) g.classList.toggle('aberto', E.aberto); }
  };
  estiloHost();
  document.documentElement.appendChild(host);
  /* Em algumas contas/navegadores a Meta refaz a página inteira logo depois de carregar (troca o <html> todo)
     e o painel ia junto: tela branca e a Biblioteca sem o app. Se o host sair do documento, volta para o lugar
     (o shadow DOM e o estado vão junto, nada é recriado). */
  const garantirHost = () => {
    if (host.isConnected || !document.documentElement) return;
    document.documentElement.appendChild(host);
    estiloHost();
  };
  new MutationObserver(garantirHost).observe(document, { childList: true, subtree: true });
  setInterval(garantirHost, 1000); // reserva: se a página for reescrita sem disparar o observer
  const sh = host.attachShadow({ mode: 'open' });
  // Fonte Inter embutida: carregada por bytes (a CSP da Meta não bloqueia) e registrada no documento.
  fetch(chrome.runtime.getURL('fonte/inter.woff2')).then((r) => r.arrayBuffer()).then((b) => new FontFace('Inter', b, { weight: '100 900', style: 'normal' }).load())
    .then((f) => document.fonts.add(f)).catch(() => { /* usa a fonte do sistema */ });
  sh.innerHTML = `<link rel="stylesheet" href="${chrome.runtime.getURL('painel.css')}">
    <div class="mx-root" style="visibility:hidden">
      <button class="mx-launcher" id="lanc">${logo()}<span>Abrir Minera Snip</span></button>
      <div class="mx-app" id="gav" data-vista="home">
        <div class="mx-novaver" id="novaver" hidden></div>
        <header class="mx-top" id="top">
          <a class="mx-marca" id="marca" title="Início">${logo()}${LOGO_TXT}</a>
          <div class="mx-hb mx-hb-pais">${''}<label class="mx-pais">${flag('BR')}<span class="nm"></span>${I.chev}<select id="pais" data-pais>${PAISES.map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></label></div>
          <div class="mx-hb mx-busca" id="sbox"><input id="q" type="text" placeholder="Digite uma palavra-chave ou escolha uma pronta" autocomplete="off">
            <button class="mx-ib" id="b-kw" data-pop="kw" title="Palavras prontas">${I.lista}</button>
            <button class="mx-ib" id="b-opc" data-pop="opc" title="Opções da busca">${I.ajustes}</button></div>
          <button class="mx-hb mx-go" id="go">Minerar</button>
          <span class="esp"></span>
          <button class="mx-voltar" id="fechar" title="Voltar para a Biblioteca da Meta">${I.voltar}<span>Biblioteca</span></button>
        </header>
        <nav class="mx-abas" id="abas"></nav>
        <main class="mx-corpo" id="corpo"></main>
      </div>
      <div class="mx-pop kw" id="pop-kw" hidden></div><div class="mx-pop opc" id="pop-opc" hidden></div>
    </div>`;
  const $ = (s) => sh.querySelector(s);
  const raiz = $('.mx-root');
  estiloHost();
  const mostrar = () => { raiz.style.visibility = 'visible'; };
  $('link').addEventListener('load', mostrar); setTimeout(mostrar, 1800);

  function toast(t) { const d = document.createElement('div'); d.className = 'mx-toast'; d.textContent = t; raiz.appendChild(d); setTimeout(() => d.remove(), 3400); }
  function modal(html, montar, larga) {
    const f = document.createElement('div'); f.className = 'mx-modal-fundo'; f.innerHTML = `<div class="mx-modal${larga ? ' larga' : ''}">` + html + '</div>';
    f.addEventListener('click', (e) => { if (e.target === f) f.remove(); });
    raiz.appendChild(f); montar && montar(f, () => f.remove()); return f;
  }
  const api = (rota, corpo) => mxApi(rota, corpo);

  /* ───────── desenho geral ───────── */
  function render() { desenharTopo(); desenharAbas(); desenharCorpo(); }

  function desenharTopo() {
    $('#gav').dataset.vista = E.tela;
    paisSync();
    const go = $('#go');
    go.classList.toggle('parar', E.coletando);
    go.innerHTML = E.coletando ? I.parar + ' Parar' : 'Minerar';
    const T = abaAtiva();
    if (E.tela === 'busca' && T && sh.activeElement !== $('#q')) $('#q').value = T.pagina_id ? '' : T.termo;
  }
  function paisSync() {
    sh.querySelectorAll('[data-pais]').forEach((s) => {
      s.value = E.form.pais;
      const l = s.closest('.mx-pais'); l.querySelector('.flag').outerHTML = flag(E.form.pais); l.querySelector('.nm').textContent = nomePais(E.form.pais);
    });
  }

  function desenharAbas() {
    const box = $('#abas');
    box.innerHTML = E.abas.map((t) => `<button class="mx-aba ${E.tela === 'busca' && String(t.id) === String(E.ativa) ? 'on' : ''}" data-aba="${esc(String(t.id))}">
        ${t.pagina_id ? `<span class="ico">${I.pessoa}</span>` : flag(t.pais || 'BR')}<span class="t">${esc(t.termo)}</span>${t.estado === 'coletando' ? '<span class="mx-pulso"></span>' : ''}<i>${t.estado === 'coletando' ? (E.live.size || '…') : t.ads.length}</i><span class="x" data-fechar="${esc(String(t.id))}">${I.x}</span></button>`).join('') +
      `<button class="mx-aba novo ${E.tela === 'home' ? 'on' : ''}" data-novo="1" title="Nova busca">${I.mais}</button>
       <span class="esp"></span>
       <button class="mx-chipbtn" data-a="sn-multi">Busca múltipla</button><button class="mx-chipbtn" data-a="sn-compare">Comparar (${E.comparados.size})</button><button class="mx-chipbtn" data-tela="projetos">Projetos</button><button class="mx-chipbtn" data-a="sn-theme">Tema</button><button class="mx-chipbtn" data-a="model-config" title="Configurar produto para modelagem">${I.ajustes} Meu produto</button><button class="mx-chipbtn" data-tela="snip">Inteligência Snip</button><button class="mx-chipbtn ${E.tela === 'salvos' ? 'on' : ''}" data-tela="salvos">${I.marca} Salvos <i>${Object.keys(E.salvos).length}</i></button>`;
  }

  function desenharCorpo() {
    const c = $('#corpo');
    if (E.tela === 'salvos') return telaSalvos(c);
    if (E.tela === 'snip') return telaSnip(c);
    if (E.tela === 'projetos') return telaProjetos(c);
    const T = abaAtiva();
    if (E.tela === 'busca' && T) return telaBusca(c, T);
    E.tela = 'home'; $('#gav').dataset.vista = 'home'; telaHome(c);
  }





  function snipAiMenu(a,T) {
    const modes=[['pagina','Página de vendas'],['criativos','Criativos'],['video','Roteiros de vídeo'],['whatsapp','Funil WhatsApp'],['produto','Produto digital'],['snipzap','Funil Snipzap']];
    modal('<div class="sn-model-modal"><h3>Estúdio de IA</h3><p>Escolha uma tarefa para abrir o ChatGPT com os dados do anúncio.</p>'+modes.map(([k,v])=>'<button class="mx-btn sec" data-sn-mode="'+k+'">'+esc(v)+'</button>').join('')+'</div>',(f,close)=>{f.querySelectorAll('[data-sn-mode]').forEach(b=>b.onclick=()=>{close();snipModelar(a,T,b.dataset.snMode);});});
  }
  function snipCompare(){
    const ads=[...E.comparados.values()];
    modal('<div class="sn-model-modal"><h3>Comparar ofertas</h3><p>Até 6 anúncios selecionados. Score e preços citados são indicadores.</p><div class="sn-compare-grid">'+ads.map(a=>'<div class="mx-bloco"><b>'+esc(a.pagina)+'</b><p>'+esc(a.titulo||'')+'</p><p>'+diasDe(a)+' dias · '+Number(a.vars||1)+' variações</p><p>'+esc(Snip.prices(a).join(' / ')||'Sem preço citado')+'</p><p>'+esc((a.texto||'').slice(0,350))+'</p><button class="mx-btn sec" data-sn-del="'+esc(a.id)+'">Remover</button></div>').join('')+'</div><button class="sn-model-btn" id="sn-compare-ai" '+(!ads.length?'disabled':'')+'>Comparar com ChatGPT</button></div>',(f,close)=>{f.querySelectorAll('[data-sn-del]').forEach(b=>b.onclick=()=>{E.comparados.delete(b.dataset.snDel);desenharAbas();close();snipCompare();});f.querySelector('#sn-compare-ai').onclick=()=>abrirIA('Compare estas referências de anúncios, sem inferir faturamento. Identifique ângulos, diferenças e uma oferta original. Dados: '+JSON.stringify(ads.map(a=>({pagina:a.pagina,titulo:a.titulo,texto:a.texto,link:a.link,dias:diasDe(a),variacoes:a.vars}))));},true);
  }
  function snipProject(a){
    modal('<div class="sn-model-modal"><h3>Guardar em coleção</h3><label>Nome da coleção<input id="sn-project-name" maxlength="80" placeholder="Ex.: Low ticket educação"></label><button class="sn-model-btn" id="sn-project-save">Guardar anúncio</button></div>',(f,close)=>{f.querySelector('#sn-project-save').onclick=async()=>{const name=f.querySelector('input').value.trim();if(!name)return;const key='p:'+name;const arr=E.projetos[key]||[];if(!arr.some(x=>x.id===a.id))arr.push(a);E.projetos[key]=arr;await sset({snip_projects:E.projetos});close();toast('Guardado na coleção');};});
  }
  function telaProjetos(c){
    c.innerHTML='<div class="mx-centro largo"><h3>Meus projetos e criativos</h3>'+Object.entries(E.projetos).map(([k,ads],i)=>'<div class="mx-bloco"><h4>'+esc(k.slice(2))+' · '+ads.length+'</h4><button class="mx-btn sec" data-sn-project-index="'+i+'">Modelar coleção com IA</button><div class="mx-grid">'+ads.map(a=>cartao(a,null)).join('')+'</div></div>').join('')+'</div>';
    c.querySelectorAll('[data-sn-project-index]').forEach(b=>b.onclick=()=>{const ads=Object.values(E.projetos)[Number(b.dataset.snProjectIndex)];abrirIA('Modele uma oferta original usando estas referências, sem copiar e sem inventar vendas: '+JSON.stringify(ads.slice(0,10).map(a=>({texto:a.texto,titulo:a.titulo,link:a.link}))));});
  }
  function snipMulti(){
    if(E.coletando)return toast('Finalize a coleta atual primeiro');
    modal('<div class="sn-model-modal"><h3>Mineração de várias palavras</h3><p>Uma palavra por linha, até 8. A extensão pesquisa em sequência nesta aba.</p><textarea id="sn-multi-terms" rows="6" placeholder="atividades infantis&#10;caligrafia&#10;planner digital"></textarea><button class="sn-model-btn" id="sn-multi-go">Iniciar sequência</button></div>',(f,close)=>{f.querySelector('#sn-multi-go').onclick=async()=>{const terms=[...new Set(f.querySelector('textarea').value.split(/\n/).map(x=>x.trim()).filter(Boolean))].slice(0,8);if(!terms.length)return;sessionStorage.setItem('snip_queue',JSON.stringify(terms.slice(1)));close();iniciarBusca({termo:terms[0],fila:true});};});
  }

  function snipConfig() {
    modal('<div class="sn-model-modal"><h3>Meu produto</h3><p>Configuração opcional, salva neste navegador. Ao modelar, os campos preenchidos são enviados ao ChatGPT junto ao anúncio.</p><label>Produto<input id="sn-c-product" maxlength="500" placeholder="Ex.: Kit de atividades"></label><label>Público<input id="sn-c-public" maxlength="500" placeholder="Ex.: Professoras"></label><label>Preço<input id="sn-c-price" maxlength="100" placeholder="Ex.: R$ 9,90"></label><div class="mx-linha"><button class="sn-model-btn" id="sn-c-save">Salvar configuração</button><button class="mx-btn sec" id="sn-c-clear">Limpar</button><button class="mx-btn sec" id="sn-c-close">Fechar</button></div></div>',(f,close)=>{
      const q=id=>f.querySelector(id);
      const fields={produto:q('#sn-c-product'),publico:q('#sn-c-public'),preco:q('#sn-c-price')};
      for(const k of Object.keys(fields))fields[k].value=E.modelConfig[k]||'';
      q('#sn-c-save').onclick=async()=>{const obj={};for(const k of Object.keys(fields))obj[k]=fields[k].value.trim();await sset({snip_model_config:obj});E.modelConfig=obj;close();toast('Configuração salva');};
      q('#sn-c-clear').onclick=()=>{for(const el of Object.values(fields))el.value='';};
      q('#sn-c-close').onclick=close;
    },true);
  }

  function snipModelar(a,T,mode) {
    const n=T&&mapas(T)._n.get(a.id);
    const info={...a,dias:a.ini?diasDe(a):null,destino:categoria(a),score:Snip.score(a,n?n.np:1),biblioteca:location.origin+'/ads/library/?id='+encodeURIComponent(a.id)};
    const p=Snip.specialized(info,E.modelConfig,mode);
    abrirIA(p);
  }
  function abrirIA(p) {
    // Deep link: ChatGPT may change support for the q parameter; clipboard is a fallback.
    const url='https://chatgpt.com/?q='+encodeURIComponent(p);
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(p).catch(()=>{});
    if (url.length > 24000) return snipPrompt(p);
    mxMsg({tipo:'abrir',url}).then(r=>{if(!r||!r.ok)snipPrompt(p);}).catch(()=>snipPrompt(p));
  }

  function snipPrompt(p) {
    modal('<div style="padding:20px"><h4>Assistente de IA — prompt</h4><p>Copie e execute no ChatGPT. Nenhuma análise foi executada automaticamente.</p><textarea style="width:100%;min-height:220px" readonly></textarea><div class="mx-linha"><button class="mx-btn sec" id="sn-copy">Copiar prompt</button><button class="mx-btn sec" id="sn-ai">Abrir ChatGPT</button><button class="mx-btn sec" id="sn-close">Fechar</button></div></div>',(f,close)=>{
      f.querySelector('textarea').value=p;
      f.querySelector('#sn-copy').onclick=async()=>{try{await navigator.clipboard.writeText(p);toast('Prompt copiado');}catch{toast('Selecione e copie o texto manualmente');}};
      f.querySelector('#sn-ai').onclick=()=>mxMsg({tipo:'abrir',url:'https://chatgpt.com/'});
      f.querySelector('#sn-close').onclick=close;
    },true);
  }
  async function telaSnip(c) {
    const unique=new Map();
    E.abas.forEach(t=>t.ads.forEach(a=>unique.set(a.id,{...a,termo:t.termo})));
    Object.values(E.salvos).forEach(a=>{if(!unique.has(a.id))unique.set(a.id,a);});
    const ads=Snip.rank([...unique.values()]);
    const h=await sget('snip_history')||{}, w=await sget('snip_watch')||{};
    if(E.tela!=='snip')return;
    const niches=[...new Set(ads.map(a=>a.nicho))].sort();
    c.innerHTML='<div class="mx-centro largo"><div class="mx-bloco"><h4>Inteligência Snip</h4><p class="mx-sub">Indicadores dos anúncios observados neste navegador; não são vendas nem investimento.</p><div class="mx-fatos"><div><b>'+ads.length+'</b><small>Anúncios</small></div><div><b>'+ads.filter(a=>a.score>=70).length+'</b><small>Score 70+</small></div><div><b>'+new Set(ads.map(a=>a.pid).filter(Boolean)).size+'</b><small>Anunciantes</small></div><div><b>'+Object.keys(w).length+'</b><small>Monitorados</small></div></div><div class="mx-linha"><select id="sn-niche"><option value="">Todos os nichos</option>'+niches.map(n=>'<option>'+esc(n)+'</option>').join('')+'</select><button class="mx-btn sec" id="sn-csv">Exportar CSV</button></div></div><div class="mx-bloco"><h4>Ranking de ofertas</h4><div id="sn-list"></div></div><div class="mx-bloco"><h4>Concorrentes monitorados</h4><p class="mx-sub">Atualizado apenas quando você realiza novas pesquisas; não há coleta em segundo plano.</p><div id="sn-watch"></div></div><div class="mx-bloco"><h4>Histórico observado</h4><p class="mx-sub">Compare apenas pesquisas com o mesmo escopo. Ausência de resultados não significa zero anúncios.</p><div id="sn-hist"></div></div></div>';
    const get=()=>ads.filter(a=>!c.querySelector('#sn-niche').value||a.nicho===c.querySelector('#sn-niche').value);
    const draw=()=>{const el=c.querySelector('#sn-list');el.innerHTML=get().slice(0,200).map(a=>'<div style="padding:10px;border-bottom:1px solid #333"><b>'+a.score+'/100 · '+esc(a.pagina||'Anunciante')+'</b> — '+esc(a.nicho)+(a.checkout?' · '+esc(a.checkout):'')+'<p>'+esc((a.titulo||a.texto||'').slice(0,160))+'</p><button class="mx-btn sec" data-sn-id="'+esc(a.id)+'">Detalhes</button></div>').join('')||'Realize uma pesquisa primeiro.';el.querySelectorAll('[data-sn-id]').forEach(b=>b.onclick=()=>{const a=ads.find(x=>String(x.id)===b.dataset.snId);if(a)detalhes(a,null);});};
    c.querySelector('#sn-niche').onchange=draw;draw();
    c.querySelector('#sn-csv').onclick=()=>{const u=URL.createObjectURL(new Blob([Snip.csv(get())],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download='minera-snip.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
    const watched=c.querySelector('#sn-watch');watched.innerHTML=Object.values(w).map(a=>'<div style="padding:8px">'+esc(a.nome)+' <button class="mx-btn sec" data-sn-watch="'+esc(a.pid)+'">Pesquisar novamente</button> <button class="mx-btn sec" data-sn-remove="'+esc(a.pid)+'">Remover</button></div>').join('')||'Adicione anunciantes nos detalhes de um anúncio.';
    watched.querySelectorAll('[data-sn-watch]').forEach(b=>b.onclick=()=>mxMsg({tipo:'abrir',url:'https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=BR&view_all_page_id='+encodeURIComponent(b.dataset.snWatch)}));
    watched.querySelectorAll('[data-sn-remove]').forEach(b=>b.onclick=async()=>{delete w[b.dataset.snRemove];await sset({snip_watch:w});telaSnip(c);});
    c.querySelector('#sn-hist').insertAdjacentHTML('beforebegin','<div class="mx-bloco"><h4>Crescimento observado</h4>'+Snip.growth(h).slice(0,20).map(x=>'<p>'+esc(x.nome)+' · '+esc(x.scope)+' · '+x.first.count+' → '+x.last.count+' ('+(x.pct===null?'sem base':x.pct+'%')+')</p>').join('')+'</div>');
    c.querySelector('#sn-hist').innerHTML=Object.values(h).slice(-100).reverse().map(x=>'<div style="padding:8px"><b>'+esc(x.nome)+'</b><small> · '+esc(x.scope)+'</small><p>'+x.points.map(p=>esc(p.day)+': '+Number(p.count)).join(' → ')+'</p></div>').join('')||'O histórico será preenchido nas próximas pesquisas.';
  }

  /* ───────── palavras prontas ───────── */
  async function carregarPalavras() {
    if (E.cats && E.cats.length) return;
    const r = await api('cerebro', { acao: 'palavras' });
    if (r && r.ok) { E.cats = r.categorias; sset({ mx_palavras: r.categorias }); } else E.cats = (await sget('mx_palavras')) || [];
  }
  const termosDe = (c) => c.termos.todos || c.termos[E.idioma] || [];
  const catsVisiveis = () => (E.cats || []).filter((c) => (E.tipoKw === 'todos' || (E.tipoKw === 'white' ? WHITE.includes(c.id) : !WHITE.includes(c.id))) && termosDe(c).length);
  function idiomasHTML() {
    return `<div class="mx-idiomas">${[['pt', 'Português'], ['es', 'Espanhol'], ['en', 'Inglês']].map(([k, n]) => `<button data-idioma="${k}" class="${E.idioma === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  }
  function kwHTML() { // dentro do popover da barra de cima
    const cats = catsVisiveis();
    if (!(E.cats || []).length) return minhasHTML(true) + '<span class="mx-sub">Sem palavras prontas agora — digite a busca ou crie uma em Minhas palavras.</span>';
    return idiomasHTML() + minhasHTML(true) + cats.map((c) => `<div class="mx-grupo"><b>${esc(c.nome)}</b><div class="mx-chips">${termosDe(c).map((x) => `<button class="mx-chip" data-kw="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>`).join('');
  }
  function minhasHTML(pop) {
    if (!E.minhas.length && pop) return '';
    return `<div class="mx-grupo"><b>Minhas palavras</b><div class="mx-chips">${E.minhas.map((x) => `<span class="mx-chip meu"><button data-kw="${esc(x)}">${esc(x)}</button><button class="rm" data-rmkw="${esc(x)}" title="Remover">${I.x}</button></span>`).join('')}<button class="mx-chip novo" data-a="novakw">${I.mais} Nova palavra</button></div></div>`;
  }
  function opcHTML() {
    const f = E.form;
    return `<label>Anúncios<select data-form="status"><option value="active" ${f.status === 'active' ? 'selected' : ''}>Só ativos</option><option value="all" ${f.status === 'all' ? 'selected' : ''}>Ativos e inativos</option></select></label>
      <label>Mídia<select data-form="midia"><option value="all">Todas</option><option value="video" ${f.midia === 'video' ? 'selected' : ''}>Vídeo</option><option value="image" ${f.midia === 'image' ? 'selected' : ''}>Imagem</option></select></label>
      <label>Quantos anúncios coletar<select data-form="alvo">${[50, 100, 200, 400, 1000, 2000, 5000, 0].map((n) => `<option value="${n}" ${String(f.alvo) === String(n) ? 'selected' : ''}>${n || 'Até acabar os resultados'}</option>`).join('')}</select></label>`;
  }
  function posicionar(el, ancora, largura, alinhar) {
    const r = ancora.getBoundingClientRect(), w = Math.min(largura, innerWidth - 24);
    let left = alinhar === 'dir' ? r.right - w : r.left; left = Math.max(12, Math.min(left, innerWidth - w - 12));
    el.style.cssText = `top:${Math.round(r.bottom + 8)}px;left:${Math.round(left)}px;width:${w}px;max-height:${Math.round(innerHeight - r.bottom - 24)}px`;
  }
  function abrirPop(nome, ancora) {
    const era = E.pop; fecharPops();
    if (era === nome || !nome) return;
    E.pop = nome; const el = $('#pop-' + nome); el.hidden = false;
    const box = ancora && ancora.closest('.mx-busca, .mx-hbusca, .mx-top') || ancora;
    if (nome === 'kw') { posicionar(el, $('#sbox'), 940); el.innerHTML = kwHTML(); carregarPalavras().then(() => { if (E.pop === 'kw') el.innerHTML = kwHTML(); }); }
    if (nome === 'opc') { posicionar(el, ancora || $('#b-opc'), 320, 'dir'); el.innerHTML = opcHTML(); }
    $('#b-kw').classList.toggle('on', nome === 'kw'); $('#b-opc').classList.toggle('on', nome === 'opc');
  }
  function fecharPops() { E.pop = ''; ['kw', 'opc'].forEach((n) => { $('#pop-' + n).hidden = true; }); $('#b-kw').classList.remove('on'); $('#b-opc').classList.remove('on'); }

  const ICO = { ok: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>') };

  /* ───────── busca ───────── */
  async function iniciarBusca(extra) {
    extra = extra || {};
    if (!extra.fila) sessionStorage.removeItem('snip_queue');
    if (E.coletando) { E.parar = true; return; }
    const campo = E.tela === 'busca' ? $('#q') : $('#q0');
    const termo = (extra.termo !== undefined ? extra.termo : (campo ? campo.value : '')).trim();
    if (!termo && !extra.pagina_id) { campo && campo.focus(); return toast('Digite uma palavra-chave ou escolha uma pronta.'); }
    const botoes = sh.querySelectorAll('#go, #go0'); botoes.forEach((b) => { b.disabled = true; b.textContent = 'Abrindo…'; });
    const id = 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const alvo = [0,50,100,200,400,1000,2000,5000].includes(Number(E.form.alvo)) ? Number(E.form.alvo) : 1000;
    const T = { id, termo: termo || extra.nome || 'Anunciante', pais: extra.pagina_id ? 'ALL' : E.form.pais, ativos: E.form.status === 'active' && !extra.pagina_id, pagina_id: extra.pagina_id || '', ts: Date.now(), estado: 'coletando', alvo, ads: [] };
    E.abas.push(T); E.abas = E.abas.slice(-8); E.ativa = T.id;
    CHAVES_F.forEach((k) => { E.F[k] = ''; }); E.D = clonar(E.F); E.pid = ''; E.midia = 'all'; sset({ mx_filtros: E.F });
    await salvarAbas(); await sset({ mx_busca_ativa: { busca_id: id, ts: Date.now() } });
    const midia = E.form.midia === 'video' ? 'video' : E.form.midia === 'image' ? 'image' : 'all';
    const base = 'https://www.facebook.com/ads/library/?ad_type=all&active_status=' + (T.ativos ? 'active' : 'all') + '&country=' + T.pais + '&media_type=' + midia;
    let destino = T.pagina_id
      ? base + '&view_all_page_id=' + encodeURIComponent(T.pagina_id) + '&search_type=page'
      : base + '&q=' + encodeURIComponent(termo) + '&search_type=keyword_unordered';
    // mantém o subdomínio em que o usuário já está (ex.: web.facebook.com) para não redirecionar à toa
    try { const u = new URL(destino); if (/(^|\.)facebook\.com$/i.test(u.hostname)) { u.host = location.host; destino = u.href; } } catch (e) { /* usa como veio */ }
    location.href = destino; // a página da Meta recarrega por trás; o app fica por cima e continua sozinho
  }

  /* ───────── coleta (rola a página por trás e ouve o que a Meta carrega) ───────── */
  const MX_ORIGEM = location.origin;
  let mxNonce = ''; // fixado na primeira mensagem; guarda o canal mesmo se a Meta trocar o <html>
  const lerNonce = () => { try { return document.documentElement.dataset.mxNonce || ''; } catch (e) { return ''; } };

  window.addEventListener('message', (ev) => {
    if (ev.source !== window || ev.origin !== MX_ORIGEM || !ev.data || ev.data.__mx !== 'anuncios') return;
    const atual = mxNonce || lerNonce();
    const n = typeof ev.data.nonce === 'string' ? ev.data.nonce : '';
    if (atual && n !== atual) return; // veio de outro canal (ou de um hook antigo sem nonce)
    if (!atual && n) mxNonce = n;     // hook publicou o nonce mas o atributo ainda não apareceu
    for (const a of ev.data.anuncios) if (!E.live.has(a.id)) E.live.set(a.id, a);
    if (E.coletando) { progresso(abaAtiva()); const n2 = sh.querySelector('.mx-aba.on i'); if (n2) n2.textContent = E.live.size; }
  });
  (function pedirTudo(tentativas) {
    const n = mxNonce || lerNonce();
    if (n) { window.postMessage({ __mxpedido: 'tudo', nonce: n }, MX_ORIGEM); return; }
    if (tentativas >= 40) { window.postMessage({ __mxpedido: 'tudo' }, MX_ORIGEM); return; } // hook antigo, sem nonce
    setTimeout(() => pedirTudo(tentativas + 1), 50);
  })(0);

  function progresso(T) {
    const p = sh.querySelector('#prog'); if (!p || !T) return;
    p.querySelector('i').style.width = (T.alvo ? Math.min(100, Math.round(E.live.size / T.alvo * 100)) : 100) + '%';
    sh.querySelector('#prog-txt').textContent = E.live.size + (T.alvo ? ' de ' + T.alvo : '') + ' anúncios coletados';
  }
  async function coletar(T) {
    E.coletando = true; E.parar = false; E.tela = 'busca'; E.ativa = T.id; render();
    let ult = E.live.size, ultimaNovidade = Date.now(); const t0 = Date.now();
    await sleep(3000);
    while (!E.parar && (!T.alvo || E.live.size < T.alvo) && Date.now() - ultimaNovidade < 90000 && Date.now() - t0 < 30 * 60 * 1000) {
      const el = document.scrollingElement || document.documentElement;
      window.scrollTo({ top: Math.max(0, el.scrollHeight - innerHeight - 400), behavior: 'auto' });
      await sleep(350);
      window.scrollTo({ top: el.scrollHeight, behavior: 'auto' });
      window.dispatchEvent(new Event('scroll'));
      await sleep(1500 + Math.random() * 1300);
      if (E.live.size > ult) { ult = E.live.size; ultimaNovidade = Date.now(); }
      progresso(T);
    }
    E.coletando = false;
    window.scrollTo({ top: 0 });
    T.motivo = E.parar ? 'Parado por você' : T.alvo && E.live.size >= T.alvo ? 'Meta de coleta atingida' : Date.now()-t0 >= 30*60*1000 ? 'Limite de sessão de 30 minutos' : 'Sem novos anúncios por 90 segundos';
    T.ads = [...E.live.values()];
    T._m = null;
    T.estado = T.ads.length ? 'ok' : 'vazio';
    await salvarAbas();
    try { const h = await sget('snip_history') || {}; await sset({snip_history: Snip.snapshot(T.ads,h,JSON.stringify([T.pais,T.termo,T.pagina_id||'',T.alvo,T.ativos]),new Date().toISOString().slice(0,10))}); } catch(e) { console.warn('Histórico Snip',e); }
    render();
    const fila=JSON.parse(sessionStorage.getItem('snip_queue')||'[]'); if(E.parar){sessionStorage.removeItem('snip_queue');} else if(fila.length){const termo=fila.shift();sessionStorage.setItem('snip_queue',JSON.stringify(fila));await sleep(800);iniciarBusca({termo,fila:true});}
  }

  /* ───────── tela inicial ───────── */
  function telaHome(c) {
    c.innerHTML = `<div class="mx-home"><div class="mx-home-logo">${logo()}${LOGO_TXT}</div>
      <h1>O que você quer minerar hoje?</h1><p class="sub">Pesquise um produto, nicho, domínio ou anunciante.</p>
      <div class="mx-hbusca"><span class="lupa">${I.busca}</span><input id="q0" type="text" placeholder="planner digital, atividades para imprimir…" autocomplete="off">
        <label class="mx-pais">${flag(E.form.pais)}<span class="nm">${esc(nomePais(E.form.pais))}</span>${I.chev}<select data-pais>${PAISES.map(([k, n]) => `<option value="${k}" ${E.form.pais === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <button class="mx-ib" id="b-opc0" data-pop="opc" title="Opções da busca">${I.ajustes}</button>
        <button class="mx-go" id="go0">Minerar</button></div>
      <div class="mx-tipos" id="tipos">${[['todos', 'Todos'], ['white', 'White'], ['black', 'Black']].map(([k, n]) => `<button data-tipo="${k}" class="${E.tipoKw === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div id="kw-home"></div></div>`;
    const q0 = c.querySelector('#q0'); q0.onkeydown = (e) => { if (e.key === 'Enter') iniciarBusca(); };
    c.querySelector('#go0').onclick = () => iniciarBusca();
    homeKw(); carregarPalavras().then(() => { if (E.tela === 'home') homeKw(); });
  }
  function homeKw() {
    const k = $('#kw-home'); if (!k) return;
    const cats = catsVisiveis();
    k.innerHTML = idiomasHTML() + minhasHTML(false) + (!(E.cats || []).length
      ? `<p class="mx-sub" style="text-align:center">${E.cats ? 'Sem palavras prontas agora. Digite sua busca acima ou crie uma em Minhas palavras.' : 'Carregando palavras prontas…'}</p>` :
      `<div class="mx-cats">${cats.map((c) => { const t = termosDe(c), ab = !!E.catAberta[c.id]; return `<div class="mx-cat ${ab ? 'aberta' : ''}"><button class="cab" data-cat="${esc(c.id)}"><b>${esc(c.nome)}</b><span class="n">${t.length}</span>${I.chev}</button>
        ${ab ? `<div class="mx-chips">${t.map((x) => `<button class="mx-chip" data-kw="${esc(x)}">${esc(x)}</button>`).join('')}</div>` : ''}</div>`; }).join('')}</div>`);
  }

  /* ───────── resultados ───────── */
  function lista(T, ignorarDestino = false) {
    mapas(T); const F = E.F;
    const tx = F.texto.toLowerCase();
    const arr = T.ads.filter((a) => {
      const n = T._n.get(a.id);
      if (!F.verOcultos && E.ocultos.has(a.id)) return false;
      if (E.bloqueados[a.pid]) return false;
      if (E.pid && a.pid !== E.pid) return false;
      if (F.diasMin !== '' && n.d < Number(F.diasMin)) return false;
      if (F.diasMax !== '' && n.d > Number(F.diasMax)) return false;
      if (F.varMin !== '' && n.v < Number(F.varMin)) return false;
      if (F.anMin !== '' && n.np < Number(F.anMin)) return false;
      if (F.fmt && a.fmt !== F.fmt) return false;
      if (F.bloq[n.c]) return false;
      if (!ignorarDestino && F.destino && n.c !== F.destino) return false;
      if (F.precoMax && !Snip.prices(a).some(p=>p<=Number(F.precoMax))) return false;
      if (F.nivel && snipNivel(a,n.d)[0]!==F.nivel) return false;
      if (tx && !((a.texto + ' ' + a.pagina + ' ' + a.titulo + ' ' + a.link).toLowerCase().includes(tx))) return false;
      return true;
    });
    const k = { score: (a) => -T._n.get(a.id).s, dias: (a) => -T._n.get(a.id).d, vars: (a) => -T._n.get(a.id).v, pagina: (a) => -T._n.get(a.id).np, recente: (a) => -a.ini }[F.ordem];
    if (k) arr.sort((x, y) => k(x) - k(y));
    return F.agrupar && !ignorarDestino ? Snip.groups(arr).map(g=>g[0]) : arr;
  }

  const step = (k, ph) => `<div class="mx-step"><button data-step="${k}" data-d="-1" aria-label="Diminuir">−</button><input type="number" min="0" data-r="${k}" placeholder="${ph}" value="${esc(E.D[k])}"><button data-step="${k}" data-d="1" aria-label="Aumentar">+</button></div>`;
  const tile = ([k, n, ic, cl]) => `<button class="mx-tile ${E.D.bloq[k] ? 'oculto' : ''}" data-bloq="${k}"><span class="ic ${cl}">${I[ic]}</span><b>${n}</b><span class="st">${E.D.bloq[k] ? I.olhoOff + ' Oculto' : I.olho + ' Visível'}</span></button>`;
  function anunciantesHTML(T) {
    mapas(T); const g = new Map();
    T.ads.forEach((a) => { if (!a.pid) return; const x = g.get(a.pid) || { pid: a.pid, nome: a.pagina, qtd: 0 }; x.qtd++; g.set(a.pid, x); });
    return [...g.values()].sort((x, y) => y.qtd - x.qtd).slice(0, 40).map((x) => `<button class="mx-anun ${E.pid === x.pid ? 'on' : ''}" data-pid-f="${esc(x.pid)}"><span>${esc(x.nome || 'Anunciante')}</span><i>${x.qtd}</i></button>`).join('');
  }
  /* filtros: o que o painel mexe é um RASCUNHO (E.D); só vale na lista depois de clicar em Aplicar (E.F) */
  const difere = () => CHAVES_F.some((k) => String(E.D[k]) !== String(E.F[k])) || Object.keys(E.D.bloq).some((k) => !!E.D.bloq[k] !== !!E.F.bloq[k]);
  function filtrosAtivos() {
    const F = E.F, l = [];
    if (F.diasMin !== '') l.push(['diasMin', `${F.diasMin}+ dias rodando`]);
    if (F.diasMax !== '') l.push(['diasMax', `até ${F.diasMax} dias rodando`]);
    if (F.anMin !== '') l.push(['anMin', `página com ${F.anMin}+ anúncios`]);
    if (F.varMin !== '') l.push(['varMin', `${F.varMin}+ variações`]);
    if (F.fmt) l.push(['fmt', 'formato: ' + (FMT[F.fmt] || F.fmt).toLowerCase()]);
    if (F.precoMax) l.push(['precoMax','Preço citado até R$ '+F.precoMax]);
    if (F.nivel) l.push(['nivel','Nível: '+F.nivel]);
    if (F.agrupar) l.push(['agrupar','Agrupar textos iguais']);
    if (F.destino) l.push(['destino', 'Destino: ' + (CLASSE[F.destino] || F.destino)]);
    if (F.texto) l.push(['texto', 'texto: “' + F.texto + '”']);
    [...TILES, ...TILES2].forEach(([k, n]) => { if (F.bloq[k]) l.push(['bloq:' + k, n + ' ocultos']); });
    return l;
  }
  function marcarPend() {
    const b = $('#f-aplicar'); if (!b) return; const p = difere();
    b.classList.toggle('pend', p); const m = $('#f-dica'); if (m) m.hidden = !p;
  }

  const DESTINOS = ['', 'whatsapp', 'pagamento', 'site', 'instagram', 'marketplace', 'app', 'social', 'sem_link'];
  function destinosHTML(T, rapido) {
    const counts = new Map(); const all = lista(T, true);
    all.forEach(a => { const k = T._n.get(a.id).c; counts.set(k,(counts.get(k)||0)+1); });
    const selected = (rapido ? E.F.destino : E.D.destino) || '';
    return '<div class="sn-destinos '+(rapido?'sn-rapidos':'')+'" role="group" aria-label="Destino do anúncio">'+DESTINOS.map(k=>'<button type="button" class="sn-dest '+(k||'todos')+(selected===k?' on':'')+'" '+(rapido?'data-dest-fast':'data-dest-draft')+'="'+k+'" aria-pressed="'+(selected===k)+'">'+(k?I[CAT_ICO[k]||'externo']:I.grade)+'<span>'+esc(k?CLASSE[k]:'Todos')+'</span><b>'+(k?counts.get(k)||0:all.length)+'</b></button>').join('')+'</div>';
  }

  function filtrosHTML(T) {
    const D = E.D, n = filtrosAtivos().length;
    return `<aside class="mx-lado"><div class="mx-lado-c">
      <h3><span>Filtros${n ? ` <span class="mx-n">${n} ativo${n > 1 ? 's' : ''}</span>` : ''}</span><button class="mx-ib mx-lado-x" data-a="filtros-abrir" aria-label="Fechar filtros">${I.x}</button></h3>
      <h5>Radar Low Ticket</h5><small>Valores em reais citados no anúncio, não preço confirmado.</small><label class="mx-sel"><select data-r="precoMax">${[["","Qualquer preço"],["5","Até R$ 5"],["9.9","Até R$ 9,90"],["14.9","Até R$ 14,90"],["19.9","Até R$ 19,90"],["29.9","Até R$ 29,90"],["49.9","Até R$ 49,90"],["100","Até R$ 100"]].map(([k,v])=>`<option value="${k}" ${D.precoMax===k?"selected":""}>${v}</option>`).join("")}</select></label><h5>Nível de atividade</h5><label class="mx-sel"><select data-r="nivel">${[["","Todos"],["teste","Teste"],["validacao","Validação"],["ouro","Ouro"],["fogo","Fogo"],["diamante","Diamante"]].map(([k,v])=>`<option value="${k}" ${D.nivel===k?"selected":""}>${v}</option>`).join("")}</select></label><label class="mx-sel"><select data-r="agrupar"><option value="">Todos os criativos</option><option value="1" ${D.agrupar?"selected":""}>Agrupar textos iguais</option></select></label><h5>Destino do anúncio</h5><small>Selecione onde o anúncio leva</small>${destinosHTML(T,false)}
      <h5>Dias rodando</h5><small>Há quantos dias o anúncio está no ar</small><div class="par"><div><small>Mínimo</small>${step('diasMin', '0')}</div><div><small>Máximo</small>${step('diasMax', '∞')}</div></div>
      <h5>Anúncios do anunciante</h5><small>Mínimo de anúncios da mesma página nesta busca</small>${step('anMin', '1')}
      <h5>Variações do criativo</h5><small>Mínimo de variações do mesmo anúncio</small>${step('varMin', '1')}
      <h5>Formato</h5><label class="mx-sel"><select data-r="fmt"><option value="">Todos</option>${['VIDEO', 'IMAGE', 'CAROUSEL'].map((k) => `<option value="${k}" ${D.fmt === k ? 'selected' : ''}>${FMT[k]}</option>`).join('')}</select>${I.chev}</label>
      <h5>Buscar no texto</h5><input class="txt" data-r="texto" placeholder="palavra, página ou link" value="${esc(D.texto)}">
      <h5>Esconder da lista</h5><small>Toque para esconder ou mostrar cada tipo</small>
      <div class="mx-tiles">${TILES.map(tile).join('')}</div>
      <button class="mx-mais" data-a="maisbloq">${E.maisBloq ? 'Menos opções' : 'Mais opções'} ${I.chev}</button>
      ${E.maisBloq ? `<div class="mx-tiles">${TILES2.map(tile).join('')}</div>` : ''}
      <h5 class="rec"><button data-a="anunciantes">Escolher um anunciante ${I.chev}</button></h5>${E.anunAberto ? `<div class="mx-anuns">${anunciantesHTML(T)}</div>` : ''}
      <h5>Ocultos por você</h5><button class="mx-btn sec bloco" data-a="verocultos">${E.F.verOcultos ? 'Esconder' : 'Mostrar'} os ${E.ocultos.size} anúncios ocultos</button>
      ${Object.keys(E.bloqueados).length ? `<button class="mx-btn sec bloco" style="margin-top:8px" data-a="desbloquear">Liberar ${Object.keys(E.bloqueados).length} anunciante(s) bloqueado(s)</button>` : ''}
    </div>
    <div class="mx-lado-rod"><button class="mx-btn sec" data-a="limpar">Limpar</button><button class="mx-btn mx-aplicar${difere() ? ' pend' : ''}" id="f-aplicar" data-a="aplicar">Aplicar filtros</button>
      <small id="f-dica" ${difere() ? '' : 'hidden'}>Você mudou os filtros. Clique em Aplicar para atualizar a lista.</small></div></aside>`;
  }
  function redesenharLado() {
    const T = abaAtiva(), velho = sh.querySelector('.mx-lado'); if (!T || !velho) return;
    const c = velho.querySelector('.mx-lado-c'), y = c ? c.scrollTop : 0;
    const w = document.createElement('div'); w.innerHTML = filtrosHTML(T); velho.replaceWith(w.firstElementChild);
    const n = sh.querySelector('.mx-lado-c'); if (n) n.scrollTop = y;
  }
  function aplicarFiltros() {
    CHAVES_F.forEach((k) => { E.F[k] = E.D[k]; }); E.F.bloq = clonar(E.D.bloq);
    sset({ mx_filtros: E.F }); E.mostrar = 48; E.fAberto = false;
    const lay = sh.querySelector('.mx-layout'); if (lay) lay.classList.remove('f-aberto');
    redesenharLado(); desenharMain();
    const T = abaAtiva(); const n = T ? lista(T).length : 0;
    toast(n ? n + ' anúncio' + (n > 1 ? 's' : '') + ' com esses filtros' : 'Nenhum anúncio com esses filtros');
    const m = $('#main'); if (m) m.scrollIntoView({ block: 'start' });
  }
  function limparFiltros() {
    const bloq = {}; Object.keys(F0().bloq).forEach((k) => { bloq[k] = false; });
    E.F = Object.assign(F0(), { ordem: E.F.ordem, bloq }); E.D = clonar(E.F); E.midia = 'all'; E.pid = '';
    sset({ mx_filtros: E.F }); E.mostrar = 48; redesenharLado(); desenharMain(); toast('Filtros limpos: mostrando tudo');
  }
  function removerFiltro(k) {
    if (k.startsWith('bloq:')) { const b = k.slice(5); E.F.bloq[b] = false; E.D.bloq[b] = false; } else { E.F[k] = ''; E.D[k] = ''; }
    sset({ mx_filtros: E.F }); E.mostrar = 48; redesenharLado(); desenharMain();
  }

  function telaBusca(c, T) {
    c.innerHTML = `<div class="mx-layout${E.fAberto ? ' f-aberto' : ''}">${filtrosHTML(T)}<div class="mx-lado-fundo" data-a="filtros-abrir"></div><section id="main"></section></div>`;
    desenharMain(T);
  }

  function desenharMain(T) {
    T = T || abaAtiva(); const m = $('#main'); if (!m || !T) return;
    if (T.estado === 'coletando' || E.coletando) {
      m.innerHTML = `<div class="mx-centro"><div class="mx-coleta"><div class="mx-radar"><i></i><i></i><i></i></div><h4>Minerando “${esc(T.termo)}”</h4><div class="mx-prog" id="prog"><i></i></div><div id="prog-txt" class="mx-sub">Procurando…</div>
        <button class="mx-btn sec" data-a="parar">Parar e ver o que já coletou</button><p class="mx-nota">Mantenha esta tela aberta. A Biblioteca rola sozinha por trás.</p></div></div>`;
      progresso(T); return;
    }
    if (T.estado === 'vazio' || !T.ads.length) {
      m.innerHTML = `<div class="mx-vazio"><b>Nenhum anúncio capturado</b>Confira se a Biblioteca carregou resultados para “${esc(T.termo)}” e tente de novo com outra palavra.</div>`; return;
    }
    const base = lista(T);
    const arr = E.midia === 'all' ? base : base.filter((a) => (E.midia === 'VIDEO' ? a.fmt === 'VIDEO' : a.fmt !== 'VIDEO'));
    const anunciantes = new Set(arr.map((a) => a.pid)).size;
    const nVid = base.filter((a) => a.fmt === 'VIDEO').length, nImg = base.length - nVid;
    const onde = T.pais === 'ALL' ? 'em todos os países' : 'no ' + nomePais(T.pais);
    const at = filtrosAtivos();
    const topo = `<div class="sn-results-heading"><div><small>RADAR DE OFERTAS</small><h1>${esc(T.termo)}</h1><p>${esc(T.motivo || "Resultados da Biblioteca da Meta")}</p></div><div class="sn-summary"><div><b>${arr.length}</b><small>Resultados</small></div><div><b>${anunciantes}</b><small>Anunciantes</small></div><div><b>${arr.filter(a=>a.ativo && diasDe(a)>=30).length}</b><small>30+ dias ativos</small></div></div></div><div class="mx-main-top"><h2><b>${arr.length}</b> anúncio${arr.length === 1 ? '' : 's'} ${T.ativos ? (arr.length === 1 ? 'ativo ' : 'ativos ') : ''}de <b>${anunciantes}</b> anunciante${anunciantes === 1 ? '' : 's'} ${esc(onde)}${arr.length < T.ads.length ? ` <small>(${T.ads.length} coletados)</small>` : ''}</h2><span class="esp"></span>
      <button class="mx-tb mx-btnf" data-a="filtros-abrir">${I.ajustes} Filtros${at.length ? ` <i>${at.length}</i>` : ''}</button>
      ${E.pid ? `<button class="mx-pill voltar" data-a="voltar-inicio" title="Voltar para a tela inicial">${I.voltar} Voltar</button>` : ''}
      <button class="mx-tb ${E.visao === 'anunciantes' ? 'on' : ''}" data-a="visao" title="${E.visao === 'anunciantes' ? 'Voltar a ver os anúncios' : 'Mostra uma linha por anunciante em vez de um card por anúncio'}">${I.grupo} ${E.visao === 'anunciantes' ? 'Ver anúncios' : 'Agrupar por anunciante'}</button>
      <div class="mx-seg3" role="group" aria-label="Tipo de mídia"><button data-midia="all" class="${E.midia === 'all' ? 'on' : ''}">${I.grade} Todos <b>${base.length}</b></button><button data-midia="IMAGE" class="${E.midia === 'IMAGE' ? 'on' : ''}">${I.imagem} Imagens <b>${nImg}</b></button><button data-midia="VIDEO" class="${E.midia === 'VIDEO' ? 'on' : ''}">${I.video} Vídeos <b>${nVid}</b></button></div>
      <label class="mx-sel ord"><span class="mx-lbl">Ordenar por</span><select data-f="ordem">${[['', 'Ordem da Meta'], ['score', 'Potencial de escala'], ['dias', 'Mais dias rodando'], ['vars', 'Mais variações'], ['pagina', 'Mais anúncios na página'], ['recente', 'Mais recentes']].map(([k, n]) => `<option value="${k}" ${String(E.F.ordem || '') === k ? 'selected' : ''}>${n}</option>`).join('')}</select>${I.chev}</label></div>
      <div class="sn-dest-top"><span>Filtrar por destino</span>${destinosHTML(T,true)}</div>
      ${at.length ? `<div class="mx-ativos"><span>Filtros ativos:</span>${at.map(([k, tx]) => `<button class="mx-fx" data-rmf="${esc(k)}" title="Tirar este filtro">${esc(tx)} ${I.x}</button>`).join('')}<button class="mx-fx limpar" data-a="limpar">Limpar tudo</button></div>` : ''}`;
    if (!arr.length) { m.innerHTML = topo + `<div class="mx-vazio"><b>Nenhum anúncio com esses filtros</b>${at.length || E.pid || E.midia !== 'all' ? 'Veja acima o que está filtrando: tire um filtro ou limpe tudo.' : 'Nada para mostrar nesta busca.'}<br><button class="mx-btn" data-a="limpar" style="margin-top:16px">Limpar filtros e mostrar tudo</button></div>`; return; }
    if (E.visao === 'anunciantes') {
      const g = new Map();
      arr.forEach((a) => { const n = T._n.get(a.id); const x = g.get(a.pid) || { pid: a.pid, nome: a.pagina, avatar: a.avatar, qtd: 0, dias: 0 }; x.qtd++; x.dias = Math.max(x.dias, n.d); g.set(a.pid, x); });
      const l = [...g.values()].sort((x, y) => y.qtd - x.qtd || y.dias - x.dias).slice(0, 120);
      m.innerHTML = topo + `<div class="mx-grid">${l.map((x) => `<article class="mx-ad" style="cursor:pointer" data-pid="${esc(x.pid)}"><div class="mx-ad-bar"><span class="mx-b dias ${x.dias >= 21 ? 'q' : ''}">${I.cal}<b>${x.dias}</b> dias rodando</span><span class="mx-b"><b>${x.qtd}</b> anúncio${x.qtd > 1 ? 's' : ''}</span></div>
        <div class="mx-adv"><img referrerpolicy="no-referrer" src="${esc(urlOk(x.avatar))}" alt=""><div class="nm"><b>${esc(x.nome || 'Anunciante')}</b><small>${x.qtd} anúncio(s) nesta busca</small></div></div>
        <div class="mx-pe um"><button class="mx-pri" data-pidbtn="${esc(x.pid)}">${I.detalhes} Ver os anúncios dele</button></div></article>`).join('')}</div>`;
      return;
    }
    const fatia = arr.slice(0, E.mostrar);
    m.innerHTML = topo + `<div class="mx-grid">${fatia.map((a) => cartao(a, T)).join('')}</div>` +
      (arr.length > fatia.length ? `<div style="text-align:center;margin-top:20px"><button class="mx-btn sec" data-a="mais">Mostrar mais (${arr.length - fatia.length})</button></div>` : '');
  }

  function snipNivel(a,d) {
    if (!a.ativo) return ['inativo','⏹','Encerrado'];
    if (!a.ini) return ['teste','◷','Sem data'];
    if (d >= 60) return ['diamante','💎','Diamante'];
    if (d >= 30) return ['fogo','🔥','Oferta em destaque'];
    if (d >= 10) return ['ouro','🏆','Potencial de escala'];
    if (d >= 5) return ['validacao','📈','Em validação'];
    return ['teste','🧪','Testando oferta'];
  }
  function cartao(a, T) {
    const n = T && mapas(T)._n.get(a.id), d = n ? n.d : diasDe(a), salvo = !!E.salvos[a.id], host = n ? n.h : hostDe(a.link);
    const cat = n ? n.c : categoria(a), vars = a.vars || 1;
    const video = a.fmt === 'VIDEO' && urlOk(a.video);
    const midia = urlOk(a.thumb) ? `<div class="mx-midia" data-a="expandir" title="Clique para ver os detalhes"><img loading="lazy" referrerpolicy="no-referrer" src="${esc(a.thumb)}" alt="">${video ? `<button class="play" data-a="play" title="Tocar o vídeo aqui"><span>${I.play}</span></button>` : ''}</div>` : '<div class="mx-midia vazia" data-a="expandir">sem mídia</div>';
    const sub = [n ? n.np + (n.np === 1 ? ' anúncio na busca' : ' anúncios na busca') : '', host].filter(Boolean).join(' · ') || 'no ar desde ' + dataBR(a.ini);
    const [nivel,iconeNivel,nomeNivel] = snipNivel(a,d);
    const score = Snip.score(a,n?n.np:1);
    const lblDias = (d === 1 ? 'dia' : 'dias') + (a.ativo ? ' rodando' : ' no ar');
    return `<article class="mx-ad sn-tier-${nivel}" data-id="${esc(a.id)}">
      <div class="sn-tier-banner" title="Classificação por tempo de atividade; não comprova vendas ou lucro"><span><i>${iconeNivel}</i> ${nomeNivel}</span><small>${a.ativo?'● Ativo':'Encerrado'}</small></div>
      <div class="mx-adv"><img referrerpolicy="no-referrer" src="${esc(urlOk(a.avatar))}" alt=""><div class="nm"><b>${esc(a.pagina || 'Anunciante')}</b><small>${esc(sub)}</small></div>
        ${T && a.pid ? `<button class="mx-lnk" data-a="doanunciante" title="Ver anúncios deste anunciante" aria-label="Ver anúncios deste anunciante">${I.grupo}</button>` : ''}</div>
      <div class="sn-metrics"><div class="sn-metric"><small>Tempo no ar</small><strong>${a.ini?d:'—'}<em> dias</em></strong></div><div class="sn-metric"><small>Variações</small><strong>${vars}</strong></div><div class="sn-metric sn-meter" title="Score estimado, não comprova vendas"><small>Potencial</small><strong>${score}<em>/100</em></strong><i style="--score:${score}%"></i></div></div>
      <div class="sn-meta">${CLASSE[cat] ? `<span class="mx-b sn-dest-tag ${cat}">${I[CAT_ICO[cat] || 'externo']} ${esc(CLASSE[cat])}</span>` : ''}<span>${esc(FMT[a.fmt] || a.fmt || 'Criativo')}</span>${Snip.prices(a).length?`<b class="sn-price" title="Valor mencionado no texto, não confirmado">${esc(Snip.prices(a).map(p=>p.toLocaleString("pt-BR",{style:"currency",currency:"BRL"})).join(" · "))}</b>`:""}</div>
      ${a.titulo ? `<p class="mx-titulo">${esc(a.titulo)}</p>` : ''}
      <p class="mx-texto" data-a="expandir">${esc(a.texto || '(sem texto)')}</p>
      ${midia}
      <div class="mx-pe sn-model-actions"><button class="mx-pri" data-a="expandir">${I.detalhes} Ver detalhes</button><button class="sn-model-btn" data-a="modelar">${I.magia} Modelar com ChatGPT</button><button class="mx-pri" data-a="sn-ai-menu">${I.magia} Ferramentas IA</button><button class="mx-pri" data-a="sn-add-compare">${I.grade} Comparar</button><button class="mx-pri" data-a="sn-project">${I.marca} Coleção</button></div>
      <div class="mx-sec"><button class="mx-txt ${salvo ? 'on' : ''}" data-a="salvar">${salvo ? I.marcaC : I.marca} ${salvo ? 'Salvo' : 'Salvar'}</button><button class="mx-txt" data-a="baixar" title="Abre a imagem ou o vídeo para você baixar">${I.baixar} Baixar</button><button class="mx-txt" data-a="link" title="Abre a página de vendas do anúncio" ${urlOk(a.link) ? '' : 'disabled'}>${I.externo} Abrir link</button><button class="mx-txt" data-a="menu-card">${I.pontos} Mais</button></div>
      <div class="mx-menu-card" role="menu">
        <button data-a="ocultar">${I.olhoOff} ${E.ocultos.has(a.id) ? 'Mostrar este anúncio de novo' : 'Ocultar este anúncio'}</button>
        <button data-a="bloquear">${I.banir} Bloquear este anunciante</button>
        <button data-a="ver">${I.busca} Ver na Biblioteca da Meta</button>
        ${T && a.pid ? `<button data-a="pagina">${I.pessoa} Buscar todos os anúncios dele</button>` : ''}
      </div>
    </article>`;
  }

  function anuncioPorId(id) {
    const T = abaAtiva(); if (T && mapas(T)._m.has(id)) return [T._m.get(id), T];
    return [E.salvos[id] || Object.values(E.projetos).flat().find(a=>String(a.id)===String(id)) || null, null];
  }
  function detalhes(a, T) {
    const n = T && mapas(T)._n.get(a.id), d = n ? n.d : diasDe(a), host = n ? n.h : hostDe(a.link);
    const video = a.fmt === 'VIDEO' && urlOk(a.video);
    modal(`<div class="mx-det"><div class="mx-det-m">${urlOk(a.thumb) ? (video ? `<video src="${esc(a.video)}" poster="${esc(a.thumb)}" controls playsinline referrerpolicy="no-referrer"></video>` : `<img referrerpolicy="no-referrer" src="${esc(a.thumb)}" alt="">`) : '<div class="mx-midia vazia">sem mídia</div>'}</div>
      <div class="mx-det-i"><div class="mx-adv" style="padding:0 0 12px"><img referrerpolicy="no-referrer" src="${esc(urlOk(a.avatar))}" alt=""><div class="nm"><b>${esc(a.pagina || 'Anunciante')}</b><small>no ar desde ${dataBR(a.ini)}${a.ativo ? ' · ainda ativo' : ' · encerrado'}</small></div></div>
        <div class="mx-fatos"><div class="dias ${d >= 21 ? 'q' : ''}"><b>${d}</b><small>${a.ativo ? 'dias rodando' : 'dias no ar'}</small></div><div><b>${a.vars || 1}</b><small>variações</small></div>${n ? `<div><b>${n.np}</b><small>anúncios da página</small></div>` : ''}</div>
        ${a.titulo ? `<p class="mx-titulo" style="padding:0 0 6px">${esc(a.titulo)}</p>` : ''}<p class="mx-texto aberto" style="padding:0 0 12px;cursor:text">${esc(a.texto || '(sem texto)')}</p>
        <div class="mx-chips" style="margin-bottom:14px">${a.cta ? `<span class="mx-i">${esc(a.cta)}</span>` : ''}${host ? `<span class="mx-i">${esc(host)}</span>` : ''}${n && CLASSE[n.c] ? `<span class="mx-i">${esc(CLASSE[n.c])}</span>` : ''}${a.fmt ? `<span class="mx-i">${esc(FMT[a.fmt] || a.fmt)}</span>` : ''}</div>
        <div class="mx-linha"><button class="mx-btn sec" data-d="modelar">Modelar com IA</button><button class="mx-btn sec" data-d="analisar">Analisar página</button><button class="mx-btn sec" data-d="seguir">Monitorar</button></div><div class="mx-linha"><button class="mx-btn sec" data-d="copiar">${I.copiar} Copiar texto</button><button class="mx-btn sec" data-d="ver">${I.busca} Na Biblioteca</button></div></div></div>`,
      (f) => {
        f.querySelector('[data-d=modelar]').onclick = () => snipModelar(a,T);
        f.querySelector('[data-d=analisar]').onclick = () => snipPrompt(Snip.pagePrompt(a));
        f.querySelector('[data-d=seguir]').onclick = async () => { if(!a.pid) return toast('Anunciante sem ID'); const w=await sget('snip_watch')||{}; w[a.pid]={nome:a.pagina,pid:a.pid}; await sset({snip_watch:w}); toast('Adicionado ao monitoramento local'); };
        f.querySelector('[data-d=copiar]').onclick = async () => { try { await navigator.clipboard.writeText(a.texto || ''); toast('Texto copiado'); } catch (er) { toast('Não consegui copiar'); } };
        f.querySelector('[data-d=ver]').onclick = () => mxMsg({ tipo: 'abrir', url: location.origin + '/ads/library/?id=' + a.id });
      }, true);
  }

  /* ───────── salvar ───────── */
  async function alternarSalvo(a, T) {
    if (E.salvos[a.id]) { delete E.salvos[a.id]; toast('Removido dos salvos'); }
    else {
      E.salvos[a.id] = Object.assign({}, a, { salvoEm: Date.now(), termo: T ? T.termo : '' }); toast('Anúncio salvo neste navegador');
      if (urlOk(a.thumb)) mxMsg({ tipo: 'imagem', url: a.thumb }).then(async (r) => { if (r && r.dataUrl && E.salvos[a.id]) { E.salvos[a.id].thumbLocal = r.dataUrl; await sset({ mx_salvos: E.salvos }); } });
    }
    await sset({ mx_salvos: E.salvos }); desenharAbas();
    if (E.tela === 'salvos') telaSalvos($('#corpo')); else desenharMain();
  }
  function novaPalavra() {
    modal(`<h3>Nova palavra</h3><p>Ela fica salva só neste navegador, junto das palavras prontas.</p><input type="text" id="np" placeholder="Ex.: caderno de receitas" maxlength="80"><button class="mx-btn bloco" id="np-ok" style="margin-top:12px">Salvar palavra</button>`, (f, fechar) => {
      const i = f.querySelector('#np'); i.focus();
      const ok = async () => { const v = i.value.trim(); if (!v) return; if (!E.minhas.includes(v)) E.minhas.push(v); await sset({ mx_minhas: E.minhas }); fechar(); if (E.tela === 'home') homeKw(); };
      f.querySelector('#np-ok').onclick = ok; i.onkeydown = (e) => { if (e.key === 'Enter') ok(); };
    });
  }

  /* ───────── salvos ───────── */
  function telaSalvos(c) {
    const l = Object.values(E.salvos).sort((x, y) => y.salvoEm - x.salvoEm);
    c.innerHTML = `<div class="mx-centro largo"><div class="mx-bloco"><h4>${l.length} anúncio(s) salvo(s)</h4>
      <p class="mx-sub">Ficam só neste navegador. Se limpar os dados do Chrome ou trocar de computador, você perde — faça backup de vez em quando.</p>
      <div class="mx-linha" style="max-width:420px"><button class="mx-btn sec" data-a="exportar">Exportar backup</button><button class="mx-btn sec" data-a="importar">Importar backup</button></div>
      <input type="file" id="arq" accept="application/json" style="display:none"><input type="text" id="bs" placeholder="Buscar nos salvos" style="margin-top:12px"></div><div class="mx-grid" id="sv"></div></div>`;
    const des = () => { const t = c.querySelector('#bs').value.toLowerCase(); const arr = l.filter((a) => !t || (a.texto + ' ' + a.pagina + ' ' + (a.termo || '')).toLowerCase().includes(t));
      c.querySelector('#sv').innerHTML = arr.length ? arr.map((a) => cartao(Object.assign({}, a, { thumb: a.thumbLocal || a.thumb }), null)).join('') : '<div class="mx-vazio" style="grid-column:1/-1">Nada salvo ainda. Toque na estrela de um anúncio para guardar aqui.</div>'; };
    c.querySelector('#bs').oninput = des; des();
    c.querySelector('#arq').onchange = async (e) => {
      try {
        const j = JSON.parse(await e.target.files[0].text());
        if (!j._mx || j._mx.app !== 'minera-easy' || !Array.isArray(j.anuncios)) throw 0;
        let n = 0; j.anuncios.forEach((a) => { if (a && /^\d{5,25}$/.test(String(a.id))) { E.salvos[a.id] = a; n++; } });
        await sset({ mx_salvos: E.salvos }); toast(n + ' anúncio(s) importado(s)'); desenharAbas(); telaSalvos(c);
      } catch (er) { toast('Arquivo de backup inválido'); }
    };
  }



  /* ───────── abrir / fechar o app ───────── */
  function abrirApp(sim) {
    E.aberto = sim; estiloHost(); fecharPops();
    try { sessionStorage.setItem('mx_fechado', sim ? '0' : '1'); } catch (e) { /* ok */ }
    if (sim) render();
  }
  chrome.runtime.onMessage.addListener((m) => { if (m && m.tipo === 'abrirApp') abrirApp(true); });
  $('#lanc').onclick = () => abrirApp(true);
  $('#fechar').onclick = () => abrirApp(false);
  $('#marca').onclick = () => { E.tela = 'home'; render(); };
  $('#go').onclick = () => iniciarBusca();
  $('#q').onkeydown = (e) => { if (e.key === 'Enter') iniciarBusca(); };
  $('#q').onfocus = () => { if (!E.pop && E.tela === 'busca') abrirPop('kw'); };

  /* ───────── eventos (delegação) ───────── */
  raiz.addEventListener('click', async (e) => {
    const t = e.target;
    if (!t.closest('.mx-pop, [data-pop], #q, .mx-modal-fundo')) fecharPops();
    if (!t.closest('[data-a=menu-card]')) sh.querySelectorAll('.mx-ad.menu').forEach((x) => x.classList.remove('menu'));
    const pop = t.closest('[data-pop]'); if (pop) return abrirPop(pop.dataset.pop, pop);
    const rm = t.closest('[data-rmkw]'); if (rm) { E.minhas = E.minhas.filter((x) => x !== rm.dataset.rmkw); sset({ mx_minhas: E.minhas }); if (E.tela === 'home') homeKw(); if (E.pop === 'kw') $('#pop-kw').innerHTML = kwHTML(); return; }
    const kw = t.closest('[data-kw]');
    if (kw) { const campo = E.tela === 'busca' ? $('#q') : $('#q0'); if (campo) { campo.value = kw.dataset.kw; campo.focus(); } fecharPops(); return; }
    const id = t.closest('[data-idioma]'); if (id) { E.idioma = id.dataset.idioma; if (E.pop === 'kw') $('#pop-kw').innerHTML = kwHTML(); if ($('#kw-home')) { const ti = $('#tipos'); homeKw(); } return; }
    const tp = t.closest('[data-tipo]'); if (tp) { E.tipoKw = tp.dataset.tipo; sh.querySelectorAll('#tipos button').forEach((b) => b.classList.toggle('on', b.dataset.tipo === E.tipoKw)); homeKw(); return; }
    const cat = t.closest('[data-cat]'); if (cat) { E.catAberta[cat.dataset.cat] = !E.catAberta[cat.dataset.cat]; homeKw(); return; }
    const aba = t.closest('[data-aba]');
    if (aba && !t.closest('[data-fechar]')) { const alvo = E.abas.find((x) => String(x.id) === String(aba.dataset.aba)); if (!alvo) return; E.ativa = alvo.id; fecharPops(); E.tela = 'busca'; E.pid = ''; E.midia = 'all'; E.mostrar = 48; render(); return; }
    const fc = t.closest('[data-fechar]');
    if (fc) { const i = fc.dataset.fechar; E.abas = E.abas.filter((x) => String(x.id) !== String(i)); if (String(E.ativa) === String(i)) { E.ativa = E.abas.length ? E.abas[E.abas.length - 1].id : null; E.tela = E.ativa ? 'busca' : 'home'; } salvarAbas(); render(); return; }
    if (t.closest('[data-novo]')) { E.tela = 'home'; render(); const q = $('#q0'); q && q.focus(); return; }
    const tela = t.closest('[data-tela]'); if (tela) { E.tela = tela.dataset.tela; fecharPops(); render(); return; }
    const fast = t.closest('[data-dest-fast]'); if(fast){ E.F.destino=E.D.destino=fast.dataset.destFast; E.mostrar=48; sset({mx_filtros:E.F}); redesenharLado(); return desenharMain(); }
    const draft = t.closest('[data-dest-draft]'); if(draft){ E.D.destino=draft.dataset.destDraft; redesenharLado(); return; }
    const tl = t.closest('[data-bloq]'); if (tl) { const k = tl.dataset.bloq; E.D.bloq[k] = !E.D.bloq[k]; tl.outerHTML = tile([...TILES, ...TILES2].find((x) => x[0] === k)); marcarPend(); return; }
    const md = t.closest('[data-midia]'); if (md) { E.midia = md.dataset.midia; E.mostrar = 48; return desenharMain(); }
    const pf = t.closest('[data-pid-f]'); if (pf) { E.pid = E.pid === pf.dataset.pidF ? '' : pf.dataset.pidF; E.visao = 'anuncios'; desenharCorpo(); return; }
    const st = t.closest('[data-step]');
    if (st) { const k = st.dataset.step, d = Number(st.dataset.d); let v = E.D[k] === '' ? null : Number(E.D[k]); if (v === null && d < 0) v = null; else v = Math.max(0, (v === null ? (k === 'anMin' || k === 'varMin' ? 1 : 0) : v) + d); E.D[k] = v === null ? '' : String(v); st.parentElement.querySelector('input').value = E.D[k]; marcarPend(); return; }

    const ac = t.closest('[data-a]'); if (!ac) return;
    const a = ac.dataset.a;
    const card = t.closest('.mx-ad'); const [ad, T] = card && card.dataset.id ? anuncioPorId(card.dataset.id) : [null, null];
    switch (a) {
      case 'sn-multi': return snipMulti();
      case 'sn-compare': return snipCompare();
      case 'sn-theme': E.tema=E.tema==='light'?'dark':'light'; raiz.classList.toggle('sn-light',E.tema==='light'); sset({snip_theme:E.tema}); return;
      case 'model-config': return snipConfig();
      case 'parar': E.parar = true; return;
      case 'novakw': return novaPalavra();
      case 'limpar': return limparFiltros();
      case 'aplicar': return aplicarFiltros();
      case 'filtros-abrir': { E.fAberto = !E.fAberto; const lay = sh.querySelector('.mx-layout'); if (lay) lay.classList.toggle('f-aberto', E.fAberto); return; }
      case 'menu-card': { const c = ac.closest('.mx-ad'); const abre = c && !c.classList.contains('menu'); sh.querySelectorAll('.mx-ad.menu').forEach((x) => x.classList.remove('menu')); if (abre) c.classList.add('menu'); return; }
      case 'verocultos': E.F.verOcultos = !E.F.verOcultos; sset({ mx_filtros: E.F }); redesenharLado(); return desenharMain();
      case 'desbloquear': E.bloqueados = {}; sset({ mx_bloq: {} }); redesenharLado(); return desenharMain();
      case 'maisbloq': E.maisBloq = !E.maisBloq; return desenharCorpo();
      case 'anunciantes': E.anunAberto = !E.anunAberto; return desenharCorpo();
      case 'visao': E.visao = E.visao === 'anunciantes' ? 'anuncios' : 'anunciantes'; return desenharMain();
      case 'voltar-inicio': fecharPops(); E.pid = ''; E.midia = 'all'; E.mostrar = 48; E.tela = 'home'; return render();
      case 'mais': E.mostrar += 48; return desenharMain();
      case 'exportar': { const dados = { _mx: { app: 'minera-easy', versao: 1, conta: 'local', exportado_em: new Date().toISOString() }, anuncios: Object.values(E.salvos) };
        const l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([JSON.stringify(dados)], { type: 'application/json' })); l.download = 'minera-snip-backup-' + new Date().toISOString().slice(0, 10) + '.json'; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 4000); return; }
      case 'importar': return sh.querySelector('#arq').click();
    }
    if (!ad) return;
    switch (a) {
      case 'expandir': return detalhes(ad, T);
      case 'modelar': return snipModelar(ad,T);
      case 'sn-ai-menu': return snipAiMenu(ad,T);
      case 'sn-add-compare': if(E.comparados.has(ad.id)) E.comparados.delete(ad.id); else if(E.comparados.size<6) E.comparados.set(ad.id,ad); else return toast('Máximo de 6 anúncios'); desenharAbas(); return toast('Comparação atualizada');
      case 'sn-project': return snipProject(ad);
      case 'ver': return mxMsg({ tipo: 'abrir', url: location.origin + '/ads/library/?id=' + ad.id });
      case 'link': return urlOk(ad.link) && mxMsg({ tipo: 'abrir', url: ad.link });
      case 'baixar': return mxMsg({ tipo: 'abrir', url: urlOk(ad.video) || urlOk(ad.thumb) || (location.origin + '/ads/library/?id=' + ad.id) });
      case 'copiar': try { await navigator.clipboard.writeText(ad.texto || ''); toast('Texto copiado'); } catch (er) { toast('Não consegui copiar'); } return;
      case 'salvar': return alternarSalvo(ad, T);
      case 'doanunciante': if (ad.pid) { E.pid = ad.pid; E.visao = 'anuncios'; E.mostrar = 48; desenharCorpo(); toast('Mostrando só os anúncios de “' + ad.pagina + '”'); } return;
      case 'ocultar': if (E.ocultos.has(ad.id)) E.ocultos.delete(ad.id); else E.ocultos.add(ad.id); sset({ mx_ocultos: [...E.ocultos] }); toast(E.ocultos.has(ad.id) ? 'Anúncio ocultado' : 'Anúncio de volta'); return desenharCorpo();
      case 'bloquear': E.bloqueados[ad.pid] = ad.pagina; sset({ mx_bloq: E.bloqueados }); toast('Anunciante bloqueado: “' + ad.pagina + '”. Para liberar, use Filtros > Liberar anunciantes.'); return desenharCorpo();
      case 'pagina': if (ad.pid) { fecharPops(); return iniciarBusca({ pagina_id: ad.pid, nome: ad.pagina, termo: '' }); } return;
      case 'play': { const m = ac.closest('.mx-midia'); m.innerHTML = `<video src="${esc(urlOk(ad.video))}" controls autoplay playsinline referrerpolicy="no-referrer"></video>`; return; }
    }
  });
  raiz.addEventListener('click', (e) => { const rm = e.target.closest('[data-rmf]'); if (rm) { removerFiltro(rm.dataset.rmf); return; } const pb = e.target.closest('[data-pidbtn]'); if (pb) { E.pid = pb.dataset.pidbtn; E.visao = 'anuncios'; desenharCorpo(); return; } const pa = e.target.closest('[data-pid]'); if (pa && pa.classList.contains('mx-ad') && !e.target.closest('[data-a]')) { E.pid = pa.dataset.pid; E.visao = 'anuncios'; desenharCorpo(); } });
  raiz.addEventListener('input', (e) => {
    const d = e.target.dataset; if (!d) return;
    if (d.r) { E.D[d.r] = e.target.value; marcarPend(); return; }
    if (d.f) { E.F[d.f] = e.target.value; sset({ mx_filtros: E.F }); E.mostrar = 48; desenharMain(); }
  });
  raiz.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.dataset && e.target.dataset.r) { e.preventDefault(); aplicarFiltros(); } });

  raiz.addEventListener('change', (e) => {
    if (e.target.dataset && e.target.dataset.pais !== undefined) { E.form.pais = e.target.value; sset({ mx_form: E.form }); paisSync(); return; }
    const f = e.target.dataset && e.target.dataset.form; if (!f) return;
    E.form[f] = e.target.value; sset({ mx_form: E.form });
  });
  addEventListener('resize', () => { if (E.pop) abrirPop(E.pop); });

  /* ───────── versão: atualização obrigatória (bloqueia) e aviso de versão nova (não bloqueia) ───────── */
  const VERSAO = (chrome.runtime.getManifest && chrome.runtime.getManifest().version) || '0';
  ICO.baixar = svg('<path d="M12 4v11"/><path d="m7 11 5 5 5-5"/><path d="M5 20h14"/>');
  ICO.seta = svg('<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>');
  const httpOk = (u) => /^https?:\/\//i.test(String(u || ''));
  function bloquear(r) {
    const A = { atual: VERSAO, nova: r.versao_nova || r.atual || r.minima || '', url: r.url || '', pagina: r.pagina || '', novidades: Array.isArray(r.novidades) ? r.novidades.slice(0, 6) : [] };
    if ($('#bloq') && E.atualizar && E.atualizar.nova === A.nova) return; // já está na tela
    E.atualizar = A; E.aberto = true; estiloHost();
    let b = $('#bloq');
    if (!b) { b = document.createElement('div'); b.id = 'bloq'; b.className = 'mx-bloq'; raiz.appendChild(b); }
    b.innerHTML = `<div class="mx-bloq-c" role="alertdialog" aria-modal="true" aria-labelledby="bloq-t">
      <div class="mx-bloq-ic">${ICO.baixar}</div>
      <h2 id="bloq-t">Atualize para continuar</h2>
      <p class="mx-bloq-sub">Saiu uma versão nova do Minera Snip e a sua ficou para trás. Leva cerca de 1 minuto.</p>
      <div class="mx-bloq-v"><span>Sua versão <b>${esc(A.atual)}</b></span>${ICO.seta}<span class="nova">Nova versão <b>${esc(A.nova)}</b></span></div>
      ${A.novidades.length ? `<ul class="mx-bloq-nov">${A.novidades.map((n) => `<li>${ICO.ok}<span>${esc(n)}</span></li>`).join('')}</ul>` : ''}
      <button class="mx-of-cta" data-bq="baixar">${ICO.baixar}<span>Baixar versão ${esc(A.nova)}</span></button>
      <ol class="mx-bloq-passos">
        <li>Descompacte o arquivo que você baixou.</li>
        <li>Copie tudo para a mesma pasta onde o Minera Snip já está, substituindo os arquivos antigos.</li>
        <li>Abra a tela de extensões do Chrome e clique no botão de recarregar do Minera Snip. <button class="mx-link" data-bq="ext">Abrir extensões</button></li>
        <li>Volte aqui e clique em Já atualizei.</li>
      </ol>
      <div class="mx-bloq-rod"><button class="mx-btn" data-bq="recarregar">Já atualizei</button><button class="mx-btn sec" data-bq="fechar">Voltar para a Biblioteca</button></div>
    </div>`;
    b.onclick = (e) => {
      const x = e.target.closest('[data-bq]'); if (!x) return;
      const a = x.dataset.bq;
      if (a === 'baixar') { const u = httpOk(A.url) ? A.url : A.pagina; if (httpOk(u)) mxMsg({ tipo: 'abrir', url: u }); }
      else if (a === 'ext') mxMsg({ tipo: 'abrir', url: 'chrome://extensions' });
      else if (a === 'recarregar') location.reload();
      else if (a === 'fechar') abrirApp(false);
    };
    const g = $('#gav'); if (g) g.inert = true;
    const bt = b.querySelector('[data-bq=baixar]'); if (bt) bt.focus();
  }
  function liberarBloqueio() { const b = $('#bloq'); if (b) b.remove(); const g = $('#gav'); if (g) g.inert = false; E.atualizar = null; }
  async function avisoVersaoNova(r) {
    const el = $('#novaver'); if (!el || (await sget('mx_novaver_x')) === r.atual) return;
    el.hidden = false;
    el.innerHTML = `<span>Nova versão <b>${esc(r.atual)}</b> do Minera Snip disponível.</span><button class="mx-cta" data-nv="baixar">Baixar</button><button class="mx-ib" data-nv="x" title="Dispensar" aria-label="Dispensar aviso">${I.x}</button>`;
    el.onclick = (e) => {
      const x = e.target.closest('[data-nv]'); if (!x) return;
      if (x.dataset.nv === 'baixar') { const u = httpOk(r.url) ? r.url : r.pagina; if (httpOk(u)) mxMsg({ tipo: 'abrir', url: u }); }
      else { sset({ mx_novaver_x: r.atual }); el.hidden = true; }
    };
  }
  async function checarVersao() {
    const guardado = await sget('mx_atualizar');
    if (guardado) { if (guardado.versao_atual === VERSAO) bloquear(guardado); else sdel('mx_atualizar'); } // aviso de uma versão que já foi trocada some sozinho
    const r = await mxApi('versao', {});
    if (!r || !r.ok) return; // sem rede: segue com o app local
    if (r.obrigatoria) { bloquear(r); return; }
    if (E.atualizar) liberarBloqueio();
    sdel('mx_atualizar');
    if (r.disponivel) avisoVersaoNova(r);
  }

  /* ───────── início ───────── */
  chrome.storage.onChanged.addListener((ch) => {
    if (ch.mx_atualizar && ch.mx_atualizar.newValue) bloquear(ch.mx_atualizar.newValue); // o servidor recusou uma chamada: versão antiga
  });

  (async () => {
    checarVersao();
    E.salvos = (await sget('mx_salvos')) || {};
    E.minhas = (await sget('mx_minhas')) || [];
    E.form = Object.assign(E.form, (await sget('mx_form')) || {});
    E.modelConfig = Object.assign(E.modelConfig,(await sget('snip_model_config'))||{});
    E.projetos=(await sget('snip_projects'))||{}; E.tema=(await sget('snip_theme'))||'dark'; raiz.classList.toggle('sn-light',E.tema==='light');
    const f = await sget('mx_filtros');
    if (f) E.F = Object.assign(F0(), f, { ordem: f.ordem === 'nota' ? '' : (f.ordem || ''), bloq: Object.assign(F0().bloq, f.bloq || {}) });
    E.D = clonar(E.F);
    E.ocultos = new Set((await sget('mx_ocultos')) || []);
    E.bloqueados = (await sget('mx_bloq')) || {};
    E.abas = (await sget('mx_abas')) || [];
    E.abas.forEach((t) => { if (t.estado === 'coletando') t.estado = t.ads.length ? 'ok' : 'vazio'; });
    const ativa = await sget('mx_busca_ativa');
    if (ativa) await sdel('mx_busca_ativa');
    const T = ativa && Date.now() - ativa.ts < 15 * 60 * 1000 ? E.abas.find((x) => x.id === ativa.busca_id) : null;
    if (T) { T.estado = 'coletando'; E.aberto = true; estiloHost(); render(); coletar(T); return; }
    if (E.abas.length) { E.ativa = E.abas[E.abas.length - 1].id; E.tela = 'busca'; }
    render();
    carregarPalavras().then(() => E.tela === 'home' && homeKw());
  })();
})();
