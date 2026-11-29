// A starter is a separate, self-reported action, never quest completion or XP.
function actionState(){return playState().actionFirst||{}}
const actionPlaces={cafe:['Café or shared table','When you sit down, open the one thing you need before opening anything else.'],quiet:['Quiet desk','Clear one spot, quiet notifications, and open the task.'],anywhere:['Where I am','Leave only the thing you need for this step in front of you.']};
function actionSetPlace(place){if(!Object.hasOwn(actionPlaces,place))return;playState().actionFirst={...actionState(),place};save();$('action-cue').textContent=actionPlaces[place][1]}
function actionSetup(cfg){const place=Object.hasOwn(actionPlaces,cfg.place)?cfg.place:'anywhere';return `<details id="action-setup"><summary>Make starting easier</summary><label for="action-place">Where will you work?</label><select id="action-place" onchange="actionSetPlace(this.value)">${Object.entries(actionPlaces).map(([key,[label]])=>`<option value="${key}" ${key===place?'selected':''}>${label}</option>`).join('')}</select><p id="action-cue" aria-live="polite">${actionPlaces[place][1]}</p><p class="muted">“I’m here to make a beginning, not to finish everything.”</p></details>`}
function actionSave(next,focus){playState().actionFirst=next;save();render();$(focus)?.focus()}
function actionPick(){return playPicks().find(p=>!p.slug)||null}
function actionActive(){const a=actionState().active;return a&&s.tasks.some(t=>t.id===a.id&&!t.done)?a:null}
function actionStart(){
 const cfg=actionState();if(cfg.restDay===dayKey()||actionActive())return;
 const p=actionPick();if(!p)return;
 actionSave({...cfg,active:{id:p.id,ends:Date.now()+300000}},'action-heading');
}
function actionEnd(log){
 const a=actionActive();if(!a)return;
 const next={...actionState()};delete next.active;
 if(log){const proof=$('action-proof')?.value.trim().slice(0,140);next.lastStep={id:a.id,day:dayKey(),...(proof?{proof}:{})}}
 actionSave(next,'action-heading');
}
function actionRest(){
 const next={...actionState()};
 if(next.restDay===dayKey())delete next.restDay;
 else {next.restDay=dayKey();delete next.active}
 actionSave(next,'action-rest');
}
function actionTime(a){const seconds=Math.max(0,Math.ceil((a.ends-Date.now())/1000));return seconds?`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`:'Time’s up. Log the step if you took it.'}
function renderActionFirst(){
 const cfg=actionState(),rest=cfg.restDay===dayKey(),a=actionActive();
 const t=rest?null:a?s.tasks.find(t=>t.id===a.id):actionPick();
 const last=cfg.lastStep?.day===dayKey()?cfg.lastStep:null;
 const body=rest?'<p>Make space for Sabbath, rest, worship, or connection. No action to log and no points to earn here.</p>':t?`<p class="action-quest">${esc(t.name)}</p><p>${esc(t.step?.trim()||'Open what you need and make one small, visible change.')}</p>${a?`<output id="action-clock" aria-label="Starter time remaining" aria-live="off">${actionTime(a)}</output><p class="muted">Work in your own document or offline. This step doesn’t complete the quest.</p><label for="action-proof">What changed? (Optional)</label><input id="action-proof" type="text" maxlength="140" placeholder="e.g. Wrote three rough bullets"><div class="row action-options"><button class="primary" id="action-mark" onclick="actionEnd(true)">I took the step</button><button id="action-stop" onclick="actionEnd(false)">Stop without logging</button></div>`:`<div class="row"><button class="primary" id="action-start" onclick="actionStart()">Start 5 minutes</button></div>${actionSetup(cfg)}`}`:'<p>No eligible quest fits your current Play settings. Use Play Today to pick a practice or adjust your time when you’re ready.</p>';
 return `<section id="action-first" class="panel" aria-labelledby="action-heading"><h2 id="action-heading" tabindex="-1">${rest?'Room to rest':a?'Take the step':'One useful step'}</h2>${!rest&&!a&&last?`<p class="action-feedback" role="status"><strong>First step logged.</strong>${last.proof?' '+esc(last.proof):''} You can close HQ and stop here, or keep working off-screen.</p>`:''}${body}<div class="row action-options"><button id="action-rest" onclick="actionRest()">${rest?'Show work suggestions':a?'End starter and choose rest':'Sabbath / rest today'}</button></div></section>`;
}
const renderBeforeAction=render;
render=function(){renderBeforeAction();if(tab==='HQ')document.querySelector('.mast')?.insertAdjacentHTML('beforebegin',renderActionFirst())};
setInterval(()=>{const el=$('action-clock');if(el){const a=actionActive();if(a)el.textContent=actionTime(a)}},1000);
