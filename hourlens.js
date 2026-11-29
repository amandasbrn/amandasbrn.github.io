(async function () {
  const $ = id => document.getElementById(id);
  const names = {naive:'Seasonal naive', forest:'Random Forest', lstm:'LSTM baseline', attention:'LSTM + attention', regularized:'Regularized LSTM + attention'};
  let data;
  try {
    const response = await fetch('assets/hourlens-extract.json');
    if (!response.ok) throw new Error('Data unavailable');
    data = await response.json();
  } catch (e) {
    document.querySelectorAll('.hl-load').forEach(x => x.textContent = 'The project data could not be loaded. Please open this page through a web server.');
    return;
  }
  const metric = $('hl-metric'), bars = $('hl-metric-bars');
  function showMetric() {
    const key = metric.value;
    const max = Math.max(...Object.values(data.metrics).map(v => v[key])) * 1.08;
    bars.innerHTML = Object.entries(names).map(([id,name]) => `<div><div class="m-barhead"><span>${name}</span><strong>${Number(data.metrics[id][key]).toFixed(4)}</strong></div><div class="m-track"><div style="width:${(data.metrics[id][key]/max*100).toFixed(2)}%"></div></div></div>`).join('');
  }
  metric.addEventListener('change', showMetric); showMetric();
  const store = $('hl-store'), model = $('hl-model'), day = $('hl-day'), timestamp = $('hl-time');
  const stores = Object.keys(data.series).sort((a,b) => Number(a)-Number(b));
  store.innerHTML = stores.map(s => `<option value="${s}">Store ${s}</option>`).join('');
  model.innerHTML = Object.entries(names).map(([k,v]) => `<option value="${k}">${v}</option>`).join(''); model.value = 'lstm';
  const fmt = value => Number(value).toFixed(2);
  const pastTime = (value, lag) => {
    const d = new Date(value.replace(' ', 'T') + ':00Z');
    d.setUTCHours(d.getUTCHours()-lag);
    return d.toISOString().slice(0,16).replace('T',' ');
  };
  const diffText = (actual,pred) => Math.abs(pred-actual) < 0.00005 ? 'matched observed sales' : pred < actual ? 'underpredicted observed sales' : 'overpredicted observed sales';
  function buildPath(values,max) {return values.map((v,i) => `${i?'L':'M'}${(55+i*(500/23)).toFixed(2)} ${(185-v/max*150).toFixed(2)}`).join(' ')}
  function chart() {
    const rows = data.series[store.value].filter(r => r.time.startsWith(day.value)); if (!rows.length) return;
    const actual = rows.map(r=>r.actual), pred = rows.map(r=>r.pred[model.value]);
    const max = Math.max(1,...actual,...pred)*1.12, y = n => 185-n/max*150;
    let lines = ''; for (let i=0;i<=4;i++) {const v=max*i/4;lines+=`<path class="axis" d="M55 ${y(v)}H555"/><text x="45" y="${y(v)+4}" text-anchor="end">${v.toFixed(1)}</text>`}
    let xlabels=''; [0,6,12,18,23].forEach(i=>{xlabels+=`<text x="${55+i*(500/23)}" y="210" text-anchor="middle">${String(i).padStart(2,'0')}:00</text>`});
    $('hl-forecast').innerHTML=`${lines}<path class="actual" d="${buildPath(actual,max)}"/><path class="pred" d="${buildPath(pred,max)}"/>${xlabels}<text x="55" y="18">Sales quantity (dataset units)</text>`;
    const mae=rows.reduce((s,r)=>s+Math.abs(r.actual-r.pred[model.value]),0)/rows.length;
    const peak=rows.reduce((best,r)=>r.actual>best.actual?r:best);
    const largest=rows.reduce((best,r)=>Math.abs(r.actual-r.pred[model.value])>Math.abs(best.actual-best.pred[model.value])?r:best);
    const a=largest.actual, p=largest.pred[model.value], direction=diffText(a,p);
    const implication = p<a ? 'If plans relied on this estimate, insufficient stock or staff could be a concern.' : p>a ? 'If plans relied on this estimate, excess stock or capacity could be a concern.' : 'This hour’s estimate matched observed sales.';
    $('hl-forecast-summary').textContent=`${names[model.value]} · store ${store.value} · ${day.value} · ${rows.length} hours · MAE ${mae.toFixed(3)} dataset units.`;
    $('hl-forecast-insight').innerHTML=`<strong>Largest gap: ${largest.time}</strong><div class="hl-metrics"><div><span>Observed sales</span><b>${fmt(a)}</b></div><div><span>Predicted sales</span><b>${fmt(p)}</b></div><div><span>Absolute error</span><b>${fmt(Math.abs(p-a))}</b></div></div><p>The model ${direction} at the largest gap. ${implication} These are possible implications, not observed outcomes.</p><p>The day’s highest observed sales were ${fmt(peak.actual)} at ${peak.time}; the model estimated ${fmt(peak.pred[model.value])} at that hour. Values are in dataset units.</p>`;
    populateTimes(rows);
  }
  function populateTimes(rows) {
    const selected=timestamp.value; timestamp.innerHTML=rows.map(r=>`<option value="${r.time}">${r.time}</option>`).join('');
    timestamp.value=rows.some(r=>r.time===selected)?selected:(rows.find(r=>r.time.endsWith('12:00'))?.time||rows[0].time); showAttention();
  }
  function showAttention() {
    const row=data.series[store.value].find(r=>r.time===timestamp.value); if(!row)return;
    const heat=$('hl-heat'), maxWeight=Math.max(...row.weights), maxIndex=row.weights.indexOf(maxWeight), topLag=24-maxIndex, topTime=pastTime(row.time,topLag);
    const reg=row.pred.regularized, error=Math.abs(row.actual-reg);
    $('hl-attention-context').innerHTML=`<div><span>Store · forecast time</span><b>${store.value} · ${row.time}</b></div><div><span>Regularized attention forecast</span><b>${fmt(reg)}</b></div><div><span>Observed sales</span><b>${fmt(row.actual)}</b></div><div><span>Absolute error</span><b>${fmt(error)}</b></div>`;
    heat.innerHTML=row.weights.map((weight,i)=>{const lag=24-i, time=pastTime(row.time,lag), percent=(weight*100).toFixed(2), top=i===maxIndex;return `<button type="button" data-lag="${lag}" data-weight="${weight}" data-time="${time}" aria-pressed="false" aria-label="${time}, ${lag} hours before forecast, attention weight ${percent} percent${top?', highest weight':''}" title="${time} · t−${lag} · ${percent}%${top?' · highest weight':''}" class="${top?'hl-highest':''}" style="--level:${Math.min(75,Math.round(15+weight*350))}%"><span>${time.slice(5,10)}</span><span>${time.slice(11)}</span><small>t−${lag}</small></button>`}).join('');
    $('hl-attention-top').innerHTML=`<strong>Highest weight: ${topTime} (t−${topLag}) · ${(maxWeight*100).toFixed(2)}%</strong><p>This internal representation received the most weight for the selected forecast. Review sales around that time and compare with promotions, stock or local events before drawing conclusions.</p>`;
    $('hl-attention-detail').textContent=`Select any past hour to see its timestamp and weight. The regularized model ${diffText(row.actual,reg)} at the selected forecast time.`;
    heat.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{heat.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');$('hl-attention-detail').textContent=`${b.dataset.time} was ${b.dataset.lag} hour(s) before the forecast (t−${b.dataset.lag}). Its internal representation received ${(Number(b.dataset.weight)*100).toFixed(2)}% of the attention weight.`}));
  }
  [store,model,day].forEach(x=>x.addEventListener('change',chart)); timestamp.addEventListener('change',showAttention); chart();
  const profile=data.hour_profile, profileMax=Math.max(...profile)*1.1;
  $('hl-profile').innerHTML=profile.map((v,i)=>`<rect x="${30+i*21}" y="${160-v/profileMax*130}" width="14" height="${v/profileMax*130}" rx="2" fill="var(--accent)"/>`).join('')+'<path class="axis" d="M25 160H545"/><text x="30" y="185">00:00</text><text x="270" y="185" text-anchor="middle">12:00</text><text x="535" y="185" text-anchor="end">23:00</text><text x="30" y="20">Average sales quantity per store-hour</text>';
  document.querySelectorAll('.hl-load').forEach(x=>x.remove());
})();
