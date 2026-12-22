'use strict'
// 每个节气占 15°，对应 3 个 5° 刻度；盘顶的三颗星随所选节气同步移动。
const dialState={
 previous:-1,term:-1,seen:0,win:0,gather:0,trail:[],sprite:-1,
 reduced:matchMedia('(prefers-reduced-motion: reduce)'),palm:{},timer:0
}
const disk=$('disk'),spin=$('spin'),dialCanvas=$('dialArt')
const dc=dialCanvas.getContext('2d')
dialCanvas.width=dialCanvas.height=500
const annual=Array.from({length:24},(_,j)=>j)
const ringColors=['#ffabc9','#83ecc7','#ffbc64','#9bdaff']
$('rings').innerHTML=[249,217,164,148].map(r=>'<circle r="'+r+'" fill="none" stroke="#8bc8d1" opacity=".31"/>').join('')+
 annual.map(i=>{
  const tint=ringColors[Math.floor(i/6)]
  return '<g transform="rotate('+i*15+')" fill="'+tint+'">'+
   '<path d="M0 -249v7" stroke="'+tint+'" stroke-width="1.4"/>'+
   '<path d="M-29 -221 Q0 -225 29 -221" fill="none" stroke="'+tint+'" opacity=".57"/>'+
   [-5,0,5].map((a,k)=>'<circle data-star="'+(i*3+k)+'" transform="rotate('+a+')" cy="-233" r="2.5"/>').join('')+
   '<circle cy="-156" r="1.7"/></g>'
 }).join('')+
 ringColors.map((col,j)=>'<circle r="156" fill="none" stroke="'+col+'" stroke-width="4.5" stroke-dasharray="239 1000" transform="rotate('+(j*90-97)+')"/>').join('')+
 '<g id="trioGlow"><path d="M-30 -222 Q0 -226 30 -222 L32 -246 Q0 -250 -32 -246 Z" fill="#ffe19c20" stroke="#ffd482" stroke-width=".9"/></g>'
