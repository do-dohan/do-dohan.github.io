'use strict';
function startPage() {
 const play=document.querySelector('.play14');
 if(play){
   const buttons=[...document.querySelectorAll('.stages14 button')],cards=[...document.querySelectorAll('.read14>div')];
   let stage=0,timer;
   function stop(){clearInterval(timer);timer=null;play.textContent=play.dataset.run}
   function show(n){
     stage=n;
     buttons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===n));cards[i].hidden=i!==n});
     if(n===buttons.length-1)stop();
   }
   buttons.forEach((b,i)=>b.onclick=()=>{stop();show(i)});
   play.onclick=()=>{
     if(timer){stop();return}
     if(stage===buttons.length-1)show(0);
     play.textContent=play.dataset.stop;
     timer=setInterval(()=>play.isConnected?show(stage+1):stop(),4500);
   };
 }

 const views=document.querySelectorAll('#studio [data-view]');
 views.forEach(btn=>btn.onclick=()=>{
   if(btn.getAttribute('aria-pressed')==='true')return;
   views.forEach(v=>v.setAttribute('aria-pressed',String(v===btn)));
   document.querySelectorAll('#studio [data-panel]').forEach(panel=>{
     const active=panel.dataset.panel===btn.dataset.view;
     const video=panel.querySelector('video');
     if(!active)video.pause();
     panel.hidden=!active;
   });
 });
 for(const studio of document.querySelectorAll('#studio .player9')){
   const area=studio.closest('[data-panel]'),movie=studio.querySelector('video'),play=studio.querySelector('.play9'),seek=studio.querySelector('input'),counter=studio.querySelector('output'),rate=studio.querySelector('select'),wide=studio.querySelector('.wide9');
   const ko=document.documentElement.lang==='ko',buttons=area.querySelectorAll('button[data-at]'),notes=area.querySelectorAll('.read8 p');
   let userPaused=matchMedia('(prefers-reduced-motion: reduce)').matches,raf=0;
   movie.controls=false;movie.muted=true;
   function select(index=-1){
     buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
     notes.forEach((p,i)=>p.hidden=i!==index+1);
   }
   function update(){
     const f=Math.max(0,Math.min(+seek.max,Math.floor(movie.currentTime*60+.001)));
     seek.value=f;
     const label=(f/60).toFixed(2);
     counter.textContent=label+' / '+((Number(seek.max)+1)/60)+' s';
     seek.setAttribute('aria-valuetext',label+(ko?'초':' seconds'));
   }
   function tick(){update();if(!movie.paused)raf=requestAnimationFrame(tick)}
   function show(idx,frame){
     userPaused=true;movie.pause();select(idx);
     movie.currentTime=(frame+.25)/60;update();
   }
   function resume(){movie.play().catch(()=>{if(movie.error)movie.controls=true})}
   function toggle(){userPaused=!movie.paused;if(userPaused)movie.pause();else resume()}
   play.onclick=movie.onclick=toggle;
   movie.onplay=()=>{select();play.textContent=ko?'일시 정지':'Pause';cancelAnimationFrame(raf);tick()};
   movie.onpause=()=>{play.textContent=ko?'재생':'Play';cancelAnimationFrame(raf);update()};
   movie.onseeked=update;
   buttons.forEach((el,i)=>el.onclick=()=>show(i,Number(el.dataset.at)));
   seek.oninput=()=>show(-1,Number(seek.value));
   rate.onchange=()=>{movie.playbackRate=Number(rate.value)};
   wide.onclick=async()=>{
     if(document.fullscreenElement){await document.exitFullscreen();return}
     try{await studio.requestFullscreen()}catch{if(movie.webkitEnterFullscreen)movie.webkitEnterFullscreen();else movie.controls=true}
   };
   const watcher=new IntersectionObserver(([entry])=>{
     if(!movie.isConnected||document.fullscreenElement===studio)return;
     if(entry.intersectionRatio>=.42){if(!area.hidden&&!userPaused)resume()}
     else if(!entry.isIntersecting)movie.pause();
   },{threshold:[0,.42]});
   watcher.observe(movie);
   movie.dispose=()=>{cancelAnimationFrame(raf);watcher.disconnect()};
 }

  const modal=document.getElementById('st-view');
  if(modal){
   document.querySelectorAll('.st-zoom').forEach(btn=>btn.addEventListener('click',()=>{
    const im=btn.querySelector('img:not([hidden])'), large=modal.querySelector('img');
    large.src=im.src;large.alt=im.alt;modal.showModal();
   }));
   modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
  }
  const toggle=document.querySelector('.toggle'), menu=document.getElementById('sections');
  if(toggle&&menu){
    const setOpen=(v)=>{menu.classList.toggle('open',v);toggle.setAttribute('aria-expanded',String(v))};
    toggle.onclick=()=>setOpen(toggle.getAttribute('aria-expanded')!=='true');
    menu.addEventListener('click',()=>setOpen(false));
    const header=toggle.closest('header');
    header.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){setOpen(false);toggle.focus()}});
    header.addEventListener('focusout',e=>{if(!header.contains(e.relatedTarget))setOpen(false)});
  }
  const model=document.querySelector('[data-model]');
  if(model){
    const btns=model.querySelectorAll('[data-pose]');
    for(const b of btns)b.addEventListener('click',()=>{
      for(const child of btns)child.setAttribute('aria-pressed',String(child===b));
      for(const im of model.querySelectorAll('[data-pose-img]'))im.hidden=im.dataset.poseImg!==b.dataset.pose;
    });
  }


  const past=document.getElementById('arm');
  if(past){
    const pick=s=>past.querySelector(s);
    const show=(id,unit='')=>{
      const z=pick('#'+id).valueAsNumber;
      pick('[data-value="'+id+'"]').value=z.toFixed(2)+unit;
      return z;
    };
    function iris(){
      const scale=show('iris-size','×');
      pick('[data-ring]').setAttribute('transform','translate(170 120) scale('+scale+')');
      const x1=170-54*scale,x2=170+54*scale;
      pick('[data-edge="a"]').setAttribute('cx',x1);
      pick('[data-edge="b"]').setAttribute('cx',x2);
      pick('[data-dia]').setAttribute('x1',x1);
      pick('[data-dia]').setAttribute('x2',x2);
      pick('[data-range]').textContent=(1/scale).toFixed(2)+'×';
    }
    function solve(){
      const x=show('pos-x'),y=show('pos-y'),r=Math.hypot(x,y);
      const x2=96+96*x, y2=216-96*y;
      pick('[data-target]').setAttribute('transform','translate('+x2+' '+y2+')');
      pick('[data-guide]').setAttribute('d','M96 '+y2+'H'+x2+'V216');
      const ok=r<=2+1e-10;
      pick('[data-links]').setAttribute('visibility',ok?'visible':'hidden');
      if(!ok) {
        pick('[data-angles]').textContent=document.documentElement.lang==='ko'?'도달 범위 밖':'Out of reach';
        return;
      }
      const b=-Math.acos(Math.min(1,(r*r-2)/2));
      const a=Math.atan2(y,x)-Math.atan2(Math.sin(b),1+Math.cos(b));
      const jx=96+96*Math.cos(a),jy=216-96*Math.sin(a);
      pick('[data-joint]').setAttribute('cx',jx);
      pick('[data-joint]').setAttribute('cy',jy);
      pick('[data-bars]').setAttribute('points','96,216 '+jx+','+jy+' '+x2+','+y2);
      const deg=q=>(q*180/Math.PI).toFixed(1)+'°';
      pick('[data-angles]').textContent='θ₁ '+deg(a)+'   θ₂ '+deg(b);
    }
    pick('#iris-size').oninput=iris;
    pick('#pos-x').oninput=pick('#pos-y').oninput=solve;
    pick('[data-restore]').onclick=()=>{for(const n of past.querySelectorAll('[data-arm-demo] input'))n.value=n.defaultValue;solve()};
    iris();solve();
    if(location.hash==='#arm')past.open=true;
  }

  const test = document.querySelector('[data-test]');
  if (test) {
    const message = test.querySelector('.readout');
    const buttons = test.querySelectorAll('[data-sample]');
    buttons.forEach(button => button.addEventListener('click', () => {
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      const t = button.dataset.sample;
      test.classList.toggle('is-back',t === '64');
      message.textContent = t + ' · ' + (t === '64' ? message.dataset.back : message.dataset.miss);
    }));
  }

  const panel = document.querySelector('[data-instrument]');
  if (panel) {
    const el = key => panel.querySelector('[data-' + key + ']');
    const distance = el('offset'), angle = el('tilt');
    function project() {
      const dx = Number(distance.value), degrees = Number(angle.value);
      const radians = degrees * Math.PI / 180;
      const c = Math.cos(radians), s = Math.sin(radians);
      const point = (name, x, y) => {
        el(name).setAttribute('x', x.toFixed(2));
        el(name).setAttribute('y', y.toFixed(2));
      };
      distance.nextElementSibling.value = dx + ' px';
      angle.nextElementSibling.value = degrees + '°';
      el('turn').setAttribute('transform', 'rotate(' + degrees + ' 320 210)');
      el('rail').setAttribute('transform', 'translate(' + dx + ' 0)');
      el('square').setAttribute('d', dx >= 0 ? 'M301 210v-19h19' : 'M339 210v-19h-19');
      el('square').style.visibility = Math.abs(dx) < 24 ? 'hidden' : 'visible';
      el('gap').setAttribute('d', 'M320 210H' + (320 + dx));
      el('angle').setAttribute('d', 'M320 141 A69 69 0 0 ' + (s >= 0 ? 1 : 0) + ' ' + (320 + 69*s) + ' ' + (210 - 69*c));
      point('theta', 313 + 98*Math.sin(radians/2), 210 - 98*Math.cos(radians/2));
      point('projection', 320 + dx*c + (dx < -30 ? -29 : 15), 210 + dx*s + (dx < -30 ? -12 : 26));
    }
    [distance, angle].forEach(el => el.addEventListener('input', project));
    el('reset').addEventListener('click', () => {
      distance.value = distance.defaultValue;
      angle.value = angle.defaultValue;
      project();
    });
    project();
  }
}
const pages = Object.fromEntries(Array.from(document.querySelectorAll('template[data-route]'), node =>
  [node.dataset.route, {title:node.dataset.title, body:node.innerHTML}]
));


const root = document.getElementById('portfolio');
let shown = '';
function navigate() {
  const [lang, page, part] = location.hash.slice(1).split('/');
  const route = Object.hasOwn(pages, lang + '/' + page) ? lang + '/' + page : 'ko/home';
  if (route !== shown) {
    shown = route;
    document.documentElement.lang = route.split('/')[0];
    document.body.dataset.page = route.split('/')[1];
    document.title = pages[route].title;
    root.querySelectorAll('video').forEach(v=>{v.pause();v.dispose?.()});
    root.innerHTML = pages[route].body;
    startPage();
  }
  const section = part && document.getElementById(part);
  if (section) {
    if (section.tagName==='DETAILS') section.open=true;
    section.setAttribute('tabindex','-1');
    section.focus({preventScroll:true});
    section.scrollIntoView({behavior:'instant'});
  } else {
    window.scrollTo({top:0,behavior:'instant'});
    if (location.hash) document.getElementById('content').focus({preventScroll:true});
  }
}
root.addEventListener('click', e => {
  const a = e.target.closest('a');
  if (a && a.hasAttribute('download')) return;
  if (a && a.hash && a.hash === location.hash) {e.preventDefault();navigate();}
});
window.addEventListener('hashchange',navigate);
navigate();

