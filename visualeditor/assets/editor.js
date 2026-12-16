/**
 * Copyright © 2026 webvoorondernemers.nl
 * Licensed under the Academic Free License version 3.0
 * SPDX-License-Identifier: AFL-3.0
 */
(()=>{
'use strict';
const $=q=>document.querySelector(q),{esc:e,render,fonts,safe}=window.SB,boot=JSON.parse($('#boot').textContent),{site,pages,types}=boot,st=boot.state,frame=$('#preview'),panel=$('#panel'),dialog=$('#dialog');
const packs=boot.locales,rawPages={...pages},copyForShop=en=>packs[ui]?.examples?.[en]??en;
let ui='en';try{ui=localStorage.getItem('visualeditor.lang')||'en'}catch{}
function tr(s){return Object.hasOwn(packs[ui].messages,s)?packs[ui].messages[s]:s}
function setUI(code){
 ui=Object.hasOwn(packs,code)?code:'en';document.documentElement.lang=ui;
 document.title=tr('Visual editor')+' · '+site.name;frame.title=tr('Shop preview');
 for(const k in rawPages)pages[k]=tr(rawPages[k]);
 site.tr=tr;localize();localRecipes();localLooks();
}
function chooseUI(){
 return '<select id="uiLang" title="'+e(tr('Editor language'))+'" aria-label="'+e(tr('Editor language'))+'">'+['en',...Object.keys(packs).filter(k=>k!=='en')].map(k=>'<option value="'+e(k)+'" '+(ui===k?'selected':'')+'>'+e(k.toUpperCase())+' · '+e(packs[k].language)+'</option>').join('')+'</select>'
}
const css=new URL('shop.css?v=019',document.currentScript.src).href;
const clone=x=>JSON.parse(JSON.stringify(x)),uid=()=> 'n'+crypto.getRandomValues(new Uint32Array(2)).join('');
const icons={looks:'M3 3h8v8H3zM15 3h6v5h-6zM3 15h8v6H3zM15 12h6v9h-6z',
plus:'M12 5v14M5 12h14',add:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM17.5 14v7M14 17.5h7',layers:'m3 7 9-5 9 5-9 5zM3 12l9 5 9-5M3 17l9 5 9-5',pages:'M5 2h10l4 4v16H5zM14 2v6h5M8 12h8M8 16h6',style:'M3 4h18v6H3zM6 10v4h12v-4M12 14v7',library:'M3 3h18v18H3zM3 9h18M10 9v12',time:'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l4 2',gear:'M4 6h7M15 6h5M11 3h4v6h-4zM4 17h3M11 17h9M7 14h4v6H7z',back:'M10 5 3 12l7 7M3 12h18',down:'m6 9 6 6 6-6',up:'m6 15 6-6 6 6',right:'m9 6 6 6-6 6',monitor:'M2 3h20v14H2zM12 17v4M8 21h8',tablet:'M5 2h14v20H5zM11 19h2',mobile:'M7 2h10v20H7zM11 19h2',undo:'M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6v2',redo:'m15 5 6 6-6 6M21 11H10a6 6 0 0 0-6 6v2',eye:'M2 12Q12 -3 22 12Q12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',close:'M5 5l14 14M5 19 19 5',copy:'M8 8h13v13H8zM4 16H3V3h13v1',delete:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7',search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0M16 16l6 6',tick:'m4 12 5 5L20 6',save:'M4 3h13l4 4v14H4zM8 3v6h8V3M8 21v-8h9v8',text:'M3 5h18M3 10h13M3 15h18M3 20h9',title:'M4 4h16v4M4 8V4M12 4v16M8 20h8',image:'M3 3h18v18H3zM3 17l5-5 4 4 4-5 5 6M9 8a1 1 0 1 1-2 0 1 1 0 0 1 2 0',box:'M2 5h20v14H2zM12 5v14',button:'M11 17H2V6h20v8M13 12l2 10 2-4 5-2z',rule:'M2 12h20',space:'M3 4h18M3 20h18M12 8v8M9 10l3-3 3 3M9 14l3 3 3-3',faq:'M3 4h18v16H3zM3 12h18M7 8h4M7 16h4M16 8h2M16 16h2',quote:'M3 5h7v8l-5 6H3l3-7H3zM14 5h7v8l-5 6h-2l3-7h-3z',video:'M3 4h18v16H3zM10 9l5 3-5 3z',chips:'M12 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M22 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',badge:'M3 3h9l10 10-9 9L3 12zM8 8h.1',product:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 4l9 5',cart:'M2 4h3l3 12h11l3-9H6M10 20h.1M18 20h.1',account:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 7 0 0 1 16 0',link:'M9 15l6-6M13 6l2-2a4 4 0 0 1 6 6l-4 4q-3 3-6 0M11 18l-2 2a4 4 0 0 1-6-6l4-4q3-3 6 0',edit:'M3 21l5-1L21 7l-4-4L4 16zM14 6l4 4',drag:'M9 5h.3M15 5h.3M9 12h.3M15 12h.3M9 19h.3M15 19h.3',download:'M12 3v12M6 10l6 6 6-6M3 17v4h18v-4',help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4 3l-1 2M12 17h.1',star:'m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3z'};
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(icons[k]||icons[({features:'box',productname:'title',price:'badge',shopname:'title',nav:'text',cover:'image',products:'add',logo:'image',gallery:'image',timer:'time',native:'layers',contact:'account',category:'pages',notice:'text'})[k]]||icons.box)+'"/></svg>';
const btn=(a,k,title,label='',cls='')=>'<button data-a="'+e(a)+'" aria-label="'+e(title)+'" title="'+e(title)+'" class="'+cls+'">'+(k?icon(k):'')+e(label)+'</button>';
const tiny=(a,k,t)=>btn(a,k,t,'','tiny'),group=(l,s)=>'<h3>'+e(l)+'</h3>'+s;
let label,looks,recipes;function localize(){const names=[tr("Section"),tr("Heading"),tr("Text"),tr("Image"),tr("Button"),tr("Divider"),tr("Spacer"),tr("FAQ"),tr("Quote"),tr("Video"),tr("Gallery"),tr("Swatches"),tr("Badge"),tr("Countdown"),tr("Product grid"),tr("Product card"),tr("Price"),tr("Product name"),tr("Product image"),tr("Search bar"),tr("Shop name"),tr("Account"),tr("Cart"),tr("Menu"),tr("Shop content"),tr("Logo"),tr("Contact link"),tr("Category title"),tr("Features"),tr("Announcement"),tr("Text link")];
label=Object.fromEntries(types.map((t,i)=>[t,names[i]]));
}
const n=(type,props={},children)=>({id:uid(),type,...props,...(children?{children}:{})}),box=(props,...children)=>n('box',props,children),txt=(text,props)=>n('text',{text,...props}),title=(text,props)=>n('title',{text,...props}),cta=(text,url)=>n('button',{text,url,size:14});
const art=site.media||[],products=site.products,missingProducts=new Set(),pic=art[0]||'';
let allIds=products.slice(0,3).map(p=>p.id).join(',');
const native=()=>n('native',{text:'Shop content'});
function make(t){const props={
 box:{gap:18,pad:24},title:{text:copyForShop('A new heading'),size:40},text:{text:copyForShop('Click to tell your story.')},button:{text:copyForShop('Discover more  →'),url:'@home',size:14},image:{src:pic,alt:''},gallery:{body:(art.length?art:products.map(p=>p.img)).slice(0,3).join('\n'),cols:3,gap:12,height:220},space:{height:40},faq:{text:copyForShop('How can we help?'),body:copyForShop('Write a short answer here.'),pad:16},quote:{text:copyForShop('Good design starts with a good story.'),body:copyForShop('Our team'),size:30,pad:30},badge:{text:copyForShop('New'),size:13},features:{body:copyForShop('Personal advice | We help you choose\nCarefully packed | Attention to detail\nQuestions? | Contact our team'),cols:3,pad:28},chips:{body:copyForShop('#D2AD69 | Gold\n#B8BAC2 | Silver\n#1E2229 | Onyx'),size:12,gap:14},timer:{text:copyForShop('Remaining'),body:new Date(Date.now()+604800000).toISOString().slice(0,16)},notice:{text:copyForShop('Welcome to our shop'),align:'center',fg:'paper',bg:'ink',size:13,pad:10},nav:{body:copyForShop('Home | @home\nOffers | @prices-drop\nContact | @contact'),size:14,align:'center'},link:{text:copyForShop('Read more →'),url:'@home'},products:{cols:3,ids:allIds,gap:20},product:{ids:''},productname:{size:32},price:{size:24},shopname:{size:24,weight:700},search:{text:copyForShop('Search our shop')},account:{text:copyForShop('My account')},cart:{text:copyForShop('Cart')},contact:{text:copyForShop('Get in touch')},logo:{width:170},category:{text:copyForShop('Our collection'),size:36},native:{text:'Shop content'}};
 return n(t,props[t]||{},t==='box'?[]:null)}
const overline=text=>txt(text,{size:11,weight:700,tracking:2.4});
function localRecipes(){recipes=[
 [tr("Hero banner"),tr("Image, heading and button"),()=>[box({label:'Hero',bgImage:pic||lookPath(0),bg:'ink',fg:'paper',height:495,shade:32,side:65,pad:54,gap:20},overline(copyForShop('THE COLLECTION')),title(copyForShop('Make room for something new.'),{size:64,tag:'h1'}),cta(copyForShop('Shop the collection  →'),'#collection')),box({anchor:'collection',gap:26,side:44,pad:44},title(copyForShop('Our favourites')),...(allIds?[make('products')]:[]))]],
 [tr("Two columns"),tr("Image and story"),()=>[box({cols:2,gap:0,bg:'paper'},n('image',{src:pic,height:420}),box({pad:40,gap:16},overline(copyForShop('IN FOCUS')),title(copyForShop('Behind the scenes')),txt(copyForShop('Share what makes your shop special.')),cta(copyForShop('Read more'),'@contact')))]],
 [tr("Product guide"),tr("Shop content, service and FAQ"),()=>[native(),box({width:1100,pad:32},make('features'),title(copyForShop('Frequently asked questions')),make('faq'),make('faq'))]],
 [tr("Shop header"),tr("Shop name, menu and cart"),()=>[make('notice'),box({cols:3,pad:18,side:32},make('shopname'),make('nav'),n('cart',{text:copyForShop('Cart'),align:'right'}))]],
 [tr("Service"),tr("Compact footer with links"),()=>[box({bg:'ink',fg:'paper',pad:44,cols:2},make('shopname'),make('nav'))]],
 [tr("Inspiration"),tr("Gallery and colours"),()=>[box({pad:36,bg:'paper',gap:22},overline(copyForShop('INSPIRATION')),title(copyForShop('A mood of your own')),make('gallery'),make('chips'))]]];
}
let doc=clone(st.draft),key='home',selected='',mode='add',device='monitor',preview=false,drag=null,clip=null,search='',dirty=false,serial=0,saveTimer,busy=false,toastTimer,photoField='src',focusTab='content',editing=false;
let past=[],future=[],starter=false,pendingImport=null,conflict=false;
const pageName=k=>{const [type,id]=k.split(':'),name=id&&({product:products,category:site.categories,cms:site.cms})[type]?.find(p=>+p.id===+id)?.name;return pages[type]+(id?' · '+(name||'#'+id):'')};
const pg=()=>doc.pages[key]||{nodes:[],mode:'before'};
const editPage=()=>doc.pages[key]??={nodes:[],mode:'before'};
const active=p=>!!p?.nodes?.length&&p.mode!=='off';
function publicationStatus(){
 if(starter)return tr("Sample");
 if(pg().mode==='off')return tr("Off");
 return active(pg())&&st.live&&JSON.stringify(doc.theme)===JSON.stringify(st.live.theme)&&JSON.stringify(pg())===JSON.stringify(st.live.pages[key])?tr("Published"):tr("Draft")
}
function showFailure(msg){
 const bar=$('#problem');
 bar.innerHTML='<span>'+e(msg)+' '+e(tr("Your edits are in this tab. Export a copy first."))+'</span>'+btn('export','download',tr('Export design'),tr('Export design'),'soft')+btn('dismiss','','OK','OK','soft');
 bar.hidden=false
}
function locate(id,arr=pg().nodes,parent=null){for(const [i,x] of arr.entries()){if(x.id===id)return {x,arr,i,parent};if(x.children){let f=locate(id,x.children,x);if(f)return f}}}
const fresh=x=>({...clone(x),id:uid(),...(x.children?{children:x.children.map(fresh)}:{})});
function toast(s){$('#toast').textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').textContent='',3800)}
function remember(){past.push({key,doc:clone(doc)});if(past.length>50)past.shift();future=[]}
function changed(){starter=false;dirty=true;serial++;clearTimeout(saveTimer);saveTimer=setTimeout(()=>save('save'),1300);status()}
function mutate(fn){remember();fn();changed();paint()}
function travel(src,dest){if(!src.length)return;dest.push({key,doc});({key,doc}=src.pop());selected='';mode='layers';changed();paint()}
function status(){
 const chip=$('#ruler .chip');if(chip)chip.textContent=publicationStatus();const confirm=dialog.querySelector('[data-a^="confirm:"]');if(confirm)confirm.disabled=busy;
 const el=$('#status');if(!el)return;
 el.innerHTML=icon(dirty?'time':starter?'eye':'tick')+'<span>'+(busy?tr("Saving…"):dirty?tr("Unsaved"):starter?tr("Sample"):boot.local?tr("Saved locally"):tr("Saved"))+'</span>';
 $('#undo').disabled=!past.length;$('#redo').disabled=!future.length;
}
async function request(data,file=false){
 const endpoint=new URL(location.href);
 let body=data;
 if(!boot.local){
 endpoint.searchParams.set('ajax','1');endpoint.searchParams.set('action','VisualDocument');
 if(!file){body=new FormData();body.append('vePayload',JSON.stringify(data))}
 body.append('veToken',boot.token)
 }else if(!file)body=JSON.stringify(data);
 const r=await fetch(endpoint,{method:'POST',headers:{'X-Requested-With':'XMLHttpRequest',...(boot.local?{'X-Visual-Token':boot.token}:{})},body});
 const raw=await r.text();let res;try{res=JSON.parse(raw.trim())}catch{
 throw Error(tr(r.redirected||r.status===403?'Check your login and try again.':'Save failed')+' · HTTP '+r.status)}
 if(!r.ok||res.error||(!file&&data.action!=='catalogue'&&!Number.isInteger(res.rev)))throw Object.assign(Error((tr(res.error)||tr("Save failed"))+" ("+r.status+")"),{conflict:r.status===409});return res;
}
// Keep read-only catalogue requests separate from draft saves and revision numbers.
const priced = new Set(), pendingProducts = new Set();
let indexRequest, sampleRequest, previewTimer, pickerIntent = 0;
function mergeProducts(rows, priceIds = []) {
 for (const row of rows) {
  const existing = products.find(p => +p.id === row.id);
  if (!existing) products.push(row);
  else if (!priced.has(row.id) || priceIds.includes(row.id)) Object.assign(existing, row);
  missingProducts.delete(row.id);
 }
 for (const id of priceIds) priced.add(id);
}
async function readProducts(mode, ids = [], prices = []) {
 const result = await request({action:'catalogue', mode, ids, prices});
 if (!Array.isArray(result.products)) throw Error(tr('Check product IDs'));
 mergeProducts(result.products, prices);
 return result.products;
}
function sampleItems() {
 return sampleRequest ??= readProducts('sample').then(rows => {
  allIds = rows.map(p => p.id).join(',');
  return rows;
 }).catch(error => {sampleRequest = null; throw error});
}
function pickerItems() {
 return indexRequest ??= readProducts('picker').catch(error => {indexRequest = null; throw error});
}
function productNeeds(nodes, current) {
 const needs = new Map();
 function visit(items) {
  for (const x of items) {
   if (x.children) visit(x.children);
   if (!['products','product','productname','cover','price'].includes(x.type)) continue;
   const ids = String(x.ids || '').split(',').map(Number).filter(n => Number.isSafeInteger(n) && n > 0);
   if (!ids.length && current) ids.push(current);
   for (const id of ids) {
    needs.set(id, needs.get(id) || ['products','product','price'].includes(x.type));
    if (x.type !== 'products') break;
   }
  }
 }
 visit(nodes);
 return needs;
}
async function previewProducts(nodes, page, refresh) {
 if (boot.local) return;
 try {
  const generic = page === 'product';
  const current = page.startsWith('product:') ? Number(page.split(':')[1]) : generic ? -1 : 0;
  const needs = productNeeds(nodes, current);
  if (needs.has(-1)) {
   const first = (await sampleItems())[0]?.id;
   if (first) needs.set(first, needs.get(first) || needs.get(-1));
   needs.delete(-1);
   if (site.previewId !== first) { site.previewId = first; refresh() }
  }
  const ids = [...needs.keys()].filter(id => !missingProducts.has(id) && !pendingProducts.has(id) &&
    (!products.some(p => +p.id === id) || (needs.get(id) && !priced.has(id)))).slice(0,60);
  if (!ids.length) return;
  ids.forEach(id => pendingProducts.add(id));
  try {
   const rows = await readProducts('preview', ids, ids.filter(id => needs.get(id)));
   for (const id of ids) if (!rows.some(p => p.id === id)) missingProducts.add(id);
  } finally { ids.forEach(id => pendingProducts.delete(id)) }
  refresh();
 } catch (error) { toast(tr('Check product IDs')+' · '+error.message) }
}
function queuePreview(items) {
 clearTimeout(previewTimer);
 const nodes = [...items];
 if (key === 'home') for (const part of [doc.pages.header, doc.pages.footer]) {
  if (part?.mode === 'replace') nodes.push(...part.nodes);
 }
 previewTimer = setTimeout(() => previewProducts(nodes, key, () => {
  if (!editing) canvas();
 }), 120);
}


async function save(action){
 if(busy){toast(tr("Saving. Try again shortly."));return false}
 if(action==='save'&&!dirty&&!starter)return true;
 if(conflict){showFailure(tr('This design changed elsewhere. Export your work before reloading.'));return false}
 clearTimeout(saveTimer);const v=serial;busy=true;status();
 try{
 const result=await request({action,doc,rev:st.rev});Object.assign(st,result);starter=false;$('#problem').hidden=true;$('#toast').title='';
 if(v===serial)dirty=false;else saveTimer=setTimeout(()=>save('save'),1400);
 if(action!=='save'){toast(({publish:tr("Design published"),withdraw:tr("Original shop restored"),snapshot:tr("Version saved")})[action]);paint()}
 return true
 }catch(err){clearTimeout(saveTimer);if(err.conflict)conflict=true;showFailure(err.message);return false}finally{busy=false;status()}
}
window.addEventListener('beforeunload',ev=>{if(dirty||busy){ev.preventDefault();ev.returnValue=''}});
function show(title,content){
 dialog.innerHTML='<div class="flex"><h2 class="grow">'+e(title)+'</h2>'+tiny('cancel','close',tr("Close"))+'</div>'+content;
 if(!dialog.open)dialog.showModal();status();
}
const actions=(a,s)=>'<div class="flex section">'+btn('cancel','',tr("Cancel"),tr("Cancel"),'soft')+'<div class="grow"></div>'+btn(a,'tick',s,s,'primary')+'</div>';
function changePage(k){key=k;selected='';mode='pages';if(innerWidth<641&&pg().nodes.length)document.body.classList.add('folded');paint();frame.contentWindow.scrollTo(0,0)}


function localLooks(){looks=[
 ['Meridian',tr('Watches & jewellery'),copyForShop('Time, considered.'),copyForShop('Brushed steel, fine leather and the quiet sweep of a second hand.'),copyForShop('The watch edit'),'#361b20','#f9f4ed','#802638','Georgia',2],
 ['Riviera',tr("Fashion & accessories"),'Summer\nsun.',copyForShop('Light layers and crisp lines for long days by the sea.'),copyForShop('The summer edit'),'#122852','#f8f6ec','#163cb0','Georgia',0],
 ['Botanica',tr("Beauty & wellness"),copyForShop('A moment\nfor you.'),copyForShop('Discover everyday skincare inspired by nature.'),copyForShop('Daily rituals'),'#1b332d','#f1efdf','#526846','Georgia',32],
 ['Tempo',tr("Sport & lifestyle"),'MOVE\nFASTER.',copyForShop('Explore the new collection for your next run.'),copyForShop('Ready to run'),'#171718','#fafafa','#c6320b','Arial',0]
];
}
setUI(ui);
const lookPath=i=>new URL(i?'look'+i+'.webp':'watch.webp',css).pathname;
site.media=[...new Set([...(site.media||[]),...looks.map((_,i)=>lookPath(i))])];
function design(i){
 const [name,kind,slogan,story,collection,ink,paper,accent,heading,radius]=looks[i];
 const bold=i===3,img=lookPath(i);
 const theme={ink,paper,accent,heading,radius,font:'Arial'};
 const logo=n('shopname',{font:heading,weight:bold?900:500,size:23,sm:18,align:'left'});
 const menu=n('nav',{body:copyForShop('Collection | @home\nContact | @contact'),align:'center',gap:22,size:13,weight:500});
 const nav=box({bg:'paper',fg:'ink',cols:3,pad:18,side:36,mobilePad:12,mobileSide:14,mobileCols:1,gap:6,mast:true,label:'Navigation'},logo,menu,n('nav',{body:copyForShop('Account | @my-account\nCart | @cart'),align:'right',size:13}));
 const intro=overline(['MERIDIAN     /     Nº 01','COLLECTION  N° 01',copyForShop('DAILY RITUALS'),'RUNNING  /  01'][i]);
 const headline=title(slogan,{size:[69,86,72,91][i],md:[49,60,48,61][i],sm:43,tag:'h1',leading:bold?.91:1.04,weight:bold?900:400});
 const storyText=txt(story,{size:16,md:15,sm:15,leading:1.55});
 const cta1=cta(bold?copyForShop('SHOP NOW   ↗'):copyForShop('Discover the collection    →'),'#collection');
 const desc=box({gap:19,vertical:'center',label:'Introduction'},intro,headline,storyText,cta1);
 let hero;
 if(i===0){
 const band=box({cols:2,bg:'paper',fg:'ink',pad:38,side:48,gap:26,mobilePad:22},box({gap:14},intro,headline),box({gap:18},storyText,cta1));
 hero=box({label:'Hero',gap:0,bg:'paper'},band,box({bgImage:img,height:470,mobileHeight:310,label:'Campaign image',y:49}));
 }else if(i===1||i===3){
 const half=box({pad:42,side:38,gap:18,bg:bold?'ink':'paper',fg:bold?'paper':'ink',height:485,mobileHeight:300},intro,headline,storyText,cta1);
 const photo=box({bgImage:img,height:485,mobileHeight:360,label:'Campaign image'});
 hero=box({cols:2,gap:0,label:'Hero'},...(bold?[half,photo]:[photo,half]));
 }else{
 hero=box({bgImage:img,bg:'ink',fg:'paper',height:475,shade:16,side:46,pad:50,gap:0,cols:2,mobileHeight:465,label:'Hero',x:52},desc);
 }
 const row=box({anchor:'collection',bg:'paper',pad:44,side:48,gap:23,label:'Collection'},title(collection,{size:39,weight:bold?800:400,align:i===2?'center':'left'}),...(allIds?[make('products')]:[]));
 const about=box({cols:2,pad:56,bg:'ink',fg:'paper',gap:28,label:'Details'},title([copyForShop('Choose your size.'),copyForShop('A fresh look.'),copyForShop('Chosen with care.'),'YOUR NEXT MOVE.'][i],{size:44,weight:bold?900:400}),n('contact',{text:copyForShop('Personal advice   ↗'),align:'right'}));
 const foot=box({bg:'ink',fg:'paper',cols:2,pad:36,side:44,label:'Footer'},n('shopname',{font:heading,size:26}),n('nav',{align:'right',size:14,body:copyForShop('Contact | @contact\nMy account | @my-account\nCart | @cart')}));
 const note=box({bg:'paper',pad:32,gap:14,label:'Service'},title(copyForShop('Need help choosing?'),{size:30}),n('contact',{text:copyForShop('Get in touch   →'),fg:'accent'}));
 const section=(nodes,mode='replace')=>({mode,nodes});
 const parts={home:section([hero,row,about]),header:section([nav]),footer:section([foot]),product:section([native(),note]),category:section([box({bg:'paper',pad:24},overline(({Meridian:'MERIDIAN',Botanica:'BOTANICA',Tempo:'SPORT',Riviera:'RIVIERA'})[name]),title(collection)),native()]),cms:section([native(),fresh(note)]),cart:section([native(),fresh(note)]),contact:section([box({pad:36,bg:'paper'},title('Contact')),native()]),search:section([native(),fresh(note)])};
 return {theme,pages:parts}
}
let sample=-1;
function sampleDialog(i, hydrated=false){
 sample=i;const designDoc=design(i);
 if (!hydrated) previewProducts(designDoc.pages.home.nodes, 'home', () => {
  if (dialog.open && sample === i && $('#sampleview')) sampleDialog(i, true);
 });
 const full=['header','home','footer'].map(k=>render(designDoc.pages[k].nodes,designDoc.theme,site,0,false)).join('');
 dialog.classList.add('lookview');
 show(looks[i][0]+' · '+looks[i][1],'<div class="flex">'+looks.map(([l],j)=>btn('sample:'+j,'',l,l,i===j?'active':'')).join('')+'</div><iframe sandbox="" id="sampleview" title="'+e(tr("Theme preview"))+'"></iframe><p>'+e(tr("Apply styles and nine layouts or just styles and Home. Both options update your draft and can be undone."))+'</p><div class="flex">'+btn('apply:home','',tr("Home only"),tr("Home only"),'soft')+btn('apply:all','tick',tr("Full design"),tr("Full design"),'primary')+'</div>');
 $('#sampleview').srcdoc='<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="'+e(css)+'"><style>body{margin:0}a,input,form{pointer-events:none}</style>'+full;
}
dialog.addEventListener('close',()=>dialog.classList.remove('lookview','guide'));
if(Array.isArray(doc.pages))doc.pages={};
const hasDesign=Object.values(doc.pages).some(p=>p.nodes?.length);
if(hasDesign)mode='looks';if(!hasDesign&&!st.rev){Object.assign(doc,design(0));mode='looks';starter=true}

function topbar(){
 $('#bar').innerHTML='<div class="brand"><svg viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="#6546df"/><path d="M7 9h18v5H7zm0 8h7v7H7zm10 0h8v7h-8z" fill="#fff"/></svg><span>'+e(tr("Visual editor"))+'</span></div><i class="divider"></i><button id="pagebtn" data-a="mode:pages">'+icon('pages')+e(pageName(key))+icon('down')+'</button><div class="grow"></div><div class="devices">'+['monitor','tablet','mobile'].map((k,i)=>btn('device:'+k,k,[tr("Desktop"),tr("Tablet"),tr("Mobile")][i],'','tiny '+(device===k?'active':''))).join('')+'</div><div class="grow"></div>'+chooseUI()+'<div id="status" class="status"></div><i class="divider"></i>'+tiny('undo','undo',tr("Undo (Ctrl Z)")).replace('<button','<button id="undo"')+tiny('redo','redo',tr("Redo (Ctrl Y)")).replace('<button','<button id="redo"')+btn('preview',preview?'edit':'eye',tr("Toggle preview"),preview?tr("Edit"):'','soft')+btn('publish','',boot.local?tr("Publish locally"):tr("Publish"),boot.local?tr("Publish locally"):tr("Publish"),'primary');
 $('#rail').innerHTML=[['looks',tr("Themes")],['add',tr("Blocks")],['layers',tr("Layers")],['pages',tr("Pages")],['library',tr("Templates")],['style',tr("Styles")],['time',tr("Versions")],['gear',tr("File")]].map(([k,l])=>btn('mode:'+k,k,l,l,mode===k?'active':'')).join('')+'<div class="grow"></div>'+btn('help','help',tr("Help"),tr("Help"))+(site.back?'<a href="'+e(site.back)+'">'+icon('back')+''+e(tr("Back"))+'</a>':'');
 status()
}
const field=(key,label,value,kind='text',extra='')=>'<label class="field"><span>'+e(label)+'</span>'+(kind==='textarea'?'<textarea data-field="'+key+'" '+extra+'>'+e(value)+'</textarea>':Array.isArray(kind)?'<select data-field="'+key+'">'+kind.map(o=>{const [v,l]=Array.isArray(o)?o:[o,o];return '<option value="'+e(v)+'" '+(String(v)===String(value)?'selected':'')+'>'+e(l)+'</option>'}).join('')+'</select>':'<input type="'+e(kind)+'" data-field="'+key+'" value="'+e(value)+'" '+extra+'>')+'</label>';
const pair=(...fields)=>'<div class="row">'+fields.join('')+'</div>';
const cb=(k,l,v)=>'<label class="field flex"><input type="checkbox" data-field="'+k+'" '+(v?'checked':'')+'>'+e(l)+'</label>';
const num=(x,k,l,d,max=180)=>field(k,l,x[k]??d,'number','min="0" max="'+max+'"');
const flatButton=(act,k,title)=>btn(act,k,title,title,'widebtn soft');
function blockList(){
 const cats=[[tr("Basics"),['box','title','text','image','button','link','space','rule']],[tr("Shop"),['products','product','productname','price','cover','cart','account','shopname','logo','search','contact','native']],[tr("Content"),['nav','gallery','video','faq','quote','chips','features','timer','notice','badge','category']]];
 const content=cats.map(([title,items])=>{const s=items.filter(k=>label[k].toLowerCase().includes(search.toLowerCase())).map(k=>btn('add:'+k,k,label[k],label[k],'tile').replace('<button','<button draggable="true"')).join('');return s?group(title,'<div class="tiles">'+s+'</div>'):''}).join('');
 return content||'<p>'+e(tr("No matching blocks."))+'</p>';
}
function layerList(arr,depth=0){return arr.map(x=>'<button class="panelrow '+(selected===x.id?'active':'')+'" style="padding-left:'+(6+depth*14)+'px" draggable="true" data-id="'+e(x.id)+'" data-a="select:'+e(x.id)+'">'+icon(x.type)+'<span>'+e(tr(x.label)||(x.type==="native"?tr("Shop content"):x.text)||label[x.type])+'</span><small>'+icon('drag')+'</small></button>'+(x.children?layerList(x.children,depth+1):'')).join('')}
function colorField(x,k,l){
 const v=x[k]||'',isHex=/^#[0-9a-f]{6}$/i.test(v);
 return '<div class="flex"><div class="grow">'+field(k,l,isHex?'#':v,[['',tr("Automatic")],['paper',tr("Background")],['ink',tr("Text")],['accent',tr("Accent")],['#',tr("Custom colour")]])+'</div><div style="width:42px">'+field(k,tr("Colour"),isHex?v:doc.theme[v]||'#ffffff','color')+'</div></div>'
}
function inspect(x){
 const t=x.type;
 const tab=(v,l)=>btn('fieldtab:'+v,'',l,l,focusTab===v?'active':'');
 let html='<div class="flex">'+tiny('mode:layers','back',tr("Back to layers"))+'<h2 class="grow">'+e(label[t])+'</h2>'+tiny('mode:add','plus',tr("Add block"))+'</div><div class="flex section">'+tiny('up','up',tr("Move up"))+tiny('down','down',tr("Move down"))+tiny('duplicate','copy',tr("Duplicate"))+tiny('librarySave','star',tr("Save as template"))+tiny('delete','delete',tr("Delete"))+'</div><div class="flex section">'+tab('content',tr("Content"))+tab('style',tr("Style"))+tab('layout',tr("Spacing"))+'</div>';
 if(focusTab==='content'){
 if(t==='box')html+=pair(num(x,'cols',tr("Columns"),1,6),num(x,'gap',tr("Gap"),16))+field('vertical',tr("Vertical alignment"),x.vertical||'center',[['center',tr("Centre")],['start',tr("Top")],['end',tr("Bottom")],['stretch',tr("Stretch")]])+flatButton('mode:add','plus',tr("Add inside section"));
 if(t==='native'&&key==='contact')html+='<h3>'+e(tr('Contact form'))+'</h3><p>'+e(tr('PrestaShop handles fields and delivery. Add text or images around the form here.'))+'</p>';if(t==='native')html+='<p>'+e(tr("Use Pages → Custom layout to position the original shop features."))+'</p>';
 if('text'in x&&t!=='native')html+=field('text',t==='faq'?tr("Question"):tr("Text"),x.text,'textarea');
 if(t==='title')html+=field('tag',tr("Heading level"),x.tag||'h2',['h1','h2','h3','h4']);
 if(t==='gallery')html+=flatButton('media:gallery','image',tr('Add photo'));
 if('body'in x)html+=field('body',({faq:tr("Answer"),quote:tr("Name"),timer:tr("End date and time"),chips:tr("One per line · #colour | name"),nav:tr("One per line · text | link"),gallery:tr("One per line · image URL | caption"),features:tr("One per line · title | details")})[t],x.body,t==='timer'?'datetime-local':'textarea','rows="5"');
 if(['image','box','video'].includes(t)){
 const k=t==='box'?'bgImage':'src';if(x[k]&&t!=='video')html+='<img class="thumb" src="'+e(safe(x[k]))+'" alt="">';
 if(t!=='video')html+=flatButton('media:'+k,'image',t==='box'?tr("Choose background"):tr("Choose image"));
 html+=field(k,t==='video'?tr("Video URL (MP4)"):tr("Image URL"),x[k]||'');
 if(t==='image')html+=field('alt',tr("Alternative text"),x.alt||'');
 if(t==='box')html+=num(x,'shade',tr("Darken (%)"),0,100);
 html+=pair(num(x,'x',tr("Focus from left (%)"),50,100),num(x,'y',tr("Focus from top (%)"),50,100))}
 if(['products','product','price','productname','cover'].includes(t))html+=flatButton('products','product',tr("Choose products"))+field('ids',tr("Product IDs"),x.ids||'')+'<p>'+e(tr("Leave blank for the current product. Check IDs after import."))+'</p>';
 if(['button','link','image'].includes(t))html+=field('url',tr("Destination"),x.url||'')+flatButton('urls','link',tr("Choose a shop page"));
 if(t==='button')html+=cb('outline',tr("Outline only"),x.outline);
 if(['products','features','gallery'].includes(t))html+=pair(num(x,'cols',tr("Columns"),3,6),num(x,'gap',tr("Gap"),16));
 html+=field('label',tr("Layer name"),tr(x.label)||'')+field('anchor',tr("Link anchor (#)"),x.anchor||'');
 }else if(focusTab==='style'){
 html+=field('align',tr("Alignment"),x.align||'left',[['left',tr("Left")],['center',tr("Centre")],['right',tr("Right")]])+field('font',tr("Font"),x.font||'',[['',tr("Styles")],...fonts]);
 html+=pair(num(x,'size',tr("Desktop"),t==='title'?40:16),num(x,'weight',tr("Weight"),400,900))+pair(num(x,'md',tr("Tablet"),Math.min(46,x.size||16)),num(x,'sm',tr("Mobile"),Math.min(32,x.size||16)))+pair(field('leading',tr("Line height"),x.leading??(t==='title'?1.09:1.55),'number','min="0.8" max="3" step="0.05"'),num(x,'tracking',tr("Letter spacing"),0,20))+colorField(x,'fg',tr("Text colour"))+colorField(x,'bg',tr("Background"))+num(x,'radius',tr("Corner radius"),0,300);
 }else{
 html+=pair(num(x,'width',tr("Max width"),0,2400),num(x,'height',tr("Min height"),0,1200))+'<p>'+e(tr("Set width to 0 to fill the space."))+'</p>'+pair(num(x,'pad',tr("Top / bottom"),0,320),num(x,'side',tr("Left / right"),x.pad||0,400))+cb('wide',tr("Full screen width"),x.wide)+group(tr("Mobile"),pair(num(x,'mobilePad',tr("Top / bottom"),Math.min(24,x.pad||0)),num(x,'mobileSide',tr("Left / right"),Math.min(22,x.side??x.pad??0)))+pair(num(x,'mobileCols',tr("Columns"),1,4),num(x,'mobileHeight',tr("Height"),Math.min(420,x.height||0),1200))+cb('hideMobile',tr("Hide on mobile"),x.hideMobile)+cb('hideDesktop',tr("Hide on larger screens"),x.hideDesktop))+'<p>'+e(tr("Check visibility in preview."))+'</p>';
 }
 return html;
}
function sidebar(){
 const node=locate(selected)?.x;let s='';
 if(mode==='inspect'&&!node)mode='layers';
 if(mode==='inspect')s=inspect(node);
 const fast=key==='home'?flatButton('hero','image',tr('Hero banner')):key==='contact'?'<p class="tip">'+e(tr('PrestaShop handles fields and delivery. Add text or images around the form here.'))+'</p>'+flatButton('contactIntro','plus',tr('Text above the form')):key==='footer'?'<p class="tip">'+e(tr('Build a footer or add blocks below the existing one. Check your service links before publishing.'))+'</p>'+(!pg().nodes.length?flatButton('footerStart','plus',tr('Start with a footer')):''):['cart','order','authentication','registration','my-account'].includes(key)?'<p class="tip">'+e(tr('PrestaShop runs this step. You can add information above and below it.'))+'</p>':'';
 if(mode==='looks')s='<h2>'+e(tr("Starter themes"))+'</h2><p class="intro">'+e(tr("Preview a design with your own products."))+'</p>'+(key==='home'?fast:'')+flatButton('blank','plus',tr('Start blank'))+looks.map(([name,kind],i)=>'<button data-a="sample:'+i+'" class="look"><img src="'+e(lookPath(i))+'" alt=""><span><b>'+e(name)+'</b><small>'+kind+'</small></span>'+icon('eye')+'</button>').join('');
 if(mode==='add')s='<h2>'+e(tr("Blocks"))+'</h2><p class="intro">'+e(tr("Click to add or drag onto the page."))+'</p>'+fast+'<div class="search">'+icon('search')+'<input id="filter" type="search" placeholder="'+e(tr("Find a block"))+'" value="'+e(search)+'" aria-label="'+e(tr("Find a block"))+'"></div>'+(node?'<p class="tip">'+(node.children?tr("Inside section"):tr("After"))+' · '+e(tr(node.label)||label[node.type])+' '+tiny('unselect','close',tr("Clear selection"))+'</p>':'')+'<div id="tiles">'+blockList()+'</div>';
 if(mode==='layers')s='<h2>'+e(tr("Layers"))+'</h2><p class="intro">'+e(tr("Drag to reorder. Click to edit."))+'</p>'+layerList(pg().nodes)+flatButton('mode:add','plus',tr("Add block"));
 if(mode==='pages'){
 s='<h2>'+e(tr("Pages"))+'</h2><p class="intro">'+e(tr("Design a page type or a single item."))+'</p>'+fast+field('mode',tr("Placement")+' · '+pageName(key),pg().mode,[['before',tr("Above shop content")],['after',tr("Below shop content")],['replace',tr("Custom layout")],['off',tr("Disabled")]])+'<p>'+e(tr("Keep the Shop content block for native features."))+'</p>'+flatButton('specific','plus',tr("Specific page"))+'<div class="section">';
 for(const k of new Set([...Object.keys(pages),...Object.keys(doc.pages)]))s+='<button class="panelrow '+(key===k?'active':'')+'" data-a="page:'+e(k)+'">'+icon('pages')+'<span>'+e(pageName(k))+'</span><small>'+(doc.pages[k]?.nodes?.length||'')+'</small></button>';s+='</div>';
 }
 if(mode==='style'){
 const h=doc.theme;
 s='<h2>'+e(tr("Styles"))+'</h2><p class="intro">'+e(tr("Applies to all pages in this design."))+'</p>'+['ink','paper','accent'].map((k,i)=>field(k,[tr("Text"),tr("Background"),tr("Accent and buttons")][i],h[k],'color')).join('')+field('heading',tr("Headings"),h.heading,fonts)+field('font',tr("Body font"),h.font,fonts)+num(h,'radius',tr("Button radius"),5,80)+group(tr("Palettes"),palettes.map((a,i)=>'<button data-a="palette:'+i+'" class="panelrow">'+a.map(c=>'<span style="display:block;width:52px;height:24px;border:1px solid #0001;border-radius:4px;background:'+c+'"></span>').join('')+'</button>').join(''));
 }
 if(mode==='library')s='<h2>'+e(tr("Templates"))+'</h2><p class="intro">'+e(tr("Insert a fully editable section."))+'</p>'+doc.library.map((x,i)=>'<div class="flex">'+btn('reuse:'+i,'star',tr("Insert"),tr(x.label)||label[x.type],'grow')+tiny('forget:'+i,'delete',tr("Remove from library"))+'</div>').join('')+recipes.map(([l,d],i)=>'<button data-a="recipe:'+i+'" class="template"><div style="background:'+palettes[i%4][1]+';color:'+palettes[i%4][0]+'">'+icon(['image','box','product','layers','nav','chips'][i])+e(l)+'</div><p>'+e(d)+'</p></button>').join('');
 if(mode==='time')s='<h2>'+e(tr("Versions"))+'</h2><p class="intro">'+e(tr("Restore as a draft. History holds up to 10 versions or 6 MB."))+'</p>'+flatButton('snapshot','save',tr("Save version"))+(st.live?flatButton('restore:live','time',tr("Published version")):'')+st.history.map((v,i)=>flatButton('restore:'+i,'time',v.at)).join('');
 if(mode==='gear')s='<h2>'+e(tr("File"))+'</h2><p class="intro">'+e(site.name)+' · '+(boot.local?tr("Local sandbox"):'PrestaShop · 0.1.9')+'</p>'+field('language',tr("Design language"),site.lang,site.languages.map(l=>[l.id,l.name.toUpperCase()]))+flatButton('save','save',tr("Save draft"))+flatButton('export','download',tr("Export design"))+flatButton('import','pages',tr("Import design"))+flatButton('pasteJSON','copy',tr('Paste design'))+'<p class="tip">'+e(tr("Check image links and product IDs in the destination shop."))+'</p>'+flatButton('empty','delete',tr("Clear page"))+(st.live?flatButton('withdraw','back',tr("Unpublish")):'')+flatButton('help','help',tr("Help and shortcuts"))+'<p class="credit">'+e(tr("Made by"))+' <b>webvoorondernemers.nl</b></p>';
 panel.innerHTML='<button data-a="fold" class="fold">'+icon('close')+' '+e(tr("Close"))+'</button>'+s;
}
const palettes=[['#22292b','#f7f5ef','#9c492c'],['#142f35','#eef4f1','#146656'],['#3c2945','#f6f1fa','#693b8c'],['#27231f','#fff4eb','#191c21']];

function insert(items,target,where='after'){
 const dest=locate(target);
 if(!dest)editPage().nodes.push(...items);
 else if(where==='inside'&&dest.x.children)dest.x.children.push(...items);
 else dest.arr.splice(dest.i+(where==='before'?0:1),0,...items);
 selected=items[0].id;mode='inspect';focusTab='content'
}
function add(items){const ref=selected;mutate(()=>insert(items,ref,locate(ref)?.x.children?'inside':'after'));reveal()}
function reveal(){frame.contentDocument.querySelector('[data-node="'+selected+'"]')?.scrollIntoView({block:'nearest'});panel.scrollTop=0}
function select(id,scroll=false){
 const x=locate(id)?.x;if(!x)return;
 selected=id;mode='inspect';focusTab='content';document.body.classList.remove('folded');topbar();sidebar();mark();panel.scrollTop=0;if(scroll)reveal();
}
function mark(){
 const d=frame.contentDocument;d.querySelectorAll('.chosen').forEach(el=>el.classList.remove('chosen'));
 const el=d.querySelector('[data-node="'+selected+'"]');
 if(!preview&&el)el.classList.add('chosen');
 let path=[],p=locate(selected);
 while(p){path.unshift(btn('select:'+p.x.id,'',label[p.x.type],tr(p.x.label)||label[p.x.type]));p=p.parent?locate(p.parent.id):null}
 $('#trail').innerHTML=btn('unselect','layers',pageName(key),pageName(key))+path.map(x=>icon('right')+x).join('')+'<span class="grow"></span><span class="optional">'+(preview?tr("Preview · test links in the shop"):tr("Double-click text to edit"))+'</span>';
}
function canvas(){
 const d=frame.contentDocument;if(!d?.getElementById('root'))return;
 const y=d.documentElement.scrollTop;
 d.documentElement.lang=ui;
 d.body.className=preview?'':'editing';
 let items=pg().nodes;
 queuePreview(items);
 d.getElementById('root').innerHTML=items.length?(key==='home'&&doc.pages.header?.mode==='replace'?'<div data-preview-section="header">'+render(doc.pages.header.nodes,doc.theme,site,0,false)+'</div>':'')+render(items,doc.theme,{...site,category:key.startsWith('category:')?site.categories.find(c=>+c.id===+key.split(':')[1])?.name:''},key.startsWith('product:')?+key.split(':')[1]:key==='product'?site.previewId:0,!preview)+(key==='home'&&doc.pages.footer?.mode==='replace'?'<div data-preview-section="footer">'+render(doc.pages.footer.nodes,doc.theme,site,0,false)+'</div>':''):'<div class="blank"><div class="dots">＋</div><h1>'+e(pageName(key))+'</h1><p>'+e(tr("Choose a template or drag your first block here."))+'</p><button data-a="mode:library">'+e(tr("Choose a template"))+'</button> <button data-a="mode:add">'+e(tr("Blocks"))+'</button></div>';
 if(!preview)d.querySelectorAll('details.sbx-faq').forEach(el=>el.open=true);
 d.documentElement.scrollTop=y;mark();SB.clocks(d)
}
function paint(){
 document.body.classList.toggle('preview',preview);topbar();sidebar();
 const w=({mobile:390,tablet:768,monitor:1920})[device];
 $('#window').style.maxWidth=w+'px';
 $('#ruler').innerHTML=icon(device)+'<b>'+e(pageName(key))+'</b><span id="measure"></span><span class="grow"></span><span class="chip">'+e(publicationStatus())+'</span>'+btn('save','save',tr("Save draft"),tr("Save"),'phone-hide');
 canvas();measure()
}
function measure(){const w=$('#window'),size=Math.max(w.clientWidth,device==='monitor'?1100:device==='tablet'?768:390),scale=w.clientWidth/size;if(!scale)return;Object.assign(frame.style,{width:size+'px',height:(w.clientHeight/scale)+'px',transform:'scale('+scale+')'});if($('#measure'))$('#measure').textContent=' · '+size+' px'}
new ResizeObserver(measure).observe($('#window'));
function clearDrop(){for(const d of [document,frame.contentDocument])d.querySelectorAll('.over,[data-drop]').forEach(x=>{x.classList.remove('over');x.removeAttribute('data-drop')})}
function attachDrag(d){
 d.addEventListener('dragstart',ev=>{
 const el=ev.target.closest('[draggable=true]');if(!el||ev.target.isContentEditable)return;
 const add=el.dataset.a?.startsWith('add:');drag=add?{type:el.dataset.a.split(':')[1]}:{id:el.dataset.node||el.dataset.id};
 ev.dataTransfer.setData('text/plain',drag.type||drag.id);ev.dataTransfer.effectAllowed=add?'copy':'move';
 });
 d.addEventListener('dragend',()=>{clearDrop();drag=null});
 function drop(ev,finish){
 if(!drag||preview)return;
 const el=ev.target.closest('[data-node],[data-id]');if(d===document&&!el)return;
 ev.preventDefault();clearDrop();const id=el?.dataset.node||el?.dataset.id;let where='after';
 if(el){const b=el.getBoundingClientRect(),r=(ev.clientY-b.top)/b.height;where=locate(id)?.x.children&&r>.22&&r<.78?'inside':r<.5?'before':'after';el.dataset.drop=where;if(d===document)el.classList.add('over')}
 if(!finish)return;
 const src=drag.id?locate(drag.id):null;
 if(src&&(src.x.id===id||locate(id,src.x.children||[]))){clearDrop();drag=null;return}
 const item=src?src.x:drag.type?make(drag.type):null;drag=null;clearDrop();if(!item)return;
 if(item.type==='native'&&!src){action('add:native');return}
 if(item.type==='native'&&(locate(id)?.parent||where==='inside'))return toast(tr("Keep one Shop content block at the top level."));
 mutate(()=>{if(src)src.arr.splice(src.i,1);insert([item],id,where)});reveal()
 }
 d.addEventListener('dragover',ev=>drop(ev,false));d.addEventListener('drop',ev=>drop(ev,true));
}
function shortcut(ev){
 if ($('#ve-tour')?.open) return;
 if(!dialog.open&&(ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='s'){
 ev.preventDefault();if(ev.target.isContentEditable)ev.target.blur();action('save');return
 }
 if(dialog.open||ev.target.closest('input,textarea,select,[contenteditable=true]'))return;
 const ctrl=ev.ctrlKey||ev.metaKey;
 const act=ctrl?({z:ev.shiftKey?'redo':'undo',y:'redo',s:'save',d:'duplicate',c:'copy',v:'paste'})[ev.key.toLowerCase()]:({Delete:'delete',Escape:preview?'preview':'unselect'})[ev.key];
 if(act){ev.preventDefault();action(act)}
}
function startFrame(){
 const d=frame.contentDocument;
 d.open();d.write('<!doctype html><html lang="'+e(ui)+'"><head><meta charset="utf-8"><link rel="stylesheet" href="'+e(css)+'"><style>*{box-sizing:border-box}body{margin:0;overflow-x:hidden;font:14px system-ui;color:#222}html{scrollbar-width:thin} .editing [data-node]{position:relative;cursor:pointer;outline-offset:-2px}.editing [data-node]:hover{outline:2px solid #9682ef}.editing [data-node].chosen{outline:2px solid #6849ee}.editing img,.editing a,.editing input,.editing video,.editing form{pointer-events:none}.editing [contenteditable=true]{cursor:text;outline:2px dashed #6949ec;background:#7159ff16}.editing [data-drop=before]{box-shadow:inset 0 5px #7250fa}.editing [data-drop=after]{box-shadow:inset 0 -5px #7250fa}.editing [data-drop=inside]{outline:4px dashed #724dff;background-color:#eeeaff}.blank{text-align:center;padding:80px 18px}.blank p{color:#697083}.blank button{border:1px solid #e6e2fc;background:#f2effe;color:#5434cc;font:600 14px system-ui;border-radius:8px;padding:12px;cursor:pointer}.dots{color:#7959ee;font-size:33px}#root{min-height:96vh}</style></head><body><div id="root"></div></body></html>');d.close();
 d.addEventListener('submit',ev=>ev.preventDefault());
 d.addEventListener('click',ev=>{
 if(ev.target.closest('a'))ev.preventDefault();
 const a=ev.target.closest('[data-a]');if(a){action(a.dataset.a);return}
 if(preview||ev.target.isContentEditable)return;
 const part=ev.target.closest('[data-preview-section]');if(part){changePage(part.dataset.previewSection);return}
 const target=ev.target.closest('[data-node]');if(target){ev.preventDefault();select(target.dataset.node)}
 });
 d.addEventListener('keydown',ev=>{shortcut(ev);if(ev.key==='Enter'&&ev.target.dataset.node&&!ev.target.isContentEditable)select(ev.target.dataset.node)});
 d.addEventListener('dblclick',ev=>{
 if(preview||editing)return;
 const el=ev.target.closest('[data-node]');const x=locate(el?.dataset.node)?.x;
 if(!x||!['title','text','notice','category','button','link','badge'].includes(x.type))return;
 const edit=el.querySelector('a,span')||el;editing=true;el.draggable=false;edit.contentEditable='true';edit.style.pointerEvents='auto';edit.focus();
 const sel=d.getSelection();sel.selectAllChildren(edit);
 edit.onkeydown=e=>{if(e.key==='Escape'){edit.textContent=x.text;edit.blur()}if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();edit.blur()}};
 edit.onpaste=ev=>{ev.preventDefault();d.execCommand('insertText',false,ev.clipboardData.getData('text/plain'))};
 edit.onblur=()=>{editing=false;const v=edit.innerText;if(x.text!==v){remember();x.text=v;changed()}edit.removeAttribute('contenteditable');el.draggable=true;sidebar();canvas()}
 });
 attachDrag(d);paint();setInterval(()=>SB.clocks(d),1000);
}
function picker(list,choice=false){
 const vals=String(locate(selected)?.x.ids||'').split(',');
 return '<div class="search">'+icon('search')+'<input id="finditem" type="search" placeholder="'+e(tr("Search"))+'"></div><div class="products">'+list.map(p=>choice?'<label><input name="pick" type="checkbox" value="'+Number(p.id)+'" '+(vals.includes(String(p.id))?'checked':'')+'>'+(p.img?'<img loading="lazy" src="'+e(safe(p.img))+'" alt="">':'')+e(p.name)+' · '+Number(p.id)+'</label>':btn('destination:'+encodeURIComponent(p.url),'link',p.name,p.name,'panelrow')).join('')+'</div>';
}
function review(){
 const out=[],shared=new Set(),perPage=[];
 for(const [k,p] of Object.entries(doc.pages)){
  if(!active(p))continue;
  const type=k.split(':')[0],report=msg=>out.push(pageName(k)+' – '+tr(msg));
  const root=p.nodes.filter(n=>n.type==='native').length;
  if(p.mode==='replace'&&!['home','header','footer','cms','pagenotfound'].includes(type)&&root!==1)report('Keep one Shop content block at the top level.');
  const ids=['header','footer'].includes(type)?shared:new Set(),anchors=new Set();
  perPage.push([ids,report,type]);
  function visit(arr,depth){for(const x of arr){
   if(x.type==='native'&&(depth||root>1||p.mode!=='replace'))report('Use Pages → Custom layout to position the original shop features.');
   if(x.type==='image'&&(!x.src||safe(x.src)==='#'))report('Select one image');
   if(x.type==='video'&&safe(x.src)==='#')report('Select a video URL');
   if(['link','button'].includes(x.type)&&(!x.url||(safe(x.url)==='#'&&x.url!=='@home'&&!Object.hasOwn(site.urls,x.url.slice(1)))))report('Missing link destination');
   if(['price','productname','cover','product','products'].includes(x.type)){
    const list=String(x.ids||'').trim();
    if(!list&&type!=='product')report('Select a product for this block.');
    if(list){if(!/^[1-9]\d*(\s*,\s*[1-9]\d*)*$/.test(list)||x.type!=='products'&&list.includes(','))report('Check product IDs');
     for(const id of list.split(','))ids.add(Number(id))}
   }
   if(x.anchor){const a=x.anchor.replace(/[^\w-]/g,'');if(!a||anchors.has(a))report('Duplicate anchor');anchors.add(a)}
   if(x.children)visit(x.children,depth+1);
  }}
  visit(p.nodes,0)
 }
 for(const [ids,report,type] of perPage)if(new Set([...shared,...ids]).size+(type==='product'?1:0)>60)report('Up to 60 distinct products per page.');
 return [...new Set(out)]
}
function removedPages(){
 return Object.keys(st.live?.pages||{}).filter(k=>active(st.live.pages[k])&&!active(doc.pages[k]))
}
function issues(){
 const out=[];
 for(const [k,p] of Object.entries(doc.pages)){
 if(!p.nodes.length||p.mode==='off')continue;
 const err=s=>out.push(pageName(k)+' – '+s);
 const walk=arr=>{for(const x of arr){
 if(x.type==='image'&&!x.alt)err(tr("Missing alternative text"));
 if(['button','link'].includes(x.type)&&(!x.url||x.url==='#'))err(tr("Missing link destination"));
 if(x.ids&&String(x.ids).split(',').some(id=>missingProducts.has(+id)))err(tr("Check product IDs"));
 if(x.type==='box'&&!x.children?.length)err(tr("Empty section"));if(x.children)walk(x.children)
 }};walk(p.nodes);
 if(['header','footer','home','cms'].includes(k.split(':')[0])&&p.mode==='replace'&&!p.nodes.some(x=>x.type==='native'))err(tr("Replaces original content"))
 }return out
}
function validate(obj){
 let count=0;const ids=new Set();
 function walk(arr,d=0){if(!Array.isArray(arr)||d>10)throw Error(tr("Invalid layer"));
 for(const n of arr){
 if(!n||typeof n!=='object'||Array.isArray(n)||typeof n.id!=='string'||n.id.length>60||(n.type==='box'?!Array.isArray(n.children):'children' in n))throw Error(tr('Invalid layer'));if(!types.includes(n.type)||!/^n[a-zA-Z0-9_-]+$/.test(n.id)||ids.has(n.id)||++count>1600)throw Error(tr("Invalid block"));
 ids.add(n.id);
 for(const prop of ['ids','anchor','url','text','body','label','src','bgImage','alt'])if(prop in n&&typeof n[prop]!=='string')throw Error(tr('Invalid setting'));
 for(const [k,v] of Object.entries(n))if(k!=='children'&&!['string','number','boolean'].includes(typeof v))throw Error(tr("Invalid setting"));
 for(const k of ['bgImage','src']){const hit=String(n[k]||'').match(/\/visualeditor\/assets\/(?:watch|look([1-3]))\.webp$/);if(hit)n[k]=lookPath(+hit[1]||0)}
 if(n.children)walk(n.children,d+1)
 }}
 if(!obj||typeof obj.pages!=='object'||typeof obj.theme!=='object'||Array.isArray(obj.theme)||Array.isArray(obj.pages)||new TextEncoder().encode(JSON.stringify(obj)).length>1800000)throw Error(tr('Invalid design'));if(obj?.schema!==1||!obj.theme||!obj.pages||!Array.isArray(obj.library)||!['paper','accent','ink'].every(k=>/^#[0-9a-f]{6}$/i.test(obj.theme[k])))throw Error(tr("Invalid design"));
 if(Object.values(obj.theme).some(v=>!['number','string','boolean'].includes(typeof v)))throw Error(tr('Invalid design'));
 for(const [k,p] of Object.entries(obj.pages)){
 if(!p||k.includes(':')&&!['product','category','cms','supplier','manufacturer'].includes(k.split(':')[0])||!Object.hasOwn(pages,k.split(':')[0])||!/^[a-z-]+(:[1-9][0-9]*)?$/.test(k)||!['before','after','replace','off'].includes(p.mode))throw Error(tr("Unknown page"));walk(p.nodes)}
 walk(obj.library);return obj
}

function usePhoto(x,k,url){
 if(k==='gallery')x.body=[x.body,url].filter(Boolean).join('\n');else x[k]=url;
}
function action(a){
 const intent = ++pickerIntent, target = selected, page = key;
 const picker = ['specific','products','media','urls'].includes(a);
 const example = a.startsWith('sample:') || a === 'hero' || a === 'recipe:0';
 if (!boot.local && (picker || example)) {
  return (picker ? pickerItems() : sampleItems()).then(() => {
   if (intent === pickerIntent && selected === target && page === key) performAction(a);
  }).catch(error => toast(tr('Check product IDs')+' · '+error.message));
 }
 return performAction(a);
}
function performAction(a){
 const [act,...rest]=a.split(':'),v=rest.join(':'),ref=locate(selected),x=ref?.x;
 if(act==='hero'){
 const existing=pg().nodes.find(n=>n.label==='Hero'||n.type==='box'&&n.bgImage);
 if(existing){const photo=existing.children?.find(n=>n.bgImage);return select(photo?.id||existing.id,true)}
 const [hero,grid]=recipes[0][2]();
 if(pg().nodes.length){hero.children.at(-1).url='@contact';hero.children.at(-1).text=copyForShop('Get in touch')}
 mutate(()=>{const arr=editPage().nodes;if(!arr.length)arr.push(grid);arr.unshift(hero);selected=hero.id;mode='inspect';focusTab='content'});return reveal()
 }
 if(act==='footerStart'){mutate(()=>{editPage().mode='after';insert(recipes[4][2](),'')});return reveal()}
 if(act==='contactIntro'){
 const intro=title(copyForShop('How can we help?'),{size:36,pad:24});
 mutate(()=>{const page=editPage();if(page.mode!=='replace'&&page.nodes.length){page.nodes[page.mode==='after'?'unshift':'push'](native());page.mode='replace'}else if(!page.nodes.length)page.mode='before';page.nodes.unshift(intro);selected=intro.id;mode='inspect';focusTab='content'});return reveal()
 }
 if(act==='dismiss'){$('#problem').hidden=true;return}
 if(act==='blank')return show(tr('Start blank'),'<p>'+e(tr('Clear all draft pages and keep your saved templates. You can undo this.'))+'</p>'+actions('startBlank',tr('Start blank')));
 if(act==='startBlank'){dialog.close();mutate(()=>{key='home';selected='';search='';mode='add';doc.pages={home:{nodes:[],mode:'before'}}});return}
 if(act==='acceptImport'&&pendingImport){dialog.close();mutate(()=>{doc=pendingImport;pendingImport=null;key='home';selected='';mode='pages'});toast(tr("Imported as draft. Ctrl Z to undo."));return}
 if(act==='fold'){document.body.classList.add('folded');return}
 if(act==='sample')return sampleDialog(+v);
 if(act==='apply'){const template=design(sample);const initial=starter;dialog.close();mutate(()=>{key='home';mode='add';selected='';doc.theme=template.theme;if(initial&&v==='home')doc.pages={};Object.assign(doc.pages,v==='home'?{home:template.pages.home}:template.pages)});toast(tr("Design opened as draft"));return}
 if(act==='cancel'){dialog.close();return}
 if(act==='mode'){mode=v;preview=false;document.body.classList.remove('folded');panel.scrollTop=0;paint();return}
 if(act==='undo'||act==='redo'){act==='undo'?travel(past,future):travel(future,past);return}
 if(act==='device'){device=v;paint();return}
 if(act==='preview'){preview=!preview;paint();return}
 if(act==='select')return select(v,true);
 if(preview&&['delete','duplicate','paste','up','down'].includes(act))return;
 if(act==='fieldtab'){focusTab=v;sidebar();return}
 if(act==='unselect'){selected='';mode='add';paint();return}
 if(act==='add'&&v==='native'){if(pg().nodes.some(n=>n.type==='native'))return select(pg().nodes.find(n=>n.type==='native').id,true);
 mutate(()=>{editPage().mode='replace';insert([native()],'')});return reveal()}
 if(act==='add'){
  const item=make(v);
  if (v==='products') item.ids='';
  add([item]);
  if (['products','product','price','productname','cover'].includes(v) && key.split(':')[0]!=='product') return action('products');
  return;
 }
 if(act==='page')return changePage(v);
 if(act==='recipe'){const blocks=recipes[v][2]();if(blocks[0].type==='native'){
 mutate(()=>{selected='';pg().nodes.some(n=>n.type==='native')?blocks.shift():editPage().mode='replace';insert(blocks,'')});reveal()
 }else add(blocks);return}
 if(act==='specific'){show(tr("Which page?"),'<p>'+e(tr('Find a product, category or page by name or number.'))+'</p>'+field('specificKind',tr("Page type"),'product',[['product',tr("Product")],['category',tr("Category")],['cms',tr("CMS page")],['manufacturer',tr("Brand")],['supplier',tr("Supplier")]])+field('specificId',tr("PrestaShop ID"),1,'number','min="1" list="exampleIDs"')+'<datalist id="exampleIDs"></datalist><div id="quickPages"></div>'+actions('openSpecific',tr("Open")));
 const kind=dialog.querySelector('[data-field=specificKind]'),input=dialog.querySelector('[data-field=specificId]');
 function examples(){const list=({product:products,cms:site.cms,category:site.categories})[kind.value]||[];input.value=list[0]?.id||1;$('#quickPages').innerHTML=list.length?'<div class="search"><input id="finditem" type="search" placeholder="'+e(tr('Search'))+'"></div><div class="products">'+list.map(p=>btn("directPage:"+kind.value+":"+Number(p.id),'pages',p.name,p.name+' · '+Number(p.id),'panelrow')).join('')+'</div>':'';$('#exampleIDs').innerHTML=list.map(p=>'<option value="'+Number(p.id)+'">'+e(p.name)+'</option>').join('')}
 kind.addEventListener('change',examples);examples();return}
 if(act==='directPage'){dialog.close();return changePage(v)}
 if(act==='openSpecific'){const val=Number(dialog.querySelector('[data-field=specificId]').value);if(!Number.isSafeInteger(val)||val<1)return;const type=dialog.querySelector('[data-field=specificKind]').value;dialog.close();return changePage(type+':'+val)}
 if(act==='palette'){mutate(()=>{[doc.theme.ink,doc.theme.paper,doc.theme.accent]=palettes[v]});return}
 if(act==='save'||act==='snapshot'){save(act).then(ok=>{if(ok&&act==='save')toast(tr("Draft saved"))});return}
 if(act==='publish'){
 if(conflict)return showFailure(tr('This design changed elsewhere. Export your work before reloading.'));
 const errors=review(),removed=removedPages();
 if(errors.length)return show(tr('Review your design'),errors.map(x=>'<p class="tip">'+e(x)+'</p>').join('')+flatButton('cancel','back',tr('Back')));
 const entries=Object.entries(doc.pages).filter(([k,p])=>p.nodes.length&&p.mode!=='off');
 if(!entries.length)return toast(tr("Add a block or enable a page first."));
 return show(boot.local?tr("Publish locally?"):tr("Publish design?"),'<p>'+(boot.local?tr("Only the local demo will change."):tr("These pages will change for visitors to")+' '+e(site.name)+'. '+e(tr("All active pages publish together."))+'')+'</p>'+entries.map(([k,p])=>'<div class="panelrow">'+icon('pages')+e(pageName(k))+'<small>'+e(tr('Blocks'))+' · '+p.nodes.length+'</small></div>').join('')+(removed.length?'<p class="tip">'+e(tr('These pages will revert to the shop theme'))+'<br>'+removed.map(k=>e(pageName(k))).join(', ')+'</p>':'')+(issues().length?'<div class="tip">'+issues().slice(0,12).map(e).join('<br>')+'</div>':'')+actions('confirm:publish',tr("Publish")));
 }
 if(act==='withdraw')return show(tr("Unpublish design?"),'<p>'+e(tr("The original shop will return. Your draft stays saved."))+'</p>'+actions('confirm:withdraw',tr("Withdraw")));
 if(act==='confirm'){if(busy)return;dialog.close();save(v);return}
 if(act==='restore'){mutate(()=>{doc=clone(v==='live'?st.live:st.history[v].doc);if(Array.isArray(doc.pages))doc.pages={};key='home';selected='';mode='pages'});toast(tr("Restored as draft"));return}
 if(act==='export'){
 const text=JSON.stringify(doc),url=URL.createObjectURL(new Blob([text],{type:'application/json'}));
 show(tr('Export design'),'<p>'+e(tr('Check image links and product IDs in the destination shop.'))+'</p><a class="downloadDesign" download="design-'+new Date().toISOString().slice(0,10)+'.json" href="'+e(url)+'">'+e(tr('Download file'))+' ↓</a>'+flatButton('copyJSON','copy',tr('Copy design'))+'<textarea id="jsonText" readonly rows="4" aria-label="JSON">'+e(text)+'</textarea><p id="copyNote" role="status"></p>');
 dialog.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true});return
 }
 if(act==='copyJSON'){const txt=$('#jsonText'),note=$('#copyNote');txt.select();note.textContent=tr('Text selected. Copy with Ctrl+C.');navigator.clipboard?.writeText(txt.value).then(()=>note.textContent=tr('Copied')).catch(()=>{});return}
 if(act==='pasteJSON')return show(tr('Paste design'),'<textarea id="jsonText" rows="6" aria-label="JSON"></textarea><p id="copyNote" role="status"></p>'+actions('readJSON',tr('Review your design')));
 if(act==='readJSON'){try{prepareImport($('#jsonText').value,'JSON')}catch{ $('#copyNote').textContent=tr('Invalid design') }return}
 if(act==='import')return $('#importer').click();
 if(act==='empty')return show(tr("Clear page?"),'<p>'+e(tr("Clear the draft for"))+' '+e(pageName(key))+' '+e(tr("· You can undo this."))+'</p>'+actions('clear',tr("Clear")));
 if(act==='clear'){dialog.close();mutate(()=>{doc.pages[key]={nodes:[],mode:'before'};selected=''});return}
 if(act==='tour'){dialog.close();tour?.open();return}
 if(act==='help'){const u=new URL('../guide/'+(['nl','de','fr','es','pl'].includes(ui)?ui:'en')+'.html',css).href;dialog.classList.add('guide');show(tr("User guide"),'<div class="ve-help">'+(tour?btn('tour','time',tour.restartLabel(),tour.restartLabel(),'primary'):'')+'<a target="_blank" rel="noopener noreferrer" href="'+e(u)+'">'+e(tr("Open in new tab"))+' ↗</a></div><iframe title="'+e(tr("User guide"))+'" src="'+e(u)+'"></iframe>');return}
 if(act==='reuse')return add([fresh(doc.library[v])]);
 if(act==='forget'){mutate(()=>doc.library.splice(+v,1));return}
 if(act==='paste'&&clip)return add([fresh(clip)]);
 if(!x)return;
 if(act==='librarySave'){mutate(()=>doc.library.push(fresh(x)));toast(tr("Saved to Templates"));return}
 if(act==='copy'){clip=clone(x);toast(tr("Block copied"));return}
 if(act==='duplicate'&&x.type==='native')return toast(tr('Keep one Shop content block at the top level.'));if(act==='duplicate'){mutate(()=>insert([fresh(x)],selected));reveal();return}
 if(act==='delete'){mutate(()=>{ref.arr.splice(ref.i,1);selected='';mode='layers'});return}
 if(['up','down'].includes(act)){const pos=ref.i+(act==='up'?-1:1);if(pos>=0&&pos<ref.arr.length){mutate(()=>{ref.arr.splice(ref.i,1);ref.arr.splice(pos,0,x)});reveal()}return}
 if(act==='media'){
 photoField=v;
 const urls=[...new Set([...site.media,...products.map(p=>p.img)])].filter(s=>s&&safe(s)!=='#');
 return show(tr("Images"),flatButton('upload','image',tr("Upload image"))+'<div class="media">'+urls.map((s,i)=>'<button data-a="picture:'+encodeURIComponent(s)+'"><img loading="lazy" src="'+e(s)+'" alt="'+e(tr("Image"))+' '+(i+1)+'"></button>').join('')+'</div>');
 }
 if(act==='upload')return $('#photo').click();
 if(act==='urls')return show(tr("Choose destination"),picker([...Object.entries(site.urls).map(([k,u])=>({name:k==='index'?tr("Home"):pages[k]||k,url:k==='index'?'@home':'@'+k})),...site.cms,...site.categories,...products]));
 if(act==='picture'||act==='destination'){dialog.close();mutate(()=>usePhoto(x,act==='picture'?photoField:'url',decodeURIComponent(v)));return}
 if(act==='products')return show(tr("Choose products"),picker(products,true)+actions('picked',tr("Confirm")));
 if(act==='picked'){let picks=Array.from(dialog.querySelectorAll('input[name=pick]:checked')).map(el=>el.value);if(x.type!=='products'&&picks.length>1){dialog.querySelector('h2').textContent=tr("Choose one product");return}dialog.close();mutate(()=>x.ids=picks.join(','));return}
}
document.addEventListener('keydown',shortcut);attachDrag(document);
document.addEventListener('click',ev=>{
 const el=ev.target.closest('[data-a]');if(el){action(el.dataset.a);return}
 if(ev.target.closest('#stage'))document.body.classList.add('folded');
});
let lastField;
document.addEventListener('focusout',ev=>{if(ev.target===lastField)lastField=null});
document.addEventListener('input',ev=>{
 const el=ev.target,k=el.dataset.field;
 if(el.id==='uiLang'){setEditorLanguage(el.value);return}
 if(el.id==='filter'){search=el.value;$('#tiles').innerHTML=blockList();return}
 if(el.id==='finditem'){dialog.querySelectorAll('.products>*').forEach(l=>l.hidden=!l.textContent.toLowerCase().includes(el.value.toLowerCase()));return}
 if(!k||el.closest('dialog'))return;
 if(k==='language'){if(dirty||busy){toast(tr("Save your draft first"));el.value=site.lang;return}const url=new URL(location.href);url.searchParams.set('sbLang',el.value);location.assign(url);return}
 const obj=mode==='style'?doc.theme:k==='mode'?editPage():locate(selected)?.x;if(!obj)return;
 if(el!==lastField||el.type==='checkbox'||el.tagName==='SELECT'){remember();lastField=el}
 obj[k]=el.type==='checkbox'?el.checked:el.type==='number'?Math.max(0,Math.min(+el.max||2400,+el.value)):el.value==='#'&&['fg','bg'].includes(k)?'#ffffff':el.value;
 changed();canvas();if(el.tagName==='SELECT'||(el.type==='color'&&mode!=='style'&&el.previousElementSibling===null))sidebar();
});
function prepareImport(text,name){
 pendingImport=validate(JSON.parse(text));
 show(tr('Import design'),'<p>'+e(name)+'</p><p>'+e(tr('This file replaces your draft. Check images, products and links afterwards.'))+'</p>'+actions('acceptImport',tr('Import design')))
}
$('#importer').onchange=async ev=>{
 const file=ev.target.files[0];ev.target.value='';if(!file)return;
 try{if(file.size>3000000)throw Error(tr("File too large"));prepareImport(await file.text(),file.name)}catch(err){toast(err instanceof SyntaxError||err instanceof TypeError?tr('Invalid design'):err.message)}
};
$('#photo').onchange=async ev=>{
 const file=ev.target.files[0];ev.target.value='';if(!file)return;
 const x=locate(selected)?.x,field=photoField;if(!x)return;
 try{if(file.size>8000000)throw Error(tr('Choose an image under 8 MB.'));let data=new FormData();data.append('photo',file);const {url}=await request(data,true);site.media.unshift(url);if(locate(selected)?.x===x&&dialog.open&&photoField===field){dialog.close();mutate(()=>usePhoto(x,field,url))}}catch(err){dialog.close();toast(err.message)}
};
function setEditorLanguage(code){
 setUI(code);
 try{localStorage.setItem('visualeditor.lang',ui)}catch{}
 search='';paint();
}
const tour=typeof createEditorTour==='function' && typeof HTMLDialogElement!=='undefined' && packs.en.tour ? createEditorTour({frame,packs,language:()=>ui,setLanguage:setEditorLanguage,tr,scope:boot.tourScope}) : null;
startFrame();
tour?.start();
})();