$('labels').innerHTML=terms.map((t,i)=>'<button data-term="'+i+'" style="left:'+(50+37.9*sin(i*TAU/24))+'%;top:'+(50-37.9*cos(i*TAU/24))+'%">'+t+'</button>').join('')
const jewels=all('#rings [data-star]'),termButtons=all('#labels button')
$('branches').innerHTML=phases.map((p,i)=>'<button class="branch"><span class="bud"></span><i class="tile"></i><span class="phase">'+p+'</span><strong></strong><span class="days" aria-hidden="true"><span>'+('<i></i>'.repeat(5))+'</span>约五天</span></button>').join('')
const branches=all('#branches button')
function resetPalm(){
 dialState.palm={armed:false,center:0,locked:false,prev:0}
}
function resetWheel(on){
 dialState.active=on
 dialState.trail=[];dialState.previous=-1;dialState.win=0
 hideReward();resetPalm()
 if(on)holdWheel=now()+400
 if(!on&&page==='home'){dialState.term=-1;dialState.seen=0}
}
function hideReward(){
 clearTimeout(dialState.timer)
 $('seasonWin').hidden=true
}
function wheelHelp(){
 resetPalm()
 show('如何拨动四时', '<p>一年有二十四个节气。每个节气约十五天，分为初候、二候、三候。外圈每组三颗星对应这三候，全年共有七十二候。</p>'+
 '<p><b>选节气</b>　点节气名或拖动外圈。用手势时，捏合拇指和食指，沿轮盘转动。</p>'+
 '<p><b>换一候</b>　点物候名、横滑盘心，或张掌从画面中央向右挥动前进一候，向左挥动退回一候。手回到中央，再挥一次。</p>'+
 '<p><b>进入观候</b>　点盘心按钮，或比 V 保持 0.7 秒。用食指指向按钮停留一秒也能选择。</p>'+
 '<small>键盘左右换候，上下换节气。天数按传统划分近似展示，实际物候随地域与年景而异。</small>'+
 '<div class="row"><button data-act="learn" class="outline">新手教程</button><button class="primary" data-act="close">继续体验</button></div>')
}
function wheelGuide(){
 const cam=$('wheelCam'),p=dialState.palm
 const state=stream?'关闭手势':'开启手势'
 if(cam.dataset.label!==state){cam.dataset.label=state;cam.innerHTML=icon('hand')+state}
 const s=!stream?'转动外圈选节气 · 横滑盘心换一候':
 !tracked?'举起一只手，让手腕和指尖入镜':
 p.locked?'手掌回到中央，再挥一次':pinch?'捏合转动选节气 · 松手停下':
 '从中央左右挥掌换候 · 比 V 进入观候'
 if($('wheelNote').textContent!==s)$('wheelNote').textContent=s
}
function dial(smooth=true){
 const k=Math.floor(idx/3),s=dialState,local=idx%3
 const before=s.previous
 turn+=((k-turn)%24+36)%24-12
 const duration=smooth&&before>=0&&!s.reduced.matches?'.52s':'0s'
 spin.style.transitionDuration=duration
 spin.style.transform='rotate('+(-turn*15)+'deg)'
 $('trioGlow').setAttribute('transform','rotate('+(k*15)+')')
 termButtons.forEach((b,i)=>{
   b.style.transform='translate(-50%,-50%) rotate('+(turn*15)+'deg)'
   b.style.transitionDuration=duration;b.classList.toggle('active',i===k)
   b.setAttribute('aria-pressed',i===k)
 })
 if(k!==s.term){
   s.term=k;s.seen=0;s.win=0
   $('termName').textContent=rec.term
   $('termCount').textContent='节气 '+String(k+1).padStart(2,'0')+' / 24'
   $('wheelSeason').innerHTML=icon(season)+['春生','夏长','秋收','冬藏'][season]
   branches.forEach((b,j)=>{
     const r=records[k*3+j]
     b.dataset.hou=r.i
     b.querySelector('.tile').style.cssText=tile(r.i)
     b.querySelector('strong').textContent=r.name
     b.classList.toggle('lengthy',r.name.length>5)
     b.setAttribute('aria-label',r.term+' '+r.phase+' '+r.name+'，约五天')
   })
 }
 branches.forEach((b,j)=>b.classList.toggle('observed',marks.has(k*3+j)))
 termButtons.forEach((b,n)=>b.classList.toggle('completeTerm',termLit(n)))
 const original=s.seen
 s.seen|=1<<local
 s.previous=idx
 s.gather=now()
 hideReward()
 if(s.seen===7&&original!==7){
   s.win=now()
   const banner=$('seasonWin')
   banner.textContent=rec.term+'三候已点亮　24 × 3 = 72 候'
   banner.hidden=false
   s.timer=setTimeout(hideReward,2550)
   if(nature.on)nature.event(660,880,0,.78,.042)
 }
 jewels.forEach((star,j)=>{
   star.setAttribute('r',j===idx?5.3:Math.floor(j/3)===k?3.4:2.5)
   star.classList.toggle('lit',Math.floor(j/3)===k&&!!(s.seen&(1<<(j%3))))
   star.classList.toggle('current',j===idx)
 })
 branches.forEach((b,j)=>{
   b.classList.toggle('visited',!!(s.seen&(1<<j)))
   b.setAttribute('aria-pressed',local===j)
 })
 $('wheelName').textContent=rec.name
 $('wheelName').classList.toggle('lengthy',rec.name.length>5)
 $('wheelHou').textContent=rec.phase+' · '+String(idx+1).padStart(2,'0')+' / 72'
 $('houText').textContent=rec.desc
 $('fiveDays').textContent=local===2?'下个节气 · '+terms[(k+1)%24]:'下一候 · '+records[idx+1].name
 $('fiveDays').setAttribute('aria-label',local===2?'进入下个节气'+terms[(k+1)%24]+'的初候':'前进约五天，'+records[idx+1].phase+records[idx+1].name)
 if(!s.reduced.matches&&idx!==before){
   $('houText').animate([{opacity:.2,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:360})
   branches[local].querySelectorAll('.days i').forEach((b,j)=>b.animate([{transform:'scale(.3)',opacity:.35},{transform:'scale(1.8)',opacity:1},{transform:'scale(1)'}],{duration:450,delay:j*90}))
 }
}
function wheelTrace(x,y,t){
 const q=dialState.trail,head=q[q.length-1]
 input.x=x/W;input.y=y/H;input.active=t;lastActive=Date.now()
 if(head&&hypot(x-head.x,y-head.y)<1.6)return
 q.push({x,y,t})
 if(q.length>32)q.shift()
}
// 从盘心横滑换一候，拖动外圈换节气。抓住原按钮以保留单击。
let ignoreClick=0
function polar(x,y){
 const b=disk.getBoundingClientRect(),dx=x-b.x-b.width/2,dy=y-b.y-b.width/2
 return {a:Math.atan2(dy,dx),radius:hypot(dx,dy)/b.width}
}
function rotate(x,y,start,byHand=false){
 const {a,radius}=polar(x,y)
 if(start){
   drag={a,x,y,total:0,was:Math.floor(idx/3),center:!byHand&&radius<.30,byHand,changed:false}
   return
 }
 if(!drag)return
 if(drag.center){
   const dx=x-drag.x
   if(!drag.changed&&Math.abs(dx)>Math.max(30,disk.clientWidth*.095)&&Math.abs(dx)>Math.abs(y-drag.y)){
     drag.changed=true;setTime(idx+Math.sign(dx))
   }
   return
 }
 if(radius<.115){drag.a=a;return}
 drag.total+=Math.atan2(sin(a-drag.a),cos(a-drag.a));drag.a=a
 const k=((drag.was-Math.round(drag.total*24/TAU))%24+24)%24
 if(k!==Math.floor(idx/3)){drag.changed=true;select(k*3,false)}
}
spin.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 ignoreClick=0
 rotate(e.clientX,e.clientY,true)
 drag.id=e.pointerId
 e.target.setPointerCapture(e.pointerId)
}
spin.onpointermove=e=>{
 if(!e.isPrimary)return
 wheelTrace(e.clientX,e.clientY,now())
 if(drag&&drag.id===e.pointerId)rotate(e.clientX,e.clientY,false)
}
function wheelRelease(e){
 if(!drag||drag.id!==e.pointerId)return
 if(drag.changed)ignoreClick=now()+280
 else if(e.type==='pointerup'&&page==='wheel'&&!e.target.closest('button')){
   const {a,radius}=polar(e.clientX,e.clientY)
   if(radius>=.438&&radius<.525)setTime(Math.floor(idx/3)*3+Math.round((a+PI/2)*72/TAU)+1)
 }
 drag=null
}
window.addEventListener('pointercancel',wheelRelease)
window.addEventListener('pointerup',wheelRelease)
function wheelPose(t,x,y,px,py,open,pointing,pinched,old,stepping){
 const p=dialState.palm
 if(t-p.prev>300){p.armed=false;p.center=0}
 p.prev=t
 if(stepping||advance.locked){p.armed=false;p.center=0;return}
 if(!pinched&&old&&drag?.byHand)drag=null
 wheelTrace(pinched||pointing?px:x*W,pinched||pointing?py:y*H,t)
 if(pinched){
   p.armed=p.locked=false;p.center=0
   rotate(px,py,!old||!drag?.byHand,true)
 }else if(pointing||open<.54){
   p.armed=false;p.center=0
 }else if(Math.abs(x-.5)<.125){
   p.center||=t
   if(t-p.center>=105){p.armed=true;p.locked=false}
 }else{
   p.center=0
   if(p.armed&&Math.abs(x-.5)>.242&&t>holdWheel){
     p.armed=false;p.locked=true;holdWheel=t+430
     setTime(idx+(x>.5?1:-1))
   }
 }
 wheelGuide()
}

