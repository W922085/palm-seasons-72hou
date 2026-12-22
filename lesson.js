'use strict'
// 第一阶段：初识物候、体验惊蛰三候、回望一年。
const tour={
 step:0,done:false,wonAt:0,answered:false,press:null,opened:0,
 left:1,right:0,hold:0,locked:false,last:0,events:[],active:false
}
const introText=[
 ['四时 · 序章','何为七十二候','桃花开、黄鹂鸣，这些随季节变化的自然现象叫作<b>物候</b>。古人用它们标记时光，安排农事。'],
 ['春 · 惊蛰 · 初候','桃始华','“华”在这里是开花的意思。惊蛰的<b>初候</b>，枝头第一批桃花迎着暖意，舒展开花瓣。'],
 ['春 · 惊蛰 · 二候','仓庚鸣','仓庚是黄鹂。桃花初开约五天后，古人听见枝头的黄鹂啼鸣，把这声春讯记作<b>二候</b>。'],
 ['春 · 惊蛰 · 三候','鹰化为鸠','惊蛰的<b>三候</b>，古人见鹰渐隐、鸠渐多，便想象鹰化成了鸠。其实它们是不同的鸟。'],
 ['惊蛰 · 回望三候','一气三候','看桃花初开，听黄鹂啼鸣，再看鹰隐鸠现。这就是<b>惊蛰</b>的三候。三段各约五天，合起来约十五天。']
]
const tasks=['','唤醒桃花','唤来鸟鸣','拨动双影']
const wonText=['','桃花开了 · 初候','黄鹂鸣春 · 二候','鹰隐鸠现 · 三候']
const $tip=$('lTip'),$note=$('lNote'),$buttons=$('lButtons')
$('lessonCopy').append($('lessonAction'))
const lessonKeyName='palm72.intro.v1'
function learned(){try{return !!localStorage.getItem(lessonKeyName)}catch{return false}}
function remember(){try{localStorage.setItem(lessonKeyName,'1')}catch{}}
function firstVisit(){
 if(!learned()||exhibit)startLesson()
 else go('wheel',6)
}
function startLesson(){
 if(modal.open)modal.close()
 auto=false;folded=false;zen=false
 $('toast').className=''
 voiceOn=nature.on;voice=nature.ctx;soundLabel()
 tour.active=true
 go('lesson',6)
 toLesson(0)
}
function lessonExit(){
 tour.active=false;tour.press=null;tour.events=[]
 resetLessonPose();clearStep(true)
}
function finishLesson(){
 remember()
 go('wheel',6)
}
function lessonKey(e){
 if(e.key==='Escape'){go('home');return}
 if(e.target.closest('button'))return
 if(e.key==='ArrowLeft'&&tour.step>0){toLesson(tour.step-1);return}
 if(['Enter',' ','ArrowRight'].includes(e.key)){
   e.preventDefault()
   if(tour.step===4&&!tour.answered){$buttons.querySelector('button').focus();return}
   primaryAction()
 }
}
function resetLessonPose(){
 tour.hold=tour.last=tour.opened=0
 tour.locked=false
 tour.left=1;tour.right=0
 advance.progress=0
}
function toLesson(n){
 lastActive=Date.now()
 const [over,title,body]=introText[n]
 resetLessonPose()
 Object.assign(tour,{step:n,done:false,answered:false,events:[],wonAt:0,press:null})
 select(6+clamp(n-1,0,2))
 Object.assign(input,{x:.5,y:.5,open:n===1?.14:.88})
 $('lesson').dataset.stage=n
 if(n===4&&[6,7,8].every(i=>marks.has(i)))$('lTitle').setAttribute('aria-label','已走过惊蛰三候，约十五天')
 else $('lTitle').removeAttribute('aria-label')
 $('lOver').innerHTML='<i></i>'+over
 $('lTitle').textContent=title
 $('lBody').innerHTML='<p>'+body+'</p>'+(n===0?'<p>一年有<b>二十四个节气</b>，每个节气分三候。每候约五天，以一种物候为标记，合称<b>七十二候</b>。</p>':'')
 $('lPath').hidden=n===0
 $('lPath').style.setProperty('--day',Math.min(n,3)*5)
 $('lPath').innerHTML=records.slice(6,9).map((r,i)=>'<button data-visit="'+(i+1)+'" '+(n===i+1?'aria-current="step"':'')+'><i class="tile" style="'+tile(r.i)+'"></i><span><small>'+r.phase+'</small>'+r.name+'</span></button>').join('<i class="interval">约五天</i>')
 $('skip').textContent=n===4?'进入轮盘':'跳过教程'
 $note.textContent=''
 $tip.textContent=''
 updateAction()
 $('lTitle').focus({preventScroll:true})
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('lessonCopy').animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:470,easing:'ease-out'})
}
function updateAction(){
 const n=tour.step
 $('lHand').hidden=n===4
 if(n===4&&!tour.answered){
   $tip.textContent='一年有二十四个节气，共有多少候？'
   $note.textContent=stream?'食指指向答案，停留一秒。':'选一选，看看你记住了多少。'
   $buttons.innerHTML=[24,48,72].map(i=>'<button class="outline" data-answer="'+i+'">'+i+' 候</button>').join('')
   return
 }
 const label=n===0?'体验惊蛰三候':n===4?'探索四时轮盘':!tour.done?tasks[n]:n===3?'回望三候':'约五天后 · '+records[6+n].name
 $buttons.innerHTML='<button id="lMain" class="primary">'+label+'</button>'+(n===4?'<button class="outline" data-visit="0">再体验一次</button>':n>0&&!tour.done?'<button id="lPass">'+(n===3?'看小结':'下一候')+'</button>':'')
}
function primaryAction(){
 const n=tour.step
 if(n===4){if(tour.answered)finishLesson();return}
 if(n===0||tour.done)toLesson(n+1)
 else lessonReward()
}
$('lesson').addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.visit!=null)toLesson(+b.dataset.visit)
 else if(b.id==='lMain')primaryAction()
 else if(b.id==='lPass')toLesson(tour.step+1)
 else if(b.dataset.answer){
   if(+b.dataset.answer!==72){
     $note.textContent='每个节气有三候，试着算一算 24 × 3。'
     b.classList.add('retry')
     return
   }
   tour.answered=true
   remember()
   $tip.textContent='答对了！24 个节气 × 3 候 ＝ 72 候'
   $note.textContent='物候随地域和年景而变。你身边的春天从哪里开始？'
   tour.wonAt=now()
   playVoice(4);updateAction()
   $('lMain').focus({preventScroll:true})
 }
})
function lessonReward(){
 const n=tour.step
 if(n<1||n>3||tour.done)return
 tour.done=true;tour.wonAt=now()
 if(!marks.has(idx)){marks.add(idx);saveMarks()}
 if(n===1)input.open=1
 if(n===3)input.wind=.92
 playVoice(n);updateAction()
 for(let i=0;i<145;i++){
   const angle=rand(i+13)*TAU,speed=.15+rand(i+90)*.41
   tour.events.push([cos(angle)*speed,sin(angle)*speed,rand(i),angle])
 }
}
function lessonPointer(e){
 if(modal.open)return
 const x=e.clientX/W,y=e.clientY/H
 if(e.type==='pointerdown')tour.press={x,y,id:e.pointerId}
 const p=tour.press
 if(e.type!=='pointerdown'&&!e.buttons)return
 if(!p||p.id!==e.pointerId)return
 const lift=(p.y-y)*H/u,dx=(x-p.x)*W/u
 interact(x,y,tour.step===1?clamp(.2+lift*4):.9)
 if(tour.step===1?lift>.16:Math.abs(dx)>.18)lessonReward()
}
function releaseLesson(e){
 const p=tour.press
 tour.press=null
 if(page!=='lesson'||!p||p.id!==e.pointerId||e.type==='pointercancel')return
 if(hypot(e.clientX-p.x*W,e.clientY-p.y*H)<10&&hypot(cx-e.clientX,cy-e.clientY)<u*.59){
   if(!tour.step)toLesson(1)
   else lessonReward()
 }
}
art.addEventListener('pointerup',releaseLesson)
art.addEventListener('pointercancel',releaseLesson)
function lessonHand(v,open,x,y,t){
 const n=tour.step
 if(t-tour.last>350)tour.hold=tour.opened=0
 tour.last=t
 if(!v){
   tour.hold=advance.progress=0
   tour.locked=false
 }
 if(t-started<550||tour.locked)return true
 if(v&&(!n||tour.done||tour.answered)){
   if(!tour.hold)tour.hold=t
   advance.progress=clamp((t-tour.hold)/700)
   if(advance.progress===1){
     primaryAction()
     tour.locked=true
     if(page!=='lesson')advance.locked=true
   }
   return true
 }
 if(!n||n===4||v)return false
 interact(x,y,open)
 if(n===1){
   if(open>.66){tour.opened||=t;if(t-tour.opened>280)lessonReward()}
   else tour.opened=0
 }else{
   tour.left=Math.min(x,tour.left);tour.right=Math.max(x,tour.right)
   if(tour.right-tour.left>.19)lessonReward()
 }
 return false
}
function instruction(){
 const n=tour.step
 if(n===4){
   if(tour.answered&&stream)$note.textContent='比 V 保持 0.7 秒，前往四时轮盘。'
   if(!tour.answered&&stream&&!tracked)$note.textContent='请举起手，或点按下方答案。'
   else if(!tour.answered&&$note.textContent.startsWith('请举起手'))$note.textContent=stream?'食指指向答案，停留一秒。':'请点按下方答案。'
   return
 }
 let tip='',note=''
 if(!n){
   tip=stream?'比 V 保持 0.7 秒，进入惊蛰':'从一个节气开始'
   note=stream?'伸出食指和中指，收起其余手指。':'从花开到鸟鸣，亲手走过约十五天。'
 }else if(tour.done){
   tip=wonText[n]
   note=stream?'比 V 保持 0.7 秒，'+(n===3?'回望三候':'前进一候'):n===3?'三候已齐，回看这一节气。':'前进一候，看看接下来有什么变化。'
 }else{
   tip=(stream?['','缓缓张开手掌','左右移动手掌','挥手转动双影']:['','向上拖动，让桃花绽放','左右拖动，引黄鹂啼鸣','横向滑动，转动鹰与鸠'])[n]
   note=stream?'手掌对准镜头，露出指尖和手腕。':'也可直接点按画面中的物象。'
   if(n===2&&!voiceOn)note='打开上方声音，可听见模拟鸟鸣。'
 }
 if(stream&&!tracked){tip='请举起一只手';note='让手腕和指尖入镜，或直接点按下方按钮。'}
 if(stream&&tour.locked)note='请先收起 V 手势。'
 if(tour.hold)note='已识别 V · '+Math.round(advance.progress*100)+'%'
 if($tip.textContent!==tip)$tip.textContent=tip
 if($note.textContent!==note)$note.textContent=note
}
// 可选的合成音色，不请求麦克风。
let voice=null,voiceOn=false
const soundButton=$('hear')
function soundLabel(){
 soundButton.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 9H7L12 5V19L7 15H3Z M16 8Q20 12 16 16 '+(voiceOn?'M19 5Q26 12 19 19':'M3 3L21 21')+'"/></svg>'+(voiceOn?'声音开':'声音关')
 soundButton.setAttribute('aria-pressed',voiceOn)
}
soundLabel()
soundButton.onclick=async()=>{
 try{
  if(!nature.ctx)nature.init()
  voice=nature.ctx
  await voice.resume()
  voiceOn=!voiceOn;nature.on=voiceOn;nature.sync(true);soundLabel()
  if(voiceOn)playVoice(tour.step)
  else await voice.suspend()
 }catch{toast('当前浏览器暂时无法播放音效')}
}
function playVoice(n){
 if(!voiceOn||!voice)return
 const birds=n===2
 const notes=birds?[1390,1810,1430,2110,1740]:n===4?[440,554,659,880,1108]:[523,659,784]
 notes.forEach((f,i)=>{
   let t=voice.currentTime+i*(birds?.15:.12),o=voice.createOscillator(),gain=voice.createGain()
   o.frequency.setValueAtTime(f,t)
   if(birds){o.frequency.exponentialRampToValueAtTime(f*1.36,t+.06);o.frequency.exponentialRampToValueAtTime(f*.91,t+.14)}
   gain.gain.setValueAtTime(.0001,t)
   gain.gain.exponentialRampToValueAtTime(birds?.035:.055,t+.022)
   gain.gain.exponentialRampToValueAtTime(.0001,t+(birds?.16:1.12))
   o.connect(gain).connect(voice.destination);o.start(t);o.stop(t+1.2)
 })
}

