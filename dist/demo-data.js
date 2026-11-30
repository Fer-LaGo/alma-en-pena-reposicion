/* All commercial data is synthetic. Catalog names and photographs are real. */
window.DEMO = (() => {
  const stores = [
    {id:'castellana',name:'ECI · Castellana',city:'Madrid',stockDate:'30/11/2026 · 09:00',contact:{email:'castellana@eci.example',isDemo:true}},
    {id:'goya',name:'ECI · Goya',city:'Madrid',stockDate:'30/11/2026 · 08:45',contact:{email:'goya@eci.example',isDemo:true}},
    {id:'diagonal',name:'ECI · Diagonal',city:'Barcelona',stockDate:'30/11/2026 · 08:30',contact:{email:'diagonal@eci.example',isDemo:true}},
    {id:'nervion',name:'ECI · Nervión',city:'Sevilla',stockDate:'30/11/2026 · 08:50',contact:null}
  ];
  // Season, section, family, material and color are illustrative assignments.
  const attributes = {
    '64010':['OI 2026','Calzado','Botines','Piel','Marrón'],
    '62305':['OI 2026','Calzado','Bailarinas','Textil','Negro'],
    '61905':['PV 2026','Calzado','Planos','Sintético','Oro'],
    '61909':['OI 2026','Calzado','Tacones','Piel','Negro'],
    '61416':['OI 2026','Calzado','Tacones','Sintético','Oro'],
    '62333':['OI 2026','Calzado','Sneakers','Textil','Blanco'],
    '61843':['OI 2026','Calzado','Botines','Ante','Taupe'],
    '62328':['OI 2026','Calzado','Botines','Piel','Negro'],
    '61366':['PV 2026','Calzado','Tacones','Sintético','Oro'],
    '32146':['OI 2026','Calzado','Tacones','Textil','Plata'],
    '64860':['OI 2026','Textil','Pañuelos','Textil','Multicolor'],
    '63991':['OI 2026','Calzado','Bailarinas','Terciopelo','Negro'],
    '63794':['OI 2026','Calzado','Mocasines','Ante','Marrón'],
    '64481':['OI 2026','Textil','Vestidos','Textil','Negro']
  };
  const baseWeekly = [25,17,9,13,8,23,5,0,0,0,6,14,11,4];
  const baseStock = [
    [1,1,0,0,1,1,2,1],[1,2,1,0,0,1,1,1],[1,2,3,2,2,2,1,1],
    [1,1,0,1,0,2,1,1],[1,1,2,2,1,2,1,0],[1,2,1,1,0,2,2,1],
    [1,1,3,3,2,2,1,1],[1,2,3,3,3,2,1,1],[1,1,2,2,2,1,1,1],
    [1,1,0,0,0,0,1,1],[8],[1,2,1,3,2,1,1,0],[1,2,2,1,3,2,1,1],[1,2,3,2,1]
  ];
  const factors = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [.4,1.6,.8,1.4,.9,1.8,2,1,1,1,.5,.7,1.9,2],
    [1.4,.5,1.8,.7,2,1.7,1,1,1,1,2,1.2,.5,.7],
    [.8,1.2,1,.6,1.5,1.2,1.8,1,1,1,1.2,1.6,1.4,1.5]
  ];
  const products = CATALOG.map((p,i) => {
    const [season,section,family,material,color] = attributes[p.id];
    const sizes = section==='Calzado' ? ['35','36','37','38','39','40','41','42'] : p.id==='64860' ? ['Única'] : ['XS','S','M','L','XL'];
    const records = {};
    stores.forEach((s,k) => {
      const weekly = season==='PV 2026' ? 0 : Math.round(baseWeekly[i]*factors[k][i]);
      const yesterday = Math.floor(weekly*(k===1?.22:.16));
      const seasonSales = weekly ? weekly*(4+(i+k)%5)+i : i===9 ? 20+k*4 : season==='PV 2026' ? 27+k*7+i : 0;
      let stock = baseStock[i].map((n,j) => k===0 ? n : Math.max(0,n+((i+j+k)%3===0 ? k+1 : (n===0&&j%2===k%2?2:0))));
      if(k===2&&i===6) stock=stock.map(()=>0);
      records[s.id]={stock:Object.fromEntries(sizes.map((size,j)=>[size,stock[j]])),sales:{yesterday,week:weekly,season:seasonSales}};
    });
    const tn=Object.fromEntries(sizes.map((size,j)=>[size,i===7?0:((i+j)%5===0?0:4+((i*3+j*2)%13))]));
    return {...p,modelId:p.id,season,section,family,material,color,sizes,records,tn};
  });
  return {stores,products,tnStockDate:'30/11/2026 · 09:00',salesThrough:'29/11/2026',isDemo:true};
})();
