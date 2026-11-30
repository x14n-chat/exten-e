/* MINERA EASY — telas de cadastro/login (usadas no painel da Biblioteca e no popup). */
var mxMsg = (m) => new Promise((res) => { try { chrome.runtime.sendMessage(m, (r) => res(chrome.runtime.lastError ? null : r)); } catch (e) { res(null); } });
var mxApi = (rota, corpo) => mxMsg({ tipo: 'api', rota, corpo }).then((r) => r || { ok: false, erro: 'Não consegui falar com a extensão. Recarregue a página.' });
var mxEsc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ícones (traço fino, 24x24) */
var MXI = {
  mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 8 8 5.5L20 8"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><rect x="4.5" y="10.5" width="15" height="10" rx="3"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>',
  user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c.8-3.6 3.6-5.4 7-5.4s6.2 1.8 7 5.4"/></svg>',
  maisUser: '<svg viewBox="0 0 24 24"><circle cx="10" cy="8.5" r="3.6"/><path d="M3.5 20c.7-3.5 3.3-5.4 6.5-5.4"/><path d="M18 14v6M15 17h6"/></svg>',
  olho: '<svg viewBox="0 0 24 24"><path d="M2 12c1-2 5-6 10-6s9 4 10 6c-1 2-5 6-10 6S3 14 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  olhoOff: '<svg viewBox="0 0 24 24"><path d="M3 3l18 18"/><path d="M6.5 6.8C4.2 8.2 2.6 10.4 2 12c1 2 5 6 10 6 1.4 0 2.7-.3 3.9-.8M10.6 6.1A10.9 10.9 0 0 1 12 6c5 0 9 4 10 6a13 13 0 0 1-3 3.8"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>',
  seta: '<svg viewBox="0 0 24 24"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>',
  volta: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  chave: '<svg viewBox="0 0 24 24"><circle cx="8" cy="15" r="4"/><path d="m11 12 8-8M16 7l3 3M14 9l2 2"/></svg>',
  tela: '<svg viewBox="0 0 24 24"><rect x="3" y="4.5" width="18" height="12" rx="2.5"/><path d="M8 20h8M12 16.5V20"/></svg>',
  ok: '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
};

