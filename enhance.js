(function(){
var fine=matchMedia('(hover:hover) and (pointer:fine)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
var hero=document.querySelector('.hero'),card=document.querySelector('.portrait-card');
if(hero&&fine&&!calm){
  hero.addEventListener('pointermove',function(e){
    var r=hero.getBoundingClientRect();
    hero.style.setProperty('--mx',(e.clientX-r.left)+'px');hero.style.setProperty('--my',(e.clientY-r.top)+'px');
    if(card){var b=card.getBoundingClientRect();
      var x=Math.max(-1,Math.min(1,(e.clientX-b.left-b.width/2)/(innerWidth/2)));
      var y=Math.max(-1,Math.min(1,(e.clientY-b.top-b.height/2)/(innerHeight/2)));
      card.style.setProperty('--ry',(x*7)+'deg');card.style.setProperty('--rx',(-y*5)+'deg');}
  });
  hero.addEventListener('pointerleave',function(){if(card){card.style.setProperty('--ry','0deg');card.style.setProperty('--rx','0deg');}});
}
var cases=Array.prototype.slice.call(document.querySelectorAll('.case-featured')),
    chips=Array.prototype.slice.call(document.querySelectorAll('.chip')),
    status=document.getElementById('stack-status'),
    idle='Select a technology to see where I used it.';
cases.forEach(function(c,i){c.id='case-'+(i+1)});
function names(c){return Array.prototype.map.call(c.querySelectorAll('.tech-list span'),function(s){return s.textContent.trim()})}
function reset(){chips.forEach(function(x){x.setAttribute('aria-pressed','false')});
  cases.forEach(function(c){c.classList.remove('is-dim');c.querySelectorAll('.tech-list span').forEach(function(s){s.classList.remove('hit')})});}
chips.forEach(function(ch){ch.addEventListener('click',function(){
  var was=ch.getAttribute('aria-pressed')==='true';reset();status.textContent=idle;if(was)return;
  var t=ch.dataset.tech;ch.setAttribute('aria-pressed','true');
  var used=cases.filter(function(c){return names(c).indexOf(t)>-1});
  cases.forEach(function(c){
    if(used.indexOf(c)<0){c.classList.add('is-dim');return}
    c.querySelectorAll('.tech-list span').forEach(function(s){if(s.textContent.trim()===t)s.classList.add('hit')});});
  status.textContent='';
  if(!used.length){status.textContent=t+' is part of my wider experience, not shown in a featured project.';return}
  status.append(t+' is used in ');
  used.forEach(function(c,i){var a=document.createElement('a');a.href='#'+c.id;a.textContent=c.querySelector('h3').textContent;
    if(i)status.append(' and ');status.append(a);});
  status.append('.');
});});
})();
