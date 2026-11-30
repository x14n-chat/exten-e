const test=require('node:test');const assert=require('node:assert/strict');const S=require('../snip.js');
test('score bounded and age increases score',()=>{const now=1700000000000;const a={ini:now/1000-86400,vars:1,ativo:true};assert.ok(S.score(a,1,now)<S.score({...a,ini:a.ini-60*86400},1,now));assert.equal(S.score({...a,ini:a.ini-100*86400,vars:100},100,now),100);});
test('checkout domain and niche',()=>{assert.equal(S.checkout('https://pay.kiwify.com.br/a'),'kiwify');assert.equal(S.checkout('https://example.com/kiwify'),'');assert.equal(S.niche({texto:'alfabetização',titulo:''}),'Educação');});
test('CSV protects formulas',()=>assert.ok(S.csv([{id:'1',pagina:'=1+1'}]).includes("'=1+1")));
test('history replaces same-day observation',()=>{const a={id:'1',pid:'2',ativo:true,pagina:'P'};let h=S.snapshot([a],{},'BR','2026-11-30');h=S.snapshot([a,a],h,'BR','2026-11-30');assert.deepEqual(h['BR|2'].points,[{day:'2026-11-30',count:1}]);});
