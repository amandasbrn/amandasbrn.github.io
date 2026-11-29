(async function () {
  const $ = id => document.getElementById(id);
  const names = {naive:'Seasonal naive', forest:'Random Forest', lstm:'LSTM baseline', attention:'LSTM + attention', regularized:'Regularized LSTM + attention'};
  let data;
  try {const response=await fetch('assets/hourlens-extract.json?v=20261129-2');if(!response.ok)throw Error();data=await response.json()}
  catch(e){document.querySelectorAll('.hl-load').forEach(x=>x.textContent='The forecast data could not be loaded. Check your connection and reload the page.');return}
  try {
  const metric=$('hl-metric'),store=$('hl-store'),day=$('hl-day'),time=$('hl-time'),model=$('hl-model');
  const fmt=n=>Number(n).toFixed(2);
  const pastTime=(stamp,lag)=>{const d=new Date(stamp.replace(' ','T')+':00Z');d.setUTCHours(d.getUTCHours()-lag);return d.toISOString().slice(0,16).replace('T',' ')};
  const shortTime=(stamp,lag)=>{const date=pastTime(stamp,lag);return `${date.slice(5,10)} ${date.slice(11)}`};
  const friendlyTime=stamp=>{const [date,clock]=stamp.split(' '),[year,month,day]=date.split('-').map(Number),[hour,minute]=clock.split(':').map(Number),months=['January','February','March','April','May','June','July','August','September','October','November','December'];return `${hour%12||12}:${String(minute).padStart(2,'0')} ${hour<12?'am':'pm'} on ${day} ${months[month-1]} ${year}`};
  function showMetric(){const k=metric.value,max=Math.max(...Object.values(data.metrics).map(x=>x[k]))*1.08;$('hl-metric-bars').innerHTML=Object.entries(names).map(([id,name])=>`<div><div class="m-barhead"><span>${name}</span><strong>${data.metrics[id][k].toFixed(4)}</strong></div><div class="m-track"><div style="width:${data.metrics[id][k]/max*100}%"></div></div></div>`).join('')}
  metric.addEventListener('change',showMetric);showMetric();
  store.innerHTML=Object.keys(data.series).sort((a,b)=>Number(a)-Number(b)).map(s=>`<option value="${s}">Store ${s}</option>`).join('');
  model.innerHTML=Object.entries(names).map(([key,name])=>`<option value="${key}">${name}</option>`).join('');model.value='lstm';
  function updateTimes(){const rows=data.series[store.value].filter(r=>r.time.startsWith(day.value)),old=time.value;time.innerHTML=rows.map(r=>`<option value="${r.time}">${r.time.slice(11)}</option>`).join('');time.value=rows.some(r=>r.time===old)?old:(rows.find(r=>r.time.endsWith('15:00'))?.time||rows[0].time);render()}
  function render(){
    const row=data.series[store.value].find(r=>r.time===time.value);if(!row)return;
    if (!Array.isArray(row.history) || row.history.length !== 24 || !Array.isArray(row.weights) || row.weights.length !== 24) throw Error('Incomplete forecast data');
    const prediction=row.pred.regularized,error=Math.abs(row.actual-prediction),weights=row.weights,maxWeight=Math.max(...weights),top=weights.indexOf(maxWeight);
    $('hl-context').innerHTML=`<div><span>Forecast · regularized attention</span><b>${fmt(prediction)}</b></div><div><span>Observed sales</span><b>${fmt(row.actual)}</b></div><div><span>Absolute error</span><b>${fmt(error)}</b></div>`;
    const maxSales=Math.max(1,...row.history),baseline=142;
    let hist='<path class="axis" d="M35 142H655"/>';
    row.history.forEach((value,i)=>{const h=value/maxSales*112,x=37+i*25.5,y=baseline-h,lag=24-i;hist+=`<rect x="${x}" y="${y}" width="17" height="${h}" rx="2" fill="var(--accent)"><title>${pastTime(row.time,lag)}: ${fmt(value)} observed sales</title></rect>`});
    hist+=`<text x="35" y="166">${shortTime(row.time,24)}</text><text x="345" y="166" text-anchor="middle">${shortTime(row.time,12)}</text><text x="655" y="166" text-anchor="end">${shortTime(row.time,1)}</text><text x="35" y="18">Observed sales · dataset units</text>`;$('hl-history').innerHTML=hist;
    const relevant=weights.map((weight,i)=>({weight,i})).sort((a,b)=>b.weight-a.weight||a.i-b.i).slice(0,4).sort((a,b)=>a.i-b.i);
    const arrow='<defs><marker id="hl-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="var(--accent)"/></marker></defs>';
    let connectors='',nodes='';relevant.forEach(({weight,i},j)=>{const y=12+j*69,lag=24-i,topNode=i===top,w=1+5*weight/maxWeight;connectors+=`<path d="M295 ${y+26} C370 ${y+26},385 146,465 146" fill="none" stroke="var(--accent)" stroke-width="${w.toFixed(2)}" opacity=".7" marker-end="url(#hl-arrow)"/>`;nodes+=`<g><rect x="4" y="${y}" width="290" height="52" rx="8" fill="${topNode?'color-mix(in srgb, var(--success) 18%, var(--surface))':`color-mix(in srgb, var(--accent) ${Math.round(10+weight/maxWeight*30)}%, var(--surface))`}" stroke="${topNode?'var(--success)':'var(--line-strong)'}" stroke-width="${topNode?3:1}"/><text x="17" y="${y+21}" class="hl-svg-strong">${shortTime(row.time,lag)} · ${fmt(row.history[i])} sales</text><text x="17" y="${y+41}" class="hl-svg-muted">${(weight*100).toFixed(1)}% attention${topNode?' · highest':''}</text></g>`});
    $('hl-attention-flow').innerHTML=arrow+connectors+nodes+`<rect x="468" y="108" width="202" height="76" rx="9" fill="var(--surface-raised)" stroke="var(--accent)"/><text x="482" y="130" class="hl-svg-muted">Forecast · ${row.time.slice(11)}</text><text x="482" y="159" class="hl-svg-value">${fmt(prediction)}</text><text x="482" y="176" class="hl-svg-muted">sales · dataset units</text>`;
    $('hl-mobile-flow').innerHTML=relevant.map(({weight,i})=>`<div class="hl-mobile-node ${i===top?'hl-mobile-top':''}" style="--level:${Math.round(10+weight/maxWeight*30)}%"><strong>${shortTime(row.time,24-i)} · ${fmt(row.history[i])} sales</strong><small>${(weight*100).toFixed(1)}% attention${i===top?' · highest':''}</small></div><div class="hl-mobile-arrow" style="--weight:${(1+5*weight/maxWeight).toFixed(1)}px" aria-hidden="true">↓</div>`).join('')+`<div class="hl-mobile-output"><small>Forecast · ${row.time.slice(11)}</small><strong>${fmt(prediction)} sales</strong></div>`;
    const topStamp=pastTime(row.time,24-top), weightPct=(maxWeight*100).toFixed(1), ties=weights.filter(w=>w===maxWeight).length;
    const relative=ties>1?'one of the highest attention weights':'the highest attention weight';
    const topDescription=24-top===24?'at the same hour on the previous day':`${24-top} hour${24-top===1?'':'s'} earlier`;
    const roundedDiff=Number(fmt(prediction-row.actual));
    const outcome=roundedDiff===0?`matched observed sales of ${fmt(row.actual)} units to two decimal places`:`${roundedDiff>0?'overestimated':'underestimated'} observed sales of ${fmt(row.actual)} units by ${fmt(Math.abs(prediction-row.actual))} units`;
    $('hl-insight').innerHTML=`<p><strong>What the model emphasised:</strong> For the forecast at ${friendlyTime(row.time)}, the model gave ${relative} (${weightPct}%) to its internal representation for ${friendlyTime(topStamp)}, ${topDescription}. Observed sales then were ${fmt(row.history[top])} units; the other positions received the remaining attention.</p><p><strong>What happened:</strong> The forecast was ${fmt(prediction)} units and ${outcome}. A team could review stock, staffing and local events around the highlighted times before deciding what to do.</p>`;
    $('hl-heat').innerHTML=weights.map((weight,i)=>{const lag=24-i,label=pastTime(row.time,lag),pct=(weight*100).toFixed(2);return `<button type="button" data-i="${i}" aria-pressed="false" aria-label="${label}, observed sales ${fmt(row.history[i])}, attention ${pct} percent${i===top?', highest weight':''}" title="${label}: ${fmt(row.history[i])} sales; ${pct}% attention" class="${i===top?'hl-highest':''}" style="--level:${Math.round(10+weight/maxWeight*45)}%"><span>${label.slice(5,10)}</span><span>${label.slice(11)}</span><small>${pct}%</small></button>`}).join('');
    $('hl-detail').textContent='Select an hour to inspect it.';$('hl-heat').querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('#hl-heat button').forEach(x=>x.setAttribute('aria-pressed','false'));button.setAttribute('aria-pressed','true');const i=Number(button.dataset.i);$('hl-detail').textContent=`${pastTime(row.time,24-i)}: ${fmt(row.history[i])} observed sales, ${(weights[i]*100).toFixed(2)}% attention.`}));
    $('hl-comparison').textContent=`${names[model.value]} forecast for ${row.time}: ${fmt(row.pred[model.value])}; observed sales: ${fmt(row.actual)}; absolute error: ${fmt(Math.abs(row.pred[model.value]-row.actual))}. The attention view always uses the regularized model.`;
  }
  [store,day].forEach(x=>x.addEventListener('change',updateTimes));[time,model].forEach(x=>x.addEventListener('change',render));updateTimes();document.querySelectorAll('.hl-load').forEach(x=>x.remove());
  } catch(e) {
    console.error('HourLens explorer failed to initialise:', e);
    document.querySelectorAll('.hl-load').forEach(x=>x.textContent='The forecast explorer could not load. Please reload the page to get the latest version.');
  }
})();
