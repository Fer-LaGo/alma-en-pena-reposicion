import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const memory=new Map();
const context={console,URL,Blob,setTimeout,clearTimeout,localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v)},sessionStorage:{getItem:()=>null},document:{addEventListener(){}}};
context.window=context;
vm.createContext(context);
vm.runInContext(fs.readFileSync('dist/data.js','utf8'),context);
vm.runInContext(fs.readFileSync('dist/app.js','utf8').replace(/render\(\);\s*$/,''),context);
const evaluate=s=>vm.runInContext(s,context);
for(const store of ['castellana','goya','diagonal','nervion']){
  evaluate(`state.store='${store}';state.period=7`);
  const seven=evaluate('JSON.stringify(dataset())');
  const data=JSON.parse(seven);
  assert.equal(data.length,10);
  assert.equal(data.filter(p=>p.zero).length,3);
  assert(data.some(p=>p.status==='Curva incompleta'&&p.urgent&&p.sales===0&&p.proposal.some(q=>q>0)),'Stockout model must remain recommended despite zero current sales');
  assert(data.some(p=>p.status==='Nuevo · observar'&&p.proposal.every(q=>q===0)),'Recent arrival must not trigger demand-based replenishment');
  assert(data.some(p=>p.status==='Revisar exposición'&&p.proposal.every(q=>q===0)),'Full-curve zero seller must not trigger replenishment');
  for(const p of data){
    assert.equal(p.stock.length,8);
    assert(p.proposal.every(n=>Number.isInteger(n)&&n>=0));
    assert(fs.existsSync('dist'+p.image));
    assert(p.sales<=p.sales14.reduce((a,b)=>a+b,0));
    assert(p.sales14.reduce((a,b)=>a+b,0)<=p.sales28.reduce((a,b)=>a+b,0));
  }
  evaluate('state.period=28');
  const longer=JSON.parse(evaluate('JSON.stringify(dataset())'));
  assert.deepEqual(longer.map(p=>p.proposal),data.map(p=>p.proposal),'Ranking period must not change 14-day replenishment horizon');
  assert.equal(longer.filter(p=>p.zero).length,2);
}
evaluate("state.store='castellana';addProduct(dataset()[0]);state.plans.castellana['64010'][38]=4;persist()");
assert(evaluate('planUnits()')>0);
evaluate("state.store='goya'");
assert.equal(evaluate('planUnits()'),0,'Store plans must stay isolated');
evaluate("state.store='castellana'");
assert.equal(evaluate("currentPlan()['64010'][38]"),4);
for(const view of ['home','ranking','zero','plan','stores']){
  const markup=evaluate(view==='stores'?'stores()':`${view}(dataset())`);
  assert(markup.includes('<h1>'));
  assert(!markup.includes('undefined'));
  assert(!markup.includes('NaN'));
}
console.log('PASS: four stores, 7/14/28-day data, stockout recovery, zero-sales safeguards, assets, proposal persistence, store isolation and all five views.');
