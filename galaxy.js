// A read-only world map. The sandbox never calls save or reads personal data.
const galaxyWorlds=[
 ['Academy',196,'Learning and coursework','Turn one reading or assignment into an observable next step.'],
 ['Sanctuary',42,'Faith and reflection','Make room for reflection without turning it into a score.'],
 ['Training',155,'Physical practice','Choose a session that fits the day, including a lighter option.'],
 ['Treasury',44,'Stewardship','Review one decision before spending or committing.'],
 ['Trading',274,'Market study','Review a rule or journal entry; the map never asks you to place a trade.'],
 ['Life',333,'Relationships and daily life','Choose a practical errand or make time for a person.'],
 ['Ministry',177,'Service and vocation','Choose one useful act or prepare an honest handoff.'],
 ['Style',20,'Presentation and wardrobe','Use what you have to prepare for a real occasion.'],
 ['Recovery',220,'Rest and recovery','Leave room for recovery; it is not a reward for productivity.']
];
const galaxyLinks=[['Recovery','Training','Rest can leave more room for movement.'],['Recovery','Academy','A rested work window may make studying easier.'],['Recovery','Life','Space in the day can make it easier to be present with people.'],['Academy','Ministry','A lesson can become something you share in service.'],['Sanctuary','Ministry','Reflection can inform how you serve.'],['Treasury','Trading','A budget can define what is off-limits before market decisions.'],['Treasury','Style','A spending limit can guide wardrobe choices.'],['Life','Style','A real occasion gives outfit planning a finish line.'],['Life','Sanctuary','Time set aside can protect reflection.']];
let galaxyOpen=false, galaxySelected=0, galaxyAngle=-.24, galaxyObserver;
const galaxyTau=Math.PI*2;
const galaxyCenters=galaxyWorlds.map((_,i)=>{const a=i*galaxyTau/9,r=1.72+(i%3)*.25;return [r*Math.cos(a),.25*Math.sin(3*a),r*Math.sin(a)]});
const galaxySphere=Array.from({length:8},(_,i)=>Array.from({length:14},(_,j)=>{
 const v=(k,l)=>{const a=k*Math.PI/8,b=l*galaxyTau/14;return [Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)]};
 return [v(i,j),v(i,j+1),v(i+1,j+1),v(i+1,j)];
})).flat();
const galaxyStars=(()=>{let seed=7;const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);return Array.from({length:780},(_,i)=>{const r=3.5*Math.pow(rand(),1.4),a=i%3*galaxyTau/3+r*1.6+(rand()-.5)*.8;return [r*Math.cos(a),(rand()-.5)*.4,r*Math.sin(a),rand()]})})();
function galaxyDraw(){
 const c=$('galaxy-map');if(!c)return;
 const g=c.getContext('2d');if(!g)return;
 const w=Math.max(1,c.clientWidth),h=Math.max(1,c.clientHeight),d=Math.min(2,devicePixelRatio||1);
 c.width=w*d;c.height=h*d;g.scale(d,d);
 const scale=Math.min(w/6.4,h/3.75),cos=Math.cos(galaxyAngle),sin=Math.sin(galaxyAngle);
 const rotate=([x,y,z])=>{const a=x*cos-z*sin,b=x*sin+z*cos;return [a,.84*y+.54*b,.84*b-.54*y]};
 const proj=point=>{const [x,y,z]=rotate(point),s=scale*7/(7+z);return [w/2+x*s,h/2+y*s,z,s]};
 const backdrop=g.createRadialGradient(w*.52,h*.48,1,w*.52,h*.48,Math.max(w,h)*.58);backdrop.addColorStop(0,'#243648');backdrop.addColorStop(.48,'#132133');backdrop.addColorStop(1,'#080e19');g.fillStyle=backdrop;g.fillRect(0,0,w,h);
 for(const [x,y,z,b] of galaxyStars){const [a,k]=proj([x,y,z]);g.fillStyle=`rgba(${b>.9?'241,211,161':'169,201,222'},${.13+b*.57})`;g.fillRect(a,k,b>.94?2:1,b>.94?2:1)}
 const centers=galaxyCenters.map(proj);
 for(const [a,b] of galaxyLinks){const i=galaxyWorlds.findIndex(x=>x[0]===a),j=galaxyWorlds.findIndex(x=>x[0]===b),on=i===galaxySelected||j===galaxySelected;g.strokeStyle=on?'#e9d5a2':'#748a9d70';g.lineWidth=on?1.6:1;g.beginPath();g.moveTo(...centers[i].slice(0,2));g.lineTo(...centers[j].slice(0,2));g.stroke()}
 const bodies=[...galaxyCenters,[0,0,0]].map((p,i)=>({p,i,q:proj(p)})).sort((a,b)=>b.q[2]-a.q[2]);
 for(const {p,i,q} of bodies){
  const core=i===9, selected=i===galaxySelected, hue=core?43:galaxyWorlds[i][1],r=core?.23:selected?.25:.17;
  if(selected){g.strokeStyle='#f8e8be';g.lineWidth=1;g.beginPath();g.arc(q[0],q[1],q[3]*r+5,0,galaxyTau);g.stroke()}
  const faces=galaxySphere.map((f,k)=>{const n=rotate(f[0].map((_,j)=>f.reduce((sum,v)=>sum+v[j],0)/4));return {n,k,points:f.map(v=>proj(v.map((x,j)=>p[j]+x*r)))}}).filter(f=>f.n[2]<.11).sort((a,b)=>b.n[2]-a.n[2]);
  for(const {n,k,points} of faces){const l=Math.max(0,-.44*n[0]-.32*n[1]-.7*n[2]);g.fillStyle=`hsl(${hue} ${core?79:47}% ${22+l*56+(k%4)*2}%)`;g.beginPath();g.moveTo(points[0][0],points[0][1]);for(const [x,y] of points.slice(1))g.lineTo(x,y);g.closePath();g.fill()}
  if(selected){g.fillStyle='#fff1cd';g.textAlign='center';g.font='600 13px system-ui';g.fillText(galaxyWorlds[i][0],Math.min(w-47,Math.max(47,q[0])),q[1]+q[3]*r+22)}
 }
 c.onclick=e=>{const b=c.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;const near=centers.map(([a,k,,s],i)=>({i,d:Math.hypot(a-x,k-y),radius:Math.max(16,s*.29)})).filter(p=>p.d<=p.radius).sort((a,b)=>a.d-b.d)[0];if(near)galaxySelect(near.i)};
}
function galaxySelect(i){
 if(!galaxyWorlds[i])return;
 galaxySelected=i;const [name,,subtitle,step]=galaxyWorlds[i];
 document.querySelectorAll('[data-world]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.world===name)));
 $('galaxy-detail').innerHTML=`<h3>${name}</h3><p class="muted">${subtitle}</p><p>${step}</p><ul>${galaxyLinks.filter(([a,b])=>a===name||b===name).map(([a,b,desc])=>`<li><strong>${a===name?b:a}</strong> · ${desc}</li>`).join('')}</ul>${name==='Academy'?'<p id="galaxy-quest"></p>':''}<button id="galaxy-visit" class="primary">Open ${name}</button>`;
 if(name==='Academy'){const task=s.tasks.find(t=>t.area===name&&!t.done);if(task)$('galaxy-quest').textContent='Open in HQ: '+task.name;else $('galaxy-quest').remove()}
 $('galaxy-visit').onclick=()=>{galaxyOpen=false;go(name)};
 galaxyDraw();
}
function galaxyRun(){
 const reserve=Number($('galaxy-reserve').value),cost=Number($('galaxy-choice').value),left=reserve-cost;
 $('galaxy-outcome').textContent=`Reserve left: ${Math.max(0,left)} of ${reserve} fictional blocks. ${left<0?'This plan asks for more blocks than are available. Try fewer commitments or a larger window.':left===0?'Nothing remains for interruptions. Compare leaving one block free.':'There is room for an interruption or an unplanned break.'}`;
}
function galaxyShow(open){galaxyOpen=open;render();$(open?'galaxy-heading':'galaxy-launch')?.focus();if(open)$('galaxy-heading')?.scrollIntoView({block:'start'})}
function galaxyMarkup(){return `<section id="galaxy" class="panel" aria-labelledby="galaxy-heading"><div class="galaxy-head"><div><h2 id="galaxy-heading" tabindex="-1">Ascension Galaxy</h2><p>Explore what supports what. Pick a world, then go do something there.</p></div><button id="galaxy-close" onclick="galaxyShow(false)">Back to HQ</button></div><div class="galaxy-grid"><div class="galaxy-scene"><canvas id="galaxy-map" aria-hidden="true"></canvas><div class="row galaxy-controls"><button id="galaxy-turn" onclick="galaxyAngle+=.4;galaxyDraw()">Rotate view</button><button onclick="galaxyAngle=-.24;galaxyDraw()">Reset view</button></div></div><div class="galaxy-information"><div class="row galaxy-worlds" role="group" aria-label="Life worlds">${galaxyWorlds.map(([name],i)=>`<button data-world="${name}" aria-pressed="false" onclick="galaxySelect(${i})">${name}</button>`).join('')}</div><section id="galaxy-detail" aria-label="Selected world" aria-live="polite"></section></div></div><p class="galaxy-key">Lines show possible supports, not measured effects or life scores. The map does not change your progress.</p><details id="galaxy-lab"><summary>Try a what-if scenario</summary><p>Compare two plans with the same starting reserve. This is fictional capacity, not a prediction about you.</p><div class="row"><label>Available blocks <select id="galaxy-reserve"><option>2</option><option selected>3</option><option>4</option></select></label><label>Planned commitments <select id="galaxy-choice"><option value="1">One block</option><option value="3">Three blocks</option></select></label><button id="galaxy-run" onclick="galaxyRun()">Run scenario</button></div><p id="galaxy-outcome" role="status">Nothing is saved or awarded here.</p></details></section>`}
const galaxyBaseRender=render;
render=function(){
 galaxyObserver?.disconnect();galaxyBaseRender();if(tab!=='HQ')return;
 const action=$('action-first');if(!action)return;
 if(!galaxyOpen){const launch=document.createElement('button');launch.id='galaxy-launch';launch.textContent='Explore the Galaxy';launch.onclick=()=>galaxyShow(true);action.insertAdjacentElement('afterend',launch);return}
 action.insertAdjacentHTML('afterend',galaxyMarkup());galaxySelect(galaxySelected);
 if(typeof ResizeObserver==='function'){galaxyObserver=new ResizeObserver(galaxyDraw);galaxyObserver.observe($('galaxy-map'))}
};
if(location.hash==='#galaxy')galaxyOpen=true;
