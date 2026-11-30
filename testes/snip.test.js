const test=require('node:test');const assert=require('node:assert/strict');const S=require('../snip.js');
test('score bounded and age increases score',()=>{const now=1700000000000;const a={ini:now/1000-86400,vars:1,ativo:true};assert.ok(S.score(a,1,now)<S.score({...a,ini:a.ini-60*86400},1,now));assert.equal(S.score({...a,ini:a.ini-100*86400,vars:100},100,now),100);});
test('checkout domain and niche',()=>{assert.equal(S.checkout('https://pay.kiwify.com.br/a'),'kiwify');assert.equal(S.checkout('https://example.com/kiwify'),'');assert.equal(S.niche({texto:'alfabetização',titulo:''}),'Educação');});
test('CSV protects formulas',()=>assert.ok(S.csv([{id:'1',pagina:'=1+1'}]).includes("'=1+1")));
test('history replaces same-day observation',()=>{const a={id:'1',pid:'2',ativo:true,pagina:'P'};let h=S.snapshot([a],{},'BR','2026-11-30');h=S.snapshot([a,a],h,'BR','2026-11-30');assert.deepEqual(h['BR|2'].points,[{day:'2026-11-30',count:1}]);});

test('prices parse Brazilian currency',()=>assert.deepEqual(S.prices({texto:'De R$ 1.299,90 por R$ 9,90 e R$ 5'}),[5,9.9,1299.9]));
test('groups only matching long copy from same advertiser',()=>{const a={id:'1',pid:'p',fmt:'IMAGE',texto:'Este é um texto comprido o suficiente para agrupar anúncios.'};assert.equal(S.groups([a,{...a,id:'2'},{...a,id:'3',pid:'q'}]).length,2);});
test('growth compares observations',()=>assert.equal(S.growth({x:{points:[{day:'2026-11-01',count:5},{day:'2026-11-02',count:10}]}})[0].pct,100));
test('specialized prompt keeps reference and task',()=>{const p=S.specialized({pagina:'Teste',texto:'Oferta'}, {}, 'snipzap');assert.ok(p.includes('Página anunciante: Teste'));assert.ok(p.includes('Funil')||p.includes('funil'));});
