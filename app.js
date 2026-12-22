'use strict'
const $=id=>document.getElementById(id), all=sel=>Array.from(document.querySelectorAll(sel)), clamp=(n,l=0,h=1)=>Math.max(l,Math.min(n,h)), TAU=2*Math.PI
const icons={
hand:'M6 12V6a1.4 1.4 0 0 1 2.8 0v5-7a1.45 1.45 0 0 1 2.9 0v7-8a1.45 1.45 0 0 1 2.9 0v8-6a1.45 1.45 0 0 1 2.9 0v9l2-2.6c1.6-2 3.4-.2 2.1 1.9L17 20c-2 3-8 3-10 0l-2-3-2.4-5.6c-1-2.4 1-3 2-1.4L6 12',
compass:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M16.6 7.4l-3 6.2-6.2 3 3-6.2Z',
full:'M3 9V4h6M15 4h6v5m0 6v5h-6M9 20H3v-5',
info:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M12 11v6m-1.3 0h2.6M11 11h1M12 7v.6',
grid:'M3 4Q7 2 10 4V10Q6 12 3 10ZM14 4Q17 2 21 4V10Q17 12 14 10ZM3 14Q7 12 10 14V20Q6 22 3 20ZM14 14Q17 12 21 14V20Q17 22 14 20Z',
close:'M5 5l14 14M5 19 19 5',minus:'M4 12h16',play:'M6 3l14 9-14 9Z',pause:'M8 4v16m8-16v16',left:'M15 5 8 12l7 7',right:'M9 5l7 7-7 7',
sun:'M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0M12 2v2M2 12h2m8 8v2m8-10h2M5 5l1.4 1.4M19 5l-1.4 1.4M5 19l1.4-1.4M19 19l-1.4-1.4',
eye:'M2 12Q12-4 22 12Q12 28 2 12ZM15 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
0:'M12 8C6-1 18-1 12 8C19 0 26 12 16 12C26 18 16 25 13 16C12 26 1 22 8 14C-3 15 1 3 10 10ZM14 12a2 2 0 1 0-4 0 2 2 0 1 0 4 0',
1:'M12 20Q4 12 12 3Q20 12 12 20ZM12 20Q3 19 3 7L9 11M12 20Q21 19 21 7L15 11M4 21H20',
2:'M12 22V9M12 18 5 19l1-3-5-5 4-.4L4 6l5 3 3-8 3 8 5-3-1 4.6 4 .4-5 5 1 3Z',
3:'M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4M4 14l4 1-1 4M20 10l-4-1 1-4M20 14l-4 1 1 4'
}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[k]+'"/></svg>'
all('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)))
const samples=[6,33,52,54], modal=$('modal')
let page='home',idx=6,rec=records[idx],season=0,folded=false,zen=false,auto=false,lastTick=0,lastActive=Date.now(),exhibit=false,lesson=0,filter=0,turn=2,drag=null
let stream=null,loading=false,tracked=null, progress=0,started=0,marks=new Set()
try{marks=new Set(JSON.parse(localStorage.palmHou||'[]').filter(i=>Number.isInteger(i)&&i>=0&&i<72))}catch{}
const input={x:.54,y:.52,open:.8,wind:0,v:0,active:0,tips:[],scale:1,trail:[]}
const now=()=>performance.now()
let toastTime
function toast(msg){$('toast').textContent=msg;$('toast').className='visible';clearTimeout(toastTime);toastTime=setTimeout(()=>$('toast').className='',3000)}
function controls(){
 $('cam').hidden=page==='home'&&!stream;$('cam').innerHTML=icon('hand');$('cam').classList.toggle('on',!!stream);$('cam').title=stream?'关闭摄像头':'开启手势体验'
 $('guide').hidden=page==='home'||folded;$('unfold').hidden=page==='home'||!folded
 $('play').innerHTML=icon(auto?'pause':'play')+(auto?'暂停':'漫游')
 $('restore').hidden=!zen;document.body.classList.toggle('zen',zen)
 if(page==='wheel')wheelGuide()
 $('toggleTrack').textContent=stream?'关闭手势':'开启手势体验'
 $('toggleTrack').hidden=loading
 $('status').textContent=loading?'准备中':tracked?'已感知手掌':stream?'请举起手掌':'普通浏览'
 $('status').classList.toggle('good',!!tracked)
 $('full').title=document.fullscreenElement?'退出全屏':'全屏体验'
}
function backdrop(s){
 season=s;document.body.style.setProperty('--tone',['#ffb9c2','#a6ecab','#ffc278','#a6dfff'][s])
 all('#seasonbar button').forEach((b,j)=>{b.className=s===j?'chosen':'';b.setAttribute('aria-pressed',s===j)})
 document.body.classList.toggle('night',page==='scene'&&rec.type==='firefly')
}
const artSheets=Array.from({length:8},(_,i)=>window.palmArt?.[i]||'assets/art'+i+'.webp')
function tile(i){return 'background-image:url('+artSheets[Math.floor(i/9)]+');background-position:'+i%3*50+'% '+Math.floor(i%9/3)*50+'%'}
const dayRec=records[todayIndex()]
document.querySelector('.calendarHome').innerHTML=icon('sun')+'<span>今日物候</span><b>'+dayRec.term+' · '+dayRec.name+'</b>'
$('seasonbar').innerHTML=seasons.map((s,j)=>'<button data-season="'+j+'" title="体验'+records[samples[j]].name+'">'+icon(j)+s+'生长收藏'[j]+'</button>').join('<i></i>')
const angles=['#ffbcca','#93f8ae','#ffc478','#7fe3ff']
function select(i,smooth=true){
 document.body.classList.remove('quiet')
 if(typeof yearTurn==='function')yearTurn(i)
 idx=(i+72)%72;rec=records[idx];backdrop(rec.season);started=now();nature.sync();resetTraces();garland=0
 Object.assign(input,{open:.93,scale:1,v:0,wind:0,trail:[],active:0,tips:[]})
 if(page==='wheel')dial(smooth)
 clearStep(page!=='scene')
 resetOrbit()
 if(page==='scene'){
 $('counter').innerHTML='<i></i>'+String(idx+1).padStart(2,'0')+' <span>/ 72</span>'
 $('meta').textContent=seasons[season]+' · '+rec.term+'　'+rec.phase
 resetObservation()
 $('name').textContent=rec.name;$('brief').textContent=rec.desc
 $('mark').textContent=marks.has(idx)?'已收录印记':''
 $('timeline').innerHTML='<button class="end" data-act="prev" title="上一候">'+icon('left')+'</button>'+records.slice(idx-idx%3,idx-idx%3+3).map(r=>'<button class="'+(idx===r.i?'active':'')+'" data-index="'+r.i+'"><small>'+r.phase+'</small>'+r.name+'</button>').join('')+'<button class="end" data-act="next" title="下一候">'+icon('right')+'</button>'
 markProgress()
 }
 guideText();controls()
}
function go(next,i=idx){
 if(page==='lesson'&&next!=='lesson'){fit();lessonExit()}
 if(modal.open)modal.close()
 page=next;document.body.dataset.page=page
 if(next==='wheel'||dialState.active)resetWheel(next==='wheel')
 if(next!=='scene'){zen=false;auto=false}
 if(next==='home'&&!exhibit)stopCamera()
 all('.page').forEach(el=>el.hidden=el.id!==next)
 drag=null;lastActive=Date.now();select(i)
}
function saveMarks(){
 try{localStorage.palmHou=JSON.stringify([...marks])}catch{}
}
function collect(){
 if(page!=='scene'||marks.has(idx)||!watch.found)return
 marks.add(idx);saveMarks();reward()
}
const opening=new Set(records.filter(r=>'开合'.includes(r.move)).map(r=>r.i))
function guideText(){
 labelAim()
 const [a,b]=[moveWords[rec.move][stream?0:1],rec.task]
 $('stepHint').hidden=page!=='scene'&&!(stream&&page==='wheel')
 updateStepHint()
 $('motion').textContent=page==='wheel'?(stream?'左右移掌':'拖动时间轮盘'):a
 $('response').textContent=page==='wheel'?(stream?'挥掌换候，比 V 进入':'点选节气进入观候'):b
 if(page==='scene'&&watch.found){
  $('motion').textContent='再试一试'
  $('response').textContent=starRun.win?'打开手记，答一道小问':'碰亮光环上的三颗星'
 }
}
function show(title,html,kind=''){
 clearStep();pauseObservation()
 $('modalTitle').textContent=title;$('content').innerHTML=html;modal.className=kind
 if(!modal.open)modal.showModal()
 $('content').scrollTop=0;nature.sync()
}
function atlas(f=season){
 filter=f
 const chips=[...'春夏秋冬','全部','印记 '+marks.size].map((s,i)=>'<button data-filter="'+i+'" class="'+(i===filter?'active':'')+'">'+s+'</button>').join('')
 let groups=terms.map((t,k)=>{
 let rr=records.slice(k*3,k*3+3).filter(r=>f===4||f===r.season||f===5&&marks.has(r.i))
 return rr.length?'<div class="term"><h3>'+t+'</h3>'+rr.map(r=>'<button data-show="'+r.i+'" class="'+(idx===r.i?'active':'')+'"><i class="tile" style="'+tile(r.i)+'"></i><em>'+r.phase+'</em>'+r.name+(marks.has(r.i)?'<span class="stamp" title="已收录">'+icon(r.season)+'</span>':'')+'</button>').join('')+'</div>':''
 }).join('')
 show('万物图鉴',trailHead()+'<div class="filters">'+chips+'</div>'+(groups?'<div class="items">'+groups+'</div>':'<p>跟随每一候的提示完成观察，收录你的第一枚印记。</p>')+'<small>点击候名，翻阅物候手记。题名以旧题元代吴澄的《月令七十二候集解》为底本，部分采用通行写法。物候随地域与年景而变。</small>','atlas')
 $('recall').onclick=recall
}
function about(help=false){
 show(help?'手势指引':'掌中四时',(help?'<p>观候时，食指和中指分开比 V，其他手指收起，保持 0.7 秒即可前进一候。收起 V 后再比一次，就能继续。也可张开手掌移到画面最右侧，停留 1 秒切换，移回中央后可再次切换。末候之后进入下一个节气。想回看，用食指指向左箭头停留一秒。</p><p>张开或握拢手掌，控制花开与聚散。左右挥手，让风吹过画面。移动食指，引导飞鸟或画出冰纹。</p><p>轮盘中张掌从中间向右或向左挥动换一候，回到中央后可再挥。捏合拇指和食指绕圈换节气，比 V 进入观候。伸出食指指向按钮，停留一秒即可选择。双手拉开能放大物象。</p>':'<p>以手为媒，以粒子为形，以四时为境，让观众在交互中读懂中国人的时间智慧。</p><p>一候约五日，一气有三候。用手掌拨动四时，发现草木、鸟兽与风雨留下的七十二个时间记号。</p>')+
 '<p>点右上角扬声器听四季模拟声景。张开手掌，五指会各自拖出光迹，也可以在触屏上用多指绘光。打开万物图鉴，查看四时足迹、挑战温故小测。</p><p>按每一候的指引完成动作，收录印记并发现自然线索。点开物候手记可读古义、看科学解释。还可以碰触光环上的三颗星，唤起四季光效。</p><p>普通浏览时，拖动轮盘选择节气。上下拖动画面调节开合，左右滑动起风。方向键切换，空格键漫游，退出键返回。</p><small>今日物候按北京时间的近似太阳黄经推算，交节日起每五日换候，末候至下一节气。印记保存在本机。</small>'+
 '<div class="row"><button data-act="replay" class="outline">重看序章</button><button data-act="learn" class="outline">重看新手教程</button></div><div class="setting row"><label><input type="checkbox" id="exhibit" '+(exhibit?'checked':'')+'> 展览模式</label>无人操作约三十秒后回到初见</div><div class="row"><button data-act="cam" class="outline">'+(stream?'关闭摄像头':'开启手势体验')+'</button><button class="primary" data-act="close">知道了</button></div>')
 $('exhibit').onchange=e=>{exhibit=e.target.checked;lastActive=Date.now()}
}
function setTime(i){auto=false;select(i)}
function act(a){
 lastActive=Date.now()
 switch(a){
 case 'start':case 'cam':if(modal.open)modal.close();if(stream){if(a==='start')firstVisit();else stopCamera()}else cameraPrompt();break
 case 'learn':startLesson();break
 case 'touch':case 'fallback':if(modal.open)modal.close();if(page==='home')firstVisit();break
 case 'leave':finishLesson();break
 case 'enable':enableCamera();break
 case 'full':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.())?.catch(()=>toast('当前窗口不支持全屏'));break
 case 'home':go('home');break
 case 'browse':case 'wheel':go('wheel');break
 case 'today':if(page==='home')go('scene',todayIndex());else setTime(todayIndex());break
 case 'dialHelp':wheelHelp();break
 case 'enter':go('scene');break
 case 'next':setTime(idx+1);break
 case 'prev':setTime(idx-1);break
 case 'auto':auto=!auto;if(auto)roamLeft=72;lastTick=now();if(page!=='scene')go('scene');controls();break
 case 'zen':zen=!zen;controls();break
 case 'atlas':auto=false;controls();atlas();break
 case 'about':about();break
 case 'help':about(true);break
 case 'memory':mySeasons();break
 case 'replay':modal.close();go('home');introFilm();break
 case 'reviewTerm':reviewTerm();break
 case 'detail':auto=false;controls();detail(idx);break
 case 'close':modal.close();break
 case 'fold':folded=!folded;controls();break
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 const d=b.dataset;lastActive=Date.now()
 if(d.act)act(d.act)
 else if(d.season!=null)go('scene',samples[+d.season])
 else if(d.term!=null&&(e.detail===0||now()>ignoreClick))setTime(+d.term*3)
 else if(d.hou!=null)setTime(+d.hou)
 else if(d.index!=null){auto=false;go('scene',+d.index)}
 else if(d.filter!=null)atlas(+d.filter)
 else if(d.show!=null)detail(+d.show,true)
})
modal.addEventListener('click',e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)modal.close()}})
document.addEventListener('fullscreenchange',controls)
document.addEventListener('keydown',e=>{
 if(modal.open||document.getElementById('dawn'))return
 lastActive=Date.now()
 if(page==='lesson'){lessonKey(e);return}
 if(e.key==='Escape'){if(zen)act('zen');else go(page==='scene'?'wheel':'home')}
 const dir=['ArrowLeft','ArrowUp'].includes(e.key)?-1:['ArrowRight','ArrowDown'].includes(e.key)?1:0
 if(dir){
   e.preventDefault()
   if(page==='wheel'&&(e.key==='ArrowUp'||e.key==='ArrowDown'))setTime(idx-idx%3+dir*3)
   else setTime(page==='home'?samples[(season+4+dir)%4]:idx+dir)
 }
 if(e.target.tagName==='BUTTON')return
 if(e.code==='Space'){e.preventDefault();act('auto')}
 if(e.key==='Enter')act(page==='wheel'?'enter':'wheel')
})
function interact(x,y,op,tips=[]){
 const dt=Math.max(16,now()-input.active)
 input.wind=clamp(input.wind*.63+(x-input.x)*290/dt,-1,1)
 input.v=clamp(input.v*.65+Math.hypot(x-input.x,y-input.y)*190/dt)
 input.x=clamp(x);input.y=clamp(y);input.open=clamp(op);input.active=now();input.tips=tips
 input.trail.unshift([x,y,now()]);input.trail.length=Math.min(64,input.trail.length)
 lastActive=Date.now();touchStars(x*W,y*H,input.active)
 if(page==='scene'&&!modal.open){resonate();rememberCurve(x,y)}
 if(tips.length&&page==='scene'&&!watch.demo&&now()-started>350)observeMotion(x,y,op,true)
}
function pointerInput(e){
 if(page==='lesson'){lessonPointer(e);return}
 if(page==='home'){interact(e.clientX/W,e.clientY/H,.8);return}
 if(page!=='scene'||tracked||e.isPrimary===false||watch.demo&&e.type==='pointermove')return
 const x=e.clientX/innerWidth,y=e.clientY/innerHeight
 const pressed=e.buttons||e.type==='pointerdown'
 interact(x,y,pressed?(0.88-y)/.7:input.open)
 if(pressed)observeMotion(x,y,input.open,false,e.type==='pointerdown')
}
$('art').onpointerdown=e=>{$('art').setPointerCapture(e.pointerId);pointerInput(e)}
$('art').onpointermove=pointerInput
setInterval(()=>{
 if(modal.open)return
 if(auto&&now()-lastTick>8500){lastTick=now();if(--roamLeft>0)select(idx+1);else mySeasons()}
 if(exhibit&&Date.now()-lastActive>30000&&page!=='home')go('home')
 if(exhibit&&page==='home'&&Date.now()-lastActive>9000){select(samples[(season+1)%4]);lastActive=Date.now()}
},400)
