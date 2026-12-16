if(window.self!==window.top)document.documentElement.classList.add('embedded');
(() => {
 const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
 const list=all('.chapter'),tour=$('#tour'),zoom=$('#zoom'),words=JSON.parse($('#words').textContent);
 let current=0;
 function step(i){
  if(i>=list.length){tour.close();return}
  current=Math.max(0,i);
  const el=list[current],part=q=>el.querySelector(q).outerHTML;
  $('#progress').textContent=(current+1)+' / '+list.length;
  $('#previous').disabled=!current;
  $('#next').textContent=current===list.length-1?words[9]:words[8];
  $('.tourbody').innerHTML='<div class="pics">'+Array.from(el.querySelectorAll('.shot'),a=>a.outerHTML).join('')+'</div><div>'+part('h2')+part('.path')+part('.steps')+part('.note')+'</div>';
  if(!tour.open)tour.showModal();
  tour.scrollTop=0;
 }
 $('#language').onchange=e=>location.href=e.target.value+'.html'+location.hash;
 $('.print').onclick=()=>window.print();
 all('[data-tour]').forEach(b=>b.onclick=()=>step(0));
 $('#previous').onclick=()=>step(current-1);
 $('#next').onclick=()=>step(current+1);
 $('#end').onclick=()=>tour.close();
 $('#dismiss').onclick=()=>zoom.close();
 document.addEventListener('click',e=>{
  const shot=e.target.closest('.shot'); if(!shot)return;
  if(zoom.open){zoom.close();return}
  const view=$('.zoomview');
  view.innerHTML=shot.outerHTML;zoom.showModal();
  const pin=view.querySelector('.spot');
  if(pin)pin.scrollIntoView({block:'center',inline:'center',behavior:'instant'});
 });
 tour.addEventListener('keydown',e=>{
  if(zoom.open)return;
  if(e.key==='ArrowRight')step(current+1);
  if(e.key==='ArrowLeft')step(current-1);
 });
 const nav=all('.rail a');
 function sync(){
  const target=list.filter(x=>x.getBoundingClientRect().top<=145).at(-1);
  nav.forEach((a,i)=>a.classList.toggle('current',list[i]===target));
 }
 window.addEventListener('scroll',sync,{passive:true});sync();
})();
