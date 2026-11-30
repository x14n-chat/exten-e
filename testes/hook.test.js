'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { criarSandbox, ORIGEM } = require('./apoio/sandbox');

const URL_GRAPHQL = 'https://www.facebook.com/api/graphql/';
const graphql = fs.readFileSync(path.join(__dirname, 'fixtures', 'graphql.json'), 'utf8');
const inline = fs.readFileSync(path.join(__dirname, 'fixtures', 'inline.html'), 'utf8');

async function capturar(corpo) {
  const s = criarSandbox({ fetchJson: () => corpo });
  s.ctx.fetch(URL_GRAPHQL);
  await s.assentar();
  return s;
}

test('normaliza anúncio recebido por fetch', async () => {
  const s = await capturar(graphql);
  s.relogio.tick(150);
  assert.equal(s.mensagens.length, 1);
  const a = s.mensagens[0].dados.anuncios[0];
  assert.equal(a.id, '123456789012345');
  assert.equal(a.pid, '987654321');
  assert.equal(a.pagina, 'Oferta Top');
  assert.equal(a.avatar, 'https://scontent.fbcdn.net/avatar.jpg');
  assert.equal(a.ini, 1735689600);
  assert.equal(a.fim, 1738368000);
  assert.equal(a.ativo, true);
  assert.equal(a.vars, 12);
  assert.deepEqual(Array.from(a.plat), ['facebook', 'instagram']);
  assert.equal(a.fmt, 'VIDEO');
  assert.equal(a.texto, 'Compre agora com 50% de desconto em toda a loja.');
  assert.equal(a.titulo, 'Promoção de verão');
  assert.equal(a.link, 'https://exemplo.com/oferta');
  assert.equal(a.cta, 'Comprar agora');
  assert.equal(a.thumb, 'https://scontent.fbcdn.net/thumb.jpg');
  assert.equal(a.video, 'https://scontent.fbcdn.net/video.mp4');
  assert.equal(a.tl, a.texto.length);
});

test('espera o debounce de 150 ms antes de anunciar', async () => {
  const s = await capturar(graphql);
  s.relogio.tick(149);
  assert.equal(s.mensagens.length, 0);
  s.relogio.tick(1);
  assert.equal(s.mensagens.length, 1);
});

test('anúncio mínimo ganha defaults', async () => {
  const s = await capturar(JSON.stringify({ ad_archive_id: '42', page_id: '7' }));
  s.relogio.tick(150);
  const a = s.mensagens[0].dados.anuncios[0];
  assert.equal(a.id, '42');
  assert.equal(a.pid, '7');
  assert.equal(a.pagina, '');
  assert.equal(a.ini, 0);
  assert.equal(a.fim, null);
  assert.equal(a.ativo, true);
  assert.equal(a.vars, 1);
  assert.deepEqual(Array.from(a.plat), []);
  assert.equal(a.fmt, 'IMAGE');
  assert.equal(a.texto, '');
  assert.equal(a.titulo, '');
  assert.equal(a.link, '');
  assert.equal(a.cta, '');
  assert.equal(a.thumb, '');
  assert.equal(a.video, '');
  assert.equal(a.tl, 0);
});

test('captura via XMLHttpRequest', () => {
  const s = criarSandbox({});
  const xhr = new s.ctx.XMLHttpRequest();
  xhr.open('GET', 'https://www.facebook.com/ads/library/async/search_ads/?q=promo');
  xhr.responseText = graphql;
  xhr.disparar('load');
  s.relogio.tick(150);
  assert.equal(s.mensagens.length, 1);
  assert.equal(s.mensagens[0].dados.anuncios[0].id, '123456789012345');
});

test('captura JSON embutido no HTML inicial (fallback fora do JSON puro)', () => {
  const s = criarSandbox({ scripts: [inline] });
  s.relogio.tick(150);
  assert.equal(s.mensagens.length, 1);
  const a = s.mensagens[0].dados.anuncios[0];
  assert.equal(a.id, '555000111222333');
  assert.equal(a.pagina, 'Loja Embutida');
  assert.equal(a.fmt, 'IMAGE');
  assert.equal(a.thumb, 'https://scontent.fbcdn.net/img.jpg');
});

test('URL fora do padrão do GraphQL não é lida', async () => {
  const s = criarSandbox({ fetchJson: () => graphql });
  s.ctx.fetch('https://www.facebook.com/api/other');
  await s.assentar();
  s.relogio.tick(150);
  assert.equal(s.clones.length, 0);
  assert.equal(s.mensagens.length, 0);
});

test('não anuncia o mesmo anúncio duas vezes', async () => {
  const s = criarSandbox({ fetchJson: () => graphql });
  s.ctx.fetch(URL_GRAPHQL);
  await s.assentar();
  s.relogio.tick(150);
  assert.equal(s.mensagens.length, 1);
  s.ctx.fetch(URL_GRAPHQL);
  await s.assentar();
  s.relogio.tick(150);
  assert.equal(s.mensagens.length, 1);
});

test('canal: exige nonce e origem certos e atende pedidos legítimos', async () => {
  const s = await capturar(graphql);
  s.relogio.tick(150);
  assert.equal(s.mensagens.length, 1);
  const nonce = s.mensagens[0].dados.nonce;
  assert.match(nonce, /^[0-9a-f]{32}$/);
  assert.equal(s.nonce(), nonce);
  assert.equal(s.mensagens[0].origem, ORIGEM);

  s.pedido({ __mxpedido: 'tudo' });
  s.pedido({ __mxpedido: 'tudo', nonce: 'a'.repeat(32) });
  s.pedido({ __mxpedido: 'tudo', nonce }, { origin: 'https://exemplo.com' });
  s.pedido({ __mxpedido: 'tudo', nonce }, { source: {} });
  assert.equal(s.mensagens.length, 1);

  s.pedido({ __mxpedido: 'tudo', nonce });
  assert.equal(s.mensagens.length, 2);
  assert.equal(s.mensagens[1].dados.completo, true);
  assert.equal(s.mensagens[1].dados.anuncios.length, 1);

  s.pedido({ __mxpedido: 'zerar', nonce });
  s.pedido({ __mxpedido: 'tudo', nonce });
  assert.equal(s.mensagens.length, 3);
  assert.equal(s.mensagens[2].dados.anuncios.length, 0);
});