// 星盘由内向外依次描出四季、二十四气、七十二候。
const hues=['#ffb4cc','#80f6c7','#ffc36b','#a4dcff']
const easeTour=v=>1-(1-clamp(v))**3
function lessonWheel(t){
 const age=matchMedia('(prefers-reduced-motion: reduce)').matches?9:(t-started)/1000
 const recap=tour.step===4,r=u*.485
 const focus=recap?[6,7,8]:[6,33,52,54]
 const col=recap?['#ffadcc','#ffe293','#a9eeff']:hues
 g.save();g.translate(cx,cy)
 halo(0,0,r*1.18,'#0d766444')
 for(let band=0;band<3;band++){
   const count=[4,24,72][band],rad=r*(.8+band*.097),phase=clamp((age-band*1.15)/1.7)
   for(let i=0;i<count;i++){
     const color=hues[Math.floor(4*i/count)],a=i*TAU/count-PI*.5
     const bright=clamp(phase*count-i)
     g.globalAlpha=.18+bright*.8
     if(band===2){
       const x=cos(a+PI/count)*rad,y=sin(a+PI/count)*rad
       dot(x,y,Math.max(1.45,r*.009),color)
       if(bright&&i%3===1)halo(x,y,8,color+'8c')
     }else{
       ring(0,0,rad,rad,color,a+.014,a+TAU/count-.014,Math.max(1.7,r*(band?.024:.009)))
     }
   }
 }
 g.globalAlpha=1
 marksArc(0,0,r*1.09,144,0,'#a4eeff',6)
 for(let k=0;k<focus.length;k++){
   const a=-PI/2+(k+(recap?0:.5))*TAU/focus.length
   const n=focus[k],im=imgs[Math.floor(n/9)],d=im.naturalWidth/3
   const x=r*cos(a)*.674,y=r*sin(a)*.674+sin(clock+k)*r*.012
   const width=r*(recap?.49:.47)*(.35+.65*easeTour((age-.13*k)*1.65))
   if(!im.complete||!d)continue
   halo(x,y,width*.71,col[k]+'47')
   g.save();g.globalCompositeOperation='lighter'
   g.drawImage(im,(n%3)*d+3,Math.floor(n%9/3)*d+3,d-6,d-6,x-width/2,y-width/2,width,width);g.restore()
 }
 const level=recap?(tour.answered?2:0):age<1.25?0:age<2.55?1:2
 const title=recap&&!tour.answered?'惊蛰':['四季','二十四节气','七十二候'][level]
 const desc=recap&&!tour.answered?'约十五天':['一岁流转','四季各六气','24 × 3 ＝ 72'][level]
 g.textAlign='center';g.textBaseline='middle'
 g.shadowColor='#61f4ee';g.shadowBlur=14
 g.fillStyle='#fff9df';g.font=(r*(title.length>4?.168:.204))+'px brush,KaiTi,serif'
 g.fillText(title,0,-r*.052)
 g.shadowBlur=0;g.fillStyle='#aaf2e7';g.font=Math.max(12,r*.08)+'px "Microsoft YaHei",sans-serif'
 g.fillText(desc,0,r*.145,1.01*r)
 g.restore()
 ionBelt(cx,cy,r*1.095,.13,.992,465,.79,.27)
 if(tour.answered){
   let s=clamp((t-tour.wonAt)/2350)
   for(let i=0;i<225&&s<1;i++){
     let [a,b,c]=motes[i];g.globalAlpha=sin(PI*s)
     dot(cx+cos(a*TAU)*r*(.4+b*s*1.4),cy+sin(a*TAU)*r*(.4+b*s*1.4),1+c*2,hues[i%4])
   }
   g.globalAlpha=1
 }
}
function drawPrompt(){
 const c=$('lHand').getContext('2d'),n=tour.step
 if(n===4)return
 c.clearRect(0,0,120,120)
 const success=tour.done,open=n===1&&!success
 const wave=sin(clock*3),v=stream&&(success||!n)&&tracked
 c.save();c.translate(60,65);c.lineCap='round';c.lineJoin='round'
 if(n>1&&!success){c.translate(wave*16,0);c.rotate(wave*.21)}
 if(open&&!stream)c.translate(0,wave*12)
 c.scale(.88,.88)
 c.strokeStyle=success?'#ffd98c':'#8bfff3';c.lineWidth=4
 if(success&&!stream){
   c.beginPath();c.arc(0,0,40,0,TAU);c.stroke()
   c.beginPath();c.moveTo(-18,0);c.lineTo(-4,14);c.lineTo(22,-17);c.stroke()
 }else{
   c.beginPath();c.moveTo(-19,46);c.bezierCurveTo(-19,26,-52,7,-47,-8);c.quadraticCurveTo(-42,-20,-25,1)
   for(let i=0;i<4;i++){
     let x=-25+i*16,h=(v&&i>1?5:[34,46,39,29][i])*(open?.69+.31*wave:1),dx=v&&i===0?-9:0
     c.lineTo(x,-6);c.lineTo(x+dx,-h);c.quadraticCurveTo(x+dx+7,-h-14,x+dx+14,-h);c.lineTo(x+14,-6)
   }
   c.quadraticCurveTo(39,21,23,31);c.lineTo(23,46);c.stroke()
 }
 c.restore()
}
function renderLesson(t,dt){
 const mobile=matchMedia('(orientation:portrait),(max-width:700px) and (min-height:551px)').matches
 const n=tour.step
 if(mobile){
   const a=$('lBody').getBoundingClientRect().bottom,b=$('lessonAction').getBoundingClientRect().top
   cx=W*.5;cy=(a+b)*.5;u=Math.max(50,Math.min(W*.8,(b-a)*.8))
 }else{
   cx=W*.703;cy=H*(n?.462:.52);u=Math.min(W*.404,H*(n?.59:.67))
 }
 instruction();drawPrompt()
 if(n===0||n===4)lessonWheel(t)
 else{
   scene(t,dt)
   ionBelt(cx,cy,u*.556,clock*.064,.994,lightMode?230:530,.8,.31)
   let f=clamp((t-tour.wonAt)/2300)
   if(tour.done&&f<1){
     g.save();g.globalCompositeOperation='lighter'
     for(let [x,y,r,a] of tour.events){
       let d=.24+easeTour(f*1.37)*1.31,X=cx+u*(x*d+sin(a+f*7)*.067*f),Y=cy+u*(y*d+f*f*.24)
       g.globalAlpha=(1-f*f)*(.4+r*.6)
       if(n===1&&r>.61)fallingLeaf(X,Y,u*(.014+.012*r),a+f*6,true)
       else dot(X,Y,1.1+r*2,n===1?'#ffabcc':n===2?'#ffdd7a':r>.5?'#a8eeff':'#ffcf83')
     }
     if(n===2)for(let j=0;j<4;j++){
       let d=(f*1.7+j*.25)%1
       g.globalAlpha=(1-d)*(1-f)
       ring(cx+u*.17,cy-u*.29,d*u*.47,d*u*.47,'#ffe792',-1.4,.47,2)
     }
     g.restore()
   }
 }
 if(tour.hold&&tracked)ring(handX*W,handY*H,27,27,'#ffd781',-PI/2,advance.progress*TAU-PI/2,3)
}
