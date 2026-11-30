/* Pure query logic shared by the interface and validation script. */
window.Retail = (() => {
  const sum = values => values.reduce((total,n)=>total+Number(n),0);
  const stockTotal = stock => sum(Object.values(stock));
  const normalize = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  function filteredProducts(filters,products=DEMO.products) {
    const query=normalize(filters.query||'');
    return products.filter(p=>['season','section','family','material','color'].every(key=>!filters[key]||filters[key]==='Todas'||p[key]===filters[key]) && (!query||normalize(`${p.id} ${p.name} ${p.color}`).includes(query)));
  }
  // Competition ranking: ties share rank; catalog reference stabilizes display order.
  function rankBy(products,metric) {
    const ordered=[...products].sort((a,b)=>metric(b)-metric(a)||a.id.localeCompare(b.id));
    const positions={};let previous=null,rank=0;
    ordered.forEach((p,index)=>{const value=metric(p);if(value!==previous)rank=index+1;positions[p.id]=rank;previous=value;});
    return {ordered,positions};
  }
  function snapshot(filters) {
    const products=filteredProducts(filters);
    const center=DEMO.stores.find(s=>s.id===filters.center)||DEMO.stores[0];
    const period=['yesterday','week','season'].includes(filters.period)?filters.period:'week';
    const localSales=p=>p.records[center.id].sales[period];
    const globalSales=p=>sum(DEMO.stores.map(s=>p.records[s.id].sales[period]));
    const local=rankBy(products.filter(p=>localSales(p)>0),localSales),global=rankBy(products,globalSales);
    const enrich=p=>({...p,localSales:localSales(p),globalSales:globalSales(p),localStock:stockTotal(p.records[center.id].stock),tnStock:stockTotal(p.tn),localRank:local.positions[p.id]??null,globalRank:global.positions[p.id]});
    const localRows=local.ordered.map(enrich),globalRows=global.ordered.map(enrich);
    const zeroRows=globalRows.filter(p=>p.localSales===0&&p.localStock>0);
    const stockRows=globalRows.filter(p=>p.localStock>0).sort((a,b)=>(filters.stockSort==='asc'?a.localStock-b.localStock:b.localStock-a.localStock)||a.id.localeCompare(b.id));
    // Draft: totals cover all filtered catalog items, including TN-only availability.
    return {center,period,products,localRows,globalRows,zeroRows,stockRows,totals:{localSales:sum(globalRows.map(p=>p.localSales)),globalSales:sum(globalRows.map(p=>p.globalSales)),localStock:sum(globalRows.map(p=>p.localStock)),tnStock:sum(globalRows.map(p=>p.tnStock)),zeroStock:sum(zeroRows.map(p=>p.localStock))}};
  }
  function familyOptions(filters){return [...new Set(DEMO.products.filter(p=>(!filters.season||filters.season==='Todas'||p.season===filters.season)&&(!filters.section||filters.section==='Todas'||p.section===filters.section)).map(p=>p.family))].sort((a,b)=>a.localeCompare(b,'es'));}
  // Full-model sales include every color, independently of the active color filter.
  function modelSales(modelId,center,period,products=DEMO.products) {
    return sum(products.filter(p=>p.modelId===modelId).map(p=>p.records[center].sales[period]));
  }
  function otherCenters(productId,size,filters) {
    const product=DEMO.products.find(p=>p.id===productId);
    if(!product||!product.sizes.includes(size))return [];
    return DEMO.stores.filter(s=>s.id!==filters.center).map(s=>({...s,units:product.records[s.id].stock[size]||0,modelSales:modelSales(product.modelId,s.id,filters.period)})).filter(s=>s.units>0).sort((a,b)=>b.units-a.units||a.name.localeCompare(b.name));
  }
  return Object.freeze({sum,stockTotal,normalize,filteredProducts,rankBy,snapshot,modelSales,otherCenters,familyOptions});
})();