var MXAuth = {
  /* container: elemento onde desenhar | aoLogar(sessao): chamado quando entrar */
  montar(el, aoLogar) {
    let email = '', senha = '';
    /* desenha uma tela; ligações comuns: Enter envia, olho mostra/esconde a senha, foco no primeiro campo vazio */
    const tela = (html, foco) => {
      el.innerHTML = '<div class="mx-auth">' + html + '</div>';
      const raiz = el.firstChild;
      raiz.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
        const p = raiz.querySelector('.mx-prim'); if (p && !p.disabled) { e.preventDefault(); p.click(); }
      });
      raiz.querySelectorAll('.mx-eye').forEach((b) => b.addEventListener('click', () => {
        const i = b.parentNode.querySelector('input'), ver = i.type === 'password';
        i.type = ver ? 'text' : 'password'; b.innerHTML = ver ? MXI.olhoOff : MXI.olho; b.setAttribute('aria-label', ver ? 'Esconder a senha' : 'Mostrar a senha'); i.focus();
      }));
      const ins = [...raiz.querySelectorAll('input')];
      const alvo = (foco && raiz.querySelector(foco)) || ins.find((i) => !i.value) || ins[0];
      if (alvo) setTimeout(() => { try { alvo.focus({ preventScroll: true }); } catch (e) { /* ok */ } }, 60);
      return raiz;
    };
    const campo = (rot, id, tipo, ico, extra = {}) => `
      <label class="mx-f"><span>${rot}${extra.dir || ''}</span>
        <div class="mx-in">${MXI[ico]}<input id="${id}" type="${tipo}" ${extra.attrs || ''} value="${extra.valor ? mxEsc(extra.valor) : ''}" placeholder="${mxEsc(extra.ph || '')}">${tipo === 'password' ? `<button type="button" class="mx-eye" aria-label="Mostrar a senha">${MXI.olho}</button>` : ''}</div>
      </label>`;
    const msg = (t, ok) => { const m = el.querySelector('.mx-msg'); if (m) { m.textContent = t || ''; m.className = 'mx-msg ' + (t ? (ok ? 'ok' : 'erro') : ''); } };
    const ocupado = (b, on, txt) => { if (!b) return; b.disabled = on; if (txt) b.dataset.t = b.dataset.t || b.textContent; b.textContent = on ? (txt || '...') : (b.dataset.t || b.textContent); };
    const voltaBtn = (id) => `<button type="button" class="mx-lg-volta" id="${id}">${MXI.volta}Voltar</button>`;

    const entrar = async (btn, substituirId) => {
      ocupado(btn, true, 'Entrando…');
      const r = await mxApi('auth', { acao: 'entrar', email, senha, substituir_id: substituirId });
      ocupado(btn, false);
      if (r.ok) return aoLogar && aoLogar(r);
      if (r.precisa_verificar) return verificar(r.erro);
      if (r.limite_dispositivos) return limite(r);
      msg(r.erro || 'Não foi possível entrar.');
    };

    function login(aviso) {
      tela(`
        <h3>Entrar na sua conta</h3>
        <p class="mx-sub">Comprou o PRO? Entre com o email da compra e a senha que chegou por email.</p>
        ${campo('Email', 'a-email', 'email', 'mail', { valor: email, ph: 'voce@email.com', attrs: 'autocomplete="username"' })}
        ${campo('Senha', 'a-senha', 'password', 'lock', { ph: 'Sua senha', attrs: 'autocomplete="current-password"', dir: '<a href="#" id="a-rec">Esqueci a senha</a>' })}
        <div class="mx-msg"></div>
        <button class="mx-btn mx-prim" id="a-entrar">Entrar</button>
        <div class="mx-ou"><span>Novo por aqui?</span></div>
        <button type="button" class="mx-criar" id="a-reg">
          <span class="ic">${MXI.maisUser}</span>
          <span class="tx"><b>Criar conta grátis</b><small>Todos os recursos, sem cartão</small></span>
          <span class="seta">${MXI.seta}</span>
        </button>`, email ? '#a-senha' : '#a-email');
      if (aviso) msg(aviso, true);
      const go = () => { email = el.querySelector('#a-email').value.trim().toLowerCase(); senha = el.querySelector('#a-senha').value; if (!email || !senha) return msg('Preencha email e senha.'); entrar(el.querySelector('#a-entrar')); };
      el.querySelector('#a-entrar').onclick = go;
      el.querySelector('#a-reg').onclick = () => { email = el.querySelector('#a-email').value.trim().toLowerCase(); registrar(); };
      el.querySelector('#a-rec').onclick = (e) => { e.preventDefault(); email = el.querySelector('#a-email').value.trim().toLowerCase(); recuperar(); };
    }

    function registrar() {
      tela(`
        ${voltaBtn('r-volta')}
        <h3>Criar conta grátis</h3>
        <p class="mx-sub">Todos os recursos liberados, com limite de buscas por dia. Sem cartão de crédito.</p>
        ${campo('Seu nome', 'r-nome', 'text', 'user', { ph: 'Como podemos te chamar?', attrs: 'autocomplete="name"' })}
        ${campo('Email', 'r-email', 'email', 'mail', { valor: email, ph: 'voce@email.com', attrs: 'autocomplete="username"' })}
        ${campo('Crie uma senha', 'r-senha', 'password', 'lock', { ph: 'Mínimo de 8 caracteres', attrs: 'autocomplete="new-password"' })}
        <div class="mx-regra" id="r-regra">${MXI.ok}<span>Mínimo de 8 caracteres</span></div>
        <div class="mx-msg"></div>
        <button class="mx-btn mx-prim" id="r-ok">Criar minha conta</button>
        <div class="mx-links c">Já tem conta? <a href="#" id="r-entrar">Entrar</a></div>
        <p class="mx-nota">Já pagou o PRO? Use o mesmo email da compra e o plano libera sozinho.</p>`, email ? '#r-nome' : '#r-nome');
      el.querySelector('#r-volta').onclick = () => login();
      el.querySelector('#r-entrar').onclick = (e) => { e.preventDefault(); email = el.querySelector('#r-email').value.trim().toLowerCase(); login(); };
      const sen = el.querySelector('#r-senha'), reg = el.querySelector('#r-regra');
      sen.addEventListener('input', () => reg.classList.toggle('ok', sen.value.length >= 8));
      el.querySelector('#r-ok').onclick = async (e) => {
        const btn = e.currentTarget;
        const nome = el.querySelector('#r-nome').value.trim(); email = el.querySelector('#r-email').value.trim().toLowerCase(); senha = el.querySelector('#r-senha').value;
        ocupado(btn, true, 'Criando…');
        const r = await mxApi('auth', { acao: 'registrar', nome, email, senha });
        ocupado(btn, false);
        if (!r.ok) return msg(r.erro);
        if (r.precisa_verificar) return verificar(/^Enviamos/.test(r.mensagem || '') ? '' : r.mensagem, true);
        entrar(btn);
      };
    }

    function verificar(aviso, ok) {
      tela(`
        ${voltaBtn('v-volta')}
        <div class="mx-lg-badge">${MXI.mail}</div>
        <h3>Confirme seu email</h3>
        <p class="mx-sub">Digite o código de 6 números que enviamos para <b>${mxEsc(email)}</b>. Olhe também o spam.</p>
        <label class="mx-f"><span>Código</span><div class="mx-in cod"><input id="v-cod" type="text" inputmode="numeric" maxlength="6" autocomplete="one-time-code" class="mx-cod" placeholder="000000"></div></label>
        <div class="mx-msg"></div>
        <button class="mx-btn mx-prim" id="v-ok">Confirmar</button>
        <div class="mx-links c">Não chegou? <a href="#" id="v-re">Reenviar código</a></div>`, '#v-cod');
      if (aviso) msg(aviso, !!ok);
      el.querySelector('#v-volta').onclick = () => login();
      el.querySelector('#v-re').onclick = async (e) => { e.preventDefault(); const r = await mxApi('auth', { acao: 'reenviar', email }); msg(r.ok ? 'Código reenviado (pode levar 1 minuto).' : r.erro, r.ok); };
      el.querySelector('#v-ok').onclick = async (e) => {
        const btn = e.currentTarget;
        ocupado(btn, true, 'Conferindo…');
        const r = await mxApi('auth', { acao: 'verificar', email, codigo: el.querySelector('#v-cod').value });
        ocupado(btn, false);
        if (!r.ok) return msg(r.erro);
        if (senha) entrar(btn); else login('Email confirmado! Agora é só entrar.');
      };
    }

    function recuperar() {
      tela(`
        ${voltaBtn('p-volta')}
        <div class="mx-lg-badge">${MXI.chave}</div>
        <h3>Recuperar senha</h3>
        <p class="mx-sub">Enviamos um código de 6 números para o seu email.</p>
        ${campo('Email', 'p-email', 'email', 'mail', { valor: email, ph: 'voce@email.com', attrs: 'autocomplete="username"' })}
        <div class="mx-msg"></div>
        <button class="mx-btn mx-prim" id="p-ok">Enviar código</button>`, '#p-email');
      el.querySelector('#p-volta').onclick = () => login();
      el.querySelector('#p-ok').onclick = async (e) => {
        const btn = e.currentTarget;
        email = el.querySelector('#p-email').value.trim().toLowerCase();
        ocupado(btn, true, 'Enviando…');
        const r = await mxApi('auth', { acao: 'recuperar', email });
        ocupado(btn, false);
        if (!r.ok) return msg(r.erro);
        redefinir();
      };
    }

    function redefinir() {
      tela(`
        ${voltaBtn('d-volta')}
        <div class="mx-lg-badge">${MXI.chave}</div>
        <h3>Crie uma nova senha</h3>
        <p class="mx-sub">Se o email <b>${mxEsc(email)}</b> tiver conta, o código chegou agora.</p>
        <label class="mx-f"><span>Código</span><div class="mx-in cod"><input id="d-cod" type="text" inputmode="numeric" maxlength="6" autocomplete="one-time-code" class="mx-cod" placeholder="000000"></div></label>
        ${campo('Nova senha', 'd-senha', 'password', 'lock', { ph: 'Mínimo de 8 caracteres', attrs: 'autocomplete="new-password"' })}
        <div class="mx-msg"></div>
        <button class="mx-btn mx-prim" id="d-ok">Salvar nova senha</button>`, '#d-cod');
      el.querySelector('#d-volta').onclick = () => login();
      el.querySelector('#d-ok').onclick = async (e) => {
        const btn = e.currentTarget;
        ocupado(btn, true, 'Salvando…');
        const r = await mxApi('auth', { acao: 'redefinir', email, codigo: el.querySelector('#d-cod').value, senha: el.querySelector('#d-senha').value });
        ocupado(btn, false);
        if (!r.ok) return msg(r.erro);
        senha = ''; login('Senha alterada. Entre com a nova senha.');
      };
    }

    function limite(r) {
      const quando = r.troca_liberada_em ? new Date(r.troca_liberada_em.replace(' ', 'T')).toLocaleDateString('pt-BR') : '';
      tela(`
        ${voltaBtn('l-volta')}
        <div class="mx-lg-badge">${MXI.tela}</div>
        <h3>Limite de dispositivos</h3>
        <p class="mx-sub">${mxEsc(r.erro)} Para usar neste computador, escolha qual dispositivo sai da sua conta.</p>
        ${r.pode_trocar ? '<div class="mx-devs">' + r.dispositivos.map((d, i) =>
          `<label class="mx-dev"><input type="radio" name="dev" value="${mxEsc(String(d.id))}" ${i === 0 ? 'checked' : ''}><span><b>${mxEsc(d.nome)}</b><small>último acesso ${mxEsc(d.ultimo_acesso)}</small></span></label>`).join('') + '</div>'
          : `<div class="mx-msg erro">A troca só é liberada de novo em ${mxEsc(quando)}. Se precisar antes, fale com o suporte.</div>`}
        <div class="mx-msg"></div>
        ${r.pode_trocar ? '<button class="mx-btn mx-prim" id="l-ok">Trocar e entrar</button>' : ''}
        <p class="mx-nota">Só é possível trocar de dispositivo 1 vez a cada 7 dias.</p>`);
      el.querySelector('#l-volta').onclick = () => login();
      const ok = el.querySelector('#l-ok');
      if (ok) ok.onclick = () => entrar(ok, Number(el.querySelector('input[name=dev]:checked').value));
    }

    login();
  },
};
