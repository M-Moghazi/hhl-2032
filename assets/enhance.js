/* Enhancement layer. Runs after the deck's own script and reuses its globals:
   stage, pages, n, show, settings, reduced, root. */
{
const NS='http://www.w3.org/2000/svg';
const R=()=>reduced.matches;
const total=pages.reduce((m,s)=>Math.max(m,+s.dataset.n||0),0);
const ids=pages.map((s,i)=>'s'+s.dataset.n+(pages.findIndex(x=>x.dataset.n===s.dataset.n)===i?'':'b'));
const stageOf=s=>[...s.querySelectorAll('nav span')].findIndex(x=>x.classList.contains('on'));
const speakerOf=s=>(s.querySelector('footer span b')||{}).textContent||'';
const NAMES=['المقدمة','تعريف النطاق','تحليل التصورات','الاتجاهات واللايقين','بناء السيناريوهات','تحديد الاستراتيجية','المراقبة','المراجع'];
const OUT=['','إجابات عن ستة أسئلة تحدد القرار والأفق الزمني','استبيانان ومقارنة بين منظورين ورصد الفجوات','تصنيف 18 عاملاً واختيار محورين','أربع قصص وصحائف وقائع لكل سيناريو','إجراءات مشتركة وخيارات مشروطة'];
let notes={};try{notes=JSON.parse(document.getElementById('notes').textContent)}catch(e){}

/* speaker spotlight: sound-wave next to every speaker name */
pages.forEach(s=>{const b=s.querySelector('footer span b');if(b)b.insertAdjacentHTML('afterend','<em class="wav" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></em>')});

/* step-by-step builds: builds[index] = {count, set(step, animate)} */
const builds={};
const s16=pages.find(s=>s.dataset.n==='16');
if(s16){
 const key=s16.querySelector('.key'),kb=[...key.querySelectorAll('b')];
 key.insertAdjacentHTML('beforeend','<span class="gapkey"><i></i>نقطة عمياء: الخارج أعلى بدرجتين فأكثر<i></i>فجوة معكوسة</span>');
 const gapkey=key.querySelector('.gapkey');
 const parts=[...s16.querySelectorAll('.charts svg')].map(svg=>{
  svg.classList.add('rz');
  const gi=svg.querySelector('g[color="#155ADA"]'),ge=svg.querySelector('g[color="#E9601D"]');
  const labels=[...svg.querySelectorAll(':scope>text:not(.scale)')];
  [gi,ge].forEach((g,j)=>{
   g.classList.add('ser');
   const d=g.querySelector('.trace').getAttribute('d');
   const area=document.createElementNS(NS,'polygon');area.setAttribute('class','area');
   area.setAttribute('points',d.replace(/[MZ]/g,'').split('L').map(t=>t.trim()).join(' '));
   g.prepend(area);
   g.querySelectorAll('circle').forEach((c,i)=>{const t=document.createElementNS(NS,'title');
    t.textContent=(labels[i]?labels[i].textContent:'')+' · '+(j?'الخارج':'الداخل')+': '+(+c.dataset.value).toFixed(1);c.append(t)});
  });
  const gg=document.createElementNS(NS,'g');gg.setAttribute('class','gaps');
  const ci=[...gi.querySelectorAll('circle')],ce=[...ge.querySelectorAll('circle')];
  const hot=[];
  ci.forEach((a,i)=>{const b=ce[i],va=+a.dataset.value,vb=+b.dataset.value;
   if(Math.abs(vb-va)<1.995)return;
   const l=document.createElementNS(NS,'line');
   ['x1','y1'].forEach((k,m)=>l.setAttribute(k,a.getAttribute(m?'cy':'cx')));
   ['x2','y2'].forEach((k,m)=>l.setAttribute(k,b.getAttribute(m?'cy':'cx')));
   l.setAttribute('class','gap '+(vb>va?'blind':'rev'));l.setAttribute('pathLength','1');gg.append(l);
   if(labels[i])hot.push(labels[i]);
  });
  svg.append(gg);
  return {gi,ge,gg,hot};
 });
 const draw=g=>{
  g.querySelector('.trace').animate([{strokeDasharray:'1 1',strokeDashoffset:1},{strokeDasharray:'1 1',strokeDashoffset:0}],{duration:1300,easing:'ease-in-out',fill:'backwards'});
  g.querySelector('.area').animate([{transform:'scale(0)',opacity:0},{transform:'scale(1)',opacity:1}],{duration:1100,delay:250,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'});
  g.querySelectorAll('circle').forEach((c,i)=>c.animate([{transform:'scale(0)',opacity:0},{transform:'scale(1)',opacity:1}],{duration:320,delay:200+i*55,easing:'cubic-bezier(.3,1.6,.5,1)',fill:'backwards'}));
 };
 const pop=gg=>gg.querySelectorAll('line').forEach((l,i)=>l.animate([{strokeDasharray:'1 1',strokeDashoffset:1},{strokeDasharray:'1 1',strokeDashoffset:0}],{duration:500,delay:i*140,easing:'ease-out',fill:'backwards'}));
 let solo='';
 const applySolo=()=>{parts.forEach(p=>{p.gi.classList.toggle('mute',solo==='ex');p.ge.classList.toggle('mute',solo==='in')});
  kb[0].setAttribute('aria-pressed',solo==='in');kb[1].setAttribute('aria-pressed',solo==='ex')};
 kb.forEach((b,j)=>{b.setAttribute('role','button');b.tabIndex=0;b.title='اضغط لعرض هذا المنظور وحده';
  const act=e=>{e.stopPropagation();e.preventDefault();const v=j?'ex':'in';solo=solo===v?'':v;applySolo()};
  b.addEventListener('click',act);b.addEventListener('keydown',e=>{if(e.key==='Enter')act(e)})});
 builds[pages.indexOf(s16)]={count:3,first:500,gap:1700,set(k,anim){
  parts.forEach(p=>{p.gi.classList.toggle('off',k<1);p.ge.classList.toggle('off',k<2);p.gg.classList.toggle('off',k<3);
   p.hot.forEach(t=>t.classList.toggle('hot',k>=3));
   if(anim&&!R()){if(k===1)draw(p.gi);if(k===2)draw(p.ge);if(k===3)pop(p.gg)}});
  kb[0].classList.toggle('off',k<1);kb[1].classList.toggle('off',k<2);gapkey.classList.toggle('off',k<3);
  if(k<2&&solo){solo='';applySolo()}
 }};
}

/* row-by-row reveals: slides 13, 14, 45 (tables) and 17 (table + paired bars) */
const rowBuild=(dn,bars)=>{
 const s=pages.find(x=>x.dataset.n===dn);if(!s)return;
 const rows=[...s.querySelector('table.dataset').rows].slice(1);
 const cols=bars?[...s.querySelectorAll('rect.column')]:[];
 builds[pages.indexOf(s)]={count:rows.length,first:450,gap:bars?520:340,set(k,anim){
  rows.forEach((r,i)=>{r.classList.toggle('fr-off',i>=k);r.classList.toggle('fr-cur',!!anim&&i===k-1)});
  cols.forEach((c,i)=>c.classList.toggle('fr-off',(i>>1)>=k));
  if(anim&&k>0&&!R()){
   rows[k-1].animate([{opacity:0,transform:'translateX(-36px)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});
   cols.slice(2*k-2,2*k).forEach((c,j)=>c.animate([{transform:'scaleY(0)'},{transform:'scaleY(1)'}],{duration:560,delay:j*90,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'}));
  }
 }};
};
['13','14','45'].forEach(d=>rowBuild(d));rowBuild('17',true);

/* live monitoring: sliders on slide 50 drive the lights there and the readings on slides 48, 49, 51 */
const IND=[
 {name:'التبني',min:0,max:100,v:31,r:[[55,85],[20,40],[5,25],[55,85]]},
 {name:'الحوسبة',min:-10,max:40,v:11,r:[[18,35],[5,15],[-5,7],[15,32]]},
 {name:'المهارات',min:0,max:100,v:56,r:[[65,90],[42,65],[15,38],[38,68]]},
 {name:'التكلفة',min:40,max:160,v:116,tol:5,r:[[60,90],[91,115],[112,145],[65,95]]},
 {name:'التدقيق',min:0,max:100,v:78,r:[[75,100],[68,92],[8,36],[25,52]]},
 {name:'الاستمرارية',min:0,max:100,v:76,r:[[78,100],[70,95],[15,42],[30,58]]},
 {name:'التحقق',min:0,max:100,v:66,r:[[65,90],[58,81],[12,35],[31,57]]},
 {name:'المورد الأكبر',min:0,max:100,v:58,r:[[20,43],[35,62],[66,95],[49,75]]}
];
const base0=IND.map(d=>d.v);
const SIG={g:['أخضر','pos'],y:['أصفر','warn'],r:['أحمر','neg']};
const sig=(d,j)=>{const[lo,hi]=d.r[j];if(d.v>=lo&&d.v<=hi)return'g';return(d.v<lo?lo-d.v:d.v-hi)<=(d.tol||2)?'y':'r'};
const s50=pages.find(s=>s.dataset.n==='50'),s51=pages.find(s=>s.dataset.n==='51');
const s48=pages.find(s=>s.dataset.n==='48'),s49=pages.find(s=>s.dataset.n==='49');
if(s50){
 const lights=s50.querySelector('.lights'),rowsL=[...lights.querySelectorAll('.row')].slice(1);
 rowsL[0].previousElementSibling.insertAdjacentHTML('afterend','<div class="row ctlrow"><b><button type="button" class="rst" title="العودة إلى القراءة التجريبية">↺ القراءة</button></b>'+
  IND.map((d,i)=>'<label><output>'+d.v+'</output><input type="range" min="'+d.min+'" max="'+d.max+'" step="1" value="'+d.v+'" data-i="'+i+'" aria-label="'+d.name+'"></label>').join('')+'<small>حرّك المؤشر</small></div>');
 const ctlrow=lights.querySelector('.ctlrow'),inputs=[...ctlrow.querySelectorAll('input')];
 const tbl=s=>s?[...s.querySelector('table.dataset').rows].filter(r=>r.cells.length===6||r.cells.length===5).slice(1):[];
 const r48=tbl(s48),r49=tbl(s49),r51=tbl(s51);
 const paint=()=>{
  const greens=[0,1,2,3].map(j=>{let g=0;IND.forEach((d,i)=>{const c=sig(d,j);if(c==='g')g++;
   const lamp=rowsL[j].querySelectorAll('.lamp')[i];if(lamp){lamp.dataset.c=SIG[c][0];lamp.textContent=SIG[c][0]}});
   rowsL[j].querySelector('strong').textContent=g+' من 8';return g});
  const top=Math.max(...greens);rowsL.forEach((r,j)=>r.classList.toggle('lead',greens[j]===top));
  IND.forEach((d,i)=>{
   const row=(i<4?r48[i]:r49[i-4]);
   if(row){row.cells[1].textContent=d.v;[0,1,2,3].forEach(j=>row.cells[2+j].className=SIG[sig(d,j)][1]+' mid')}
   const q=r51[i];if(q){q.cells[2].textContent=d.v;const c=sig(d,0);q.cells[4].className=SIG[c][1]+' mid';q.cells[4].textContent='●  '+SIG[c][0]}
  });
  const edited=IND.some((d,i)=>d.v!==base0[i]);
  [s48,s49,s50,s51].forEach(s=>s&&s.classList.toggle('edited',edited));
 };
 inputs.forEach(inp=>inp.addEventListener('input',()=>{const d=IND[inp.dataset.i];d.v=+inp.value;inp.previousElementSibling.textContent=d.v;paint()}));
 ctlrow.querySelector('.rst').addEventListener('click',e=>{e.stopPropagation();IND.forEach((d,i)=>{d.v=base0[i];inputs[i].value=d.v;inputs[i].previousElementSibling.textContent=d.v});paint();e.currentTarget.blur()});
 ctlrow.addEventListener('click',e=>e.stopPropagation());
 paint();
}

/* clickable step bar: each stop jumps to the first slide of its section */
{const j=stage.querySelector('.journey');
 if(j)[...j.children].filter(x=>x.tagName==='SPAN').forEach((sp,i)=>{
  const to=i===0?0:pages.findIndex(p=>stageOf(p)===i);if(to<0)return;
  sp.setAttribute('role','button');sp.tabIndex=0;sp.title='انتقل إلى قسم: '+NAMES[i];
  const go=e=>{e.stopPropagation();e.preventDefault();stopBag();show(to);sp.blur()};
  sp.addEventListener('click',go);sp.addEventListener('keydown',e=>{if(e.key==='Enter')go(e)});
 });}

/* stage hand-off card */
const bagEl=document.createElement('div');bagEl.id='bag';bagEl.setAttribute('aria-live','polite');stage.append(bagEl);
/* the card stays until a click or an arrow dismisses it; that press only closes the card */
let bagAnim=null,bagK=0;
const bagBusy=()=>bagK>0;
const stopBag=()=>{if(bagAnim)bagAnim.cancel();bagAnim=null;bagK=0;bagEl.style.opacity=0};
function bag(k){
 if(R())return;
 stopBag();
 bagEl.innerHTML='<small>مخرج الخطوة '+(k-1)+': '+NAMES[k-1]+'</small><b>'+OUT[k-1]+'</b><span>← مدخل الخطوة '+k+': '+NAMES[k]+'</span><em>اضغط أو استخدم الأسهم للمتابعة</em>';
 bagK=k;bagEl.style.opacity=1;
 bagAnim=bagEl.animate([{opacity:0,transform:'translate(-50%,-50%) scale(.6)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)'}],{duration:520,easing:'cubic-bezier(.3,1.4,.5,1)'});
}
function dismissBag(){
 const k=bagK;if(!k)return;bagK=0;
 if(bagAnim)bagAnim.cancel();
 const x=1920-84-219*(k+.5)-960,y=40-560;
 bagAnim=bagEl.animate([{opacity:1,transform:'translate(-50%,-50%) scale(1)'},{opacity:0,transform:'translate(calc(-50% + '+x+'px),calc(-50% + '+y+'px)) scale(.12)'}],{duration:850,easing:'cubic-bezier(.5,0,.3,1)'});
 bagEl.style.opacity=0;
 bagAnim.onfinish=()=>{bagAnim=null};
}

/* controls, rotate hint, notes pane */
document.body.insertAdjacentHTML('beforeend','<div id="ctl" dir="rtl"><button id="cPrev" aria-label="الشريحة السابقة">السابق</button><output id="cNum"></output><button id="cNext" aria-label="الشريحة التالية">التالي</button><button id="cNotes" aria-label="ملاحظات المتحدث" aria-pressed="false" title="N">ملاحظات</button><button id="cFs" aria-label="ملء الشاشة" title="F">⛶</button></div><div id="rot">لأفضل عرض على الجوال: أدِر الجوال بالعرض</div><div id="npane" hidden></div>');
const ctl=document.getElementById('ctl'),cNum=document.getElementById('cNum'),cNext=document.getElementById('cNext'),cNotes=document.getElementById('cNotes'),pane=document.getElementById('npane');
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function renderNotes(){
 if(pane.hidden)return;
 const a=notes[pages[n].dataset.n]||[];let h='',head='';
 a.forEach(t=>{if(t==='Notes'||t==='Sources'){head=t==='Notes'?'ملاحظات المتحدث':'المصدر';return}if(t)h+='<h4>'+head+'</h4><p>'+esc(t)+'</p>'});
 pane.innerHTML=h||'<p class="empty">لا توجد ملاحظات لهذه الشريحة.</p>';
}
const toggleNotes=()=>{pane.hidden=!pane.hidden;cNotes.setAttribute('aria-pressed',!pane.hidden);renderNotes()};
let step=0,timers=[];
const stopTimers=()=>{timers.forEach(clearTimeout);timers=[]};
/* one click per slide: each build plays its steps by itself once the slide opens */
function play(b){stopTimers();step=0;b.set(0,false);
 if(R()){step=b.count;b.set(step,false);return}
 for(let k=1;k<=b.count;k++)timers.push(setTimeout(()=>{step=k;b.set(k,true)},b.first+(k-1)*b.gap))}
function sync(){
 const b=builds[n];
 cNum.textContent=String(pages[n].dataset.n).padStart(2,'0')+' / '+total;
 renderNotes();
}
function next(){if(bagBusy()){dismissBag();return}show(n+1)}
function prev(){if(bagBusy()){dismissBag();return}show(n-1)}
const on=(id,f)=>document.getElementById(id).addEventListener('click',e=>{e.stopPropagation();f();e.currentTarget.blur()});
on('cPrev',prev);on('cNext',next);on('cNotes',toggleNotes);
on('cFs',()=>{document.fullscreenElement?document.exitFullscreen().catch(()=>{}):root.requestFullscreen().catch(()=>{})});
pane.addEventListener('click',e=>e.stopPropagation());
let idle;const wake=()=>{ctl.classList.remove('idle');clearTimeout(idle);idle=setTimeout(()=>ctl.classList.add('idle'),2600)};
addEventListener('mousemove',wake);addEventListener('touchstart',wake,{passive:true});wake();

/* wrap the deck's navigation so builds, deep links and hand-offs run on every move */
const baseShow=show;
let lastStage=-1,lastSpeaker='';
function after(from){
 const s=pages[n],dir=n<from?-1:1,b=builds[n];
 stopBag();
 stopTimers();step=0;if(b)play(b);
 if(location.hash!=='#'+ids[n]){try{location.replace('#'+ids[n])}catch(e){}}
 const sp=speakerOf(s).trim(),f=s.querySelector('footer>span');
 if(sp&&lastSpeaker&&sp!==lastSpeaker&&f&&!R()){f.classList.remove('handoff');void f.offsetWidth;f.classList.add('handoff')}
 if(sp)lastSpeaker=sp;
 const st=stageOf(s);
 if(st>=2&&st<=6&&st===lastStage+1&&n===from+1)bag(st);
 if(st>=0)lastStage=st;
 sync();
}
show=function(k){if(k<0||k>=pages.length||k===n)return;const from=n;baseShow(k);after(from)};

const baseKey=onkeydown;
onkeydown=e=>{
 if(e.target.closest&&e.target.closest('input,.ctlrow'))return;
 if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||!settings.hidden||e.target.closest&&e.target.closest('.key'))return baseKey(e);
 /* right-to-left deck: left arrow moves forward, right arrow moves back */
 if([' ','PageDown','ArrowLeft','ArrowDown'].includes(e.key)){e.preventDefault();next();return}
 if(['Backspace','PageUp','ArrowRight','ArrowUp'].includes(e.key)){e.preventDefault();prev();return}
 if(e.code==='KeyN'){e.preventDefault();toggleNotes();return}
 baseKey(e);
};
const baseClick=onclick;
onclick=e=>{
 if(!settings.hidden)return baseClick(e);
 if(bagBusy()){dismissBag();return}
 /* a click never opens fullscreen (use the ⛶ button or F); inside fullscreen it moves forward */
 if(document.fullscreenElement)next();
};
let tx=0,ty=0,tIn=false;
addEventListener('touchstart',e=>{const t=e.changedTouches[0];tx=t.clientX;ty=t.clientY;tIn=!!(e.target.closest&&e.target.closest('.ctlrow,#ctl'))},{passive:true});
addEventListener('touchend',e=>{if(tIn)return;const t=e.changedTouches[0],dx=t.clientX-tx,dy=t.clientY-ty;
 if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.3)(dx>0?next:prev)()},{passive:true});
addEventListener('hashchange',()=>{const i=ids.indexOf(location.hash.slice(1));if(i>=0&&i!==n)show(i)});

/* start: open the slide named in the link (#s14), else the cover */
lastSpeaker=speakerOf(pages[n]).trim();lastStage=stageOf(pages[n]);
const i0=ids.indexOf(location.hash.slice(1));
if(i0>0&&i0!==n){const from=n;baseShow(i0);lastStage=stageOf(pages[n]);after(from)}else after(n);
}
