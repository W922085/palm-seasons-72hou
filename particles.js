'use strict'
const art=$('art'), g=art.getContext('2d'),demo=$('demo').getContext('2d')
const {sin,cos,PI,hypot}=Math, rand=i=>{let v=sin(i*433.17+123.15)*12316;return v-Math.floor(v)}
let W,H,u,cx,cy,dpr,clock=0,prev=0,shown=-1,points=[],front=null,energy=0,prevX=.5,prevY=.5,prevOp=1,flowLive=false,icePoints=[],lastIce=0,portrait=false
const imgs=artSheets.map(src=>{
 const im=new Image()
 im.onerror=()=>{
   im.onerror=null
   setTimeout(()=>{im.src=src},1300)
 }
 im.src=src
 return im
})
const palette=['#8ef4ea','#efb573','#ffa7c9','#b7dfff']
function fit(){
 W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio,1.6,Math.sqrt(3400000/(W*H)))
 art.width=W*dpr;art.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0)
 portrait=W<H||W<=700&&H>550;u=Math.min(W*.46,H*.66);cx=W*.51;cy=H*.48
 if(portrait){u=Math.min(W*.8,H*(H>690?.37:.33));cx=W*.5;cy=H*(H>690?.485:.465)}
}
fit();window.addEventListener('resize',fit)
function dot(x,y,r,c,ctx=g){ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=c;ctx.fill()}
function halo(x,y,r,c){const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,c);grad.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,grad)}
function line(x,y,x1,y1,col,w=1,ctx=g){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x1,y1);ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()}
function ring(x,y,rx,ry,col,a=0,b=TAU,w=1){
 g.beginPath();g.ellipse(x,y,rx,ry,0,a,b);g.lineWidth=w;g.strokeStyle=col;g.stroke()
}
// 每个物候从自己的光点标本采样颜色，按亮度生成粒子，按物候运动规律重新聚合。
const cachedArt=new Map()
function specimen(){
 if(cachedArt.has(idx)){
   const saved=cachedArt.get(idx);cachedArt.delete(idx);cachedArt.set(idx,saved)
   front=saved.front;points=saved.points;shown=idx;icePoints=[]
   return true
 }
 const im=imgs[Math.floor(idx/9)]
 // 图片头已下载时尺寸可能可用，但画布仍拿不到像素。
 if(!im.complete||!im.naturalWidth)return false
 const side=im.naturalWidth/3
 front=document.createElement('canvas');front.width=front.height=410
 let c=front.getContext('2d',{willReadFrequently:true})
 c.drawImage(im,side*(idx%3)+3,side*Math.floor(idx%9/3)+3,side-6,side-6,0,0,410,410)
 const pix=c.getImageData(0,0,410,410),data=pix.data
 points=[];icePoints=[];shown=idx
 for(let y=0;y<410;y++)for(let x=0;x<410;x++){
 let b=(y*410+x)*4,r=data[b],v=data[b+1],a=data[b+2],l=Math.max(r,v,a)
 let fade=clamp(Math.min(x,y,409-x,409-y)/11)
 data[b+3]=l<12?0:255*fade
 if(fade>.1&&l>62&&rand(b+idx)<.115){
 let X=x/410-.5,Y=y/410-.5
 points.push({x:X,y:Y,r:rand(b+4),a:rand(b+1)*TAU,h:rand(b+7),pink:r>v*1.12&&r>a*.89&&a>55,color:'rgb('+r+','+v+','+a+')'})
 }
 }
 c.putImageData(pix,0,0)
 cachedArt.set(idx,{front,points});if(cachedArt.size>3)cachedArt.delete(cachedArt.keys().next().value)
 return true
}
const motes=Array.from({length:800},(_,i)=>[rand(i),rand(i+55),rand(i+341)])
function field(){
 const home=page==='home'
 for(let j=0;j<(home?210:420);j++){
 const [x,y,l]=motes[j]
 g.globalAlpha=(.42+.28*sin(clock*(1+l)+j))*l
 g.fillStyle=palette[j%4];let d=(l*l+.3)*1.6
 g.fillRect(x*W+12*sin(clock*l+j),((y-clock*.005*l+2)%1+1)%1*H,d,d)
 }
 g.globalAlpha=1
 if(home){
 let scale=portrait?Math.min(.62*H,1.04*W)/941:Math.min(.93*W,1.75*H)/1672
 let tx=portrait?(.87*W+(1190-.87*1672)*scale):W-482*scale
 let ty=portrait?.02*H+345*scale:.49*H-116*scale
 orbitCrown(tx,ty,scale)
 for(let i=0;i<375;i++){
 let [x,y,z]=motes[i],t=(clock*(.06+.04*z)+y)%1,xx=tx+((x-.5)*640+60*sin(i+t*5))*scale,yy=ty+(175-t*386)*scale
 g.globalAlpha=sin(PI*t)*(.45+.5*sin(i+clock*1.5)**2);dot(xx,yy,(.66+1.57*z)*scale,x<.5?'#ffb1de':'#ffce59')
 }
 g.globalAlpha=1
 }
 let y0=page==='home'?.867:.86
 for(let k=0;k<17;k++){
 g.beginPath()
 for(let j=0;j<=80;j++){
 let x=j/80,y=y0+sin(x*8.2+clock*.46+k*.058)*.029+cos(x*13-clock*.31+k*.11)*.014+k*.002
 if(portrait)y+=.04
 g.lineTo(x*W,y*H)
 }
 g.strokeStyle='rgba(60,207,222,'+(.035+.045*sin(k)**2)+')';g.lineWidth=.74;g.stroke()
 }
}
// 平流速度场，手掌在场中注入动量。光丝沿局部流线运动，松手后自然衰减。
const nx=72,ny=44,N=nx*ny
let vx=new Float32Array(N),vy=new Float32Array(N),vx2=new Float32Array(N),vy2=new Float32Array(N),trails=document.createElement('canvas'),ink=trails.getContext('2d')
trails.width=1100;trails.height=700
const sparks=Array.from({length:1150},()=>({life:0,x:0,y:0}))
let lightMode=false,slowFrames=0
function sample(f,x,y){
 x=clamp(x,0,nx-1.01);y=clamp(y,0,ny-1.01)
 const k=(y|0)*nx+(x|0),a=x%1,b=y%1
 return (f[k]*(1-a)+f[k+1]*a)*(1-b)+(f[k+nx]*(1-a)+f[k+nx+1]*a)*b
}
function fluid(t,dt){
 let active=t-input.active<190&&input.active>0&&!modal.open
 if(!active&&t-input.active>2300){if(flowLive){ink.clearRect(0,0,1100,700);vx.fill(0);vy.fill(0);sparks.forEach(p=>p.life=0);flowLive=false}return}
 if(active)flowLive=true
 let dx=clamp((input.x-prevX)*nx,-5,5),dy=clamp((input.y-prevY)*ny,-4,4)
 let px=input.x*nx,py=input.y*ny
 for(let y=0,k=0;y<ny;y++)for(let x=0;x<nx;x++,k++){
 const X=x-vx[k]*dt*28,Y=y-vy[k]*dt*28
 let a=sample(vx,X,Y)*.955,b=sample(vy,X,Y)*.955
 if(active){
 const rx=x-px,ry=y-py,d=Math.exp(-(rx*rx+ry*ry)/46),v=(input.open-.38)*.085
 a+=d*(dx*.66+rx*v+ry*.031);b+=d*(dy*.66+ry*v-rx*.031)
 }
 vx2[k]=a;vy2[k]=b
 }
 ;[vx,vx2]=[vx2,vx];[vy,vy2]=[vy2,vy]
 ink.globalCompositeOperation='destination-out';ink.fillStyle='rgba(0,0,0,'+clamp(dt*4.9)+')';ink.fillRect(0,0,1100,700)
 ink.globalCompositeOperation='lighter'
 const liveTips=page==='scene'?fiveTips(t):input.tips
 for(let j=0;j<(lightMode?(stream?365:580):sparks.length);j++){
 let p=sparks[j]
 if(p.life<=0){
 if(!active||Math.random()>.088)continue
 let r=Math.random()*2.5,a=Math.random()*TAU,tip=liveTips.length?liveTips[j%liveTips.length]:[input.x,input.y]
 p.x=tip[0]*nx+cos(a)*r;p.y=tip[1]*ny+sin(a)*r;p.life=.22+Math.random()*.9
 }
 let x=p.x,y=p.y
 p.x+=(sample(vx,x,y)+.22*sin(.35*y+clock*2+j*.002))*dt*22
 p.y+=(sample(vy,x,y)+.21*cos(.32*x+clock*2+j*.002))*dt*22
 p.life-=dt
 ink.globalAlpha=.54*clamp(p.life*2);line(x*1100/nx,y*700/ny,p.x*1100/nx,p.y*700/ny,palette[(j+season)%4],j%4===0?1.8:.85,ink)
 }
 ink.globalAlpha=1;g.save();g.globalCompositeOperation='lighter';g.globalAlpha=page==='scene'?.42:page==='lesson'?.23:.48;g.drawImage(trails,0,0,W,H);g.restore()
}
const modes=('ice wake swim ripple glide grow bloom sing swirl glide thunder flash bloom shift rainbow pond flap flap sing burrow vine bloom fall wind wake sing hush shed sing grow wind wake flap fire vapor rain wind dew sing dive fog wind glide glide fall hush burrow water glide tide bloom track fall curl ice icicle tide rainbow spiral snow snow track grow curl shed fountain glide draw sing nest dive freeze').split(' ')
function spark(x,y,r,c){halo(x,y,r*5,c+'66');dot(x,y,r,c)}
function crystal(x,y,r,a){
 for(let k=0;k<6;k++){let t=a+k*PI/3,X=cos(t),Y=sin(t)
 line(x,y,x+X*r,y+Y*r,'#b3edffb8',1.1)
 for(let j of [-1,1])for(let l of [.43,.67])line(x+X*r*l,y+Y*r*l,x+X*r*(l+.21)+j*Y*r*.17,y+Y*r*(l+.21)-j*X*r*.17,'#8cdbffdf')
 }
}
function fallingLeaf(x,y,size,a,pink){
 g.save();g.translate(x,y);g.rotate(a);g.scale(size,size)
 for(let k=pink?0:-2;k<=(pink?0:2);k++){
 g.save();g.rotate(k*.69);g.beginPath();g.moveTo(0,.36);g.bezierCurveTo(-.48,-.04,-.22,-.54,0,-.85+.15*Math.abs(k));g.quadraticCurveTo(.51,-.26,0,.36)
 g.fillStyle=pink?'#ffb4d8':k%2?'#ec6c2f':'#ffb14c';g.fill();g.restore()
 }
 g.restore()
}
function effects(mode,t,o,x,y,w){
 const px=W*input.x,py=H*input.y,ang=input.x*TAU,flow=input.wind
 const tint=angles[season],q=clock
 if(idx!==0&&(mode==='ice'||mode==='freeze'||mode==='icicle')){
 if(t-lastIce>72&&t-input.active<180&&input.active){
 lastIce=t
 for(let a of input.tips.length&&o>.6?input.tips:[[input.x,input.y]])icePoints.push([a[0]*W,a[1]*H,t])
 }
 icePoints=icePoints.filter(p=>t-p[2]<3200).slice(-68)
 for(const [X,Y,T] of icePoints){let f=(t-T)/3200;g.globalAlpha=1-f*f
 if(mode==='icicle')line(X,Y,X+4,Y+w*.18*f,'#8ad5ff',3)
 else crystal(X,Y,w*.082*Math.min(1,f*5),X)
 }
 }
 if(['sing','thunder','hush','ripple','pond','swim','water','tide','fountain','dew'].includes(mode)){
 let soundWave=['sing','thunder','hush'].includes(mode)
 for(let k=0;k<7;k++){
 let f=(q*.38+k/7)%1;g.globalAlpha=(1-f)*.74
 let r=w*(.1+.57*f)*(.6+o*.61)
 if(soundWave)ring(x,y,r,r,tint,ang-.33,ang+.33,1.5)
 else ring(input.active?px:x,input.active?py:y+w*.31,r,r*.22,'#a8e4ff')
 }
 if(mode==='dew')spark(px,py,5,'#aaeaff')
 }
 if(mode==='flash'&&energy>.04){
 g.beginPath();g.moveTo(x,y-w*.16)
 for(let i=1;i<=20;i++)g.lineTo(x+(px-x)*i/20+rand(i+Math.floor(clock*6))*29-15,y-w*.16+(py-y+w*.16)*i/20)
 g.strokeStyle='#deceff';g.lineWidth=1.7;g.stroke()
 }
 if(mode==='rainbow'){
 for(let k=0;k<7;k++){let h=page==='scene'&&watch.p>0&&(!watch.found||t-watch.won<1700)?(idx===57?1-watch.p:watch.p):idx===57?1-input.x:input.x;ring(x,y+w*.18,w*(.58+k*.008),w*(.49+k*.008),'hsla('+k*42+',90%,66%,.62)',PI,PI+h*PI,2)}
 }
 if(mode==='fire'){
 const fireTips=fiveTips(t)
 for(let i=0;i<115;i++){
 let [l,h,z]=motes[i],tip=fireTips[i%5]||[input.x,input.y],a=q*(.4+z)+i*2.4
 let r=(.03+.47*o)*l*w
 g.globalAlpha=.7+.3*sin(q*3+i)
 spark((tip[0]*o+input.x*(1-o))*W+r*cos(a),(tip[1]*o+input.y*(1-o))*H+r*sin(a*1.5),1+2.4*h,'#fff686')
 }
 }
 if(['fall','wind','rain','snow','bloom','shed','vapor','fog'].includes(mode)){
 for(let j=0;j<(mode==='rain'?160:50);j++){
 const [l,h,z]=motes[j+121],f=(h+q*(mode==='rain'?.55:.05+.09*z))%1
 let X=x+w*((l-.5)*1.6+.1*sin(q+l*22+f*6)+flow*f*.48),Y=y+(f-.5)*w*1.44
 g.globalAlpha=sin(f*PI)*(.36+energy*.53)
 if(mode==='rain')line(X,Y,X+8+flow*40,Y+16,'#90dfff',1.2)
 else if(mode==='snow')dot(X,Y,z*3,'#f2fbff')
 else if(mode==='fall'||mode==='bloom')fallingLeaf(X,Y,(.007+.021*z)*w,j+clock*1.4,mode==='bloom')
 else if(mode==='vapor'||mode==='fog')halo(X,2*y-Y,w*.17,'#98d6ff2c')
 else line(X,Y,X+16+flow*70,Y+sin(q+j)*8,tint,1)
 }
 }
 g.globalAlpha=1
}
function scene(t,dt){
 if(idx!==shown&&!specimen()){
   if(page==='scene'&&t-started>500){
     const im=imgs[Math.floor(idx/9)]
     g.save()
     g.font='14px sans-serif';g.textAlign='center';g.fillStyle='#bce8e2'
     g.fillText(im.complete&&t-started>3500?'图像未载入，请刷新重试':'正在载入物候图像…',cx,cy)
     g.restore()
   }
   return
 }
 const mode=modes[idx],m=input,open=clamp(m.open),o=auto&&t-m.active>1700?.67+.32*sin(clock*1.3):open
 const pct=clamp((t-started)/600),ease=1-(1-pct)**3
 let sx=(m.x-.5),sy=m.y-.5,travel=['glide','dive','swim','track','wake','flap'].includes(mode)
 let x=cx+u*((travel?.5:.14)*sx+sin(clock*.83+idx)*.017),y=cy+u*(sy*(travel?.37:.106)+.014*cos(clock+idx))
 let w=u*clamp(m.scale,.8,1.22)*(.76+o*.24)
 const teaching=page==='lesson'
 const bloom=idx===6
 const wake=teaching&&tour.done?easeTour((t-tour.wonAt)/850):0
 if(bloom)w*=.82+.18*Math.max(wake,o)
 let a=m.wind*.1
 switch(mode){
 case 'swirl':case 'curl':case 'spiral':a=teaching?sx*1.45+(tour.done?TAU*wake:0):sx*4+clock*.15;break
 case 'dive':a=sx*1.4;break
 case 'wind':case 'fall':a=sx*.55+sin(clock*1.6)*.045;break
 case 'water':case 'burrow':y+=sy*w*.37;break
 case 'grow':case 'vine':case 'bloom':y+=u*(1-o)*.11;break
 case 'draw':case 'nest':w*=.86+.15*sin(o*PI);break
 }
 if(page==='lesson'&&idx===7){x+=sx*u*.19;y+=sy*u*.12}
 const scatter=clamp(energy*.37+(1-o)*.49+1-ease)
 const tint=angles[season]
 halo(cx,cy,u*.81,tint+'15')
 drawDial(t)
 g.save();g.globalCompositeOperation='lighter'
 g.globalAlpha=clamp(ease*(1-.81*scatter))
 if(bloom)g.globalAlpha*=.22+.78*Math.max(o,wake)
 g.translate(x,y);g.rotate(a)
 if(mode==='shift'||mode==='rainbow'){
 const part=idx===57?1-m.x:m.x
 g.globalAlpha*=.38+.62*part
 }
 if(lightMode&&stream)g.globalAlpha=Math.min(1,g.globalAlpha*1.2)
 g.drawImage(front,-w*.5,-w*.5,w,w);g.restore()
 // 光点分别有自己的相位、半径与惯性，手掌速度驱动解体与重聚。
 const C=cos(a),S=sin(a)
 let force=clamp(1-(t-m.active)/1200)
 g.save();g.globalCompositeOperation='lighter';g.globalAlpha=bloom?.115+.19*Math.max(wake,o):.35+scatter*.61
 for(let k=0;k<points.length;k+=lightMode?(stream?4:2):1){
 let p=points[k],v=clock*(.33+p.h)+p.a,dx=p.x,dy=p.y
 if(bloom){
   const growth=Math.max(wake,o)
   const pink=p.pink
   if(pink){
     const centerX=p.x<-.06?-.21:p.y<0?.12:.22
     const centerY=p.y<-.02?-.19:.21
     dx+=(centerX-dx)*.5*(1-growth);dy+=(centerY-dy)*.5*(1-growth)
   }
 }
 const drift=scatter*(.07+.32*p.r)*(.4+sin(v)*.4)+.0028
 dx+=drift*cos(v);dy+=drift*sin(v)
 let X=x+w*(dx*C-dy*S),Y=y+w*(dx*S+dy*C)
 if(force){
 const fx=(X-m.x*W)/u,fy=(Y-m.y*H)/u,d=force*clamp(1-(fx*fx+fy*fy)*12)
 X+=u*d*(fx*.48-fy*.26+m.wind*.13);Y+=u*d*(fy*.48+fx*.26)
 }
 if(page==='scene'&&watch.p&&(!watch.won||t-watch.won<2100)){
   const a=watch.p*(watch.won?clamp(1-(t-watch.won-750)/1350):1)
   if(idx===58)Y+=Math.sign(p.y)*w*.13*a
   if(idx===8||idx===13||idx===49||idx===56)X+=Math.sign(p.x)*w*.086*a
   if(idx===41)Y+=w*a*.26*Math.max(0,-p.y)
   if(idx===47)Y+=w*a*.18
   if(idx===63||idx===53||idx===67||idx===44||idx===46){
     const r=1-a*p.r*.73
     X=x+(X-x)*r;Y=y+(Y-y)*r
   }
 }
 if(mode==='swim'||mode==='pond')Y+=sin(clock*4+p.x*16)*w*.015
 if(mode==='flap')Y+=Math.abs(p.x)*sin(clock*5)*w*.089
 if(mode==='track'||mode==='fountain')Y-=p.r*energy*w*.3
 if(mode==='freeze'||mode==='ice')X+=u*.13*energy*cos(Math.floor(p.a*6)*PI/3)
 if(mode==='vine'||mode==='grow')Y+=u*(1-o)*p.r*.15
 let r=bloom?.55+p.r*1.05:.65+p.r*1.5+scatter*.57
 g.fillStyle=p.color;g.fillRect(X,Y,r,r)
 }
 g.restore()
 effects(mode,t,o,x,y,w);seasonDetail(t,x,y,w,o)
 if(page==='scene'){signature(t,x,y,w);drawObservation(t,x,y,w)}
}
function guide(){
 const c=demo;c.clearRect(0,0,148,152);c.lineCap='round'
 if(tracked){
 const xs=tracked.map(p=>p.x),ys=tracked.map(p=>p.y),mx=(Math.max(...xs)+Math.min(...xs))/2,my=(Math.max(...ys)+Math.min(...ys))/2
 const scale=122/Math.max(.02,Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys))
 const pt=tracked.map(p=>[74+(mx-p.x)*scale,76+(p.y-my)*scale])
 for(let f of [[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[17,0]]){
 for(let j=1;j<f.length;j++)line(...pt[f[j-1]],...pt[f[j]],'#75d7cf',3,c)
 }
 pt.forEach((p,i)=>dot(...p,i%4?2.6:5,i%4?'#c2fff9':'#ffda8c',c))
 }else{
 c.save();let o=.55+.44*sin(clock*2.1)
 if(page==='scene'){
 const m=rec.move,f=(clock*.58)%1
 if(m==='升'||m==='降')c.translate(0,(m==='升'?1:-1)*(f-.5)*-42)
 if(m==='右'||m==='横')c.translate(38*(m==='右'?f-.5:sin(clock*2)*.5),0)
 if(m==='静')o=.8
 if(m==='合'||m==='开')o=.14+.85*(m==='开'?f:1-f)
 }
 c.save();c.translate(74,116);c.rotate(opening.has(idx)||rec.move==='静'?.05:sin(clock*2)*.25);c.translate(-74,-116)
 c.beginPath();c.moveTo(50,142);c.bezierCurveTo(49,110,23,102,17,79);c.quadraticCurveTo(20,65,41,88)
 for(let i=0;i<4;i++){let x=41+i*20,y=69-[36,51,44,28][i]*o;c.lineTo(x,72);c.lineTo(x,y);c.quadraticCurveTo(x+8,y-18,x+16,y);c.lineTo(x+16,72)}
 c.quadraticCurveTo(121,104,101,123);c.lineTo(101,142);c.lineWidth=4;c.strokeStyle='#94efe4';c.stroke()
 for(let i=0;i<4;i++)dot(49+i*20,60-[36,51,44,28][i]*o,4,'#f6c774',c)
 c.restore();c.restore()
 }
}
function render(t){
 requestAnimationFrame(render)
 if(document.hidden||t-prev<(modal.open?65:15))return
 slowFrames=clamp(slowFrames+(t-prev>44?1:-.4),0,24)
 if(slowFrames>=20)lightMode=true
 if(!slowFrames)lightMode=false
 const dt=Math.min(.047,(t-prev)/1000);prev=t;clock+=dt
 if(t-input.active>80){input.wind*=Math.exp(-dt*4);input.v*=Math.exp(-dt*6)}
 energy=Math.max(energy*Math.exp(-dt*2),input.v,Math.abs(input.open-prevOp))
 g.clearRect(0,0,W,H);field();weatherLayer(t)
 if(page==='lesson')renderLesson(t,dt)
 if(page==='scene'){advanceObservation(t);scene(t,dt)}
 if(page!=='wheel')fluid(t,dt)
 plasma(t)
 if(page==='scene'){traceFingers(t,dt);afterglow(t)}
 if(page==='scene'&&!zen){drawStars(t);bloomTrio(t)}
 if(!$('guide').hidden)guide()
 prevX=input.x;prevY=input.y;prevOp=input.open
}
