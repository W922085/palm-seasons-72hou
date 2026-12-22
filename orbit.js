'use strict'
const starRun={nodes:[],win:0}
const rewardNames=['花雨','流萤','枫舞','飞雪']
function resetOrbit(){
 starRun.nodes=[-2.49,-.71,2.27].map((a,j)=>({a:a+(j===2?.24:.38)*(rand(idx*3+j)-.5),lit:0}))
 starRun.win=0
 starReadout()
}
function starReadout(){
 $('taskLabel').textContent=starRun.win?'已唤醒'+rewardNames[season]:'触碰三星'
 all('#starTask i').forEach((el,j)=>el.classList.toggle('lit',!!starRun.nodes[j].lit))
 $('starTask').classList.toggle('complete',!!starRun.win)
}
function marksArc(x,y,r,count,angle,tone,k){
 g.save();g.translate(x,y);g.rotate(angle)
 for(let i=0;i<count;i++){
  let major=i%k===0
  line(0,-r,0,-r+(major?r*.045:r*.016),tone+(major?'aa':'47'),major?1.5:.85)
  g.rotate(TAU/count)
 }
 g.restore()
}
function orbitCrown(x,y,s){
 if(!s)return
 projection(x,y,s)
 g.save();g.translate(x,y)
 const tilt=input.active?input.x-.5:0
 g.rotate(tilt*.15)
 marksArc(0,0,264*s,144,clock*.025,'#83e7ff',6)
 for(let j=0;j<4;j++){
  let a=j*PI/2+clock*.078
  ring(0,0,271*s,271*s,'#82f7fa66',a,a+1.15)
  ring(0,0,277*s,277*s,'#aff8ffad',a,a+.15,1.6)
  spark(271*s*cos(a),271*s*sin(a),2.4*s,'#9bffff')
 }
 g.translate(0,191*s)
 for(let j=0;j<2;j++){
  let r=(310+j*60)*s,a=clock*(j?-1:.83)
  ring(0,0,r,r*.117,'#7be9fc64',0,TAU)
  ring(0,0,r,r*.117,'#89fcffae',a-.77,a,1.4)
  spark(r*cos(a),r*.117*sin(a),3*s,'#c0ffff')
 }
 g.restore()
}
function drawDial(t){
 let r=u*.543,angle=clock*.063+idx*.21,fade=clamp((t-started)/880)
 g.save()
 g.globalAlpha=zen?.16:1
 const tone='#6be7ff'
 marksArc(cx,cy,r*1.06,144,angle,tone,6)
 for(let j=0;j<4;j++){
  let a=j*PI/2-clock*.082+input.x*.24
  ring(cx,cy,r,r,tone+'50',a,a+1.34)
  ring(cx,cy,r*1.09,r*1.09,tone+'63',a,a+.95)
  ring(cx,cy,r*1.09,r*1.09,tone+'ce',a,a+.17,2)
  ring(cx,cy,r*.976,r*.976,angles[season]+'77',a+.62,a+1.06,1.4)
  spark(cx+r*cos(a),cy+r*sin(a),2,tone)
 }
 // 候位以五度为一格，金色光标沿全年轨道移动。
 let b=idx*TAU/72-PI/2
 ring(cx,cy,r*1.06,r*1.06,'#ffcf7f',b-.032,b+.032,3.2)
 if(fade<1){
  g.globalAlpha=.8*sin(PI*fade)
  for(let i=0;i<(lightMode?68:156);i++){
   let [f,h,l]=motes[i],a=f*TAU,d=r*(.14+h*.52+fade*fade*(.45+l))
   line(cx+cos(a)*d,cy+sin(a)*d,cx+cos(a)*(d+r*l*.25),cy+sin(a)*(d+r*l*.25),i%3?tone+'82':angles[season],1+l)
  }
  ring(cx,cy,r*(.35+fade),r*(.35+fade),tone+'70',0,TAU,2)
 }
 g.restore()
}
function starXY(node){return [cx+cos(node.a)*u*.543,cy+sin(node.a)*u*.543]}
function shine(x,y,r,color){
 g.save();g.translate(x,y)
 halo(0,0,r*2.4,color+'70')
 g.beginPath()
 for(let j=0;j<4;j++){
   g.moveTo(0,-r);g.quadraticCurveTo(1,-1,r,0);g.lineTo(0,0);g.fillStyle=color;g.fill();g.rotate(PI/2)
 }
 g.restore()
}
function touchStars(x,y,t){
 if(page!=='scene'||modal.open||zen||starRun.win||advance.start||advance.locked)return
 for(const n of starRun.nodes){
   if(n.lit)continue
   let [a,b]=starXY(n)
   if(hypot(x-a,y-b)>clamp(u*.092,29,64))continue
   n.lit=t
   if(starRun.nodes.every(n=>n.lit)){
     starRun.win=t
     if(watch.found)guideText()
     input.open=1
   }
   starReadout()
 }
}
function bloomWave(t){
 let q=(t-starRun.win)/3900
 if(q>=1){resetOrbit();return}
 const tint=angles[season]
 g.save()
 for(let j=0;j<3;j++){
  let f=clamp(q*3-j*.22)
  if(!f||f===1)continue
  let r=u*(1-(1-f)**3)*.91
  g.globalAlpha=(1-f)*.82
  ring(cx,cy,r,r,tint,0,TAU,1.6)
  marksArc(cx,cy,r,72,j+f,tint,3)
 }
 for(let j=0;j<(lightMode?54:104);j++){
  let [h,l,z]=motes[j+40],a=h*TAU+.72*q,f=clamp((q-z*.17)*1.22)
  if(!f||f===1)continue
  let d=(.4+.72*l)*(1-(1-f)**4)*u,x=cx+d*cos(a)+u*.08*sin(6*f+j),y=cy+d*sin(a)+u*f*f*.48,r=u*(.01+.02*z)
  g.globalAlpha=clamp(f*12)*clamp((1-f)*2.8)
  if(season===1)spark(x,y+sin(j+q*16)*15,1.7+2.2*z,'#eeff87')
  else if(season===3)crystal(x,y,r*.73,a+f*4)
  else fallingLeaf(x,y,r*(season===2?.77:1.1),a+f*9,season===0)
 }
 g.restore()
}
function drawStars(t){
 if(starRun.win)bloomWave(t)
 g.save()
 for(let j=0;j<3;j++){
  const n=starRun.nodes[j], [x,y]=starXY(n),r=clamp(u*.024,10,16),c=n.lit?'#ffcc76':'#8afffb'
  let pulse=.5+.5*sin(clock*3+j)
  if(n.lit){
   let f=clamp((t-n.lit)/660)
   if(f<1){
    g.globalAlpha=1-f
    ring(x,y,r*(1+f*5),r*(1+f*5),c,0,TAU,2)
    for(let k=0;k<16;k++){let a=k*TAU/16,d=r*(1+rand(k)*f*5);dot(x+d*cos(a),y+d*sin(a),2,c)}
    g.globalAlpha=1
   }
   const next=starRun.nodes[(j+1)%3]
   if(next.lit){
    let end=next.a+(j===2?TAU:0),p=clamp((t-Math.max(n.lit,next.lit))/540)
    ring(cx,cy,u*.543,u*.543,'#fbd897c0',n.a,n.a+(end-n.a)*p,1.6)
   }
  }
  dot(x,y,r*1.22,'#031828e6')
  ring(x,y,r*1.27,r*1.27,c+'b0')
  ring(x,y,r*1.55,r*1.55,c+'b0',clock*2+j,clock*2+j+1.8,1.7)
  shine(x,y,r*(.85+.32*pulse),c)
  dot(x,y,2,'#ffffff')
 }
 g.restore()
}
// 流光粒子沿倾斜的空间轨道运动，手指接近时产生偏转。
function ionBelt(x,y,r,tilt,ratio,n,alpha,spin){
 g.save();g.translate(x,y);g.rotate(tilt)
 const ux=input.x*W-x,uy=input.y*H-y,dx=ux*cos(tilt)+uy*sin(tilt),dy=uy*cos(tilt)-ux*sin(tilt)
 const live=input.active&&now()-input.active<800
 const head=spin*clock
 g.globalCompositeOperation='lighter'
 for(let i=0;i<(lightMode?n*.52:n);i++){
   const [j,h,k]=motes[i],a=j*TAU+head*(.8+h*.36),z=sin(a),p=1/(1-z*.1)
   const width=r*(1+.028*sin(a*4+head*2+4*k)+.12*(h-.5)**3*4)
   let X=width*cos(a)*p,Y=(ratio*width*z+(k-.5)*r*.055)*p
   if(live){
    const l=clamp(1-((X-dx)**2+(Y-dy)**2)/(r*r*.18))
    X+=l*(dx-X)*.55;Y+=l*(dy-Y)*.55
   }
   let flare=Math.max(0,cos(a-head*2))**12
   let size=(.54+k*1.42+flare)*p
   g.globalAlpha=clamp(alpha*(.55+.29*z+.21*sin(i+clock*2)+flare*.65))
   g.fillStyle=i%7===0?'#ffdf96':i%3?'#77faff':'#bfe9ff'
   g.fillRect(X,Y,size,size)
 }
 g.restore()
}
function projection(x,y,s){
 const r=338*s
 g.save();g.translate(x,y)
 marksArc(0,0,r,144,-clock*.028,'#84efff',6)
 for(let j=0;j<4;j++){
   let a=j*PI*.5-.45+clock*.046
   ring(0,0,r*1.017,r*1.017,'#5ce7ff77',a,a+1.26)
   ring(0,0,r*1.034,r*1.034,'#99fffcda',a,a+.26,2)
   const X=cos(a)*r,Y=sin(a)*r
   ring(X,Y,11*s,11*s,'#8cfcffbe')
   shine(X,Y,9*s,'#8fffff')
 }
 g.restore()
 ionBelt(x,y+177*s,385*s,-.045,.133,690,.94,.55)
 ionBelt(x,y+158*s,411*s,-.29,.18,375,.69,-.38)
}
function plasma(t){
 if(modal.open||zen)return
 if(page==='wheel'){
  drawWheel(t)
 }else if(page==='scene'){
  let f=clamp((t-started)/1050)
  ionBelt(cx,cy,u*.557,clock*.067,.993,580,.62+.28*energy,.27)
  if(f<1){
   g.save();g.globalCompositeOperation='lighter'
   for(let j=0;j<(lightMode?205:485);j++){
     const [h,z,k]=motes[j],a=h*TAU+(1-f)*1.6
     const r=u*(.58+.45*z-(.18+.59*z)*(1-(1-f)**3))
     g.globalAlpha=sin(f*PI)*(.3+k*.7)
     const x=cx+r*cos(a),y=cy+r*sin(a)
     dot(x,y,.5+1.3*k,j%3?'#92fffa':angles[season])
   }
   g.restore()
  }
 }
 if(advance.start){
   const x=handX*W,y=handY*H,r=Math.min(90,u*.19),p=advance.progress
   g.save()
   for(let i=0;i<94;i++){
    const [l,k,d]=motes[i],v=(k+clock*.95)%1,a=l*TAU+v*2
    const m=23+r*(1-v)*(1-.44*p)
    g.globalAlpha=sin(v*PI)
    dot(x+m*cos(a),y+m*sin(a),1.15+d*1.4,i%3?'#affff6':'#ffd278')
   }
   g.globalAlpha=1
   ring(x,y,28,28,'#94ffff9a')
   ring(x,y,28,28,'#ffce79',-PI/2,TAU*p-PI/2,3)
   g.restore()
 }
}
