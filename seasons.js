'use strict'
let roamLeft=72
// Only keep a short, normalized line in local memory. Never save camera frames.
const handCurve=[]
function rememberCurve(x,y){
 if(watch.demo||auto)return
 const last=handCurve.at(-1)
 if(!last||Math.hypot(last[0]-x,last[1]-y)>.021){
   handCurve.push([x,y]);if(handCurve.length>72)handCurve.shift()
 }
}
function drawCurve(c){
 if(handCurve.length<4)return
 c.save();c.translate(600,680)
 for(const dir of [-1,1]){
   c.save();c.scale(dir,1);c.translate(395,0)
   for(let j=1;j<handCurve.length;j++){
     const [x,y]=handCurve[j],[a,b]=handCurve[j-1]
     if(Math.hypot(a-x,b-y)>.23)continue
     c.strokeStyle=dayColor[j%4];c.lineWidth=2;c.globalAlpha=.18+.6*j/handCurve.length
     c.beginPath();c.moveTo(a*123,(b-.5)*387);c.lineTo(x*123,(y-.5)*387);c.stroke()
   }
   c.restore()
 }
 c.restore()
}
const reduceYear=matchMedia('(prefers-reduced-motion: reduce)')
const seasonInk=['#ffabbf','#8deec5','#ffba5a','#a1dfff']
const visitCode=new Image()
visitCode.src='assets/visit.png'
const firstLight = 'palm72.dawn.1'
let echo=null,quietAt=0,chimeAt=0,seasonHover=null
const dayColor=['#ffc2dc','#7cebdd','#ffc376','#96ceff']
function yearTurn(i){
 quietAt=now()
 if(page==='scene'&&shown>=0&&shown===idx&&idx!==i&&points.length&&!reduceYear.matches)
   echo={start:now(),stars:points.filter((_,n)=>n%Math.max(1,Math.floor(points.length/330))===0).slice(0,360)}
 else echo=null
}
function resonate(){
 if(!nature.on||input.v<.08||now()-chimeAt<320||watch.demo)return
 chimeAt=now()
 const pitch=[392,440,523.25,587.33,659.25][Math.min(4,Math.floor(input.x*5))]*(input.open>.56?2:1)
 nature.event(pitch,pitch*.995,0,.72,.018+input.v*.012,0,input.x*1.7-.85)
 if(input.v>.52)nature.event(4800,820,0,.65,.054,3,input.x*1.6-.8)
}
function afterglow(t){
 if(echo){
   const d=clamp((t-echo.start)/1100)
   g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.85*(1-d)**1.6
   for(const p of echo.stars){
     const a=p.a+d*.57,r=u*.62
     const k=1-(1-d)**(1.2+2*p.r)
     g.fillStyle=p.color;g.fillRect(cx+u*p.x*(1-k)+cos(a)*r*k,cy+u*p.y*(1-k)+sin(a)*r*k,2,2)
   }
   g.restore()
   if(d===1)echo=null
 }
 const quiet=watch.found&&t-Math.max(watch.won,quietAt)>4600&&!modal.open&&!folded&&(!stream||tracked)&&!zen
 document.body.classList.toggle('quiet',!!quiet)
}
function wakeControls(){quietAt=now();document.body.classList.remove('quiet')}
for(const name of ['pointerdown','keydown','focusin'])document.addEventListener(name,wakeControls,true)
document.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!e.buttons&&document.body.classList.contains('quiet'))wakeControls()})
all('#seasonbar button').forEach((el,j)=>{
 el.addEventListener('pointerenter',()=>{seasonHover=j})
 el.addEventListener('pointerleave',()=>{seasonHover=null})
})
function weatherLayer(t){
 if(reduceYear.matches||modal.open||!['home','scene'].includes(page))return
 const home=page==='home',s=home?(seasonHover??season):season,col=seasonInk[s]
 const power=clamp(1-(t-input.active)/1150)
 g.save()
 const xx=W*(.54+.18*sin(clock*.17)),yy=H*(.49+.13*cos(clock*.22))
 halo(xx,yy,u*.94,col+'10')
 for(let i=0;i<(lightMode?23:54);i++){
   const [l,h,z]=motes[130+i]
   let X=W*((l+clock*(.004+.009*z))%1),Y=H*((h+clock*(.012+z*.022))%1)
   X+=u*.035*sin(clock*.7+i)
   if(s===1)Y=H-Y
   if(home&&power&&i<22){
    const a=clock*(.45+z)+l*TAU,r=u*(.035+.23*h)
    X+=(input.x*W+r*cos(a)-X)*power;Y+=(input.y*H+r*sin(a)-Y)*power
   }
   g.globalAlpha=(home?.36:.5)*(.56+.44*sin(i+clock*1.3))*(.37+.63*z)
   const r=(.003+z*.009)*u
   if(s===0||s===2)fallingLeaf(X,Y,r,i+clock*(.4+z),s===0)
   else if(s===1)spark(X,Y,r*.32,'#fcf8aa')
   else if(i%4===0)crystal(X,Y,r*1.6,clock*.32+i)
   else dot(X,Y,r*.31,col)
 }
 g.restore()
}
// Twelve close-up studies. All coordinates are relative to the size of the specimen.
function seasonDetail(t,x,y,w,o){
 if(reduceYear.matches||!([0,5,6,18,30,33,36,37,52,54,55,71].includes(idx)))return
 const hand=clamp(1-(t-input.active)/1250),q=clock,effort=page==='lesson'?o:watch.p
 const f=clamp(.13+Math.max(energy*.66,effort*.3,hand*.61)),s=seasonInk[season]
 g.save();g.translate(x,y);g.scale(w,w);g.globalCompositeOperation='lighter'
 g.globalAlpha=clamp((t-started)/800)*f
 const stroke=(a,b,c,d,col)=>line(a,b,c,d,col,.0022)
 if(idx===5){
   const growth=clamp((.84-input.y)*1.7)
   for(let k=-2;k<=2;k++){
     let a=k*.137,b=.38
     for(let i=1;i<17;i++){
       const c=a+.006*sin(k*1.8+i*.33+q*.6),d=b-.021*growth
       stroke(a,b,c,d,'#82e999aa')
       if(i%5===0){const dir=i%2?1:-1;g.beginPath();g.moveTo(c,d);g.quadraticCurveTo(c+.066*dir,d,c+.075*dir,d-.05*growth);g.quadraticCurveTo(c+.02*dir,d-.042*growth,c,d);g.fillStyle='#96ffaa88';g.fill()}
       a=c;b=d
     }
   }
 }else if(idx===6||idx===52){
   for(let j=0;j<26;j++){
     const [h,z,l]=motes[j+20],v=(q*(.08+.11*z)+l)%1
     const a=TAU*h+input.wind*.67,r=(idx===6?.18+.41*o:.28+.42*v)
     fallingLeaf(cos(a+q*.32)*r+.19*input.wind,sin(a+q*.32)*r*.64+v*.39-.13,.009+.014*h,q+z*9,idx===6)
   }
 }else if(idx===18){
   for(let j=0;j<9;j++){
     const p=(q*.43+j/9)%1
     ring(0,.21,p*.69*o,p*.3*o,'rgba(202,255,159,'+(1-p)*.78+')',3.5,5.91,.0028)
   }
 }else if(idx===30||idx===36){
   for(let j=0;j<14;j++){
     const z=rand(j),a=((q*(.18+z*.13)+z+.24*input.x)%1)*1.36-.85,b=.83*(rand(j+66)-.5)
     g.strokeStyle=idx===30?'#ffda7788':'#8cfcff99';g.lineWidth=.002;g.beginPath();g.moveTo(a,b)
     g.bezierCurveTo(a+.07,b+.11*sin(q+j),a+.21,b-.1*cos(q+j),a+.41+input.wind*.25,b-.035);g.stroke()
   }
 }else if(idx===33||idx===37){
   const tips=fiveTips(t)
   for(const [tx,ty] of tips){
     const X=(tx*W-x)/w,Y=(ty*H-y)/w
     if(idx===33){
       for(let j=0;j<11;j++){
         const a=q*(.7+rand(j))+j*4,r=(.03+.19*rand(j+20))*(.21+.79*o)
         spark(X+r*cos(a),Y+r*sin(a)*.82,.003*(1+.44*sin(q*3+j)),'#fcff96')
       }
     }else{
       const p=(q*.56)%1,a=Y+.043+Math.pow(p,6)*.24*effort
       dot(X,a,.009+.019*p,'#86d4ff88');dot(X-.006,a-.006,.005,'#ffffff')
     }
   }
 }else{
   const grow=idx===0?1-effort:idx===55?clamp(input.y):idx===71?1-o:1
   for(let j=0;j<10;j++){
     const [a,b,c]=motes[j+70]
     let X=a-.5,Y=idx===55?-.17:.13+.21*b
     for(let k=0;k<10;k++){
       let dx=(rand(j*10+k)-.48)*.076,dy=.017+.017*rand(j+k)
       if(idx!==55){const r=dy;dy=dx;dx=r}
       stroke(X,Y,X+dx*grow,Y+dy*grow,'#b1ebff99')
       if(k%3===0)stroke(X,Y,X-dy*grow,Y+dx*grow,'#aee8ff66')
       X+=dx*grow;Y+=dy*grow
     }
   }
   if(idx===0)for(let i=0;i<4;i++){
     let r=(q*.35+i*.25)%1;ring((input.x-.5)*.55,.24,r*.57,r*.11,'rgba(145,228,255,'+(1-r)*.86+')',0,TAU,.003)
   }
 }
 g.restore()
}
function palmLine(c){
 c.beginPath();c.moveTo(-.27,.88);c.bezierCurveTo(-.29,.56,-.58,.37,-.78,-.035)
 c.bezierCurveTo(-.8,-.16,-.66,-.14,-.53,-.02);c.lineTo(-.34,.16)
 for(const [x,y,v] of [[-.34,-.67,-.09],[-.105,-.88,-.02],[.13,-.75,.05],[.365,-.5,.12]]){
   c.lineTo(x,-.2);c.lineTo(x+v,y);c.bezierCurveTo(x+v,y-.15,x+v+.192,y-.15,x+v+.192,y);c.lineTo(x+.192,-.19)
 }
 c.bezierCurveTo(.59,.33,.34,.45,.32,.88)
}
function drawTime(c,x,y,r,age,seen=null){
 c.save();c.translate(x,y);c.scale(r,r)
 const closing=!!seen
 if(!closing) {const sky=c.createRadialGradient(0,0,.45,0,0,1.1);sky.addColorStop(0,'#0c2a3b');sky.addColorStop(1,'#0c2a3b00');fillSky(sky)}
 function fillSky(sky){c.beginPath();c.arc(0,0,1.1,0,TAU);c.fillStyle=sky;c.fill()}
 const fill=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
 for(let k=0;k<3;k++){
   const n=[4,24,72][k],R=[.82,.9,1][k]
   const progress=clamp(age*1.06-k*.49)
   c.save();c.rotate((1-progress)**3*(k-1)*1.1)
   for(let j=0;j<n;j++){
     const a=(j+.5)*TAU/n-PI/2,col=dayColor[Math.floor(j*4/n)]
     const on=clamp(progress*n-j)
     c.globalAlpha=(.16+on*.84)*(closing&&k===2&&!seen.has(j)?.24:1)
     if(k<2){
       const d=PI/n-.017
       c.beginPath();c.arc(0,0,R,a-d,a+d);c.lineWidth=k?.013:.004;c.strokeStyle=col;c.stroke()
     }else{
       const X=cos(a),Y=sin(a),v=closing&&seen.has(j)
       fill(X,Y,v?.032:j%3===1?.015:.009,col)
       if(v||!closing&&j%3===1)fill(X,Y,.047,col+'29')
     }
   }
   c.restore()
 }
 c.globalAlpha=1
 if(closing){
   c.save();c.scale(.607,.607);c.translate(.04,.044);palmLine(c)
   c.lineWidth=.011;c.strokeStyle='#9cf8eebb';c.stroke()
   c.setLineDash([.011,.071]);c.lineWidth=.029;c.lineCap='round';c.strokeStyle='#fff1be';c.stroke();c.restore()
   let prev=null
   for(const j of seen){
     const a=(j+.5)*TAU/72-PI/2,z=.12+.22*rand(j+14),x=cos(a)*z,y=sin(a)*z*.8+.105
     if(prev){c.beginPath();c.moveTo(...prev);c.lineTo(x,y);c.strokeStyle='#ffe5af77';c.lineWidth=.004;c.stroke()}
     fill(x,y,.018,dayColor[Math.floor(j/18)]);fill(x,y,.031,'#fff9cb33');prev=[x,y]
   }
 }else{
   for(let i=0;i<4;i++){
     const n=samples[i],im=imgs[Math.floor(n/9)]
     if(!im.complete||!im.naturalWidth)continue
     const d=im.naturalWidth/3,p=easeTour((age-.17*i)/.9),a=i*PI/2-PI*.75
     c.save();c.globalCompositeOperation='lighter';c.globalAlpha=p;c.translate(.47*cos(a),.47*sin(a));c.scale(.44+.56*p,.44+.56*p)
     c.drawImage(im,(n%3)*d+2,Math.floor(n%9/3)*d+2,d-4,d-4,-.29,-.29,.58,.58);c.restore()
   }
 }
 c.restore()
}
function introFilm(){
 if($('dawn'))return
 const el=document.createElement('div');el.id='dawn'
 el.setAttribute('role','dialog');el.setAttribute('aria-label','掌中四时序章')
 el.innerHTML='<canvas></canvas><button>跳过序章　›</button><i></i>'
 document.body.append(el)
 const cv=el.firstChild,c=cv.getContext('2d'),b=el.querySelector('button'),start=now()
 const leave=()=>{el.remove();document.removeEventListener('keydown',key,true);try{localStorage.setItem(firstLight,'1')}catch{}}
 function key(e){if(['Escape','Enter',' '].includes(e.key)){e.stopImmediatePropagation();e.preventDefault();leave()}else if(e.key==='Tab'){e.preventDefault();b.focus()}}
 document.addEventListener('keydown',key,true);el.onclick=leave
 function film(t){
   if(!el.isConnected)return
   const age=Math.max(0,t-start)/1000
   if(age>7.6||page!=='home'){leave();return}
   const D=Math.min(devicePixelRatio,1.55)
   if(cv.width!==Math.round(W*D)||cv.height!==Math.round(H*D)){cv.width=Math.round(W*D);cv.height=Math.round(H*D)}
   c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H)
   const R=Math.min(W*.366,H*.267),x=W*.5,y=H*.409
   const turn=easeTour(age/2.35)
   for(let j=0;j<550;j++){
     const [l,h,z]=motes[j],a=z*TAU+age*.073,r=(1-turn)*Math.hypot(W,H)*l+R*(.8+.47*l)
     const X=j%3?x+r*cos(a):l*W,Y=j%3?y+r*sin(a):h*H
     c.fillStyle=dayColor[j%4];c.globalAlpha=(.49+.43*sin(h*18+age*2))*clamp(age*2)
     c.fillRect(X,Y,1+z*1.6,1+z*1.6)
   }
   c.globalAlpha=1;drawTime(c,x,y,R,age-.55)
   const k=age<2?0:age<4?1:age<5.65?2:3
   const a=[0,2,4,5.65,7.6]
   c.globalAlpha=clamp(Math.min(age-a[k],a[k+1]-age)*3.4)
   c.textAlign='center';c.fillStyle='#fff2cd';c.font=Math.min(W*.075,H*.068)+'px brush, KaiTi, serif'
   c.fillText(['天地有序，万物有时','春生　夏长　秋收　冬藏','一气三候，一候约五日','掌中四时'][k],x,H*.792,W*.9)
   c.fillStyle='#9dedeb';c.font=Math.min(W*.037,H*.027)+'px Microsoft YaHei,sans-serif'
   c.fillText(['看花开，听鸟鸣','四季流转，二十四节气','二十四个节气，共七十二候','掌中有四时，指间生万物'][k],x,H*.86)
   el.lastChild.style.transform='scaleX('+age/7.6+')'
   el.style.opacity=clamp((7.6-age)*2.35)
   requestAnimationFrame(film)
 }
 requestAnimationFrame(film)
}
function invitation(s){
 return ['找一根枝条，看看最先展开的叶子长在哪里。','黄昏静听一分钟，你能分辨几种虫鸣？','拾起一片落叶，看看叶缘和叶脉的颜色。','看看向阳处和背阴处，哪一边先有新芽？'][s]
}
function mySeasons(){
 auto=false;controls();$('toast').className=''
 const sorted=[...marks],n=marks.size,last=records[sorted.at(-1)??idx]
 const title=n?'你点亮了 '+n+' 候，走过 '+new Set(sorted.map(i=>Math.floor(i/18))).size+' 季':'从一次观察开始'
 const recap=n?'你最近收录了「'+last.name+'」。':'跟随动作提示，收录第一枚印记。'
 show('我的四时','<div class="ending"><canvas id="palmStars" width="600" height="600" aria-label="探索过的物候会在七十二颗星中点亮"></canvas><section><h3>'+title+'</h3><p>'+recap+'花开、鸟鸣、结冰，都是古人记时的线索。<strong>一候约五日，一气三候，二十四气共七十二候。</strong></p><blockquote>时间藏在万物里，<br>也曾停留在你的掌心。</blockquote><small>今日观察　'+invitation(dayRec.season)+'</small></section></div><div class="row endBtns">'+(n?'<button id="poster" class="primary">生成我的海报</button>':'')+'<button class="outline" data-act="close">继续探索</button><button data-act="home">回到初见</button></div>','souvenir')
 const cv=$('palmStars'),c=cv.getContext('2d'),t0=now()
 function play(t){
   if(!modal.open||!cv.isConnected)return
   const d=reduceYear.matches?4:(t-t0)/1000
   c.clearRect(0,0,600,600)
   drawTime(c,300,300,268,d,marks)
   if(d<3){
     for(let i=0;i<380;i++){
       const [h,l,z]=motes[i],a=TAU*h+d*.92,r=265*(1-d/3)*l+40
       c.globalAlpha=(1-d/3)*z;c.fillStyle=dayColor[i%4]
       c.fillRect(300+cos(a)*r,300+sin(a)*r,3,3)
     }
     c.globalAlpha=1;requestAnimationFrame(play)
   }
 }
 requestAnimationFrame(play)
 if(n)$('poster').onclick=()=>makePoster(last)
}
async function makePoster(last){
 const old=$('poster')
 old.disabled=true;old.textContent='正在绘制…'
 try{
   await Promise.all([visitCode.decode(),document.fonts.ready])
   const c=document.createElement('canvas');c.width=1200;c.height=1680
   const ctx=c.getContext('2d'),shade=ctx.createRadialGradient(600,665,22,600,665,950)
   shade.addColorStop(0,'#103945');shade.addColorStop(.56,'#06192b');shade.addColorStop(1,'#020916')
   ctx.fillStyle=shade;ctx.fillRect(0,0,1200,1680)
   motes.forEach(([a,b,h],i)=>{ctx.fillStyle=dayColor[i%4]+'77';ctx.fillRect(a*1200,b*1680,h*3,h*3)})
   ctx.strokeStyle='#95eeeb66';ctx.lineWidth=2;ctx.strokeRect(36,36,1128,1608)
   function print(str,x,y,size,color,style='Microsoft YaHei, sans-serif',max=1040){
     ctx.fillStyle=color;ctx.font=size+'px '+style;ctx.textAlign='center';ctx.fillText(str,x,y,max)
   }
   const date=new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',year:'numeric',month:'long',day:'numeric'}).format(new Date())
   print('掌中四时',600,172,111,'#fff4d6','brush, KaiTi, serif')
   print(date+'　·　'+dayRec.term+'　'+dayRec.name,600,248,33,'#9dece4')
   drawTime(ctx,600,680,363,4,marks);drawCurve(ctx)
   print('我的四时　·　点亮 '+marks.size+' / 72 候',600,1164,56,'#fff0c5','KaiTi,serif')
   print('最近一次相遇　'+last.term+' · '+last.phase+'　'+last.name,600,1242,38,'#caeeff')
   print('春 '+seasonTotal(0)+'　　 夏 '+seasonTotal(1)+'　　 秋 '+seasonTotal(2)+'　　 冬 '+seasonTotal(3),600,1313,33,'#8ee4dd')
   ctx.beginPath();ctx.moveTo(100,1361);ctx.lineTo(1100,1361);ctx.stroke()
   print('时间藏在万物里，也曾停留在你的掌心。',460,1472,39,'#ffdf99','KaiTi,serif',720)
   print('一候约五日，一气三候，二十四气共七十二候。',460,1551,28,'#a6d7dc')
   ctx.imageSmoothingEnabled=false;ctx.drawImage(visitCode,858,1384,246,246)
   const data=c.toDataURL('image/png')
   if(!old.isConnected||!modal.open)return
   show('保存我的四时','<img class="postImage" alt="我的四时个人物候海报"><div class="row"><button data-act="memory">返回</button><a class="primary" id="download" download="掌中四时·物候足迹.png">下载海报</a></div><small class="postTip">微信中可长按图片保存。海报只在本机生成。</small>','souvenir')
   document.querySelector('.postImage').src=data;$('download').href=data
 }catch{old.disabled=false;old.textContent='重新绘制';toast('二维码暂未载入，请稍后重试')}
}
try{if(page==='home'&&!localStorage.getItem(firstLight)&&!reduceYear.matches)introFilm()}catch{}
requestAnimationFrame(render)
