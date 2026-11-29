/* Fictional educational rules; these are not the assessment's rule weights. */
const merchantRules = [
  {id:'complaints', group:'complaints', perspective:'Customer harm', name:'Consumer complaints', detail:'Illustrative consumer harm signal', weight:45},
  {id:'complaints_detail', group:'complaints', perspective:'Customer harm', name:'Goods-not-received reports', detail:'Same fictional complaint group', weight:35},
  {id:'refunds', group:'refunds', perspective:'Customer harm', name:'Refund anomalies', detail:'Illustrative payment behaviour signal', weight:40},
  {id:'payments', group:'payer-wallet', perspective:'Account & network behaviour', name:'Unusual payer-wallet relationships', detail:'Illustrative relationship signal', weight:35},
  {id:'wallets', group:'destination', perspective:'Account & network behaviour', name:'Shared withdrawal destination', detail:'Illustrative relationship signal', weight:65},
  {id:'devices', group:'devices', perspective:'Account & network behaviour', name:'Shared owner devices', detail:'Illustrative device signal', weight:50},
  {id:'login', group:'security', perspective:'Account & network behaviour', name:'Rejected login attempts', detail:'Illustrative login signal', weight:75},
  {id:'withdrawals', group:'bank-fanout', perspective:'Account & network behaviour', name:'Bank account fan-out', detail:'Illustrative cash-out signal', weight:95}
];
const merchantBands = [
  {name:'None',min:0,max:25,range:'0–24',color:'var(--risk-green)',action:'No elevated review priority under these example rules.'},
  {name:'Low',min:25,max:50,range:'25–49',color:'var(--risk-blue)',action:'Monitor and review if additional indicators emerge.'},
  {name:'Medium',min:50,max:70,range:'50–69',color:'var(--risk-amber)',action:'Review the indicators and supporting evidence.'},
  {name:'High',min:70,max:100,range:'70–100',color:'var(--risk-red)',action:'Prioritise for human investigation; a score is not proof of fraud.'}
];
function calculateMerchantRisk(selected) {
  const base = Math.max(0, ...selected.map(rule => rule.weight));
  const count = new Set(selected.map(rule => rule.group)).size;
  const bonus = count >= 2 ? 10 : 0;
  const score = Math.min(100, base + bonus);
  const band = [...merchantBands].reverse().find(tier => score >= tier.min);
  return {base,count,bonus,score,band};
}
if (typeof module !== 'undefined') module.exports = {merchantRules, merchantBands, calculateMerchantRisk};
if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);
  const ruleBox = el('risk-rules');
  if (ruleBox) {
    const perspectives = [
      {name:'Customer harm', style:'harm', detail:'Consumer protection and fulfilment risk'},
      {name:'Account & network behaviour', style:'network', detail:'Account security and relational risk'}
    ];
    ruleBox.innerHTML = perspectives.map(p => `<fieldset class="risk-perspective ${p.style}"><legend>${p.name}</legend><p class="caption">${p.detail}</p>${merchantRules.filter(r => r.perspective === p.name).map(rule => `<label class="risk-rule"><input type="checkbox" value="${rule.id}"><span>${rule.name}<small>${rule.detail}</small></span><b>${rule.weight} pts</b></label>`).join('')}</fieldset>`).join('');
    const inputs = [...ruleBox.querySelectorAll('input')];
    const point = (score, radius) => [140-radius*Math.cos(score/100*Math.PI),135-radius*Math.sin(score/100*Math.PI)];
    el('risk-arcs').innerHTML = merchantBands.map(b => `<path d="M${point(b.min,112).join(' ')} A112 112 0 0 1 ${point(b.max,112).join(' ')}" stroke="${b.color}" stroke-width="14" fill="none"/>`).join('');
    function update() {
      const selected = merchantRules.filter(r => inputs.some(i => i.checked && i.value === r.id));
      const {base,count,bonus,score,band} = calculateMerchantRisk(selected);
      el('risk-perspectives').textContent = perspectives.filter(p => selected.some(r => r.perspective === p.name)).map(p => p.name).join(' + ') || 'None';
      el('risk-count').textContent = count;
      el('risk-base').textContent = base;
      el('risk-bonus').textContent = '+'+bonus;
      el('risk-score').textContent = score+' / 100';
      el('risk-score').style.color = band.color;
      el('risk-priority').textContent = band.name === 'None' ? 'No elevated investigation priority' : band.name+' investigation priority';
      el('risk-priority').style.color = band.color;
      el('risk-formula').textContent = `${base} + ${bonus} = ${score}${base+bonus>100?' (capped)':''}`;
      el('risk-selected').textContent = selected.length ? 'Selected: '+selected.map(r => r.name).join(' · ') : 'No rules selected.';
      el('risk-recommend').textContent = band.action;
      const [x,y] = point(score,91); el('risk-needle').setAttribute('x2',x); el('risk-needle').setAttribute('y2',y);
      el('risk-tiers').innerHTML = merchantBands.map(b => `<div class="risk-tier ${b===band?'active':''}" style="--tier:${b.color}"><strong>${b.name}</strong>${b.range}</div>`).join('');
    }
    inputs.forEach(i => i.addEventListener('change',update));
    el('risk-reset').addEventListener('click',() => {inputs.forEach(i => i.checked=false);update();});
    el('risk-example').addEventListener('click',() => {inputs.forEach(i => i.checked=['complaints','wallets'].includes(i.value));update();});
    update();
  }
}
