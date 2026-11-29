(function(){
 'use strict';
 const bands=[['E',0,100],['D',1000,300],['C',4000,500],['B',9000,900],['A',18000,1400],['S',32000,2200]];
 function rankTrack(value){
  const points=Number.isFinite(value)?Math.max(0,Math.floor(value)):0;
  const [rank,start,step]=bands.findLast(b=>points>=b[1]);
  const level=Math.min(10,Math.floor((points-start)/step)+1),from=start+(level-1)*step;
  const to=rank==='S'&&level===10?null:from+step;
  return {rank,level,from,to,into:to===null?0:points-from,left:to===null?0:to-points};
 }
 if(typeof module==='object'&&module.exports){module.exports={rankTrack};return}
 let expanded=false;
 const base=render;
 render=function(){
   base.apply(this,arguments);if(tab!=='Character')return;
   const {rank,level,from,to,into,left}=rankTrack(xp());
   const label=rank+level;
   const next=to===null?'Top checkpoint reached.':`${left.toLocaleString()} XP to ${rankTrack(to).rank}${rankTrack(to).level}.`;
   $('main').insertAdjacentHTML('afterbegin',`<section id="rank-track" class="panel" aria-labelledby="rank-heading"><h2 id="rank-heading">Ascension rank · ${label}</h2><p>${level===10&&to!==null?'Promotion checkpoint. ':''}${next} Your existing level and spendable balance are unchanged.</p>${to===null?'':`<progress value="${into}" max="${to-from}" aria-label="Progress to next rank checkpoint"></progress>`}<details id="rank-roadmap" ${expanded?'open':''}><summary>Rank roadmap · E through S</summary><p>Each rank has ten checkpoints before the next promotion. A rest day adds no penalty; these are game milestones, not skill assessments.</p><div class="rank-bands">${bands.map(([r,start,step])=>`<section aria-label="Rank ${r}"><h3>${r} <small>${start.toLocaleString()} XP to enter</small></h3><ol>${Array.from({length:10},(_,i)=>{const k=r+(i+1);return `<li ${k===label?'aria-current="step"':''} title="${(start+i*step).toLocaleString()} XP">${k}</li>`}).join('')}</ol></section>`).join('')}</div></details></section>`);
   $('rank-roadmap').ontoggle=e=>{expanded=e.currentTarget.open};
 };
})();
