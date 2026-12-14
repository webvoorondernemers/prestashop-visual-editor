/**
 * Copyright © 2026 webvoorondernemers.nl
 * Licensed under the Academic Free License version 3.0
 * SPDX-License-Identifier: AFL-3.0
 */
(()=>{
'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const color=(s,d='transparent')=>/^#[0-9a-f]{6}$/i.test(s)?s:d;
const safe=s=>{s=String(s||'').trim();return /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#|\?)/i.test(s)&&!/[\\\x00-\x1f]/.test(s)?s:'#'};
const num=(n,d=0,max=2000)=>Math.min(max,Math.max(0,Number.isFinite(+n)?+n:d));
const fonts=['Arial','Georgia','Verdana','Trebuchet MS','Tahoma','Courier New','Times New Roman','system-ui'];
const pick=(s,options)=>options.includes(s)?s:options[0];
function render(nodes,theme,site,current=0,edit=false){
const tr=site.tr||(s=>s);
const pal=k=>color(theme[k],'#263232'),paint=(x,d)=>['ink','paper','accent'].includes(x)?pal(x):color(x,d);
const link=s=>esc(s==='@home'?site.urls.index:s?.startsWith?.('@')?safe(site.urls[s.slice(1)]):safe(s));
function draw(n){
 const id=esc(String(n.id).replace(/[^\w-]/g,'')),t=n.type,tag=t==='title'?pick(n.tag,['h2','h1','h3','h4']):t==='text'?'p':t==='quote'?'blockquote':t==='faq'?'details':t==='rule'?'hr':'div';
 const css=[],prop=(k,v)=>css.push('--sb-'+k+':'+v),px=(k,d,max)=>num(n[k]??d,d,max)+'px';
 const lines=s=>esc(s).replace(/\n/g,'<br>'),parts=s=>String(s||'').split('\n').filter(Boolean).map(l=>l.split('|').map(v=>v.trim()));
 const img=(src,alt)=>'<img loading="lazy" src="'+esc(safe(src))+'" alt="'+esc(alt)+'">';
 const a=(txt,url,cls='')=>'<a class="'+cls+'" href="'+link(url)+'">'+lines(txt)+'</a>';
 const txt=lines(t==='category'&&site.category?site.category:n.text),align=pick(n.align,['left','center','right']),ids=String(n.ids||'').split(',').map(Number).filter(x=>x>0);
 const products=(ids.length?ids:[Number(current)]).map(id=>site.products.find(p=>+p.id===id)).filter(Boolean);
 const p=products[0];
 const size=num(n.size??(t==='title'?40:16),16,180);
 prop('fg',paint(n.fg,'inherit'));prop('bg',paint(n.bg,'transparent'));prop('radius',px('radius',0,300));
 prop('size',size+'px');prop('sm',px('sm',Math.min(size,32),180));prop('md',px('md',Math.min(size,46),180));prop('weight',num(n.weight??(t==='title'?400:400),400,900));
 prop('align',align);prop('family',n.font?pick(n.font,fonts):t==='title'||t==='quote'?pick(theme.heading,fonts):pick(theme.font,fonts));
 prop('columns',num(n.cols||1,1,6));prop('smallcols',num(n.mobileCols||1,1,4));prop('gap',px('gap',16,150));
 prop('limit',n.width?px('width',1200,2400):'100%');prop('height',px('height',0,1200));prop('mobileheight',px('mobileHeight',Math.min(num(n.height),420),1200));
 prop('pad',px('pad',0,320));prop('side',px('side',num(n.pad),400));prop('mpad',px('mobilePad',Math.min(24,num(n.pad)),150));prop('mside',px('mobileSide',Math.min(22,num(n.side??n.pad)),150));
 prop('v',pick(n.vertical,['center','start','end','stretch']));prop('tracking',num(n.tracking,0,20)+'px');prop('leading',num(n.leading??(t==='title'?1.09:1.55),1.5,3));
 prop('pos',num(n.x??50,50,100)+'% '+num(n.y??50,50,100)+'%');
 if(n.bgImage&&safe(n.bgImage)!=='#'){
  let opacity=num(n.shade,0,100)/100;
  prop('photo','linear-gradient(rgba(0,0,0,'+opacity+'),rgba(0,0,0,'+opacity+')),url("'+safe(n.bgImage).replace(/["'<>();{}]/g,encode)+'")');
 }
 function encode(x){return '%'+x.charCodeAt(0).toString(16)}
 let inner=txt,cls='sbx sbx-'+t;
 if(n.hideMobile&&!edit)cls+=' sbx-nomob';if(n.hideDesktop&&!edit)cls+=' sbx-nodesk';
 if(n.mast)cls+=' sbx-mast';if(n.outline)cls+=' sbx-outline';if(n.wide)cls+=' sbx-wide';
 const empty=edit?'<span class="sbx-missing">'+esc(tr("Choose a product"))+'</span>':'';
 switch(t){
 case 'box':inner='<div class="sbx-grid">'+((n.children||[]).map(draw).join('')||(edit?'<span class="sbx-empty">＋ '+esc(tr("Drag a block here"))+'</span>':''))+'</div>';break;
 case 'native':inner='<div data-native="1">'+(edit?'<div class="sbx-empty">PrestaShop · '+esc(tr("Shop content"))+'<br><small>'+esc(tr("Native shop features appear here."))+'</small></div>':'')+'</div>';break;
 case 'image':case 'cover':case 'logo':{
 const src=t==='logo'?site.logo:t==='cover'?p?.img:n.src;
 const pic=src&&safe(src)!=='#'?img(src,n.alt||p?.name||''):edit?'<span class="sbx-empty">'+esc(tr("Select an image"))+'</span>':'';
 inner=n.url?'<a href="'+link(n.url)+'">'+pic+'</a>':pic;break}
 case 'button':inner=a(n.text,n.url,'sbx-btn');break;
 case 'link':inner=a(n.text,n.url);break;
 case 'account':case 'cart':case 'contact':inner=a(n.text,site.urls[t==='account'?'my-account':t]);break;
 case 'badge':inner='<span>'+txt+'</span>';break;
 case 'faq':inner='<summary>'+txt+'</summary><div>'+lines(n.body)+'</div>';break;
 case 'quote':inner=txt+'<small>'+esc(n.body)+'</small>';break;
 case 'video':inner=safe(n.src)!=='#'?'<video controls preload="metadata" playsinline src="'+esc(safe(n.src))+'"></video>':(edit?esc(tr("Select a video URL")):'');break;
 case 'chips':inner=parts(n.body).map(([v,label])=>'<span><i style="background:'+color(v)+'"></i>'+esc(label)+'</span>').join('');break;
 case 'nav':inner=parts(n.body).map(([title,u])=>a(title,u)).join('');break;
 case 'gallery':inner='<div class="sbx-grid">'+parts(n.body).filter(([u])=>safe(u)!=='#').map(([u,l])=>'<figure>'+img(u,l)+'<figcaption>'+esc(l)+'</figcaption></figure>').join('')+'</div>';break;
 case 'timer':inner=txt+' <time data-sb-end="'+esc(n.body)+'">'+esc(n.body)+'</time>';break;
 case 'features':inner='<div class="sbx-grid">'+parts(n.body).map(([label,v])=>'<div><b>'+esc(label)+'</b><br>'+esc(v)+'</div>').join('')+'</div>';break;
 case 'products':case 'product':inner=products.length?'<div class="sbx-grid">'+(t==='product'?products.slice(0,1):products).map(q=>'<a href="'+link(q.url)+'">'+(q.img?img(q.img,q.name):'')+'<b>'+esc(q.name)+'</b><span'+(current&&!ids.length?' class="sbx-liveprice"':'')+'>'+esc(q.price)+'</span></a>').join('')+'</div>':empty;break;
 case 'price':case 'productname':inner=p?esc(p[t==='price'?'price':'name']):empty;if(t==='price'&&current&&!ids.length)cls+=' sbx-liveprice';break;
 case 'shopname':inner=a(site.name,site.urls.index);break;
 case 'search':inner='<form action="'+link(site.urls.search)+'" method="get"><input type="hidden" name="controller" value="search"><input aria-label="'+esc(n.text)+'" placeholder="'+esc(n.text)+'" name="s" required><button aria-label="'+esc(tr("Search"))+'">→</button></form>';break;
 case 'rule':case 'space':inner='';break;
 }
 return '<'+tag+' class="'+esc(cls)+'" style="'+esc(css.join(';'))+'" '+(n.anchor?'id="'+esc(String(n.anchor).replace(/[^\w-]/g,''))+'" ':'')+(edit?'data-node="'+id+'" draggable="true" tabindex="0"':'')+'>'+inner+(tag==='hr'?'':'</'+tag+'>');
}
return '<div class="sb-site" style="--sb-ink:'+pal('ink')+';--sb-paper:'+pal('paper')+';--sb-accent:'+pal('accent')+';--sb-round:'+num(theme.radius,0,80)+'px">'+nodes.map(draw).join('')+'</div>'
}
function clocks(root){
 for(const el of root.querySelectorAll('[data-sb-end]')){
 const d=Date.parse(el.dataset.sbEnd);if(!Number.isFinite(d))continue;
 const left=Math.max(0,Math.floor((d-Date.now())/1000));
 el.textContent=Math.floor(left/86400)+'d '+[left/3600%24,left/60%60,left%60].map(v=>String(Math.floor(v)).padStart(2,'0')).join(' : ');
 }
}
const data=document.getElementById('visualeditor-data');
if(!data){window.SB={esc,render,fonts,safe,clocks};return}
const {site,key,pages,theme,current}=JSON.parse(data.textContent);
site.tr=s=>s==='Search'?(document.querySelector('input[name=s]')?.placeholder||s):s;
for(const [k,pg] of Object.entries(pages)){
 const host=k==='header'?document.querySelector('#header,body>header'):k==='footer'?document.querySelector('#footer,body>footer'):document.querySelector('main#wrapper > #center-column, main#wrapper > .columns-container')||document.querySelector('#content-wrapper')||document.querySelector('#main-content:not(:empty)')||document.querySelector('main')||document.querySelector('#wrapper');
 if(!host||pg.mode==='off'||host.closest('form'))continue;
 const slot=document.createElement('div');slot.dataset.visualeditor=k;
 slot.innerHTML=render(pg.nodes,theme,site,key.split(':')[0]==='product'?current:0,false);
 const native=slot.querySelector('[data-native]');
 if(pg.mode==='replace'&&native){
   const ix=pg.nodes.findIndex(n=>n.type==='native');
   if(ix<0)continue;
   for(const [where,nodes] of [['before',pg.nodes.slice(0,ix)],['after',pg.nodes.slice(ix+1)]]){
    if(!nodes.length)continue;
    const piece=slot.cloneNode(false);piece.innerHTML=render(nodes,theme,site,current,false);host[where](piece);
   }
 }else if(pg.mode==='replace'&&['home','header','footer','cms','pagenotfound'].includes(k.split(':')[0])&&(slot.textContent.trim()||slot.querySelector('img,form,video,.sbx-box[style*="url("]'))){
   host.replaceChildren(slot);
 }else if(pg.mode==='after')host.after(slot);else host.before(slot);
}
if(document.querySelector('[data-visualeditor] .sbx-wide')){
 const fit=()=>document.querySelectorAll('[data-visualeditor] .sb-site').forEach(el=>el.style.setProperty('--ve-window',document.documentElement.clientWidth+'px'));
 fit();window.addEventListener('resize',fit,{passive:true});
}
// Hummingbird uses a direct text node with an accessible label. Classic wraps the amount.
function currentPrice(doc) {
 const source = doc.querySelector('.js-product-prices .product__price, .product__prices .product__price')
  || doc.querySelector('.product-prices .current-price-value')
  || doc.querySelector('.product-prices .current-price [itemprop="price"]:not(meta), .product-prices .current-price span')
  || doc.querySelector('.product-prices .current-price');
 if (!source) return '';
 const amount = source.cloneNode(true);
 amount.querySelectorAll('.visually-hidden, .sr-only, [hidden], del, .regular-price').forEach(label => label.remove());
 return amount.textContent.trim();
}
function sync() {
 const targets = document.querySelectorAll('[data-visualeditor] .sbx-liveprice');
 if (!targets.length) return;
 const value = currentPrice(document);
 targets.forEach(el => el.textContent = value);
}
sync();
window.prestashop?.on?.('updatedProduct', sync);
clocks(document);if(document.querySelector('[data-sb-end]'))setInterval(()=>clocks(document),1000);
})();
