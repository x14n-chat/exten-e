/* MINERA EASY — aplicativo em tela cheia que assume a Biblioteca de Anúncios da Meta. */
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
  const logo = () => { const n = ++logoN; return `<svg class="mx-mark" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="mxg${n}" x1="6" y1="2" x2="44" y2="46" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7C98FF"/><stop offset=".55" stop-color="#4D72FF"/><stop offset="1" stop-color="#2641D6"/></linearGradient><linearGradient id="mxb${n}" x1="0" y1="0" x2="0" y2="48" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><rect width="48" height="48" rx="13" fill="url(#mxg${n})"/><rect width="48" height="48" rx="13" fill="url(#mxb${n})"/><path d="M12 35V15.5L24 28.5 35.5 12" fill="none" stroke="#fff" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M28.5 11.5H36V19" fill="none" stroke="#fff" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`; };
  const LOGO_TXT = '<span class="wm">minera<b>easy</b></span>';
  const flag = (c) => `<span class="flag">${c === 'ALL' ? '🌐' : esc(c)}</span>`;
  const TILES = [['whatsapp', 'WhatsApp', 't_wa', 'wa'], ['instagram', 'Instagram', 't_ig', 'ig'], ['app', 'Apps', 't_app', 'ap'], ['sem_link', 'Sem link', 't_sl', 'sl']];
  const TILES2 = [['social', 'Redes sociais', 't_so', 'so'], ['marketplace', 'Marketplace', 't_mk', 'mk'], ['grande', 'Marcas grandes', 't_gm', 'gm']];
  const DICAS = [
    ['Nota de escala', 'Cada anúncio recebe uma nota de 0 a 100 pelo tempo no ar, variações e força do anunciante.'],
    ['Modelar com ChatGPT', 'Um clique abre o ChatGPT com o prompt pronto para criar a sua versão.'],
    ['Bloqueios automáticos', 'Esconda WhatsApp, Instagram, apps e anúncios sem link da lista.'],
  ];
  const WHITE = ['geral', 'pdf', 'dominios'];

  /* ───────── estado ───────── */
  const F0 = () => ({ diasMin: '', diasMax: '', anMin: '', varMin: '', nivel: '', fmt: '', texto: '', ordem: 'nota', verOcultos: false,
                      bloq: { whatsapp: false, instagram: false, app: false, sem_link: false, social: false, marketplace: false, grande: true } });
  let fechadoNaSessao = false;
  try { fechadoNaSessao = sessionStorage.getItem('mx_fechado') === '1'; } catch (e) { /* sem storage */ }
  const E = {
    sessao: null, tela: 'home', aberto: !fechadoNaSessao, pop: '',
    abas: [], ativa: null, live: new Map(), coletando: false, parar: false,
    salvos: {}, ocultos: new Set(), bloqueados: {}, produto: '', minhas: [],
    cats: null, idioma: 'pt', tipoKw: 'todos', catAberta: {}, visao: 'anuncios', midia: 'all', mostrar: 48, pid: '', maisBloq: false, anunAberto: false,
    form: { pais: 'BR', status: 'active', midia: 'all', ordem: 'impressoes', alvo: '100' },
    F: F0(), D: F0(), fAberto: false,
  };
  const clonar = (o) => JSON.parse(JSON.stringify(o));
  const CHAVES_F = ['diasMin', 'diasMax', 'anMin', 'varMin', 'nivel', 'fmt', 'texto'];
  const pago = () => !!(E.sessao && !E.sessao.vencida && E.sessao.usuario.plano.pago);
  const rec = () => (E.sessao && !E.sessao.vencida ? E.sessao.usuario.recursos : { buscas_dia: 2, anuncios_por_busca: 30 });
  const abaAtiva = () => E.abas.find((t) => String(t.id) === String(E.ativa)) || null;
  const mapas = (T) => { if (!T._m) { T._m = new Map(T.ads.map((a) => [a.id, a])); T._n = new Map((T.notas || []).map((n) => [n.id, n])); T._l = T.liberados ? new Set(T.liberados) : null; } return T; };
  const salvarAbas = () => sset({ mx_abas: JSON.parse(JSON.stringify(E.abas, (k, v) => (k[0] === '_' ? undefined : v))) });

  /* ───────── casca (shadow DOM) — sobe já no document_start para cobrir a página da Meta ───────── */
  const host = document.createElement('div');
  host.id = 'mx-host';
  const estiloHost = () => {
    host.style.cssText = E.aberto
      ? 'all:initial;position:fixed;inset:0;z-index:2147483647;display:block;background:#070B14'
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
      <button class="mx-launcher" id="lanc">${logo()}<span>Abrir Minera Easy</span></button>
      <div class="mx-app" id="gav" data-vista="home">
        <div class="mx-novaver" id="novaver" hidden></div>
        <div class="mx-tick" id="tick"><b class="t">${LOGO_TXT}</b><div class="rot" id="rot"></div><button class="mx-cta" data-a="upsell" id="tick-cta">Ver planos</button><button class="mx-ib" id="tick-x" title="Fechar aviso">${I.x}</button></div>
        <header class="mx-top" id="top">
          <a class="mx-marca" id="marca" title="Início">${logo()}${LOGO_TXT}</a>
          <div class="mx-hb mx-hb-pais">${''}<label class="mx-pais">${flag('BR')}<span class="nm"></span>${I.chev}<select id="pais" data-pais>${PAISES.map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></label></div>
          <div class="mx-hb mx-busca" id="sbox"><input id="q" type="text" placeholder="Digite uma palavra-chave ou escolha uma pronta" autocomplete="off">
            <button class="mx-ib" id="b-kw" data-pop="kw" title="Palavras prontas">${I.lista}</button>
            <button class="mx-ib" id="b-opc" data-pop="opc" title="Opções da busca">${I.ajustes}</button></div>
          <button class="mx-hb mx-go" id="go">Minerar</button>
          <span class="esp"></span>
          <button class="mx-indique" id="indique" data-tela="indique" title="Indique amigos e ganhe comissão">${I.presente}<span>Indique e ganhe</span></button>
          <button class="mx-tag" id="plano" data-tela="conta" title="Minha conta e plano"></button>
          <button class="mx-pro" id="cta">Assinar PRO</button>
          <button class="mx-avatar" id="avatar" data-pop="menu" title="Minha conta"></button>
          <button class="mx-voltar" id="fechar" title="Voltar para a Biblioteca da Meta">${I.voltar}<span>Biblioteca</span></button>
        </header>
        <nav class="mx-abas" id="abas"></nav>
        <main class="mx-corpo" id="corpo"></main>
      </div>
      <div class="mx-pop kw" id="pop-kw" hidden></div><div class="mx-pop opc" id="pop-opc" hidden></div><div class="mx-pop menu" id="pop-menu" hidden></div>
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
  async function api(rota, corpo) {
    const r = await mxApi(rota, corpo);
    if (r && r.sessao_invalida) { E.sessao = null; render(); }
    return r;
  }

  /* ───────── desenho geral ───────── */
  function render() { desenharTopo(); desenharAbas(); desenharCorpo(); tick(); }

  function tick() {
    const el = $('#tick'); if (!el) return;
    el.style.display = E.tickFechado || pago() ? 'none' : '';
  }
  let tickI = 0;
  function girarTick() {
    const r = $('#rot'); if (!r) return;
    r.innerHTML = DICAS.map((d, i) => `<span class="${i === tickI ? 'on' : ''}"><b>${esc(d[0])}</b> ${esc(d[1])}</span>`).join('');
    tickI = (tickI + 1) % DICAS.length;
  }
  girarTick(); setInterval(girarTick, 6500);

  function desenharTopo() {
    const g = $('#gav');
    g.classList.toggle('mx-sem-login', !E.sessao);
    g.dataset.vista = E.tela;
    if (!E.sessao) return;
    const u = E.sessao.usuario, p = u.plano.pago;
    const restam = Math.max(0, rec().buscas_dia - u.buscas_hoje);
    const pl = u.plano, dd = pl.dias_restantes || 0;
    $('#plano').textContent = p ? 'PRO' + (pl.vitalicio ? '' : ' · ' + dd + (dd === 1 ? ' dia' : ' dias')) : restam + (restam === 1 ? ' busca hoje' : ' buscas hoje');
    $('#plano').className = 'mx-tag' + (p ? (!pl.vitalicio && dd <= 7 ? ' zero' : ' pago') : restam === 0 ? ' zero' : '');
    $('#cta').style.display = p ? 'none' : '';
    $('#indique').classList.toggle('on', E.tela === 'indique');
    $('#avatar').textContent = (u.nome || u.email || '?').trim()[0].toUpperCase();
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
    const box = $('#abas'); if (!E.sessao) { box.innerHTML = ''; return; }
    box.innerHTML = E.abas.map((t) => `<button class="mx-aba ${E.tela === 'busca' && String(t.id) === String(E.ativa) ? 'on' : ''}" data-aba="${esc(String(t.id))}">
        ${t.pagina_id ? `<span class="ico">${I.pessoa}</span>` : flag(t.pais || 'BR')}<span class="t">${esc(t.termo)}</span>${t.estado === 'coletando' ? '<span class="mx-pulso"></span>' : ''}<i>${t.estado === 'coletando' ? (E.live.size || '…') : t.ads.length}</i><span class="x" data-fechar="${esc(String(t.id))}">${I.x}</span></button>`).join('') +
      `<button class="mx-aba novo ${E.tela === 'home' ? 'on' : ''}" data-novo="1" title="Nova busca">${I.mais}</button>
       <span class="esp"></span>
       <button class="mx-chipbtn ${E.tela === 'salvos' ? 'on' : ''}" data-tela="salvos">${I.marca} Salvos <i>${Object.keys(E.salvos).length}</i></button>
       ${E.sessao.compra && urlOk(E.sessao.compra.suporte) ? `<a class="mx-chipbtn" href="${esc(urlOk(E.sessao.compra.suporte))}" target="_blank" rel="noopener">${I.suporte} Suporte</a>` : ''}`;
  }

  /* tela de entrada: marca + benefícios à esquerda, formulário à direita, "skyline" de dias rodando ao fundo */
  function loginHTML() {
    let x = 7; const rnd = () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; // sempre o mesmo desenho
    let ticks = '';
    for (let i = 0; i < 96; i++) {
      const onda = Math.pow(Math.sin(i / 10 + 0.7), 2), v = i % 11 === 5 || i % 17 === 9;
      const h = Math.round(14 + onda * 34 + rnd() * 24 + (v ? 22 : 0));
      ticks += `<i${v ? ' class="v"' : ''} style="--h:${Math.min(h, 96)}%;--t:${(3.6 + rnd() * 4.2).toFixed(1)}s;--d:-${(rnd() * 6).toFixed(1)}s"></i>`;
    }
    const ponto = (ic, t) => `<li><span class="ic">${ic}</span><span>${t}</span></li>`;
    return `<div class="mx-login">
      <div class="mx-lg-bg" aria-hidden="true"><div class="mx-lg-glow"></div><div class="mx-lg-ticks">${ticks}</div></div>
      <div class="mx-lg-grid">
        <section class="mx-lg-marca">
          <div class="mx-lg-brand">${logo()}${LOGO_TXT}</div>
          <h1>Encontre o que está escalando</h1>
          <p>Biblioteca de Anúncios da Meta com ranking de escala, filtros e modelagem pelo ChatGPT.</p>
          <ul class="mx-lg-pontos">
            ${ponto(svg('<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/>'), 'Veja há quantos dias cada anúncio está rodando')}
            ${ponto(svg('<path d="M5 20V11M12 20V4M19 20v-6"/>'), 'Nota de escala de 0 a 100 para ordenar a lista')}
            ${ponto(svg('<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>'), 'Modele no ChatGPT com um clique')}
          </ul>
        </section>
        <div class="mx-login-card" id="authbox"></div>
      </div>
    </div>`;
  }

  function desenharCorpo() {
    const c = $('#corpo');
    if (!E.sessao) {
      c.innerHTML = loginHTML();
      MXAuth.montar(c.querySelector('#authbox'), async () => { await carregarSessao(); await carregarPalavras(); render(); toast('Login feito!'); });
      return;
    }
    if (E.tela === 'salvos') return telaSalvos(c);
    if (E.tela === 'conta') return telaConta(c);
    if (E.tela === 'indique') return telaIndique(c);
    const T = abaAtiva();
    if (E.tela === 'busca' && T) return telaBusca(c, T);
    E.tela = 'home'; $('#gav').dataset.vista = 'home'; telaHome(c);
  }

  /* ───────── palavras prontas ───────── */
  async function carregarPalavras() {
    if (E.cats && E.cats.length) return;
    const r = E.sessao ? await api('cerebro', { acao: 'palavras' }) : null;
    if (r && r.ok) { E.cats = r.categorias; sset({ mx_palavras: r.categorias }); } else E.cats = (await sget('mx_palavras')) || [];
  }
  const termosDe = (c) => c.termos.todos || c.termos[E.idioma] || [];
  const catsVisiveis = () => (E.cats || []).filter((c) => (E.tipoKw === 'todos' || (E.tipoKw === 'white' ? WHITE.includes(c.id) : !WHITE.includes(c.id))) && termosDe(c).length);
  function idiomasHTML() {
    return `<div class="mx-idiomas">${[['pt', 'Português'], ['es', 'Espanhol'], ['en', 'Inglês']].map(([k, n]) => `<button data-idioma="${k}" class="${E.idioma === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  }
  function kwHTML() { // dentro do popover da barra de cima
    const cats = catsVisiveis();
    if (!(E.cats || []).length) return '<span class="mx-sub">Não consegui carregar as palavras agora. Confira sua conexão e abra de novo.</span>';
    return idiomasHTML() + minhasHTML(true) + cats.map((c) => `<div class="mx-grupo"><b>${esc(c.nome)}</b><div class="mx-chips">${termosDe(c).map((x) => `<button class="mx-chip" data-kw="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>`).join('');
  }
  function minhasHTML(pop) {
    if (!E.minhas.length && pop) return '';
    return `<div class="mx-grupo"><b>Minhas palavras</b><div class="mx-chips">${E.minhas.map((x) => `<span class="mx-chip meu"><button data-kw="${esc(x)}">${esc(x)}</button><button class="rm" data-rmkw="${esc(x)}" title="Remover">${I.x}</button></span>`).join('')}<button class="mx-chip novo" data-a="novakw">${I.mais} Nova palavra</button></div></div>`;
  }
  function opcHTML() {
    const f = E.form, g = !pago();
    return `<label>Anúncios<select data-form="status"><option value="active" ${f.status === 'active' ? 'selected' : ''}>Só ativos</option><option value="all" ${f.status === 'all' ? 'selected' : ''}>Ativos e inativos</option></select></label>
      <label>Mídia<select data-form="midia"><option value="all">Todas</option><option value="video" ${f.midia === 'video' ? 'selected' : ''}>Vídeo</option><option value="image" ${f.midia === 'image' ? 'selected' : ''}>Imagem</option></select></label>
      <label>Ordem da Meta<select data-form="ordem"><option value="impressoes" ${f.ordem === 'impressoes' ? 'selected' : ''}>Mais impressões</option><option value="relevancia" ${f.ordem !== 'impressoes' ? 'selected' : ''}>Relevância</option></select></label>
      <label>Quantos anúncios coletar${g ? ' (plano grátis: ' + rec().anuncios_por_busca + ')' : ''}<select data-form="alvo" ${g ? 'disabled' : ''}>${[50, 100, 200, 400].map((n) => `<option ${String(f.alvo) === String(n) ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`;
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
    if (nome === 'menu') { posicionar(el, $('#avatar'), 230, 'dir'); el.innerHTML = '<button data-tela="conta">Minha conta</button><button data-a="atualizar">Atualizar meu plano</button><button data-a="sair">Sair</button>'; }
    $('#b-kw').classList.toggle('on', nome === 'kw'); $('#b-opc').classList.toggle('on', nome === 'opc');
  }
  function fecharPops() { E.pop = ''; ['kw', 'opc', 'menu'].forEach((n) => { $('#pop-' + n).hidden = true; }); $('#b-kw').classList.remove('on'); $('#b-opc').classList.remove('on'); }

  /* ───────── oferta PRO + Pix dentro do app (QR na hora, libera sozinho quando o pagamento cai) ───────── */
  const r$ = (v) => (v || v === 0 ? 'R$ ' + Number(v).toFixed(2).replace('.', ',') : '');
  const num = (n) => Number(n).toLocaleString('pt-BR');
  const compra = () => (E.sessao && E.sessao.compra) || {};
  const precos = () => compra().precos || {};
  const limites = () => compra().limites || { gratis: { buscas: 2, anuncios: 30 }, pago: { buscas: 300, anuncios: 3000 } };
  const DURACAO = { mensal: '30 dias', anual: '12 meses' };
  const ICO = {
    ok: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
    raio: svg('<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/>', true),
    voltar: svg('<path d="M15 5l-7 7 7 7"/>'),
    copia: I.copiar,
  };
  const copiarTexto = async (txt) => {
    try { await navigator.clipboard.writeText(txt); return true; } catch (e) { /* tenta o jeito antigo */ }
    try { const ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0;left:-999px'; raiz.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok; } catch (e) { return false; }
  };
  function qrSvg(texto) {
    const q = qrcode(0, 'M'); q.addData(texto, 'Byte'); q.make();
    const n = q.getModuleCount(), m = 4; let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + m} ${y + m}h1v1h-1z`;
    return `<svg class="mx-qr-svg" viewBox="0 0 ${n + m * 2} ${n + m * 2}" shape-rendering="crispEdges" role="img" aria-label="QR code do Pix"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
  }
  const mmss = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  let OF = null; // estado do popup aberto: { el, vista, plano, motivo, erro }

  function ofertaTextos() {
    const L = limites(), u = E.sessao && E.sessao.usuario, p = u && u.plano;
    if (p && p.pago) return {
      h: 'Renove e não perca nenhum dia de PRO.',
      s: `Seu plano vence em ${p.dias_restantes} dia${p.dias_restantes === 1 ? '' : 's'}. Pagando agora, os dias novos somam aos que você ainda tem: nada se perde.`,
    };
    return {
      h: 'Quem acha a oferta primeiro, vende primeiro.',
      s: `O grátis te mostra o caminho. O PRO tira o freio: ${num(L.pago.anuncios)} anúncios por busca e ${num(L.pago.buscas)} buscas por dia pra você achar o que está escalando antes de todo mundo.`,
    };
  }
  function ofertaHTML() {
    const L = limites(), P = precos(), tx = ofertaTextos();
    const lis = [
      [`Até ${num(L.pago.anuncios)} anúncios por busca`, `Veja o nicho inteiro, não só os ${num(L.gratis.anuncios)} primeiros.`],
      [`Até ${num(L.pago.buscas)} buscas por dia`, 'Teste um nicho atrás do outro sem esperar o dia seguinte.'],
      ['Nota de escala em cada anúncio', 'Quem roda há mais tempo e se repete mais sobe pro topo da lista.'],
      ['Pix, sem assinatura recorrente', 'Você paga uma vez, usa pelo período e renova só se quiser.'],
    ].map(([b, s]) => `<li>${ICO.ok}<div><b>${esc(b)}</b><span>${esc(s)}</span></div></li>`).join('');
    const barra = (rot, g, pr, ng, np) => `<div class="mx-cmp"><div class="r">${rot}</div>
      <div class="b"><i style="width:${Math.max(2.5, (ng / np) * 100)}%"></i><em>${g}</em></div>
      <div class="b pro"><i style="width:100%"></i><em>${pr}</em></div></div>`;
    return `<div class="mx-oferta" role="dialog" aria-modal="true" aria-label="Plano PRO">
      <button class="mx-of-x" data-of="fechar" aria-label="Fechar">${I.x}</button>
      <section class="mx-of-esq">
        ${OF.motivo ? `<div class="mx-of-motivo">${esc(OF.motivo)}</div>` : ''}
        <span class="mx-of-selo">${ICO.raio} PRO</span>
        <h2>${esc(tx.h)}</h2>
        <p class="mx-of-sub">${esc(tx.s)}</p>
        <ul class="mx-of-lista">${lis}</ul>
        <div class="mx-of-comp">${barra('Anúncios por busca', `${num(L.gratis.anuncios)} no grátis`, `${num(L.pago.anuncios)} no PRO`, L.gratis.anuncios, L.pago.anuncios)}${barra('Buscas por dia', `${num(L.gratis.buscas)} no grátis`, `${num(L.pago.buscas)} no PRO`, L.gratis.buscas, L.pago.buscas)}</div>
      </section>
      <section class="mx-of-dir" id="of-dir"></section></div>`;
  }
  function desenharOferta() {
    if (!OF || !OF.el.isConnected) return;
    const d = OF.el.querySelector('#of-dir'); if (!d) return;
    const P = precos(), pix = E.pix, v = OF.vista;
    if (v === 'planos') {
      const eq = P.anual ? P.anual / 12 : 0, eco = P.mensal && P.anual ? P.mensal * 12 - P.anual : 0;
      d.innerHTML = `<h3>Escolha seu plano</h3>
        <button class="mx-pl${OF.plano === 'anual' ? ' sel' : ''}" data-plano="anual"><span class="mx-pl-r"></span>
          <div class="c"><div class="t"><b>Anual</b>${eco > 0 ? `<span class="mx-pl-eco">Economize ${r$(eco)}</span>` : ''}</div>
          <div class="p"><strong>${r$(P.anual)}</strong><small>por 12 meses</small></div>
          <div class="e">Sai por ${r$(eq)} ao mês. O melhor custo-benefício.</div></div></button>
        <button class="mx-pl${OF.plano === 'mensal' ? ' sel' : ''}" data-plano="mensal"><span class="mx-pl-r"></span>
          <div class="c"><div class="t"><b>Mensal</b></div>
          <div class="p"><strong>${r$(P.mensal)}</strong><small>por 30 dias</small></div>
          <div class="e">Para testar sem compromisso.</div></div></button>
        <button class="mx-of-cta" data-of="gerar">${ICO.raio}<span id="of-cta-t">Pagar com Pix · ${r$(P[OF.plano])}</span></button>
        <p class="mx-of-nota">O QR code aparece aqui mesmo e o acesso libera sozinho assim que o Pix cair. Pagamento processado pelo Mercado Pago.</p>`;
    } else if (v === 'gerando') {
      d.innerHTML = `<div class="mx-of-centro"><div class="mx-radar"><i></i><i></i><i></i></div><h3>Gerando seu Pix…</h3><p>Só um instante.</p></div>`;
    } else if (v === 'cpf') {
      d.innerHTML = `<button class="mx-of-volta" data-of="trocar">${ICO.voltar} Trocar plano</button><h3>Falta só um dado</h3>
        <p>Para gerar o Pix, o Mercado Pago precisa do CPF de quem vai pagar. Ele vai direto para o Mercado Pago e não fica salvo no Minera Easy.</p>
        <input class="mx-of-cpf" id="of-cpf" inputmode="numeric" autocomplete="off" placeholder="000.000.000-00" maxlength="14">
        ${OF.erro ? `<div class="mx-of-erro">${esc(OF.erro)}</div>` : ''}
        <button class="mx-of-cta" data-of="cpfok">${ICO.raio}<span>Gerar Pix · ${r$(P[OF.plano])}</span></button>`;
      const c = d.querySelector('#of-cpf'); c.focus();
      c.oninput = () => { const x = c.value.replace(/\D/g, '').slice(0, 11); c.value = x.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2'); };
      c.onkeydown = (e) => { if (e.key === 'Enter') OF.el.querySelector('[data-of=cpfok]').click(); };
    } else if (v === 'erro') {
      d.innerHTML = `<div class="mx-of-centro"><h3>Não deu para gerar o Pix</h3><p>${esc(OF.erro || 'Tente de novo em instantes.')}</p>
        <button class="mx-of-cta" data-of="gerar">Tentar de novo</button><button class="mx-of-volta c" data-of="trocar">${ICO.voltar} Trocar plano</button></div>`;
    } else if (v === 'pix' && pix) {
      const expirou = pix.estado === 'expirou' || Date.now() > pix.fim;
      if (pix.estado === 'pago') {
        const p = E.sessao.usuario.plano, L = limites();
        d.innerHTML = `<div class="mx-of-centro mx-of-pago"><div class="mx-of-check">${ICO.ok}</div><h3>Pagamento confirmado!</h3>
          <p>Seu PRO está ativo${p.dias_restantes ? ` por mais <b>${p.dias_restantes} dias</b>` : ''}. Agora são até <b>${num(L.pago.anuncios)} anúncios</b> por busca e <b>${num(L.pago.buscas)} buscas</b> por dia.</p>
          <button class="mx-of-cta" data-of="fechar">Começar a minerar</button></div>`;
      } else {
        d.innerHTML = `<button class="mx-of-volta" data-of="trocar">${ICO.voltar} Trocar plano</button>
          <h3>Pague no Pix e libere na hora</h3>
          <div class="mx-qr${expirou ? ' off' : ''}">${qrSvg(pix.copia)}${expirou ? '<div class="mx-qr-exp"><b>Esse Pix expirou</b><button class="mx-of-cta peq" data-of="gerar">Gerar novo Pix</button></div>' : ''}</div>
          <div class="mx-of-valor">Plano ${pix.plano === 'anual' ? 'Anual' : 'Mensal'} · <b>${r$(pix.valor)}</b></div>
          ${expirou ? '' : `<button class="mx-of-copiar" data-of="copiar">${ICO.copia}<span>Copiar código Pix</span></button>`}
          <ol class="mx-of-passos"><li><span>Abra o app do seu banco e entre em <b>Pix</b>.</span></li><li><span>Escolha <b>Ler QR code</b> ou <b>Pix copia e cola</b>.</span></li><li><span>Confirme o pagamento. O PRO libera sozinho, sem sair daqui.</span></li></ol>
          <div class="mx-of-status${expirou ? ' exp' : ''}"><i class="pulso"></i><span>${expirou ? 'Pix expirado' : 'Aguardando o pagamento'}</span><em id="of-tempo">${expirou ? '' : 'expira em ' + mmss(pix.fim - Date.now())}</em></div>`;
      }
    }
  }
  function irPara(vista) { if (!OF) return; OF.vista = vista; desenharOferta(); }
  function abrirOferta(op) {
    op = op || {};
    if (OF) fecharOferta();
    const plano = op.plano || (E.pix && E.pix.plano) || 'anual';
    OF = { motivo: op.motivo || '', plano, vista: 'planos', erro: '' };
    const f = document.createElement('div'); f.className = 'mx-modal-fundo mx-of-fundo'; OF.el = f; f.innerHTML = ofertaHTML();
    f.addEventListener('click', async (e) => {
      e.stopPropagation();
      if (e.target === f) return fecharOferta();
      const pl = e.target.closest('[data-plano]');
      if (pl) { OF.plano = pl.dataset.plano; f.querySelectorAll('.mx-pl').forEach((b) => b.classList.toggle('sel', b === pl)); const c = f.querySelector('#of-cta-t'); if (c) c.textContent = 'Pagar com Pix · ' + r$(precos()[OF.plano]); return; }
      const b = e.target.closest('[data-of]'); if (!b) return;
      switch (b.dataset.of) {
        case 'fechar': return fecharOferta();
        case 'trocar': return irPara('planos');
        case 'gerar': return gerarPix(OF.plano);
        case 'cpfok': return gerarPix(OF.plano, (f.querySelector('#of-cpf') || {}).value || '');
        case 'copiar': { const ok = E.pix && (await copiarTexto(E.pix.copia)); const s = b.querySelector('span'); if (s) { s.textContent = ok ? 'Código copiado! Cole no app do banco' : 'Selecione e copie manualmente'; b.classList.toggle('feito', !!ok); setTimeout(() => { if (s.isConnected) { s.textContent = 'Copiar código Pix'; b.classList.remove('feito'); } }, 2600); } return; }
      }
    });
    OF.tecla = (e) => { if (e.key === 'Escape') fecharOferta(); };
    document.addEventListener('keydown', OF.tecla, true);
    raiz.appendChild(f);
    // já existe um Pix aguardando para o mesmo plano? mostra o mesmo QR (não cria outro)
    if (E.pix && E.pix.estado === 'aguardando' && Date.now() < E.pix.fim && (!op.plano || op.plano === E.pix.plano)) { OF.plano = E.pix.plano; OF.vista = 'pix'; }
    desenharOferta();
    if (op.plano && OF.vista === 'planos') gerarPix(op.plano);
    clearInterval(OF.tempo);
    OF.tempo = setInterval(() => {
      if (!OF || !OF.el.isConnected) { clearInterval(OF && OF.tempo); return; }
      if (OF.vista !== 'pix' || !E.pix || E.pix.estado !== 'aguardando') return;
      const el = OF.el.querySelector('#of-tempo');
      if (Date.now() > E.pix.fim) return desenharOferta();
      if (el) el.textContent = 'expira em ' + mmss(E.pix.fim - Date.now());
    }, 1000);
  }
  function fecharOferta() { if (OF) { clearInterval(OF.tempo); document.removeEventListener('keydown', OF.tecla, true); OF.el.remove(); OF = null; } }
  const upsell = (motivo) => abrirOferta({ motivo });
  const assinar = (plano) => abrirOferta({ plano });

  async function gerarPix(plano, cpf) {
    if (!OF) return;
    OF.plano = plano; OF.erro = ''; irPara('gerando');
    const r = await api('checkout', { acao: 'criar', plano, cpf: cpf || undefined });
    if (!OF) return;
    if (r && r.ok) {
      E.pix = { id: r.id, plano: r.plano, valor: r.valor, copia: r.copia_cola, fim: Date.now() + Math.max(0, (r.expira_em - r.agora)) * 1000, estado: 'aguardando' };
      irPara('pix'); acompanharPix(); return;
    }
    OF.erro = (r && r.erro) || 'Não consegui falar com o servidor. Confira sua internet.';
    if (r && r.pedir_cpf) { if (!cpf) OF.erro = ''; return irPara('cpf'); }
    irPara('erro');
  }
  async function acompanharPix() {
    const p = E.pix; if (!p || p.rodando) return; p.rodando = true;
    while (E.pix === p && p.estado === 'aguardando') {
      await sleep(3000);
      if (E.pix !== p || p.estado !== 'aguardando') break;
      const r = await api('checkout', { acao: 'status', id: p.id });
      if (E.pix !== p) break;
      if (r && r.ok && r.pago) {
        p.estado = 'pago';
        await mxMsg({ tipo: 'renovar', forcar: true }); await carregarSessao(); render();
        if (OF && OF.el.isConnected) { if (OF.vista !== 'pix') OF.vista = 'pix'; desenharOferta(); } else toast('🎉 Pagamento confirmado! Seu PRO está ativo.');
        break;
      }
      if (r && r.ok && ['cancelled', 'rejected', 'expired'].includes(r.status)) { p.estado = 'expirou'; if (OF && OF.vista === 'pix') desenharOferta(); break; }
      if (Date.now() > p.fim + 90000) { p.estado = 'expirou'; if (OF && OF.vista === 'pix') desenharOferta(); break; }
    }
    p.rodando = false;
  }
  let ultimoCheck = 0, ultimaRevalidacao = 0;
  async function atualizarPlano(manual) {
    if (!E.sessao || (!manual && Date.now() - ultimoCheck < 8000)) return;
    ultimoCheck = Date.now();
    const antes = pago();
    if (E.sessao.vencida) {
      // o background já revalida sessões com mais de 7 dias ao entregá-las; sem rede, evita repetir toda hora
      if (!manual && Date.now() - ultimaRevalidacao < 60000) return;
      ultimaRevalidacao = Date.now();
      await carregarSessao();
    } else {
      await mxMsg({ tipo: 'renovar', forcar: !!manual });
      await carregarSessao();
    }
    if (!antes && pago()) toast('🎉 Plano PRO ativado! Aproveite.');
    else if (manual) toast(pago() ? 'Plano PRO ativo.' : 'Pagamento ainda não confirmado. Pix leva segundos; cartão pode levar alguns minutos.');
    render();
  }

  /* ───────── busca ───────── */
  async function iniciarBusca(extra) {
    extra = extra || {};
    if (E.coletando) { E.parar = true; return; }
    const campo = E.tela === 'busca' ? $('#q') : $('#q0');
    const termo = (extra.termo !== undefined ? extra.termo : (campo ? campo.value : '')).trim();
    if (!termo && !extra.pagina_id) { campo && campo.focus(); return toast('Digite uma palavra-chave ou escolha uma pronta.'); }
    const botoes = sh.querySelectorAll('#go, #go0'); botoes.forEach((b) => { b.disabled = true; b.textContent = 'Preparando…'; });
    const alvo = pago() ? Number(E.form.alvo) || 100 : rec().anuncios_por_busca;
    const r = await api('cerebro', { acao: 'buscar', termo, pais: extra.pagina_id ? 'ALL' : E.form.pais, status: E.form.status, midia: E.form.midia, ordem: E.form.ordem, pagina_id: extra.pagina_id || '' });
    botoes.forEach((b) => { b.disabled = false; b.textContent = 'Minerar'; });
    if (!r.ok) { if (r.assinar) upsell(r.erro); else toast(r.erro || 'Não consegui iniciar a busca.'); desenharTopo(); return; }
    const T = { id: r.busca_id, termo: termo || extra.nome || 'Anunciante', pais: extra.pagina_id ? 'ALL' : E.form.pais, ativos: E.form.status === 'active' && !extra.pagina_id, pagina_id: extra.pagina_id || '', ts: Date.now(), estado: 'coletando', alvo, ads: [], notas: [], liberados: null, ranking: false };
    E.abas.push(T); E.abas = E.abas.slice(-8); E.ativa = T.id;
    CHAVES_F.forEach((k) => { E.F[k] = ''; }); E.D = clonar(E.F); E.pid = ''; E.midia = 'all'; sset({ mx_filtros: E.F });
    await salvarAbas(); await sset({ mx_busca_ativa: { busca_id: r.busca_id, ts: Date.now() } });
    // o servidor manda o link com www; mantém o subdomínio em que o usuário já está (ex.: web.facebook.com) para não redirecionar à toa
    let destino = r.url;
    try { const u = new URL(r.url); if (/(^|\.)facebook\.com$/i.test(u.hostname)) { u.host = location.host; destino = u.href; } } catch (e) { /* usa como veio */ }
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
    p.querySelector('i').style.width = Math.min(100, Math.round((E.live.size / T.alvo) * 100)) + '%';
    sh.querySelector('#prog-txt').textContent = E.live.size + ' de ' + T.alvo + ' anúncios coletados';
  }
  async function coletar(T) {
    E.coletando = true; E.parar = false; E.tela = 'busca'; E.ativa = T.id; render();
    let ult = -1, parado = 0; const t0 = Date.now();
    await sleep(3000);
    while (!E.parar && E.live.size < T.alvo && parado < 7 && Date.now() - t0 < 8 * 60 * 1000) {
      const el = document.scrollingElement || document.documentElement;
      window.scrollTo({ top: el.scrollHeight, behavior: 'auto' });
      window.dispatchEvent(new Event('scroll'));
      await sleep(1500 + Math.random() * 1300);
      if (E.live.size === ult) parado++; else { parado = 0; ult = E.live.size; }
      progresso(T);
    }
    E.coletando = false;
    window.scrollTo({ top: 0 });
    T.ads = [...E.live.values()].slice(0, T.alvo);
    T.estado = 'ok';
    await processar(T);
    if (!T.ads.length) T.estado = 'vazio';
    await salvarAbas(); render(); atualizarPlano();
  }
  async function processar(T) {
    const lista = T.ads.slice(0, Math.max(T.alvo, 30)).map((a) => ({ id: a.id, pid: a.pid, pagina: a.pagina, ini: a.ini, fim: a.fim, ativo: a.ativo, vars: a.vars, plat: a.plat, fmt: a.fmt, link: a.link }));
    T._m = null; T.notas = []; T.liberados = null; T.aviso = '';
    if (!lista.length) return;
    const r = await api('cerebro', { acao: 'processar', busca_id: T.id, anuncios: lista });
    if (!r.ok) { T.aviso = r.erro || 'Não consegui processar a busca.'; T.ranking = false; T.liberados = T.ads.slice(0, 30).map((a) => a.id); return; }
    T.ranking = !!r.ranking; T.cortado = !!r.cortado;
    if (r.ranking) T.notas = r.notas; else { T.liberados = r.liberados; T.aviso = r.aviso || ''; }
  }

  /* ───────── tela inicial ───────── */
  function telaHome(c) {
    const aviso = !pago() ? `<div class="mx-limite">Plano grátis: <b>${Math.max(0, rec().buscas_dia - E.sessao.usuario.buscas_hoje)}</b> de ${rec().buscas_dia} buscas hoje, até <b>${rec().anuncios_por_busca}</b> anúncios por busca. Todos os recursos estão liberados. <a href="#" data-a="upsell">Aumentar limite</a></div>` : '';
    c.innerHTML = `<div class="mx-home"><div class="mx-home-logo">${logo()}${LOGO_TXT}</div>
      <h1>O que você quer minerar hoje?</h1><p class="sub">Pesquise um produto, nicho, domínio ou anunciante.</p>
      <div class="mx-hbusca"><span class="lupa">${I.busca}</span><input id="q0" type="text" placeholder="planner digital, atividades para imprimir…" autocomplete="off">
        <label class="mx-pais">${flag(E.form.pais)}<span class="nm">${esc(nomePais(E.form.pais))}</span>${I.chev}<select data-pais>${PAISES.map(([k, n]) => `<option value="${k}" ${E.form.pais === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <button class="mx-ib" id="b-opc0" data-pop="opc" title="Opções da busca">${I.ajustes}</button>
        <button class="mx-go" id="go0">Minerar</button></div>
      ${aviso}
      <div class="mx-tipos" id="tipos">${[['todos', 'Todos'], ['white', 'White'], ['black', 'Black']].map(([k, n]) => `<button data-tipo="${k}" class="${E.tipoKw === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div id="kw-home"></div></div>`;
    const q0 = c.querySelector('#q0'); q0.onkeydown = (e) => { if (e.key === 'Enter') iniciarBusca(); };
    c.querySelector('#go0').onclick = () => iniciarBusca();
    homeKw(); carregarPalavras().then(() => { if (E.tela === 'home') homeKw(); });
  }
  function homeKw() {
    const k = $('#kw-home'); if (!k) return;
    const cats = catsVisiveis();
    k.innerHTML = idiomasHTML() + minhasHTML(false) + (!(E.cats || []).length ? '<p class="mx-sub" style="text-align:center">Carregando palavras prontas…</p>' :
      `<div class="mx-cats">${cats.map((c) => { const t = termosDe(c), ab = !!E.catAberta[c.id]; return `<div class="mx-cat ${ab ? 'aberta' : ''}"><button class="cab" data-cat="${esc(c.id)}"><b>${esc(c.nome)}</b><span class="n">${t.length}</span>${I.chev}</button>
        ${ab ? `<div class="mx-chips">${t.map((x) => `<button class="mx-chip" data-kw="${esc(x)}">${esc(x)}</button>`).join('')}</div>` : ''}</div>`; }).join('')}</div>`);
  }

  /* ───────── resultados ───────── */
  function lista(T) {
    mapas(T); const F = E.F, p = T.ranking;
    let arr = T.ads.filter((a) => (p ? T._n.has(a.id) : T._l && T._l.has(a.id)));
    arr = arr.filter((a) => (F.verOcultos || !E.ocultos.has(a.id)) && !E.bloqueados[a.pid] && (!E.pid || a.pid === E.pid));
    if (p) {
      const tx = F.texto.toLowerCase();
      arr = arr.filter((a) => {
        const n = T._n.get(a.id);
        if (F.nivel && n.n !== F.nivel && !(F.nivel === 'morno' && n.n === 'quente')) return false;
        if (F.diasMin !== '' && n.d < Number(F.diasMin)) return false;
        if (F.diasMax !== '' && n.d > Number(F.diasMax)) return false;
        if (F.varMin !== '' && n.v < Number(F.varMin)) return false;
        if (F.anMin !== '' && n.np < Number(F.anMin)) return false;
        if (F.fmt && a.fmt !== F.fmt) return false;
        if (F.bloq[n.c]) return false;
        if (F.bloq.grande && n.g) return false;
        if (tx && !((a.texto + ' ' + a.pagina + ' ' + a.titulo + ' ' + a.link).toLowerCase().includes(tx))) return false;
        return true;
      });
      const k = { nota: (a) => -T._n.get(a.id).s, dias: (a) => -T._n.get(a.id).d, vars: (a) => -T._n.get(a.id).v, pagina: (a) => -T._n.get(a.id).np, recente: (a) => -a.ini }[F.ordem] || ((a) => 0);
      arr.sort((x, y) => k(x) - k(y));
    }
    return arr;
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
    if (F.nivel) l.push(['nivel', F.nivel === 'quente' ? 'só quentes' : 'quentes e mornos']);
    if (F.fmt) l.push(['fmt', 'formato: ' + (FMT[F.fmt] || F.fmt).toLowerCase()]);
    if (F.texto) l.push(['texto', 'texto: “' + F.texto + '”']);
    [...TILES, ...TILES2].forEach(([k, n]) => { if (F.bloq[k]) l.push(['bloq:' + k, n + ' ocultos']); });
    return l;
  }
  function marcarPend() {
    const b = $('#f-aplicar'); if (!b) return; const p = difere();
    b.classList.toggle('pend', p); const m = $('#f-dica'); if (m) m.hidden = !p;
  }
  function filtrosHTML(T) {
    const D = E.D, n = filtrosAtivos().length;
    return `<aside class="mx-lado"><div class="mx-lado-c">
      <h3><span>Filtros${n ? ` <span class="mx-n">${n} ativo${n > 1 ? 's' : ''}</span>` : ''}</span><button class="mx-ib mx-lado-x" data-a="filtros-abrir" aria-label="Fechar filtros">${I.x}</button></h3>
      <h5>Dias rodando</h5><small>Há quantos dias o anúncio está no ar</small><div class="par"><div><small>Mínimo</small>${step('diasMin', '0')}</div><div><small>Máximo</small>${step('diasMax', '∞')}</div></div>
      <h5>Anúncios do anunciante</h5><small>Mínimo de anúncios da mesma página nesta busca</small>${step('anMin', '1')}
      <h5>Variações do criativo</h5><small>Mínimo de variações do mesmo anúncio</small>${step('varMin', '1')}
      <h5>Nível de escala</h5><label class="mx-sel"><select data-r="nivel"><option value="">Todos</option><option value="quente" ${D.nivel === 'quente' ? 'selected' : ''}>Só quentes</option><option value="morno" ${D.nivel === 'morno' ? 'selected' : ''}>Quentes e mornos</option></select>${I.chev}</label>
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
    const base = lista(T), p = T.ranking;
    const arr = E.midia === 'all' ? base : base.filter((a) => (E.midia === 'VIDEO' ? a.fmt === 'VIDEO' : a.fmt !== 'VIDEO'));
    const anunciantes = new Set(arr.map((a) => a.pid)).size;
    const nVid = base.filter((a) => a.fmt === 'VIDEO').length, nImg = base.length - nVid;
    const onde = T.pais === 'ALL' ? 'em todos os países' : 'no ' + nomePais(T.pais);
    const at = filtrosAtivos();
    const topo = `<div class="mx-main-top"><h2><b>${arr.length}</b> anúncio${arr.length === 1 ? '' : 's'} ${T.ativos ? (arr.length === 1 ? 'ativo ' : 'ativos ') : ''}de <b>${anunciantes}</b> anunciante${anunciantes === 1 ? '' : 's'} ${esc(onde)}${arr.length < T.ads.length ? ` <small>(${T.ads.length} coletados)</small>` : ''}</h2><span class="esp"></span>
      <button class="mx-tb mx-btnf" data-a="filtros-abrir">${I.ajustes} Filtros${at.length ? ` <i>${at.length}</i>` : ''}</button>
      ${E.pid ? `<button class="mx-pill on" data-a="tirapid">Só deste anunciante ${I.x}</button>` : ''}
      <button class="mx-tb ${E.visao === 'anunciantes' ? 'on' : ''}" data-a="visao" title="${E.visao === 'anunciantes' ? 'Voltar a ver os anúncios' : 'Mostra uma linha por anunciante em vez de um card por anúncio'}">${I.grupo} ${E.visao === 'anunciantes' ? 'Ver anúncios' : 'Agrupar por anunciante'}</button>
      <div class="mx-seg3" role="group" aria-label="Tipo de mídia"><button data-midia="all" class="${E.midia === 'all' ? 'on' : ''}">${I.grade} Todos <b>${base.length}</b></button><button data-midia="IMAGE" class="${E.midia === 'IMAGE' ? 'on' : ''}">${I.imagem} Imagens <b>${nImg}</b></button><button data-midia="VIDEO" class="${E.midia === 'VIDEO' ? 'on' : ''}">${I.video} Vídeos <b>${nVid}</b></button></div>
      <label class="mx-sel ord"><span class="mx-lbl">Ordenar por</span><select data-f="ordem" ${p ? '' : 'disabled'}>${p ? [['nota', 'Maior nota (ranking)'], ['dias', 'Mais dias rodando'], ['vars', 'Mais variações'], ['pagina', 'Mais anúncios na página'], ['recente', 'Mais recentes']].map(([k, n]) => `<option value="${k}" ${E.F.ordem === k ? 'selected' : ''}>${n}</option>`).join('') : '<option>Ordem da Meta</option>'}</select>${I.chev}</label></div>
      ${at.length ? `<div class="mx-ativos"><span>Filtros ativos:</span>${at.map(([k, tx]) => `<button class="mx-fx" data-rmf="${esc(k)}" title="Tirar este filtro">${esc(tx)} ${I.x}</button>`).join('')}<button class="mx-fx limpar" data-a="limpar">Limpar tudo</button></div>` : ''}`;
    const aviso = (T.aviso ? `<div class="mx-faixa">${esc(T.aviso)}</div>` : '') +
      ((T.cortado || (!pago() && T.ads.length >= rec().anuncios_por_busca)) ? `<div class="mx-faixa">Plano grátis: até ${rec().anuncios_por_busca} anúncios por busca. Todos os filtros e recursos estão liberados. <a href="#" data-a="upsell">Aumentar o limite</a></div>` : '');
    if (!arr.length) { m.innerHTML = topo + aviso + `<div class="mx-vazio"><b>Nenhum anúncio com esses filtros</b>${at.length || E.pid || E.midia !== 'all' ? 'Veja acima o que está filtrando: tire um filtro ou limpe tudo.' : 'Nada para mostrar nesta busca.'}<br><button class="mx-btn" data-a="limpar" style="margin-top:16px">Limpar filtros e mostrar tudo</button></div>`; return; }
    if (E.visao === 'anunciantes' && p) {
      const g = new Map();
      arr.forEach((a) => { const n = T._n.get(a.id); const x = g.get(a.pid) || { pid: a.pid, nome: a.pagina, avatar: a.avatar, qtd: 0, melhor: 0, dias: 0 }; x.qtd++; x.melhor = Math.max(x.melhor, n.s); x.dias = Math.max(x.dias, n.d); g.set(a.pid, x); });
      const l = [...g.values()].sort((x, y) => y.qtd - x.qtd || y.melhor - x.melhor).slice(0, 120);
      m.innerHTML = topo + aviso + `<div class="mx-grid">${l.map((x) => `<article class="mx-ad ${x.melhor >= 70 ? 'quente' : ''}" style="cursor:pointer" data-pid="${esc(x.pid)}"><div class="mx-ad-bar"><span class="mx-b dias ${x.dias >= 21 ? 'q' : ''}">${I.cal}<b>${x.dias}</b> dias rodando</span><span class="mx-b"><b>${x.qtd}</b> anúncio${x.qtd > 1 ? 's' : ''}</span><span class="mx-b nota ${x.melhor >= 70 ? 'quente' : x.melhor >= 50 ? 'morno' : ''}">Nota <b>${x.melhor}</b></span></div>
        <div class="mx-adv"><img referrerpolicy="no-referrer" src="${esc(urlOk(x.avatar))}" alt=""><div class="nm"><b>${esc(x.nome || 'Anunciante')}</b><small>${x.qtd} anúncio(s) nesta busca</small></div></div>
        <div class="mx-pe um"><button class="mx-pri" data-pidbtn="${esc(x.pid)}">${I.detalhes} Ver os anúncios dele</button></div></article>`).join('')}</div>`;
      return;
    }
    const fatia = arr.slice(0, E.mostrar);
    m.innerHTML = topo + aviso + `<div class="mx-grid">${fatia.map((a) => cartao(a, T)).join('')}</div>` +
      (arr.length > fatia.length ? `<div style="text-align:center;margin-top:20px"><button class="mx-btn sec" data-a="mais">Mostrar mais (${arr.length - fatia.length})</button></div>` : '');
  }

  function cartao(a, T) {
    const n = T && mapas(T)._n.get(a.id), d = n ? n.d : diasDe(a), salvo = !!E.salvos[a.id], host = n ? n.h : hostDe(a.link);
    const nivel = n ? n.n : '', vars = a.vars || 1;
    const video = a.fmt === 'VIDEO' && urlOk(a.video);
    const midia = urlOk(a.thumb) ? `<div class="mx-midia" data-a="expandir" title="Clique para ver os detalhes"><img loading="lazy" referrerpolicy="no-referrer" src="${esc(a.thumb)}" alt="">${video ? `<button class="play" data-a="play" title="Tocar o vídeo aqui"><span>${I.play}</span></button>` : ''}</div>` : '<div class="mx-midia vazia" data-a="expandir">sem mídia</div>';
    const sub = [n ? n.np + (n.np === 1 ? ' anúncio na busca' : ' anúncios na busca') : '', host].filter(Boolean).join(' · ') || 'no ar desde ' + dataBR(a.ini);
    const lblDias = (d === 1 ? 'dia' : 'dias') + (a.ativo ? ' rodando' : ' no ar');
    return `<article class="mx-ad ${nivel}" data-id="${esc(a.id)}">
      <div class="mx-ad-bar"><span class="mx-b dias ${d >= 21 ? 'q' : ''}" title="No ar desde ${esc(dataBR(a.ini))}">${I.cal}<b>${d}</b> ${lblDias}</span>
        <span class="mx-b" title="Quantas variações do mesmo criativo estão no ar">${vars} ${vars === 1 ? 'variação' : 'variações'}</span>
        ${n ? `<span class="mx-b nota ${n.n}" title="Nota de escala, de 0 a 100">Nota <b>${n.s}</b></span>` : ''}</div>
      <div class="mx-adv"><img referrerpolicy="no-referrer" src="${esc(urlOk(a.avatar))}" alt=""><div class="nm"><b>${esc(a.pagina || 'Anunciante')}</b><small>${esc(sub)}${a.ativo ? '' : ' · encerrado'}</small></div>
        ${T && a.pid ? `<button class="mx-lnk" data-a="doanunciante" title="Mostrar só os anúncios deste anunciante">Ver anúncios dele</button>` : ''}</div>
      ${a.titulo ? `<p class="mx-titulo">${esc(a.titulo)}</p>` : ''}
      <p class="mx-texto" data-a="expandir">${esc(a.texto || '(sem texto)')}</p>
      ${midia}
      <div class="mx-pe"><button class="mx-pri" data-a="expandir">${I.detalhes} Ver detalhes</button><button class="mx-pri modelar" data-a="modelar">${I.magia} Modelar</button></div>
      <div class="mx-sec"><button class="mx-txt ${salvo ? 'on' : ''}" data-a="salvar">${salvo ? I.marcaC : I.marca} ${salvo ? 'Salvo' : 'Salvar'}</button><button class="mx-txt" data-a="baixar" title="Abre a imagem ou o vídeo para você baixar">${I.baixar} Baixar</button><button class="mx-txt" data-a="link" title="Abre a página de vendas do anúncio" ${urlOk(a.link) ? '' : 'disabled'}>${I.externo} Abrir link</button><button class="mx-txt" data-a="menu-card">${I.pontos} Mais</button></div>
      <div class="mx-menu-card" role="menu">
        <button data-a="ocultar">${I.olhoOff} ${E.ocultos.has(a.id) ? 'Mostrar este anúncio de novo' : 'Ocultar este anúncio'}</button>
        <button data-a="bloquear">${I.banir} Bloquear este anunciante</button>
        <button data-a="ver">${I.busca} Ver na Biblioteca da Meta</button>
        ${T && a.pid ? `<button data-a="pagina">${I.pessoa} Buscar todos os anúncios dele <small>usa 1 busca</small></button>` : ''}
      </div>
    </article>`;
  }

  function anuncioPorId(id) {
    const T = abaAtiva(); if (T && mapas(T)._m.has(id)) return [T._m.get(id), T];
    return [E.salvos[id] || null, null];
  }
  function detalhes(a, T) {
    const n = T && mapas(T)._n.get(a.id), d = n ? n.d : diasDe(a), host = n ? n.h : hostDe(a.link);
    const video = a.fmt === 'VIDEO' && urlOk(a.video);
    modal(`<div class="mx-det"><div class="mx-det-m">${urlOk(a.thumb) ? (video ? `<video src="${esc(a.video)}" poster="${esc(a.thumb)}" controls playsinline referrerpolicy="no-referrer"></video>` : `<img referrerpolicy="no-referrer" src="${esc(a.thumb)}" alt="">`) : '<div class="mx-midia vazia">sem mídia</div>'}</div>
      <div class="mx-det-i"><div class="mx-adv" style="padding:0 0 12px"><img referrerpolicy="no-referrer" src="${esc(urlOk(a.avatar))}" alt=""><div class="nm"><b>${esc(a.pagina || 'Anunciante')}</b><small>no ar desde ${dataBR(a.ini)}${a.ativo ? ' · ainda ativo' : ' · encerrado'}</small></div></div>
        <div class="mx-fatos"><div class="dias ${d >= 21 ? 'q' : ''}"><b>${d}</b><small>${a.ativo ? 'dias rodando' : 'dias no ar'}</small></div><div><b>${a.vars || 1}</b><small>variações</small></div>${n ? `<div><b>${n.s}</b><small>nota de escala</small></div><div><b>${n.np}</b><small>anúncios da página</small></div>` : ''}</div>
        ${a.titulo ? `<p class="mx-titulo" style="padding:0 0 6px">${esc(a.titulo)}</p>` : ''}<p class="mx-texto aberto" style="padding:0 0 12px;cursor:text">${esc(a.texto || '(sem texto)')}</p>
        <div class="mx-chips" style="margin-bottom:14px">${a.cta ? `<span class="mx-i">${esc(a.cta)}</span>` : ''}${host ? `<span class="mx-i">${esc(host)}</span>` : ''}${n && CLASSE[n.c] ? `<span class="mx-i">${esc(CLASSE[n.c])}</span>` : ''}${a.fmt ? `<span class="mx-i">${esc(FMT[a.fmt] || a.fmt)}</span>` : ''}${n && n.g ? '<span class="mx-i alerta">marca grande</span>' : ''}</div>
        <div class="mx-linha tres"><button class="mx-btn" data-d="modelar">${I.magia} Modelar</button><button class="mx-btn sec" data-d="copiar">${I.copiar} Copiar texto</button><button class="mx-btn sec" data-d="ver">${I.busca} Na Biblioteca</button></div></div></div>`,
      (f, fechar) => {
        f.querySelector('[data-d=modelar]').onclick = () => { fechar(); modelar(a, T); };
        f.querySelector('[data-d=copiar]').onclick = async () => { try { await navigator.clipboard.writeText(a.texto || ''); toast('Texto copiado'); } catch (er) { toast('Não consegui copiar'); } };
        f.querySelector('[data-d=ver]').onclick = () => mxMsg({ tipo: 'abrir', url: location.origin + '/ads/library/?id=' + a.id });
      }, true);
  }

  /* ───────── salvar / modelar ───────── */
  async function alternarSalvo(a, T) {
    if (E.salvos[a.id]) { delete E.salvos[a.id]; toast('Removido dos salvos'); }
    else {
      E.salvos[a.id] = Object.assign({}, a, { salvoEm: Date.now(), termo: T ? T.termo : '' }); toast('Anúncio salvo neste navegador');
      if (urlOk(a.thumb)) mxMsg({ tipo: 'imagem', url: a.thumb }).then(async (r) => { if (r && r.dataUrl && E.salvos[a.id]) { E.salvos[a.id].thumbLocal = r.dataUrl; await sset({ mx_salvos: E.salvos }); } });
    }
    await sset({ mx_salvos: E.salvos }); desenharAbas();
    if (E.tela === 'salvos') telaSalvos($('#corpo')); else desenharMain();
  }
  async function modelar(a, T, btn) {
    const n = T && mapas(T)._n.get(a.id);
    const rot = btn ? btn.innerHTML : ''; if (btn) { btn.disabled = true; btn.textContent = 'Abrindo…'; }
    const r = await api('cerebro', { acao: 'modelar', produto: '', anuncio: { texto: a.texto, titulo: a.titulo, pagina: a.pagina, link: a.link, cta: a.cta, fmt: a.fmt, dias: n ? n.d : diasDe(a), vars: a.vars } });
    if (btn && btn.isConnected) { btn.disabled = false; btn.innerHTML = rot; }
    if (!r || !r.ok) return toast((r && r.erro) || 'Não consegui montar o prompt agora. Tente de novo.');
    const copiou = await copiarTexto(r.prompt);
    mxMsg({ tipo: 'abrir', url: r.url });
    toast(r.url_cabe ? 'ChatGPT aberto com o prompt pronto' + (copiou ? ' (também copiado)' : '') : (copiou ? 'Prompt copiado: cole no ChatGPT (Ctrl+V)' : 'ChatGPT aberto. Não consegui copiar o prompt.'));
  }
  function novaPalavra() {
    modal(`<h3>Nova palavra</h3><p>Ela fica salva só neste navegador, junto das palavras prontas.</p><input type="text" id="np" placeholder="Ex.: caderno de receitas" maxlength="80"><button class="mx-btn bloco" id="np-ok" style="margin-top:12px">Salvar palavra</button>`, (f, fechar) => {
      const i = f.querySelector('#np'); i.focus();
      const ok = async () => { const v = i.value.trim(); if (!v) return; if (!E.minhas.includes(v)) E.minhas.push(v); await sset({ mx_minhas: E.minhas }); fechar(); if (E.tela === 'home') homeKw(); };
      f.querySelector('#np-ok').onclick = ok; i.onkeydown = (e) => { if (e.key === 'Enter') ok(); };
    });
  }

  /* ───────── salvos e conta ───────── */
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
  async function telaConta(c) {
    const u = E.sessao.usuario, p = E.sessao.vencida ? Object.assign({}, u.plano, { pago: false }) : u.plano,
      r = u.recursos, L = limites(), sup = urlOk(compra().suporte);
    const inicial = (u.nome || u.email || '?').trim()[0].toUpperCase();
    const dias = p.dias_restantes || 0, vit = !!p.vitalicio;
    const total = vit ? 0 : Math.max(p.tipo === 'anual' ? 365 : 30, dias);
    const pct = total ? Math.max(3, Math.min(100, Math.round((dias / total) * 100))) : 100;
    const alerta = p.pago && !vit && dias <= 7;
    const venc = p.pago && !vit && p.expira ? new Date(p.expira.replace(' ', 'T')).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' }) : '';
    const nomePlano = p.pago ? (vit ? 'PRO vitalício' : 'PRO ' + (p.tipo === 'anual' ? 'Anual' : p.tipo === 'mensal' ? 'Mensal' : '')) : 'Plano grátis';
    const usadas = u.buscas_hoje, totB = r.buscas_dia, restB = Math.max(0, totB - usadas), usoPct = Math.min(100, Math.round((usadas / Math.max(1, totB)) * 100));
    const nSalvos = Object.keys(E.salvos).length;
    const bloco = p.pago
      ? (vit ? '<div class="mx-cc-big"><b>∞</b><span>acesso vitalício, sem vencimento</span></div>'
        : `<div class="mx-cc-big"><b>${dias}</b><span>${dias === 1 ? 'dia restante' : 'dias restantes'} de PRO</span></div>
           <div class="mx-barra${alerta ? ' al' : ''}"><i style="width:${pct}%"></i></div><div class="mx-cc-leg"><span>hoje</span><span>vence em ${esc(venc)}</span></div>`)
      : `<div class="mx-cc-big"><b>${restB}</b><span>${restB === 1 ? 'busca restante hoje' : 'buscas restantes hoje'}</span></div>
         <div class="mx-barra"><i style="width:${100 - usoPct}%"></i></div><div class="mx-cc-leg"><span>${usadas} de ${totB} usadas hoje</span><span>volta amanhã</span></div>`;
    c.innerHTML = `<div class="mx-conta">
      <header class="mx-cc-id"><div class="av">${esc(inicial)}</div><div class="quem"><b>${esc(u.nome || 'Minha conta')}</b><span>${esc(u.email)}</span></div><button class="mx-btn sec" data-a="sair">Sair da conta</button></header>
      <div class="mx-cc-cols"><div class="mx-cc-col">
        <section class="mx-cc-plano ${p.pago ? 'pro' : ''} ${alerta ? 'alerta' : ''}">
          <div class="cab"><span class="mx-selo2">${esc(nomePlano)}</span></div>${bloco}
          ${alerta ? `<div class="mx-aviso">Seu PRO termina ${dias <= 1 ? 'hoje ou amanhã' : 'em ' + dias + ' dias'}. Renove antes para não perder ${num(L.pago.anuncios)} anúncios por busca e ${num(L.pago.buscas)} buscas por dia. Os dias novos somam aos que sobraram.</div>` : ''}
          ${vit ? '' : `<button class="mx-btn mx-grd" data-a="upsell">${p.pago ? 'Renovar meu plano' : 'Virar PRO'}</button><button class="mx-btn sec bloco" data-a="atualizar" style="margin-top:10px">Já paguei: atualizar meu plano</button>`}
        </section>
        <section class="mx-cc-card"><h4>O que seu plano inclui</h4>
          <ul class="mx-cc-lista"><li><span>Buscas por dia</span><b>${num(totB)}</b></li><li><span>Anúncios por busca</span><b>${num(r.anuncios_por_busca)}</b></li><li><span>Nota de escala, filtros, salvar e modelar</span><b class="ok">incluídos</b></li></ul>
          ${p.pago ? '' : `<p class="mx-cc-dica">No PRO: ${num(L.pago.buscas)} buscas por dia e ${num(L.pago.anuncios)} anúncios por busca.</p>`}
        </section>
        <section class="mx-cc-card"><h4>Anúncios salvos</h4><p class="mx-sub" style="margin:0 0 12px">${nSalvos} ${nSalvos === 1 ? 'anúncio salvo' : 'anúncios salvos'}, guardados só neste navegador. Faça backup de vez em quando.</p><button class="mx-btn sec" data-tela="salvos">Abrir meus salvos</button></section>
      </div><div class="mx-cc-col">
        <section class="mx-cc-card"><h4>Dispositivos conectados</h4><div id="devs" class="mx-sub">Carregando…</div></section>
        <section class="mx-cc-card"><h4>Alterar senha</h4><input type="password" id="sa" placeholder="Senha atual" autocomplete="current-password"><input type="password" id="sn" placeholder="Nova senha (mínimo 8 caracteres)" autocomplete="new-password">
          <div class="mx-msg" id="sm"></div><button class="mx-btn sec" id="sb">Salvar nova senha</button></section>
        ${sup ? `<section class="mx-cc-card"><h4>Precisa de ajuda?</h4><p class="mx-sub" style="margin:0 0 12px">Fale com o suporte pelo WhatsApp.</p><a class="mx-btn sec" href="${esc(sup)}" target="_blank" rel="noopener">${I.suporte} Falar com o suporte</a></section>` : ''}
      </div></div></div>`;
    c.querySelector('#sb').onclick = async (e) => {
      const m = c.querySelector('#sm'), b = e.target, sa = c.querySelector('#sa').value, sn = c.querySelector('#sn').value;
      if (!sa || sn.length < 8) { m.textContent = 'Preencha a senha atual e uma nova senha com 8 caracteres ou mais.'; m.className = 'mx-msg erro'; return; }
      b.disabled = true; const x = await api('auth', { acao: 'alterar_senha', senha_atual: sa, senha_nova: sn }); b.disabled = false;
      m.textContent = x.ok ? 'Senha alterada com sucesso.' : (x.erro || 'Não foi possível alterar.'); m.className = 'mx-msg ' + (x.ok ? 'ok' : 'erro');
      if (x.ok) { c.querySelector('#sa').value = ''; c.querySelector('#sn').value = ''; }
    };
    const d = await api('auth', { acao: 'dispositivos' });
    const box = c.querySelector('#devs'); if (!box) return;
    const quando = (s) => { try { return new Date(String(s).replace(' ', 'T')).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return s; } };
    box.innerHTML = d.ok ? `<div class="mx-devs">${d.dispositivos.map((x) => `<div class="mx-dev ${x.atual ? 'atual' : ''}"><span class="ic">${/android|iphone|ipad|mobile/i.test(x.nome) ? I.celular : I.monitor}</span><div><b>${esc(x.nome)}</b><small>último acesso ${esc(quando(x.ultimo_acesso))}</small></div>${x.atual ? '<em>este aparelho</em>' : ''}</div>`).join('')}</div><small class="mx-sub">Sua conta funciona em até ${d.maximo} dispositivos. Trocar de aparelho é liberado 1 vez a cada 7 dias.</small>` : esc(d.erro || 'Não consegui carregar.');
  }


  /* ───────── Indique e ganhe ───────── */
  const brl = (c) => 'R$ ' + ((c || 0) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const quandoCurto = (s) => { try { return new Date(String(s).replace(' ', 'T')).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }); } catch (e) { return ''; } };
  const ST_COM = { ativa: ['Confirmada', 'ok'], retida: ['Em análise', 'av'], cancelada: ['Cancelada', 'er'] };
  const ST_SAQ = { pendente: ['Em análise', 'av'], pago: ['Pago', 'ok'], recusado: ['Recusado', 'er'] };
  const TIPOS_PIX = [['cpf', 'CPF'], ['cnpj', 'CNPJ'], ['email', 'Email'], ['telefone', 'Telefone'], ['aleatoria', 'Chave aleatória']];
  const msgsIndique = (l) => [
    ['Curta', `Estou usando o Minera Easy para achar oferta escalando na Biblioteca de Anúncios da Meta. Testa grátis: ${l}`],
    ['Completa', `Quer achar oferta escalando sem perder horas na Biblioteca de Anúncios? O Minera Easy mostra a nota de escala, há quantos dias o anúncio roda e as variações de cada um. Dá para testar grátis, o cadastro leva 1 minuto: ${l}`],
    ['Direta', `A ferramenta que eu uso para minerar oferta: ${l}  (cadastro grátis, leva 1 minuto)`],
  ];
  let indTab = 'atividade', indMsg = 0;
  async function telaIndique(c) {
    c.innerHTML = '<div class="mx-conta mx-ind"><div class="mx-ind-carrega"><i></i><i></i><i></i></div></div>';
    const r = await api('afiliado', { acao: 'resumo' });
    if (E.tela !== 'indique') return;
    if (!r || !r.ok) {
      c.innerHTML = `<div class="mx-conta mx-ind"><section class="mx-cc-card"><h4>Indique e ganhe</h4><p class="mx-sub" style="margin:0 0 12px">${esc((r && r.erro) || 'Não consegui carregar agora.')}</p><button class="mx-btn sec" data-a="indique-recarregar">Tentar de novo</button></section></div>`;
      return;
    }
    desenharIndique(c, r.afiliado);
  }
  function graficoGanhos(serie) {
    const max = Math.max(...serie, 1), w = 600, h = 120, g = 4, bw = (w - g * (serie.length - 1)) / serie.length;
    const hoje = new Date();
    const barras = serie.map((v, k) => {
      const alt = v > 0 ? Math.max(6, Math.round((v / max) * (h - 8))) : 3;
      const d = new Date(hoje.getTime() - (serie.length - 1 - k) * 86400000);
      return `<rect x="${(k * (bw + g)).toFixed(1)}" y="${h - alt}" width="${bw.toFixed(1)}" height="${alt}" rx="3" class="${v > 0 ? 'on' : ''}"><title>${d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}: ${brl(v)}</title></rect>`;
    }).join('');
    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" class="mx-ind-graf" role="img" aria-label="Ganhos por dia nos últimos 30 dias">${barras}</svg>`;
  }
  function desenharIndique(c, A) {
    const pct = String(A.pct).replace('.', ',');
    const falta = Math.max(0, A.minimo_cent - A.saldo_cent);
    const prog = Math.max(0, Math.min(100, Math.round((Math.max(0, A.saldo_cent) / A.minimo_cent) * 100)));
    const conv = (a, b) => (b > 0 ? Math.round((a / b) * 100) + '%' : '—');
    const total30 = A.serie.reduce((a, b) => a + b, 0);
    const zap = 'https://wa.me/?text=' + encodeURIComponent(msgsIndique(A.link)[0][1]);
    const tg = 'https://t.me/share/url?url=' + encodeURIComponent(A.link) + '&text=' + encodeURIComponent('Ferramenta para minerar oferta escalando na Biblioteca de Anúncios');
    const podeSacar = A.pode_sacar && !A.bloqueado;
    let acaoSaque;
    if (A.bloqueado) acaoSaque = '<p class="mx-ind-nota">Saques indisponíveis para esta conta. Fale com o suporte.</p>';
    else if (A.saque_aberto) acaoSaque = `<div class="mx-ind-aviso"><b>Saque de ${brl(A.pendente_cent)} em análise.</b> O pagamento é feito por Pix e você recebe um email quando sair.</div>`;
    else if (podeSacar) acaoSaque = `<button class="mx-btn mx-ind-sacar" data-a="ind-sacar">${I.baixar} Sacar ${brl(A.saldo_cent)}</button>`;
    else acaoSaque = `<p class="mx-ind-nota">Faltam <b>${brl(falta)}</b> para liberar o saque (mínimo ${brl(A.minimo_cent)}).</p>`;
    const eventos = [
      ...A.comissoes.map((x) => ({ t: x.data, tipo: 'com', txt: 'Comissão · ' + x.quem, val: '+ ' + brl(x.valor_cent), st: ST_COM[x.status] || [x.status, ''] })),
      ...A.saques.map((x) => ({ t: x.data, tipo: 'saq', txt: 'Saque por Pix', val: '− ' + brl(x.valor_cent), st: ST_SAQ[x.status] || [x.status, ''] })),
    ].sort((a, b) => String(b.t).localeCompare(String(a.t))).slice(0, 12);
    const aba = {
      atividade: eventos.length ? `<ul class="mx-ind-lista">${eventos.map((x) => `<li><span class="ic ${x.tipo}">${x.tipo === 'com' ? I.mais : I.baixar}</span><div class="tx"><b>${esc(x.txt)}</b><small>${esc(quandoCurto(x.t))}</small></div><strong class="${x.tipo}">${x.val}</strong><em class="${esc(String(x.st[1]))}">${esc(String(x.st[0]))}</em></li>`).join('')}</ul>`
        : `<div class="mx-ind-vazio"><b>Sua primeira comissão aparece aqui.</b><ol><li>Copie seu link e divulgue.</li><li>A pessoa cria a conta grátis pelo link.</li><li>Quando ela assinar o PRO pelo Pix da extensão, você ganha ${pct}%.</li></ol></div>`,
      indicados: A.lista_indicados.length ? `<ul class="mx-ind-lista">${A.lista_indicados.map((x) => `<li><span class="ic pes">${I.pessoa}</span><div class="tx"><b>${esc(x.quem)}</b><small>cadastrou em ${esc(quandoCurto(x.data))}</small></div><em class="${x.assinou ? 'ok' : ''}">${x.assinou ? 'Assinou PRO' : 'Conta grátis'}</em></li>`).join('')}</ul>`
        : '<div class="mx-ind-vazio"><b>Ninguém se cadastrou pelo seu link ainda.</b><p>Compartilhe o link acima. Quem criar conta por ele aparece aqui.</p></div>',
      mensagens: `<div class="mx-ind-msgs"><div class="abas">${msgsIndique(A.link).map((m, k) => `<button class="${k === indMsg ? 'on' : ''}" data-ind-msg="${k}">${m[0]}</button>`).join('')}</div>
        <textarea readonly id="ind-msg-tx" rows="4">${esc(msgsIndique(A.link)[indMsg][1])}</textarea>
        <div class="acoes"><button class="mx-btn sec" data-a="ind-copiar-msg">${I.copiar} Copiar mensagem</button><a class="mx-btn sec" href="${esc('https://wa.me/?text=' + encodeURIComponent(msgsIndique(A.link)[indMsg][1]))}" target="_blank" rel="noopener">${I.t_wa} Enviar no WhatsApp</a></div></div>`,
    };
    c.innerHTML = `<div class="mx-conta mx-ind">
      <header class="mx-ind-topo"><div><h2>Indique e ganhe</h2><p>Compartilhe o Minera Easy e receba comissão de cada assinatura que vier do seu link.</p></div><div class="mx-ind-pct"><b>${pct}%</b><span>de comissão<br>por assinatura</span></div></header>

      <div class="mx-ind-l1">
        <section class="mx-ind-saldo">
          <span class="rot">Saldo disponível</span>
          <div class="val">${brl(Math.max(0, A.saldo_cent))}</div>
          <div class="mx-barra"><i style="width:${prog}%"></i></div>
          <div class="leg"><span>${podeSacar || A.saque_aberto ? 'Saque liberado' : prog + '% do mínimo'}</span><span>${brl(A.minimo_cent)}</span></div>
          ${acaoSaque}
          <div class="mini"><span>Em análise <b>${brl(A.retido_cent + A.pendente_cent)}</b></span><span>Já sacado <b>${brl(A.pago_cent)}</b></span></div>
        </section>
        <section class="mx-ind-link">
          <span class="rot">Seu link de indicação</span>
          <div class="caixa"><input type="text" id="ind-link" value="${esc(A.link)}" readonly aria-label="Seu link de indicação"><button class="mx-btn" data-a="ind-copiar">${I.copiar} Copiar</button></div>
          <div class="botoes"><a class="mx-btn sec" href="${esc(zap)}" target="_blank" rel="noopener">${I.t_wa} WhatsApp</a><a class="mx-btn sec" href="${esc(tg)}" target="_blank" rel="noopener">${I.externo} Telegram</a><button class="mx-btn sec" data-a="ind-qr">${I.grade} QR Code</button></div>
          <p class="dica">Quem abrir o link e criar conta fica ligado a você por 60 dias.</p>
        </section>
      </div>

      <div class="mx-ind-kpis">
        <div><span>Ganho neste mês</span><b>${brl(A.mes_cent)}</b></div>
        <div><span>Ganho total</span><b>${brl(A.ganho_cent)}</b></div>
        <div><span>Cliques</span><b>${A.cliques}</b></div>
        <div><span>Cadastros</span><b>${A.indicados}</b><i>${conv(A.indicados, A.cliques)} dos cliques</i></div>
        <div><span>Assinaturas</span><b>${A.vendas}</b><i>${conv(A.vendas, A.indicados)} dos cadastros</i></div>
      </div>

      <div class="mx-ind-l2">
        <section class="mx-cc-card"><div class="cab"><h4>Ganhos nos últimos 30 dias</h4><strong>${brl(total30)}</strong></div>${total30 > 0 ? graficoGanhos(A.serie) : '<div class="mx-ind-vazio-g">Seus ganhos aparecem aqui em barras, um dia por vez.</div>'}</section>
        <section class="mx-cc-card"><h4>Seu funil</h4><div class="mx-ind-funil">
          ${[['Cliques no link', A.cliques, A.cliques], ['Criaram conta', A.indicados, A.cliques], ['Assinaram o PRO', A.vendas, A.cliques]].map((f) => `<div><span>${f[0]}</span><b>${f[1]}</b><i style="width:${f[2] > 0 ? Math.max(3, Math.round((f[1] / f[2]) * 100)) : 3}%"></i></div>`).join('')}</div></section>
      </div>

      <section class="mx-cc-card mx-ind-tabs">
        <div class="abas" role="tablist">${[['atividade', 'Atividade'], ['indicados', 'Indicados (' + A.indicados + ')'], ['mensagens', 'Mensagens prontas']].map((t) => `<button role="tab" class="${indTab === t[0] ? 'on' : ''}" data-ind-tab="${t[0]}">${t[1]}</button>`).join('')}</div>
        <div class="corpo">${aba[indTab]}</div>
      </section>
    </div>`;
    c._ind = A;
  }
  function modalSaque(A) {
    const up = A.ultimo_pix || {};
    modal(`<h3>Sacar ${brl(A.saldo_cent)}</h3><p>Você recebe por Pix, pago manualmente em até alguns dias úteis. Confirme os dados da chave.</p>
      <form class="mx-ind-form" id="f-saque" autocomplete="off">
        <label>Tipo da chave Pix<select id="sx-tipo">${TIPOS_PIX.map((t) => `<option value="${t[0]}" ${up.pix_tipo === t[0] ? 'selected' : ''}>${t[1]}</option>`).join('')}</select></label>
        <label>Chave Pix<input type="text" id="sx-chave" value="${esc(up.pix_chave || '')}" maxlength="140" spellcheck="false"></label>
        <label>Nome completo do titular<input type="text" id="sx-nome" value="${esc(up.pix_nome || '')}" maxlength="120"></label>
        <label>Sua senha do Minera Easy (confirmação)<input type="password" id="sx-senha" autocomplete="current-password"></label>
        <div class="mx-msg" id="sx-msg"></div>
        <button class="mx-btn mx-ind-sacar" type="submit">Confirmar saque de ${brl(A.saldo_cent)}</button>
        <button class="mx-btn sec" type="button" data-fechar-modal style="margin-top:8px;width:100%">Cancelar</button>
      </form>`, (f, fechar) => {
      const form = f.querySelector('#f-saque'); f.querySelector('[data-fechar-modal]').onclick = fechar;
      form.onsubmit = async (e) => {
        e.preventDefault();
        const btn = form.querySelector('button[type=submit]'), m = form.querySelector('#sx-msg');
        const dados = { acao: 'sacar', pix_tipo: form.querySelector('#sx-tipo').value, pix_chave: form.querySelector('#sx-chave').value, pix_nome: form.querySelector('#sx-nome').value, senha: form.querySelector('#sx-senha').value };
        if (!dados.pix_chave.trim() || !dados.pix_nome.trim() || !dados.senha) { m.textContent = 'Preencha a chave Pix, o nome do titular e a sua senha.'; m.className = 'mx-msg erro'; return; }
        btn.disabled = true; m.textContent = ''; m.className = 'mx-msg';
        const x = await api('afiliado', dados);
        if (x && x.ok) { fechar(); toast('Pedido de saque enviado!'); if (E.tela === 'indique') desenharIndique($('#corpo'), x.afiliado); }
        else { btn.disabled = false; m.textContent = (x && x.erro) || 'Não foi possível pedir o saque agora.'; m.className = 'mx-msg erro'; }
      };
    });
  }
  function modalQr(A) {
    modal(`<h3>QR Code do seu link</h3><p>Mostre na tela do celular ou salve a imagem de tela para divulgar.</p><div class="mx-ind-qr">${qrSvg(A.link)}</div><button class="mx-btn sec" data-fechar-modal style="width:100%;margin-top:14px">Fechar</button>`, (f, fechar) => { f.querySelector('[data-fechar-modal]').onclick = fechar; });
  }

  /* ───────── abrir / fechar o app ───────── */
  function abrirApp(sim) {
    E.aberto = sim; estiloHost(); fecharPops();
    try { sessionStorage.setItem('mx_fechado', sim ? '0' : '1'); } catch (e) { /* ok */ }
    if (sim) { render(); atualizarPlano(); }
  }
  chrome.runtime.onMessage.addListener((m) => { if (m && m.tipo === 'abrirApp') abrirApp(true); });
  $('#lanc').onclick = () => abrirApp(true);
  $('#fechar').onclick = () => abrirApp(false);
  $('#marca').onclick = () => { if (E.sessao) { E.tela = 'home'; render(); } };
  $('#tick-x').onclick = () => { E.tickFechado = true; sset({ mx_tick: Date.now() }); tick(); };
  $('#go').onclick = () => iniciarBusca();
  $('#q').onkeydown = (e) => { if (e.key === 'Enter') iniciarBusca(); };
  $('#q').onfocus = () => { if (!E.pop && E.sessao && E.tela === 'busca') abrirPop('kw'); };
  $('#cta').onclick = () => upsell();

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
    const itab = t.closest('[data-ind-tab]'); if (itab) { indTab = itab.dataset.indTab; const A = $('#corpo')._ind; if (A) desenharIndique($('#corpo'), A); return; }
    const imsg = t.closest('[data-ind-msg]'); if (imsg) { indMsg = +imsg.dataset.indMsg; indTab = 'mensagens'; const A = $('#corpo')._ind; if (A) desenharIndique($('#corpo'), A); return; }
    const tela = t.closest('[data-tela]'); if (tela) { E.tela = tela.dataset.tela; fecharPops(); render(); return; }
    const tl = t.closest('[data-bloq]'); if (tl) { const k = tl.dataset.bloq; E.D.bloq[k] = !E.D.bloq[k]; tl.outerHTML = tile([...TILES, ...TILES2].find((x) => x[0] === k)); marcarPend(); return; }
    const md = t.closest('[data-midia]'); if (md) { E.midia = md.dataset.midia; E.mostrar = 48; return desenharMain(); }
    const pf = t.closest('[data-pid-f]'); if (pf) { E.pid = E.pid === pf.dataset.pidF ? '' : pf.dataset.pidF; E.visao = 'anuncios'; desenharCorpo(); return; }
    const st = t.closest('[data-step]');
    if (st) { const k = st.dataset.step, d = Number(st.dataset.d); let v = E.D[k] === '' ? null : Number(E.D[k]); if (v === null && d < 0) v = null; else v = Math.max(0, (v === null ? (k === 'anMin' || k === 'varMin' ? 1 : 0) : v) + d); E.D[k] = v === null ? '' : String(v); st.parentElement.querySelector('input').value = E.D[k]; marcarPend(); return; }
    const pm = t.closest('[data-p]'); if (pm && !t.closest('.mx-modal')) return assinar(pm.dataset.p);

    const ac = t.closest('[data-a]'); if (!ac) return;
    const a = ac.dataset.a;
    const card = t.closest('.mx-ad'); const [ad, T] = card && card.dataset.id ? anuncioPorId(card.dataset.id) : [null, null];
    switch (a) {
      case 'upsell': e.preventDefault(); return upsell();
      case 'ind-copiar': { const inp = $('#ind-link'); if (inp) { inp.select(); toast(await copiarTexto(inp.value) ? 'Link copiado! Cole onde quiser divulgar' : 'Não consegui copiar. Selecione e copie o link.'); } return; }
      case 'indique-recarregar': return telaIndique($('#corpo'));
      case 'ind-sacar': { const A = $('#corpo')._ind; if (A) modalSaque(A); return; }
      case 'ind-qr': { const A = $('#corpo')._ind; if (A) modalQr(A); return; }
      case 'ind-copiar-msg': { const tx = $('#ind-msg-tx'); if (tx) toast(await copiarTexto(tx.value) ? 'Mensagem copiada!' : 'Não consegui copiar. Selecione e copie o texto.'); return; }
      case 'parar': E.parar = true; return;
      case 'novakw': return novaPalavra();
      case 'atualizar': fecharPops(); return atualizarPlano(true);
      case 'sair': await mxMsg({ tipo: 'sair' }); E.sessao = null; fecharPops(); return render();
      case 'limpar': return limparFiltros();
      case 'aplicar': return aplicarFiltros();
      case 'filtros-abrir': { E.fAberto = !E.fAberto; const lay = sh.querySelector('.mx-layout'); if (lay) lay.classList.toggle('f-aberto', E.fAberto); return; }
      case 'menu-card': { const c = ac.closest('.mx-ad'); const abre = c && !c.classList.contains('menu'); sh.querySelectorAll('.mx-ad.menu').forEach((x) => x.classList.remove('menu')); if (abre) c.classList.add('menu'); return; }
      case 'verocultos': E.F.verOcultos = !E.F.verOcultos; sset({ mx_filtros: E.F }); redesenharLado(); return desenharMain();
      case 'desbloquear': E.bloqueados = {}; sset({ mx_bloq: {} }); redesenharLado(); return desenharMain();
      case 'maisbloq': E.maisBloq = !E.maisBloq; return desenharCorpo();
      case 'anunciantes': E.anunAberto = !E.anunAberto; return desenharCorpo();
      case 'visao': E.visao = E.visao === 'anunciantes' ? 'anuncios' : 'anunciantes'; return desenharMain();
      case 'tirapid': E.pid = ''; return desenharCorpo();
      case 'mais': E.mostrar += 48; return desenharMain();
      case 'exportar': { const u = E.sessao.usuario; const dados = { _mx: { app: 'minera-easy', versao: 1, conta: u.email, exportado_em: new Date().toISOString() }, anuncios: Object.values(E.salvos) };
        const l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([JSON.stringify(dados)], { type: 'application/json' })); l.download = 'minera-easy-backup-' + new Date().toISOString().slice(0, 10) + '.json'; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 4000); return; }
      case 'importar': return sh.querySelector('#arq').click();
    }
    if (!ad) return;
    switch (a) {
      case 'expandir': return detalhes(ad, T);
      case 'ver': return mxMsg({ tipo: 'abrir', url: location.origin + '/ads/library/?id=' + ad.id });
      case 'link': return urlOk(ad.link) && mxMsg({ tipo: 'abrir', url: ad.link });
      case 'baixar': return mxMsg({ tipo: 'abrir', url: urlOk(ad.video) || urlOk(ad.thumb) || (location.origin + '/ads/library/?id=' + ad.id) });
      case 'copiar': try { await navigator.clipboard.writeText(ad.texto || ''); toast('Texto copiado'); } catch (er) { toast('Não consegui copiar'); } return;
      case 'salvar': return alternarSalvo(ad, T);
      case 'modelar': return modelar(ad, T, ac);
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
      <p class="mx-bloq-sub">Saiu uma versão nova do Minera Easy e a sua ficou para trás. Leva cerca de 1 minuto.</p>
      <div class="mx-bloq-v"><span>Sua versão <b>${esc(A.atual)}</b></span>${ICO.seta}<span class="nova">Nova versão <b>${esc(A.nova)}</b></span></div>
      ${A.novidades.length ? `<ul class="mx-bloq-nov">${A.novidades.map((n) => `<li>${ICO.ok}<span>${esc(n)}</span></li>`).join('')}</ul>` : ''}
      <button class="mx-of-cta" data-bq="baixar">${ICO.baixar}<span>Baixar versão ${esc(A.nova)}</span></button>
      <ol class="mx-bloq-passos">
        <li>Descompacte o arquivo que você baixou.</li>
        <li>Copie tudo para a mesma pasta onde o Minera Easy já está, substituindo os arquivos antigos.</li>
        <li>Abra a tela de extensões do Chrome e clique no botão de recarregar do Minera Easy. <button class="mx-link" data-bq="ext">Abrir extensões</button></li>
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
    el.innerHTML = `<span>Nova versão <b>${esc(r.atual)}</b> do Minera Easy disponível.</span><button class="mx-cta" data-nv="baixar">Baixar</button><button class="mx-ib" data-nv="x" title="Dispensar" aria-label="Dispensar aviso">${I.x}</button>`;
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
    if (!r || !r.ok) return; // sem rede: segue (as outras chamadas já ficam barradas pelo servidor)
    if (r.obrigatoria) { bloquear(r); return; }
    if (E.atualizar) liberarBloqueio();
    sdel('mx_atualizar');
    if (r.disponivel) avisoVersaoNova(r);
  }

  /* ───────── sessão e início ───────── */
  async function carregarSessao() { const s = await mxMsg({ tipo: 'sessao' }); E.sessao = s && s.token ? s : null; }
  window.addEventListener('focus', () => { if (E.sessao) atualizarPlano(); });
  chrome.storage.onChanged.addListener((ch) => {
    if (ch.mx_sessao) carregarSessao().then(() => E.aberto && render());
    if (ch.mx_atualizar && ch.mx_atualizar.newValue) bloquear(ch.mx_atualizar.newValue); // o servidor recusou uma chamada: versão antiga
  });

  (async () => {
    checarVersao();
    await carregarSessao();
    E.salvos = (await sget('mx_salvos')) || {};
    E.produto = (await sget('mx_produto')) || '';
    E.minhas = (await sget('mx_minhas')) || [];
    E.tickFechado = Date.now() - ((await sget('mx_tick')) || 0) < 24 * 3600 * 1000;
    E.form = Object.assign(E.form, (await sget('mx_form')) || {});
    const f = await sget('mx_filtros'); if (f) E.F = Object.assign(F0(), f, { bloq: Object.assign(F0().bloq, f.bloq || {}) });
    E.D = clonar(E.F);
    E.ocultos = new Set((await sget('mx_ocultos')) || []);
    E.bloqueados = (await sget('mx_bloq')) || {};
    E.abas = (await sget('mx_abas')) || [];
    E.abas.forEach((t) => { if (t.estado === 'coletando') t.estado = t.ads.length ? 'ok' : 'vazio'; });
    const ativa = await sget('mx_busca_ativa');
    if (ativa) await sdel('mx_busca_ativa');
    const T = ativa && Date.now() - ativa.ts < 15 * 60 * 1000 ? E.abas.find((x) => x.id === ativa.busca_id) : null;
    if (T && E.sessao) { T.estado = 'coletando'; E.aberto = true; estiloHost(); render(); coletar(T); atualizarPlano(); return; }
    if (E.abas.length) { E.ativa = E.abas[E.abas.length - 1].id; E.tela = 'busca'; }
    render();
    if (E.sessao) { carregarPalavras().then(() => E.tela === 'home' && homeKw()); atualizarPlano(); }
  })();
})();
