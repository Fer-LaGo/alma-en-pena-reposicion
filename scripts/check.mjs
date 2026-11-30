import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const context={console,localStorage:{getItem:()=>null},sessionStorage:{getItem:()=>null},document:{addEventListener(){}}};
context.window=context;
vm.createContext(context);
for(const file of ['data.js','demo-data.js','retail-core.js'])vm.runInContext(fs.readFileSync('dist/'+file,'utf8'),context);
const {DEMO,Retail}=context;
const base={center:'castellana',period:'week',season:'Todas',section:'Todas',family:'Todas',material:'Todas',color:'Todas',query:'',stockSort:'desc'};
const sum=ns=>ns.reduce((a,b)=>a+b,0);
const ids=rows=>Array.from(rows,p=>p.id);
const monotonic=(rows,key,asc=false)=>rows.every((p,i)=>i===0||(asc?rows[i-1][key]<=p[key]:rows[i-1][key]>=p[key]));
const fixture=[{id:'d',n:0},{id:'c',n:20},{id:'b',n:20},{id:'a',n:30}];
assert.deepEqual(JSON.parse(JSON.stringify(Retail.rankBy(fixture,p=>p.n).positions)),{a:1,b:2,c:2,d:4});
for(const center of DEMO.stores){
  for(const period of ['yesterday','week','season']){
    for(const f of [{},{section:'Textil'},{season:'OI 2026',section:'Calzado',material:'Piel',color:'Negro'},{family:'Botines',query:'tacon'},{query:'62333'},{color:'Nada'}]){
      const filters={...base,...f,center:center.id,period};
      const s=Retail.snapshot(filters);
      assert(monotonic(s.localRows,'localSales'));
      assert(monotonic(s.globalRows,'globalSales'));
      assert.deepEqual([...ids(s.localRows)].sort(),[...ids(s.globalRows.filter(p=>p.localSales>0))].sort());
      assert(s.localRows.every(p=>p.localSales>0));
      assert(s.globalRows.filter(p=>p.localSales===0).every(p=>p.localRank===null));
      for(const p of s.localRows){
        const directSales=sum(DEMO.stores.map(store=>p.records[store.id].sales[period]));
        assert.equal(p.globalSales,directSales,'ECI totals must sum the four stores, independently of selected center');
        assert.equal(p.localRank,s.globalRows.find(q=>q.id===p.id).localRank);
        assert.equal(p.globalRank,s.globalRows.find(q=>q.id===p.id).globalRank);
        assert.equal(p.localRank,1+s.products.filter(q=>q.records[center.id].sales[period]>p.localSales).length);
        assert.equal(p.globalRank,1+s.products.filter(q=>sum(DEMO.stores.map(store=>q.records[store.id].sales[period]))>p.globalSales).length);
      }
      assert.equal(s.totals.zeroStock,sum(s.zeroRows.map(p=>p.localStock)));
      assert(s.zeroRows.every(p=>p.localSales===0&&p.localStock>0));
      assert.deepEqual([...ids(s.zeroRows)].sort(),[...ids(s.globalRows.filter(p=>p.localSales===0&&p.localStock>0))].sort());
      assert(monotonic(s.stockRows,'localStock'));
      assert(s.stockRows.every(p=>p.localStock>0));
      assert.equal(s.totals.localStock,sum(s.stockRows.map(p=>sum(Object.values(p.records[center.id].stock)))));
      assert.equal(s.totals.tnStock,sum(s.globalRows.map(p=>sum(Object.values(p.tn)))));
      const asc=Retail.snapshot({...filters,stockSort:'asc'});
      assert(monotonic(asc.stockRows,'localStock',true));
      assert.equal(asc.totals.localStock,s.totals.localStock);
      assert.equal(asc.totals.tnStock,s.totals.tnStock);
    }
  }
}
const combined=Retail.snapshot({...base,season:'OI 2026',section:'Calzado',family:'Botines',material:'Piel',color:'Marrón',query:'animal print'});
assert.deepEqual(ids(combined.localRows),['64010']);
assert.equal(combined.localRows[0].localRank,1);
assert.equal(combined.localRows[0].globalRank,1);
const full=Retail.snapshot(base);
assert.equal(full.localRows[0].id,'64010');
assert.equal(full.globalRows[0].id,'62333');
assert.equal(full.localRows[0].globalRank,2,'Local winner must show different ECI position');
assert(full.stockRows.some(p=>p.localSales===0),'Mi stock must include zero sellers');
const diagonal=Retail.snapshot({...base,center:'diagonal'});
assert(diagonal.localRows.some(p=>p.id==='61843'&&p.localSales>0));
assert(!diagonal.stockRows.some(p=>p.id==='61843'),'Stock view must exclude sold-out articles even when they sold');
assert(diagonal.totals.tnStock>sum(diagonal.stockRows.map(p=>p.tnStock)),'TN totals include filtered articles without local stock, as in the draft');
assert.deepEqual(Array.from(Retail.familyOptions({...base,section:'Textil',season:'OI 2026'})),['Pañuelos','Vestidos']);
assert.deepEqual(Array.from(Retail.familyOptions({...base,section:'Calzado',season:'PV 2026'})),['Planos','Tacones']);
assert.deepEqual(ids(Retail.snapshot({...base,period:'yesterday'}).stockRows),ids(full.stockRows),'Inventory must not depend on sales period');
for(const p of DEMO.products){
  assert(fs.existsSync('dist'+p.image));
  for(const size of p.sizes){
    assert(Number.isInteger(p.tn[size])&&p.tn[size]>=0);
    const matches=Retail.otherCenters(p.id,size,base);
    assert(matches.every(s=>s.id!=='castellana'&&s.units>0&&s.stockDate));
    assert.equal(matches.length,DEMO.stores.filter(s=>s.id!=='castellana'&&p.records[s.id].stock[size]>0).length);
    for(const s of matches){assert.equal(s.units,p.records[s.id].stock[size]);assert.equal(s.modelSales,p.records[s.id].sales.week);}
  }
}
const multicolor=[{modelId:'m',records:{goya:{sales:{week:4}}}},{modelId:'m',records:{goya:{sales:{week:9}}}},{modelId:'other',records:{goya:{sales:{week:20}}}}];
assert.equal(Retail.modelSales('m','goya','week',multicolor),13,'Other-center sales must sum entire model, not selected size or color');
vm.runInContext(fs.readFileSync('dist/app.js','utf8').replace(/render\(\);\s*$/,''),context);
const nav=vm.runInContext('header()',context);
assert.equal((nav.match(/aria-current="page"/g)||[]).length,1);
for(const name of ['Mi centro','Ranking ECI','0 ventas con stock','Mi stock'])assert(nav.includes(name));
for(const [view,firstLabel] of [['center','Posición mi centro'],['eci','Posición ECI']]){
  const html=vm.runInContext(`view='${view}';productCard(Retail.snapshot(filters).localRows[0])`,context);
  assert(html.indexOf(firstLabel)<html.indexOf(view==='center'?'Posición ECI':'Posición mi centro'));
}
const stockHtml=vm.runInContext("view='stock';productCard(Retail.snapshot(filters).stockRows[0])",context);
assert(!/Posición|Vendidas|rank-pair/.test(stockHtml));
assert(/Stock mi centro/.test(stockHtml)&&/Stock TN/.test(stockHtml));
assert(stockHtml.includes('<details class="inline-sizes">')&&stockHtml.includes('<summary>Ver tallas</summary>'));
assert(!stockHtml.includes('inline-lookup'));
const zeroHtml=vm.runInContext("view='zero';productCard(Retail.snapshot(filters).zeroRows[0])",context);
assert(zeroHtml.includes('0 ventas')&&!zeroHtml.includes('undefined')&&!zeroHtml.includes('#null'));
assert(zeroHtml.includes('inline-lookup'));
const eciHtml=vm.runInContext("view='eci';productCard(Retail.snapshot(filters).globalRows[0])",context);
assert(eciHtml.includes('Vendidas en mi centro')&&eciHtml.includes('Vendidas en ECI'));
assert(eciHtml.indexOf('consult-picture')<eciHtml.indexOf('rank-pair'),'Draft places image before the two rank tiles');
assert(eciHtml.includes('<th scope="col">Talla</th><th scope="col">Mi centro</th><th scope="col">TN</th>'));
const contact=vm.runInContext("contactMarkup(DEMO.stores[1].contact,'64010','37')",context);
assert(contact.includes('Contacto de ejemplo · no operativo')&&contact.includes('goya@eci.example'));
for(const file of ['app.js','demo-data.js','retail-core.js','index.html'])assert(!/reponer|reposición|traspaso|data-qty|aep-plans|aprobar/i.test(fs.readFileSync('dist/'+file,'utf8')),'Removed workflows must not remain in shipped application');
console.log('PASS · 4 centros × 3 periodos × 6 selecciones: filtros combinados, posiciones comparables, empates, totales, cero ventas, orden stock, tallas y ventas del modelo completo.');
console.log('PASS · Borrador Davina: Mi centro solo con ventas, etiqueta 0 ventas, totales TN de todo el filtro, familia dependiente, doble cifra de venta ECI y consultas desplegables por ficha.');
