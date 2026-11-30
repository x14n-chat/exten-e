'use strict';
/* Carrega o hook.js real num contexto vm com os stubs mínimos que ele usa,
   para testar a captura/normalização sem navegador e sem dependências. */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const HOOK = fs.readFileSync(path.join(__dirname, '..', '..', 'hook.js'), 'utf8');
const ORIGEM = 'https://www.facebook.com';

function criarRelogio() {
  let agora = 0, seq = 0;
  const fila = [];
  return {
    setTimeout(fn, ms) { const id = ++seq; fila.push({ id, quando: agora + (Number(ms) || 0), fn }); return id; },
    tick(ms) {
      agora += ms;
      fila.sort((a, b) => a.quando - b.quando || a.id - b.id);
      while (fila.length && fila[0].quando <= agora) fila.shift().fn();
    },
    pendentes() { return fila.length; },
  };
}

function criarSandbox(opcoes) {
  opcoes = opcoes || {};
  const relogio = criarRelogio();
  const mensagens = [];
  const scripts = (opcoes.scripts || []).map((textContent) => ({ textContent }));
  const pedidosFetch = [];
  const clones = [];
  const ouvintes = { win: {}, doc: {} };

  const ctx = {};
  ctx.window = ctx;
  ctx.location = { origin: ORIGEM, host: 'www.facebook.com', href: ORIGEM + '/ads/library/' };
  ctx.crypto = globalThis.crypto;
  ctx.console = { log() {}, warn() {}, error() {} };
  ctx.setTimeout = (fn, ms) => relogio.setTimeout(fn, ms);
  ctx.clearTimeout = () => {};
  ctx.addEventListener = (tipo, fn) => { (ouvintes.win[tipo] = ouvintes.win[tipo] || []).push(fn); };
  ctx.removeEventListener = () => {};

  ctx.document = {
    readyState: 'complete',
    documentElement: { dataset: {} },
    addEventListener(tipo, fn) { (ouvintes.doc[tipo] = ouvintes.doc[tipo] || []).push(fn); },
    querySelectorAll() { return scripts; },
  };

  ctx.MutationObserver = class {
    constructor(cb) { this.cb = cb; }
    observe() {}
  };

  const fetchJson = opcoes.fetchJson || (() => '');
  ctx.fetch = function (alvo) {
    const url = typeof alvo === 'string' ? alvo : (alvo && alvo.url) || '';
    pedidosFetch.push(url);
    return Promise.resolve({
      ok: true,
      clone() {
        clones.push(url);
        return { text: () => Promise.resolve(fetchJson(url)) };
      },
    });
  };

  function XMLHttpRequest() { this._ouvintes = {}; }
  XMLHttpRequest.prototype.open = function (metodo, url) { this.url = url; };
  XMLHttpRequest.prototype.addEventListener = function (tipo, fn) {
    (this._ouvintes[tipo] = this._ouvintes[tipo] || []).push(fn);
  };
  XMLHttpRequest.prototype.disparar = function (tipo) {
    (this._ouvintes[tipo] || []).forEach((fn) => fn.call(this));
  };
  ctx.XMLHttpRequest = XMLHttpRequest;

  ctx.postMessage = function (dados, origem) { mensagens.push({ dados, origem }); };

  vm.createContext(ctx);
  vm.runInContext(HOOK, ctx, { filename: 'hook.js' });
  // a referência de window como o hook a vê dentro do contexto vm
  const janela = vm.runInContext('window', ctx);

  return {
    ctx, mensagens, relogio, pedidosFetch, clones, scripts,
    nonce() { return ctx.document.documentElement.dataset.mxNonce || ''; },
    // deixa as cadeias de microtasks do fetch/XHR assentarem
    async assentar() {
      await new Promise((r) => setImmediate(r));
      await new Promise((r) => setImmediate(r));
    },
    pedido(dados, opt) {
      opt = opt || {};
      const evento = { source: opt.source || janela, origin: opt.origin || ORIGEM, data: dados };
      (ouvintes.win.message || []).forEach((fn) => fn(evento));
    },
  };
}

module.exports = { criarSandbox, ORIGEM };
