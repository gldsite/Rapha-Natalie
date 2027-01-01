'use strict';
const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>Array.from(p.querySelectorAll(s));
const img=(n)=>'assets/img/'+n+'.webp';
const initial={
 gallery:[['dragao','Dragão com chamas vermelhas'],['peito','Letras góticas no peito'],['perna','Lettering na perna'],['braco','Lettering no antebraço'],['rosas','Rosas e borboletas']].map(([n,title])=>({id:n,title,src:img(n)})),
 products:[['daith1','Joia dourada com pedras'],['daith2','Joia de serpente'],['daith3','Argola com flores de pedras'],['septo','Piercing no septo'],['labio','Piercing abaixo do lábio']].map(([n,title])=>({id:n,title,src:img(n),type:'Referência de aplicação',material:'',size:'',price:'',status:'Consultar disponibilidade'})),
 services:[{id:'tattoo',title:'Tatuagem',price:'Sob consulta',desc:'Personalizada de acordo com tamanho, região e detalhes.'},{id:'piercing',title:'Body piercing',price:'Sob consulta',desc:'Escolha da região e da joia com orientação.'},{id:'jewels',title:'Joias',price:'Sob consulta',desc:'Consulte os modelos e a disponibilidade.'}],
 hero:'Tatuagem, body piercing e joias. Cada detalhe pensado para a sua pele, seu estilo e sua história.',
 about:'Trabalho com tatuagens, body piercing e joias em Ibirité. Acredito que cada detalhe é uma forma de expressar sua personalidade. Quero que você se sinta à vontade e confiante em cada etapa, da escolha até o resultado final.',
 promoTitle:'Promoções e condições',promoCopy:'Confira as artes da campanha Black Tattoo. Consulte as condições e a disponibilidade atual diretamente com a Rapha.',promoActive:true,promoImages:['assets/img/p3.webp','assets/img/p1.webp','assets/img/p2.webp']
};
const model=initial;
// Bound booking text and allow only known local asset URLs.
const bounded=(v,max=250)=>typeof v==='string'?v.trim().slice(0,max):'';
const safeImage=src=>typeof src==='string'&&src.length<=1_200_000&&(/^(assets\/img\/[a-z0-9-]+\.(?:png|webp|jpg))$/i.test(src)||/^data:image\/(?:webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(src))?src:'assets/img/favicon.png';
let toastTimeout;function toast(msg){const t=$('#toast');t.textContent=msg;t.hidden=false;clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>t.hidden=true,3000)}
function E(tag,cls,txt){const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el}
function B(txt,cls,fn){const b=E('button',cls,txt);b.type='button';b.addEventListener('click',fn);return b}
function image(src,alt,lazy=true){let el=E('img');el.src=safeImage(src);el.alt=alt;el.loading=lazy?'lazy':'eager';el.decoding='async';return el}
let activeGallery=[],lightIndex=0;
const promoMessage=(title='')=>'Oi, Rapha! Vim pela promoção que vi no site'+(title?' ('+title+')':'')+' e gostaria de saber mais sobre as condições e a disponibilidade.';
const promoWhatsApp=title=>'https://wa.me/5531993995430?text='+encodeURIComponent(promoMessage(title));
function openLight(list,idx){activeGallery=list;lightIndex=idx;updateLight();$('#lightbox').showModal()}
function updateLight(){let item=activeGallery[lightIndex];if(!item)return;$('#lightbox').classList.remove('photo-zoomed');if($('#light-zoom')){$('#light-zoom').setAttribute('aria-pressed','false');$('#light-zoom').textContent='Ampliar';$('#light-count').textContent=(lightIndex+1)+' / '+activeGallery.length};$('#light-img').src=safeImage(item.src);$('#light-img').alt=item.title;$('#light-caption').textContent=item.title;const promoLink=$('#light-promo-link');if(promoLink){promoLink.hidden=!item.promo;if(item.promo)promoLink.href=promoWhatsApp(item.title);else promoLink.removeAttribute('href')}}
// Photo gallery with direct enlargement, without shopping or favorite controls.
function workCard(item,list,idx){
 const card=E('article','work depth-card'),opener=B('','work-open',()=>openLight(list,idx)),media=E('div','photo-wrap image-pending'),photo=image(item.src,item.title);
 function loaded(){media.classList.remove('image-pending');if(!photo.naturalWidth)media.classList.add('image-error')}
 photo.addEventListener('load',loaded,{once:true});photo.addEventListener('error',loaded,{once:true});if(photo.complete)loaded();
 media.append(photo,E('i','depth-light'));opener.append(media,E('span','work-caption',item.title));card.append(opener);
 opener.setAttribute('aria-label','Ampliar foto: '+item.title);
 return card
}
function renderPortfolio(){const list=model.gallery;$('#gallery').replaceChildren(...list.map((x,i)=>workCard(x,list,i)));if(!list.length)$('#gallery').append(E('p','portfolio-empty','Nenhum trabalho disponível no momento.'));if(typeof observed!=='undefined')observePhotos()}
function renderPublic(){
 $('#hero-copy').textContent=model.hero;$('#about-copy').textContent=model.about;
 renderPortfolio();
 $('#jewels').replaceChildren(...model.products.map((x,i)=>{let item=workCard(x,model.products,i);let p=E('small','product-note',[x.type,x.price,x.status].filter(Boolean).join(' · '));item.append(p);return item}));
 $('#promo').hidden=!model.promoActive||!model.promoTitle;$('#promo-title').textContent=model.promoTitle;$('#promo-copy').textContent=model.promoCopy;
 const promoImages=$('#promo-images'); if(promoImages){const names={'assets/img/p1.webp':'Tatuagens delicadas','assets/img/p3.webp':'Black Tattoo — Rapha Natalie','assets/img/p2.webp':'Fechamentos'};const items=[...(model.promoImages||[])].sort((a,b)=>Number(b==='assets/img/p3.webp')-Number(a==='assets/img/p3.webp')).map(src=>({title:names[src]||'Arte promocional',src,promo:true}));promoImages.replaceChildren(...items.map((item,i)=>{const card=workCard(item,items,i);if(item.src==='assets/img/p3.webp')card.classList.add('promo-featured');else if(['assets/img/p1.webp','assets/img/p2.webp'].includes(item.src))card.classList.add('promo-offer');return card}))};
 const target=$('#service-strip'); if(target){target.replaceChildren(...model.services.map(x=>{let card=E('article','service-tile service-editorial'),media=E('div','service-image'),body=E('div','service-body');const ref={tattoo:model.gallery[0]?.src,piercing:model.products.find(p=>p.id==='septo')?.src,jewels:model.products[0]?.src}[x.id];const sample=image(ref||'assets/img/rapha-retrato.webp','Referência de '+x.title);media.append(sample);const serviceName={tattoo:'Tatuagem',piercing:'Piercing',jewels:'Joia'}[x.id];const browse=B('Consultar horário','service-cta',()=>{bookingService.value=serviceName||'Tatuagem';bookingService.dispatchEvent(new Event('change'));$('#booking-result').hidden=true;$('#booking-form').hidden=false;bookingStep(1);fromTrigger($('#booking'),browse)});body.append(E('h3','',x.title),E('p','',x.desc),E('strong','',x.price),browse);card.append(media,body);return card}))}
}
$('#lightbox').addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();$('#prev-img').click()}else if(e.key==='ArrowRight'){e.preventDefault();$('#next-img').click()}});
$('#prev-img').addEventListener('click',()=>{lightIndex=(lightIndex-1+activeGallery.length)%activeGallery.length;updateLight()});$('#next-img').addEventListener('click',()=>{lightIndex=(lightIndex+1)%activeGallery.length;updateLight()});
const lightControls=$('#lightbox .row-actions'),lightCount=E('span','light-count',''),zoom=B('Ampliar','outline',()=>{const on=$('#lightbox').classList.toggle('photo-zoomed');zoom.setAttribute('aria-pressed',String(on));zoom.textContent=on?'Reduzir':'Ampliar'});zoom.id='light-zoom';zoom.setAttribute('aria-pressed','false');lightCount.id='light-count';lightCount.setAttribute('aria-live','polite');lightControls.insertBefore(lightCount,$('#next-img'));lightControls.append(zoom);const promoLink=E('a','primary light-promo-link','Consultar esta promoção');promoLink.id='light-promo-link';promoLink.hidden=true;promoLink.target='_blank';promoLink.rel='noopener noreferrer';lightControls.after(promoLink);
const lightPhoto=$('#light-img');let finger=null;lightPhoto.addEventListener('touchstart',e=>{finger=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null},{passive:true});lightPhoto.addEventListener('touchend',e=>{if(!finger||$('#lightbox').classList.contains('photo-zoomed'))return;const x=e.changedTouches[0].clientX-finger.x,y=e.changedTouches[0].clientY-finger.y;finger=null;if(Math.abs(x)>55&&Math.abs(x)>Math.abs(y)*1.6)(x<0?$('#next-img'):$('#prev-img')).click()},{passive:true});
$$('[data-close]').forEach(b=>b.addEventListener('click',()=>document.getElementById(b.dataset.close).close()));
const steps=E('div','booking-steps');steps.append(E('span','step-current','1 · Seu projeto'),E('span','','2 · Revisar e enviar'));$('#booking-form').before(steps);
function bookingStep(n){steps.dataset.step=String(n);const spans=$$('span',steps);spans.forEach((x,i)=>x.classList.toggle('step-current',i+1===n))}
const backBooking=B('← Editar detalhes','outline',()=>{$('#booking-result').hidden=true;$('#booking-form').hidden=false;bookingStep(1)});$('#booking-result').prepend(backBooking);
function fromTrigger(dialog,trigger){const r=trigger.getBoundingClientRect();dialog.style.setProperty('--open-x',Math.max(-120,Math.min(120,r.left+r.width/2-innerWidth/2))+'px');dialog.style.setProperty('--open-y',Math.max(-100,Math.min(100,r.top+r.height/2-innerHeight/2))+'px');dialog.showModal()}
$$('[data-book]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.service){bookingService.value=b.dataset.service;bookingService.dispatchEvent(new Event('change'))}$('#booking-result').hidden=true;$('#booking-form').hidden=false;bookingStep(1);fromTrigger($('#booking'),b)}));
const bookingService=$('#booking-service'),bookingDetails=$('#booking-form textarea[name="details"]');
bookingService.addEventListener('change',()=>{bookingDetails.placeholder=({Tatuagem:'Ex.: tamanho aproximado, ideia, estilo ou referência…',Piercing:'Ex.: tipo de piercing, joia desejada ou referência…',Joia:'Ex.: tamanho, material, modelo ou referência…'})[bookingService.value]||'Tamanho, ideia, referência…'});
function today(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
const maxBookingDate='2080-12-31';
function validBookingDate(value){if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||value<today()||value>maxBookingDate)return false;const [y,m,d]=value.split('-').map(Number);return m>=1&&m<=12&&d>=1&&d<=new Date(y,m,0).getDate()}
function setupBookingCalendar(){
 const input=$('#booking-date-input'),field=$('.booking-date-field');if(!input||!field)return;input.type='hidden';
 const months=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'],[minY,minM]=today().split('-').map(Number),maxY=2080;
 let year=minY,month=minM,mode='';
 const panel=E('div','calendar-panel'),trigger=B('Selecionar data','calendar-trigger',()=>{const open=panel.hidden;panel.hidden=!open;trigger.setAttribute('aria-expanded',String(open));closeChoices();if(open){const selected=input.value;if(validBookingDate(selected)){[year,month]=selected.split('-').map(Number)}else{[year,month]=today().split('-').map(Number)}render()}});trigger.id='booking-date-trigger';trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-controls','booking-calendar');trigger.setAttribute('aria-describedby','booking-date-label');$('#booking-date-label').htmlFor=trigger.id;
 panel.id='booking-calendar';panel.hidden=true;panel.setAttribute('aria-label','Calendário de agendamento');
 const nav=E('div','calendar-nav'),monthButton=B('','calendar-select month-choice',()=>showChoices('month')),yearButton=B('','calendar-select year-choice',()=>showChoices('year')),choices=E('div','calendar-choices');choices.id='calendar-choices';choices.hidden=true;choices.setAttribute('role','group');
 for(const button of [monthButton,yearButton]){button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls','calendar-choices')}
 const prev=B('‹','calendar-arrow',()=>shift(-1)),next=B('›','calendar-arrow',()=>shift(1));prev.setAttribute('aria-label','Mês anterior');next.setAttribute('aria-label','Próximo mês');
 const week=E('div','calendar-grid calendar-week'),days=E('div','calendar-grid calendar-days');for(const day of ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'])week.append(E('span','',day));
 const clear=B('A combinar','outline calendar-clear',()=>{input.value='';trigger.textContent='Selecionar data';panel.hidden=true;closeChoices();trigger.setAttribute('aria-expanded','false');trigger.focus()});
 nav.append(prev,monthButton,yearButton,next);panel.append(nav,choices,week,days,clear);field.append(trigger,panel);
 const pad=n=>String(n).padStart(2,'0');
 function closeChoices(){mode='';choices.hidden=true;monthButton.setAttribute('aria-expanded','false');yearButton.setAttribute('aria-expanded','false')}
 function showChoices(kind){if(mode===kind){closeChoices();return}mode=kind;choices.hidden=false;choices.dataset.kind=kind;choices.setAttribute('aria-label',kind==='year'?'Escolher ano':'Escolher mês');monthButton.setAttribute('aria-expanded',String(kind==='month'));yearButton.setAttribute('aria-expanded',String(kind==='year'));choices.replaceChildren();
  const values=kind==='year'?Array.from({length:maxY-minY+1},(_,i)=>minY+i):months.map((_,i)=>i+1);let active=null;
  for(const val of values){const label=kind==='year'?String(val):months[val-1],selected=kind==='year'?val===year:val===month;const b=B(label,'calendar-choice-item',()=>{if(kind==='year')year=val;else month=val;closeChoices();render();(kind==='year'?yearButton:monthButton).focus({preventScroll:true})});b.disabled=kind==='month'&&year===minY&&val<minM;b.setAttribute('aria-pressed',String(selected));choices.append(b);if(selected)active=b}
  if(active){active.focus({preventScroll:true});choices.scrollTop=Math.max(0,active.offsetTop-choices.offsetTop-choices.clientHeight/2)}
 }
 choices.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();const b=mode==='year'?yearButton:monthButton;closeChoices();b.focus({preventScroll:true})}});
 function shift(delta){const d=new Date(year,month-1+delta,1);year=d.getFullYear();month=d.getMonth()+1;closeChoices();render()}
 function render(){if(year===minY&&month<minM)month=minM;if(year>maxY){year=maxY;month=12}yearButton.textContent=String(year);monthButton.textContent=months[month-1];yearButton.setAttribute('aria-label','Escolher ano: '+year);monthButton.setAttribute('aria-label','Escolher mês: '+months[month-1]);
  prev.disabled=year===minY&&month<=minM;next.disabled=year===maxY&&month===12;
  days.replaceChildren();const start=new Date(year,month-1,1).getDay(),count=new Date(year,month,0).getDate();for(let i=0;i<start;i++)days.append(E('span','calendar-blank'));
  for(let d=1;d<=count;d++){const iso=year+'-'+pad(month)+'-'+pad(d),choose=B(String(d),'calendar-day',()=>{if(!validBookingDate(iso))return;input.value=iso;trigger.textContent=pad(d)+'/'+pad(month)+'/'+year;panel.hidden=true;closeChoices();trigger.setAttribute('aria-expanded','false');trigger.focus()});choose.disabled=!validBookingDate(iso);choose.setAttribute('aria-label',d+' de '+months[month-1].toLowerCase()+' de '+year);choose.setAttribute('aria-pressed',String(input.value===iso));days.append(choose)}
 }
 render()
}
setupBookingCalendar();
let draft='';
$('#booking-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.currentTarget);const raw=f.get('date');const region=bounded(f.get('region'),80),details=bounded(f.get('details'),350),service=f.get('service');if(!['Tatuagem','Piercing','Joia'].includes(service)||!region|| (raw&&!validBookingDate(raw))){toast('Confira o serviço, a região e a data.');return}const date=raw?raw.split('-').reverse().join('/'):'A combinar';draft='Olá, Rapha! Gostaria de solicitar um orçamento.\nServiço: '+service+'\nRegião ou peça: '+region+'\nData de preferência: '+date+'\nDetalhes: '+(details||'A combinar');$('#message-preview').textContent=draft;$('#wa-link').href='https://wa.me/5531993995430?text='+encodeURIComponent(draft);$('#booking-form').hidden=true;$('#booking-result').hidden=false;bookingStep(2);});
const liteMotion=matchMedia('(prefers-reduced-motion: reduce)').matches||Boolean(navigator.deviceMemory&&navigator.deviceMemory<=3)||Boolean(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=3)||Boolean(navigator.connection&&navigator.connection.saveData);
document.body.classList.toggle('lite',liteMotion);
let observed=new Set(),io=null,ticking=false;
const photoMotionTargets='.gallery .work,.jewel-grid .work,.promo-images .work,.service-editorial,.about-frame';
function parallax(){ticking=false;if(matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('admin-mode')||document.body.classList.contains('motion-paused'))return;const height=innerHeight,limit=liteMotion?3:innerWidth<680?6:13;const updates=[];for(const el of observed){const rect=el.getBoundingClientRect(),previous=parseFloat(el.style.getPropertyValue('--card-drift'))||0;const delta=Math.max(-1,Math.min(1,(rect.top-previous+rect.height/2-height/2)/(height/2)));updates.push([el,(delta*limit).toFixed(1)+'px'])}for(const [el,y] of updates)el.style.setProperty('--card-drift',y)}
function requestMotion(){if(!ticking){ticking=true;requestAnimationFrame(parallax)}}
function observePhotos(){if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;if(!io){io=new IntersectionObserver(es=>{for(const e of es){if(e.isIntersecting)observed.add(e.target);else observed.delete(e.target)}requestMotion()},{rootMargin:'80px 0px'});window.addEventListener('scroll',requestMotion,{passive:true});window.addEventListener('resize',requestMotion,{passive:true});document.addEventListener('studio-motion',requestMotion)}observed.clear();io.disconnect();$$(photoMotionTargets).forEach(e=>io.observe(e));requestMotion()}
function animateHome(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('admin-mode'))return;
 if(window.gsap){const g=window.gsap;g.from('.hero-copy .eyebrow, .hero-copy h1, .hero-tagline, .hero-copy .intro, .hero-actions',{y:18,opacity:.12,duration:.72,stagger:.075,ease:'power3.out'});g.from('.hero-picture img',{scale:1.025,duration:1.2,ease:'power2.out'})}
 if('IntersectionObserver' in window){
  const revealObserver=new IntersectionObserver(es=>{for(const e of es){if(e.isIntersecting){e.target.classList.add('entered');revealObserver.unobserve(e.target)}}},{threshold:.12,rootMargin:'0px 0px -18px 0px'});
  const targets=$$('.section-head, .service-tile, .gallery .work, .jewel-grid .work, .about-frame, .about>.reveal, .care-grid article, #promo h2, #promo>p, .promo-images .work, .closing h2, .section-foot');
  for(const [index,el] of [...new Set(targets)].entries()){el.style.setProperty('--reveal-delay',liteMotion?'0ms':((index%3)*65)+'ms');if(el.closest('[hidden]'))continue;if(el.getBoundingClientRect().top>innerHeight-45){el.classList.add('scroll-enter');revealObserver.observe(el)}}
 }
 observePhotos();setupAtmosphere();
}
function setupAtmosphere(){
 const sections=$$('.hero, .services, #trabalhos, .jewelry, .about, .care, .promo, .closing');
 const motifs=['machine','moth','serpent','moth','serpent','machine','moth','serpent'];
 for(const [i,section] of sections.entries()){
   if(section.hidden)continue;section.classList.add('ambient-section');
   const layer=E('div','ink-ambient');layer.setAttribute('aria-hidden','true');
   const motif=motifs[i%motifs.length],art=E('img','flash-art flash-'+motif+(i%2?' flash-left':' flash-right'));
   art.src='assets/img/flash-'+motif+'.webp';art.alt='';art.decoding='async';art.loading=i===0?'eager':'lazy';art.width=760;art.height=760;
   if(i===1||i===5){const ribbon=E('div','flash-ribbon'),track=E('div','flash-ribbon-track');for(let n=0;n<2;n++){const set=E('div','flash-ribbon-set');for(let j=0;j<4;j++){const design=E('img');design.src='assets/img/flash-trail.webp';design.alt='';design.loading='lazy';design.decoding='async';set.append(design)}track.append(set)}ribbon.append(track);layer.append(ribbon)}
   layer.append(art);
   if([0,1,2,3,4,5,6,7].includes(i)){const extra=E('img','flash-secondary '+(i%2?'secondary-right':'secondary-left'));extra.src='assets/img/flash-butterfly.webp';extra.alt='';extra.loading='lazy';extra.decoding='async';extra.width=760;extra.height=570;layer.append(extra)}
   const ink=E('canvas','tattoo-trace');ink.setAttribute('aria-hidden','true');layer.prepend(ink);const nib=E('i','ink-nib');layer.append(nib);section.prepend(layer);
 }
 if('IntersectionObserver' in window){const ambientObserver=new IntersectionObserver(es=>{for(const e of es)e.target.classList.toggle('ink-visible',e.isIntersecting)},{rootMargin:'100px 0px'});sections.forEach(s=>ambientObserver.observe(s))}
 setupVineTrace(sections);
}
// Bend the actual rose-and-thorn artwork along a continuous alternating curve.
// Rasterize only once per size; scrolling merely reveals the already-rendered art.
function setupVineTrace(sections){
 const vine=new Image();vine.src='assets/img/flash-vine.webp';vine.decoding='async';let queued=false;
 const traces=sections.map((section,i)=>({section,i,canvas:$('.tattoo-trace',section)})).filter(x=>x.canvas);
 function paint(item){
  const {section,canvas,i}=item,w=section.clientWidth,h=section.clientHeight;if(item.w===w&&item.h===h)return;
  if(!w||!h||!vine.complete||!vine.naturalWidth)return;
  item.w=w;item.h=h;const scale=Math.min(1,(liteMotion?480:900)/w,(liteMotion?800:1450)/h);canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
  const ctx=canvas.getContext('2d');if(!ctx)return;ctx.setTransform(scale,0,0,scale,0,0);
  const left=w*.075,right=w*.925,x0=i%2?right:left,x1=i%2?left:right;
  const point=t=>({x:x0+(x1-x0)*(3*t*t-2*t*t*t),y:h*t});
  const width=Math.min(w<680?62:104,w*.17),ratio=width/vine.naturalWidth;
  const tile=vine.naturalHeight*ratio,step=liteMotion?8:5;
  let last=point(0),distance=0;
  for(let k=1;k<=Math.ceil(Math.hypot(w,h)/step)*2;k++){
   const total=Math.ceil(Math.hypot(w,h)/step)*2,t=k/total,next=point(t),dx=next.x-last.x,dy=next.y-last.y,ds=Math.hypot(dx,dy);
   const angle=Math.atan2(dy,dx)-Math.PI/2;let sy=(distance%tile)/ratio,remain=ds/ratio,offset=0;
   ctx.save();ctx.translate((last.x+next.x)/2,(last.y+next.y)/2);ctx.rotate(angle);
   while(remain>0.001){const sh=Math.min(remain,vine.naturalHeight-sy);if(sh<.001){sy=0;continue}ctx.drawImage(vine,0,sy,vine.naturalWidth,sh,-width/2,-ds/2+offset,width,sh*ratio+.55);remain-=sh;offset+=sh*ratio;sy=0}
   ctx.restore();distance+=ds;last=next;
  }
 }
 function reveal(){queued=false;const line=innerHeight*.86;for(const {section,canvas,i} of traces){const rect=section.getBoundingClientRect(),p=Math.max(0,Math.min(100,(line-rect.top)/Math.max(1,rect.height)*100));canvas.style.setProperty('--trace-fill',p.toFixed(2)+'%');const nib=$('.ink-nib',section);if(nib){const t=p/100,x=(i%2?.925:.075)+(i%2?-.85:.85)*(3*t*t-2*t*t*t);nib.style.setProperty('--nib-x',(x*100).toFixed(2)+'%');nib.style.setProperty('--nib-y',p.toFixed(2)+'%');nib.classList.toggle('tracing',p>1&&p<99)}}}
 function schedule(){if(!queued){queued=true;requestAnimationFrame(reveal)}}
 function repaint(){for(const item of traces)paint(item);schedule()}
 if(vine.complete&&vine.naturalWidth)repaint();else vine.addEventListener('load',repaint,{once:true});
 if('ResizeObserver' in window){let timer;const ro=new ResizeObserver(()=>{clearTimeout(timer);timer=setTimeout(repaint,100)});traces.forEach(x=>ro.observe(x.section))}else window.addEventListener('resize',repaint,{passive:true});
 window.addEventListener('scroll',schedule,{passive:true});schedule();
}
// Native, reversible scrolling keeps all menu links accessible and avoids cloned links.
function setupNavCarousel(){
 const nav=$('.header nav');if(!nav||document.body.classList.contains('admin-mode'))return;
 const links=$$('a',nav), track=E('div','native-nav-track');links.forEach(a=>track.append(a));nav.append(track);
 const mobile=matchMedia('(max-width:680px)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
 let stopped=false,hover=false,direction=1,last=0,position=0,pauseUntil=0,frame=0;
 const fade=()=>{const max=nav.scrollWidth-nav.clientWidth;nav.classList.toggle('fade-start',nav.scrollLeft>2);nav.classList.toggle('fade-end',nav.scrollLeft<max-2)};
 function tick(t){frame=0;if(!mobile.matches||reduce.matches||stopped||document.hidden||document.body.classList.contains('motion-paused'))return;
  const max=Math.max(0,nav.scrollWidth-nav.clientWidth);
  if(!hover&&t>pauseUntil&&max>2){position=Math.max(0,Math.min(max,position+direction*Math.min(t-(last||t),40)*.018));nav.scrollLeft=position;if(position>=max||position<=0){direction=position>=max?-1:1;pauseUntil=t+1100}}
  else position=nav.scrollLeft;
  last=t;frame=requestAnimationFrame(tick);
 }
 function start(){if(frame)cancelAnimationFrame(frame);frame=0;position=nav.scrollLeft;last=0;fade();if(mobile.matches&&!reduce.matches&&!stopped&&!document.hidden&&!document.body.classList.contains('motion-paused'))frame=requestAnimationFrame(tick)}
 nav.addEventListener('scroll',fade,{passive:true});nav.addEventListener('pointerenter',()=>hover=true);nav.addEventListener('pointerleave',()=>hover=false);
 nav.addEventListener('pointerdown',()=>{pauseUntil=performance.now()+4000},{passive:true});
 nav.addEventListener('focusin',()=>{stopped=true;start()});nav.addEventListener('click',()=>{stopped=true;start()});
 mobile.addEventListener('change',start);reduce.addEventListener('change',start);document.addEventListener('visibilitychange',start);window.addEventListener('resize',start,{passive:true});document.addEventListener('studio-motion',start);start();
}
setupNavCarousel();
const navLinks=$$('.header nav a'),navTrack=$('.native-nav-track');
let activeHash='';
const slider=E('span','nav-slider');slider.setAttribute('aria-hidden','true');if(navTrack)navTrack.append(slider);
function setActive(hash){
 activeHash=hash;navLinks.forEach(a=>{const active=a.hash===hash;a.classList.toggle('nav-active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
 const active=navLinks.find(a=>a.hash===hash);if(navTrack){slider.style.setProperty('--active-show',active?'1':'0');if(active){slider.style.setProperty('--active-x',active.offsetLeft+'px');slider.style.setProperty('--active-width',active.offsetWidth+'px')}}
}
navLinks.forEach(a=>a.addEventListener('click',()=>setActive(a.hash)));
window.addEventListener('resize',()=>setActive(activeHash),{passive:true});if(document.fonts)document.fonts.ready.then(()=>setActive(activeHash));
// Direction-sensitive sticky header: hide on descent, return on ascent.
let navQueued=false,lastScroll=Math.max(0,scrollY),travel=0;
const header=$('.header'), motionPreference=matchMedia('(prefers-reduced-motion:reduce)');
function showHeader(){header.classList.remove('scroll-away');travel=0}
function navOnScroll(){
 navQueued=false;const y=Math.max(0,scrollY),delta=y-lastScroll;lastScroll=y;
 header.classList.toggle('scrolled',y>20);
 if(document.body.classList.contains('admin-mode')){showHeader();return}
 if(y<Math.max(90,header.offsetHeight)||motionPreference.matches||header.querySelector(':focus-visible')||document.querySelector('dialog[open]'))showHeader();
 else if(delta!==0){if(Math.sign(delta)!==Math.sign(travel))travel=0;travel+=delta;
  if(travel>8){header.classList.add('scroll-away');travel=0}
  else if(travel< -3)showHeader();
 }
 let active='';const line=(header.classList.contains('scroll-away')?0:header.offsetHeight)+Math.min(150,innerHeight*.25);
 for(const a of navLinks){const section=document.getElementById(a.hash.slice(1));if(section&&section.getBoundingClientRect().top<=line)active=a.hash}if(active!==activeHash)setActive(active)
}
function scheduleNav(){if(!navQueued){navQueued=true;requestAnimationFrame(navOnScroll)}}
window.addEventListener('scroll',scheduleNav,{passive:true});
window.addEventListener('resize',()=>{showHeader();scheduleNav()},{passive:true});
header.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))showHeader()});
motionPreference.addEventListener('change',()=>{showHeader();scheduleNav()});
navOnScroll();
function setupPolish(){
 if(document.body.classList.contains('admin-mode'))return;
 const bar=E('div','reading-progress');bar.setAttribute('aria-hidden','true');document.body.append(bar);
 let queued=false;const update=()=>{queued=false;bar.style.setProperty('--page-progress',Math.max(0,Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))))};
 const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(update)}};window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});update();
 if(!liteMotion&&matchMedia('(hover:hover) and (pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
  $$('.hero-actions .primary,.header .pill').forEach(el=>{el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();el.style.setProperty('--mag-x',((e.clientX-r.left-r.width/2)*.12).toFixed(1)+'px');el.style.setProperty('--mag-y',((e.clientY-r.top-r.height/2)*.14).toFixed(1)+'px')});el.addEventListener('pointerleave',()=>{el.style.removeProperty('--mag-x');el.style.removeProperty('--mag-y')})})
 }
}
setupPolish();
function setupStudioDepth(){
 const reduce=matchMedia('(prefers-reduced-motion:reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
 const hero=$('.hero-picture');if(hero){hero.classList.add('depth-card');hero.append(E('i','depth-light'))}
 let current=null,queued=false,position=null;
 function reset(){if(current){current.style.removeProperty('--depth-x');current.style.removeProperty('--depth-y');current.style.removeProperty('--light-x');current.style.removeProperty('--light-y');current.classList.remove('depth-active')}current=null}
 document.addEventListener('pointermove',e=>{if(liteMotion||reduce.matches||!fine.matches||document.body.classList.contains('motion-paused'))return;const card=e.target.closest('.depth-card,.service-editorial');if(card!==current){reset();current=card}if(!card)return;position={x:e.clientX,y:e.clientY};if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;if(!current||!position)return;const r=current.getBoundingClientRect(),x=Math.max(0,Math.min(1,(position.x-r.left)/r.width)),y=Math.max(0,Math.min(1,(position.y-r.top)/r.height));current.style.setProperty('--depth-x',((x-.5)*9).toFixed(1)+'px');current.style.setProperty('--depth-y',((y-.5)*9).toFixed(1)+'px');current.style.setProperty('--light-x',(x*100).toFixed(1)+'%');current.style.setProperty('--light-y',(y*100).toFixed(1)+'%');current.classList.add('depth-active')})},{passive:true});
 document.addEventListener('pointerout',e=>{if(current&&!current.contains(e.relatedTarget))reset()},{passive:true});window.addEventListener('blur',reset);reduce.addEventListener('change',reset);
 // Decorative ticker runs automatically; system reduced-motion preference remains respected.

}
setupStudioDepth();

renderPublic();animateHome();

const oldAnchors={inicio:'home',tattoo:'trabalhos',piercing:'joias'};function oldAnchor(){const target=oldAnchors[location.hash.slice(1)];if(target)document.getElementById(target)?.scrollIntoView()}window.addEventListener('hashchange',oldAnchor);oldAnchor();