// 从每一候的原画采样，让星屑由外向内拼成物象。
function prepareDialArt(){
 const source=imgs[Math.floor(idx/9)]
 if(!source.complete||!source.naturalWidth)return false
 const side=source.naturalWidth/3
 const layer=document.createElement('canvas')
 layer.width=layer.height=300
 const ctx=layer.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(source,side*(idx%3)+3,side*Math.floor(idx%9/3)+3,side-6,side-6,0,0,300,300)
 const im=ctx.getImageData(0,0,300,300),d=im.data,list=[]
 for(let i=0;i<d.length;i+=4){
   const k=i/4,x=k%300,y=Math.floor(k/300),l=Math.max(d[i],d[i+1],d[i+2])
   d[i+3]=clamp((l-5)/45)*255
   if(l>71&&rand(k)<.073)list.push({x:x-150,y:y-150,v:rand(k+3),a:rand(k+67)*TAU,c:'rgb('+d[i]+','+d[i+1]+','+d[i+2]+')'})
 }
 ctx.putImageData(im,0,0)
 dialState.art=layer;dialState.cloud=list;dialState.sprite=idx
 return true
}
function wheelArt(t){
 const s=dialState,c=dc
 c.clearRect(0,0,500,500)
 if(s.sprite!==idx&&!prepareDialArt())return
 const age=s.reduced.matches?2:clamp((t-s.gather)/960,0,2)
 const q=1-clamp(age)**.52
 const still=s.reduced.matches
 const deflect=clamp(1-(t-input.active)/850)
 c.save();c.translate(250,248+(still?0:sin(clock*1.35)*6))
 c.rotate(still?0:sin(clock+idx)*.036)
 c.globalAlpha=.12+.88*easeTour((age-.06)*1.5)
 c.drawImage(s.art,-175,-175,350,350)
 c.globalCompositeOperation='lighter'
 for(let i=0;i<s.cloud.length;i+=lightMode?3:1){
   const p=s.cloud[i],a=p.a+q*3+clock*.43
   const d=still?0:q*(72+p.v*187)+(2+p.v*3)*(1+deflect*3)
   c.globalAlpha=q*.69+.26+.19*sin(p.a+clock*2.2)
   c.fillStyle=p.c
   const radius=1.4+p.v*2.8
   c.fillRect(p.x*1.14+cos(a)*d,p.y*1.14+sin(a)*d,radius,radius)
 }
 c.restore()
}
// 一束星光从盘顶对应候位飞向时间线。起点随盘面旋转，终点跟踪当前行。
function connectPhase(cx,cy,r,age){
 const start=jewels[idx].getBoundingClientRect()
 const end=branches[idx%3].querySelector('.bud').getBoundingClientRect()
 if(!end.width)return
 const ax=start.left+start.width/2,ay=start.top+start.height/2
 const bx=end.left+end.width/2,by=end.top+end.height/2
 if(ay>cy-.7*r)return
 const kx=cx+.97*r,ky=cy-1.2*r
 g.save();g.globalCompositeOperation='lighter'
 for(let j=0;j<68;j++){
   const [l,z,v]=motes[j]
   const f=clamp(age*1.55-.55*l),m=1-f
   if(!f||!m)continue
   const spread=(z-.5)*r*.065*sin(PI*f)
   const x=m*m*m*ax+3*m*m*f*kx+3*m*f*f*(bx-65)+f*f*f*bx
   const y=m*m*m*ay+3*m*m*f*ky+3*m*f*f*(by-25)+f*f*f*by
   g.globalAlpha=sin(PI*age)*(.82-.47*l)
   dot(x+spread,y+spread*sin(v*6),.6+v*1.6,j%3?'#ffda91':ringColors[season])
 }
 g.restore()
}
function drawWheel(t){
 const s=dialState,b=disk.getBoundingClientRect(),cx=b.x+b.width*.5,cy=b.y+b.height*.5,r=b.width*.5
 wheelArt(t)
 g.save()
 halo(cx,cy,r*1.27,ringColors[season]+'15')
 if(!s.reduced.matches){
   const vertical=H>=W
   g.save()
   if(vertical){
     g.beginPath();g.rect(0,cy-r*1.07,W,r*2.13);g.clip()
   }
   ionBelt(cx,cy,r*(vertical?1.026:1.063),.06,vertical?.934:.993,740,vertical?.54:.81,.31)
   const age=clamp((t-s.gather)/1150)
   if(age<1){
     for(let i=0;i<(lightMode?60:140);i++){
       const [h,z,k]=motes[i],phase=clamp(age*1.45-h*.45)
       const a=(idx%3-1)*PI/36-PI/2+phase*(z-.5)*5
       const radius=r*(.92+.37*phase+.05*sin(k*TAU)*phase)
       g.globalAlpha=sin(phase*PI)*.94
       dot(cx+cos(a)*radius,cy+sin(a)*radius,1+k*1.5,i%2?'#ffe29b':ringColors[season])
     }
   }
   g.globalAlpha=1
   if(s.win&&t-s.win<2600){
     const f=clamp((t-s.win)/2600)
     for(let i=0;i<(lightMode?41:89);i++){
       const [h,z,k]=motes[i+30],a=h*TAU+f*(1.5+k),d=r*(.42+.96*easeTour(f)+z*.43)
       const x=cx+d*cos(a),y=cy+d*sin(a)+r*.5*f*f
       g.globalAlpha=sin(PI*f)*.88
       if(season===1)spark(x,y,1.2+k*1.6,'#fff689')
       else if(season===3)crystal(x,y,4+z*7,a+f)
       else fallingLeaf(x,y,(.019+.027*z)*r,a+f*4,season===0)
     }
   }
   g.globalAlpha=1
   g.restore()
   if(!vertical&&H>560&&age<1)connectPhase(cx,cy,r,age)
   const path=s.trail
   while(path.length&&t-path[0].t>620)path.shift()
   for(let j=1;j<path.length;j++){
     const v=path[j],p=path[j-1],f=clamp((t-v.t)/620)
     if(v.t-p.t>120||hypot(v.x-p.x,v.y-p.y)>W*.18)continue
     g.globalAlpha=(1-f)**2
     line(p.x,p.y,v.x,v.y,'#abfff5',2)
     for(let k=1;k<=4;k++){
       let a=j*2.3+k*1.7+f*3,d=(1+f*32)*sin(k)
       dot(v.x+d*cos(a),v.y+d*sin(a),1.9*(1-f),k%2?'#ffd694':ringColors[season])
     }
   }
 }
 g.restore()
}
