
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let pausedAll=false;
const dialog=document.querySelector('#lightbox'), big=document.querySelector('#lightbox-image'), caption=document.querySelector('#lightbox-caption'), contact=document.querySelector('#lightbox-contact');
let active=[],current=0,sourceCard=null;
const showImage=()=>{let card=active[current],img=card.querySelector('img');big.src=img.src;big.alt=img.alt;caption.textContent=img.alt;contact.href=card.closest('.promo')?document.querySelector('#promo .cta').href:document.querySelector('.navcta').href};
function openImage(card,all){active=all;current=all.findIndex(c=>c.dataset.card===card.dataset.card);sourceCard=card;showImage();dialog.showModal();document.body.style.overflow='hidden'}
function advance(n){current=(current+n+active.length)%active.length;showImage()}
dialog.querySelector('.close').onclick=()=>dialog.close();dialog.querySelector('.light-prev').onclick=()=>advance(-1);dialog.querySelector('.light-next').onclick=()=>advance(1);
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
dialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();advance(e.key==='ArrowRight'?1:-1)}});
dialog.addEventListener('close',()=>{document.body.style.overflow='';sourceCard?.focus({preventScroll:true})});
const states=[];
document.querySelectorAll('[data-carousel]').forEach((c,i)=>{
 const viewport=c.querySelector('.viewport'),track=c.querySelector('.track'),group=c.querySelector('.slide-group'),cards=[...group.children],toggle=c.querySelector('.toggle');
 const dup=group.cloneNode(true);dup.setAttribute('aria-hidden','true');dup.querySelectorAll('button').forEach(b=>b.tabIndex=-1);track.append(dup);
 const state={c,viewport,group,position:0,manualUntil:0,hover:false,focus:false,touch:false,userPaused:false,speed:i===0?27:i===1?38:33};states.push(state);
 function sync(){state.position=viewport.scrollLeft}
 function manual(){state.manualUntil=performance.now()+2300;sync()}
 viewport.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')state.hover=true});
 viewport.addEventListener('pointerleave',()=>{state.hover=false;state.touch=false;if(!viewport.matches(':focus-visible')&&!viewport.querySelector(':focus-visible'))state.focus=false});
 let dragStart=null, suppressClick=false;
 viewport.addEventListener('pointerdown',e=>{state.touch=true;manual();if(e.pointerType==='mouse'&&e.button===0){dragStart={x:e.clientX,left:viewport.scrollLeft};suppressClick=false}});
 window.addEventListener('pointermove',e=>{if(!dragStart)return;const delta=e.clientX-dragStart.x;if(Math.abs(delta)>8){suppressClick=true;viewport.scrollLeft=dragStart.left-delta;state.position=viewport.scrollLeft;state.manualUntil=performance.now()+2300;}});
 window.addEventListener('pointerup',()=>{dragStart=null;if(state.touch){state.touch=false;manual()}});
 viewport.addEventListener('dragstart',e=>e.preventDefault());
 viewport.addEventListener('touchcancel',()=>{state.touch=false;manual()});
 viewport.addEventListener('focusin',e=>{state.focus=e.target.matches(':focus-visible')});
 viewport.addEventListener('focusout',e=>{if(!viewport.contains(e.relatedTarget))state.focus=false});
 viewport.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>0)manual()},{passive:true});
 viewport.addEventListener('scroll',()=>{if(state.hover||state.focus||state.touch||performance.now()<state.manualUntil)sync()},{passive:true});
 const move=dir=>{manual();const step=cards[0].getBoundingClientRect().width+16;let target=viewport.scrollLeft+step*dir;if(target<0){viewport.scrollLeft+=group.offsetWidth;target+=group.offsetWidth}if(target>=group.offsetWidth*2-viewport.clientWidth){viewport.scrollLeft-=group.offsetWidth;target-=group.offsetWidth}viewport.scrollTo({left:Math.max(0,target),behavior:reduced.matches?'auto':'smooth'})};
 c.querySelector('.prev').onclick=()=>move(-1);c.querySelector('.next').onclick=()=>move(1);
 function toggleLabel(){toggle.setAttribute('aria-pressed',String(state.userPaused));toggle.setAttribute('aria-label',state.userPaused?'Reproduzir carrossel':'Pausar carrossel');toggle.firstElementChild.textContent=state.userPaused?'▶':'Ⅱ'}
 if(toggle){toggleLabel();toggle.onclick=()=>{state.userPaused=!state.userPaused;manual();toggleLabel()}}
 viewport.addEventListener('click',e=>{if(suppressClick){suppressClick=false;return}const card=e.target.closest('.work-card');if(card)openImage(card,cards)});
});
let last=performance.now(), frame;
function animate(now){const dt=Math.min((now-last)/1000,.05);last=now;
 for(const s of states){if(!pausedAll&&!s.userPaused&&!s.hover&&!s.focus&&!s.touch&&!dialog.open&&now>s.manualUntil){const loop=s.group.offsetWidth;if(loop>0){s.position+=s.speed*dt;if(s.position>=loop)s.position-=loop;s.viewport.scrollLeft=s.position}}}
 if(!pausedAll)draw(dt);
 frame=requestAnimationFrame(animate)
}
const c=document.getElementById('fx'),ctx=c.getContext('2d');let w,h,particles=[];
function resize(){const ratio=Math.min(devicePixelRatio||1,2);w=innerWidth;h=innerHeight;c.width=w*ratio;c.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);particles=Array.from({length:w<600?27:48},()=>({x:Math.random()*w,y:Math.random()*h,r:.7+Math.random()*1.8,s:9+Math.random()*24,p:Math.random()*6.28}));draw(0)}
function draw(dt){ctx.clearRect(0,0,w,h);for(const p of particles){p.y-=p.s*dt;p.p+=dt*.7;p.x+=Math.sin(p.p)*dt*11;if(p.y<-10){p.y=h+10;p.x=Math.random()*w}ctx.globalAlpha=.26+Math.sin(p.p)*.10;ctx.fillStyle='#d2a8ff';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()}}
resize();addEventListener('resize',resize);
const pauseBtn=document.querySelector('.pause-all');
function applyPause(){document.body.classList.toggle('paused',pausedAll);pauseBtn.setAttribute('aria-pressed',String(pausedAll));pauseBtn.textContent=pausedAll?'Ligar animações':'Pausar animações'}
pauseBtn.onclick=()=>{pausedAll=!pausedAll;applyPause();document.getAnimations().forEach(a=>{if(a.effect?.target?.closest?.('#flash'))pausedAll?a.pause():a.play()})};applyPause();
const navLinks=[...document.querySelectorAll('.nav-links a')];
if('IntersectionObserver' in window){const io=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){navLinks.forEach(a=>{a.classList.toggle('active',a.hash==='#'+e.target.id);if(a.hash==='#'+e.target.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}})},{rootMargin:'-25% 0px -45% 0px',threshold:0});document.querySelectorAll('main section').forEach(s=>io.observe(s));}

// Reveal content when it enters the viewport, without blocking keyboard navigation.
if('IntersectionObserver' in window){
 const motionNodes=[...document.querySelectorAll('.promo-copy,.promo .viewport,.section-head,.section .carousel-top,.section .viewport,.care-card,.care-note,.about-copy,.contact-card')];
 const motionObserver=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('in-view');motionObserver.unobserve(entry.target)}});
 },{threshold:.07,rootMargin:'0px 0px -20px 0px'});
 document.body.classList.add('motion-ready');
 motionNodes.forEach(el=>{
  el.classList.add('motion-reveal');
  if(el.matches('.viewport,.contact-card,.care-card:nth-child(2)'))el.style.setProperty('--reveal-delay','110ms');
  motionObserver.observe(el);
 });
}

frame=requestAnimationFrame(animate);
