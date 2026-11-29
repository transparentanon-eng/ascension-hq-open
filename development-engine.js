(function(){
'use strict';
const domains=[
 ['cognitive','Cognitive','Academy','Argument recall','Choose one argument; state its claim and two reasons without notes.','Check each statement against the source. Try the same method on an unfamiliar argument.',['creative','professional']],
 ['physical','Physical','Training','Movement practice','Practice a familiar movement at a comfortable workload.','Compare technique or reps under comparable conditions, without maxing out.',['emotional','discipline']],
 ['emotional','Emotional','Recovery','Recognizing overload','Identify a cue to pause and try one low-effort response.','Describe the situation and what changed. This is not a mental-health assessment.',['social','discipline']],
 ['social','Social','Life','Active listening','Ask one open question and paraphrase the answer.','Ask whether you captured the point; omit names in your note.',['leadership','emotional']],
 ['spiritual','Spiritual','Sanctuary','Text interpretation','Read a short passage in context and explain one interpretation.','Check the interpretation against surrounding text. Do not score faith.',['cognitive','leadership']],
 ['financial','Financial','Treasury','Budget review','Compare a spending category with your chosen budget.','Record the planned-versus-actual difference without account details.',['professional','discipline']],
 ['professional','Professional','Ministry','Clear handoffs','Write what is done, who owns the next step, and when it is due.','Ask whether the recipient can act without further explanation.',['leadership','social']],
 ['discipline','Discipline','Life','Restarting work','After a break, attempt one physical next step.','Record what was produced and what made restarting easier.',['cognitive','emotional']],
 ['creative','Creative','Academy','Iterative drafting','Sketch two different approaches to the same short brief.','Test each against a constraint and explain one revision.',['cognitive','professional']],
 ['leadership','Leadership','Ministry','Service follow-through','Confirm one useful next action and a handoff with others.','Check whether the agreed action was delivered; omit names.',['social','spiritual']]
].map(([id,label,area,skill,exercise,check,links])=>({id,label,area,skill,exercise,check,links}));
const layers={experience:'Experience',knowledge:'Knowledge',competency:'Competency',performance:'Performance'};
const intervals=[3,7,14,30];
function validDay(day){if(typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day))return false;const n=Date.parse(day+'T00:00:00Z');return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===day}
function planReview(day,result,streak){
 if(!validDay(day)||!['clear','retry'].includes(result))return null;
 const n=Number.isSafeInteger(streak)?Math.max(0,Math.min(streak,3)):0, delay=result==='retry'?1:intervals[n];
 const due=new Date(Date.parse(day+'T00:00:00Z')+delay*86400000).toISOString().slice(0,10);
 return validDay(due)?{due,streak:result==='retry'?0:Math.min(n+1,3)}:null;
}
const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
function logCheck(state,input){
 if(!object(state)||!object(input))return false;
 const {id,layer,day,schedule,result}=input,note=typeof input.note==='string'?input.note.trim():'';
 if(!domains.some(d=>d.id===id)||!Object.hasOwn(layers,layer)||!validDay(day)||!note||note.length>500)return false;
 const cfg=object(state.development)?state.development:{},records=Array.isArray(cfg.records)?cfg.records:[];
 if(records.some(r=>r?.id===id&&r.layer===layer&&r.day===day&&r.note===note))return false;
 const reviews={...(object(cfg.reviews)?cfg.reviews:{})},prior=reviews[id];
 if(layer==='knowledge'&&schedule===true&&prior?.lastDay!==day){const next=planReview(day,result,prior?.streak);if(next)reviews[id]={...next,lastDay:day};}
 state.development={...cfg,records:[...records,{id,layer,day,note,source:'self-report'}],reviews};return true;
}
if(typeof module==='object'&&module.exports){module.exports={domains,planReview,logCheck};return}
let active='cognitive',expanded=false;
function panel(){
 const d=domains.find(x=>x.id===active),cfg=s.development,date=dayKey(),review=cfg?.reviews?.[active];
 const records=(Array.isArray(cfg?.records)?cfg.records:[]).filter(x=>x?.id===active&&Object.hasOwn(layers,x.layer));
 const due=domains.filter(x=>validDay(cfg?.reviews?.[x.id]?.due)&&cfg.reviews[x.id].due<=date);
 return `<details id="development-map" class="panel" ${expanded?'open':''}><summary>Human development map</summary><p>Ten exploratory branches, not a score of human potential. These records are self-reported and never award XP.</p>${due.length?`<p>Optional recall due: ${due.map(x=>x.label).join(', ')}</p>`:''}<div class="row" role="group" aria-label="Development branches">${domains.map(x=>`<button type="button" data-development-id="${x.id}" aria-pressed="${active===x.id}">${x.label}</button>`).join('')}</div><h3>${d.skill}</h3><p>${d.exercise}</p><p><strong>Check:</strong> ${d.check}</p><div class="row"><span>Related:</span>${d.links.map(id=>`<button type="button" data-development-id="${id}">${domains.find(x=>x.id===id).label}</button>`).join('')}<button type="button" id="development-area">Open ${d.area}</button></div><dl class="development-layers">${Object.entries(layers).map(([key,label])=>`<div><dt>${label}</dt><dd>${records.filter(r=>r.layer===key).length} logged</dd></div>`).join('')}</dl><p>${validDay(review?.due)?`Next optional recall: <time>${review.due}</time>`:'No optional recall scheduled.'}</p><form id="development-form"><div class="row"><label>Evidence layer <select name="layer">${Object.entries(layers).map(([key,label])=>`<option value="${key}">${label}</option>`).join('')}</select></label><label>Recall result <select name="result" disabled><option value="retry">Needed notes or a retry</option><option value="clear">Recalled, then checked</option></select></label><label><input type="checkbox" name="schedule" disabled> Schedule another recall</label></div><label>What did you do or observe?<textarea name="note" required maxlength="500"></textarea></label><button type="submit">Save development note</button></form><p id="development-status" role="status"></p><details><summary>Recent notes</summary><ul>${records.slice(-8).reverse().map(r=>`<li>${esc(r.day)} · ${layers[r.layer]} · ${esc(r.note)}</li>`).join('')}</ul></details></details>`;
}
const base=render;
render=function(){base.apply(this,arguments);if(tab!=='Stats')return;const main=$('main');main.insertAdjacentHTML('afterbegin',panel());const root=$('development-map'), form=$('development-form'),f=form.elements;root.ontoggle=()=>{expanded=root.open};root.querySelectorAll('[data-development-id]').forEach(b=>b.onclick=()=>{active=b.dataset.developmentId;expanded=true;render();$('development-map').querySelector(`[aria-pressed="true"]`)?.focus()});$('development-area').onclick=()=>go(domains.find(d=>d.id===active).area);f.layer.onchange=()=>{f.result.disabled=f.schedule.disabled=f.layer.value!=='knowledge'};form.onsubmit=e=>{e.preventDefault();const input={id:active,layer:f.layer.value,day:dayKey(),note:f.note.value,result:f.result.value,schedule:f.schedule.checked};if(!logCheck(s,input)){$('development-status').textContent='Enter a new note; identical entries are not saved twice.';return}save();expanded=true;render();$('development-status').textContent='Note recorded. No XP added.';$('development-form').querySelector('button').focus()};};
})();
