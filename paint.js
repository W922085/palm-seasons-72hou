'use strict'
const art=$('art'),ctx=art.getContext('2d'),demo=$('demo').getContext('2d')
let W,H,dpr,u,cy,cx,clock=0,last=0,dt=.016,shown=-1,sprays=[],boughs=[],flowers=[],puffs=[],activity=0,lastRipple=0
const {sin,cos,PI}=Math,rand=i=>{const n=sin(i*733.17+293.3)*16437;return n-Math.floor(n)}
function fit(){
 W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio,1.6)
 art.width=W*dpr;art.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)
 u=Math.min(W*.5,H*.75);cx=W*.51;cy=H*.5
 if(W<=700||H>W){u=Math.min(W*.95,H*.46);cx=W*.5;cy=H*.51}
}
fit();window.addEventListener('resize',fit)
function oval(x,y,rx,ry,col,a=0,c=ctx){
 c.beginPath();c.ellipse(x,y,Math.abs(rx),Math.abs(ry),a,0,TAU);c.fillStyle=col;c.fill()
}
function line(x,y,a,b,col,w=1,c=ctx){
 c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
function halo(x,y,r,c){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');oval(x,y,r,r,g)
}
function local(x,y,angle,scale,fn){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);fn();ctx.restore()
}
function leaf(x,y,a,size,c,maple=false){
 local(x,y,a,size,()=>{
 for(let j=maple?-2:0;j<=(maple?2:0);j++){
 const rot=j*.65;ctx.rotate(rot)
 const len=1-Math.abs(j)*.2
 ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-.32,-.35,-.12,-.65,0,-len);ctx.quadraticCurveTo(.32,-.4,0,0)
 ctx.fillStyle=c;ctx.fill();line(0,0,0,-len*.86,'#ffdf9780',.021);ctx.rotate(-rot)
 }
 line(0,0,0,.25,'#6b542f',.03)
 })
}
function petal(x,y,a,size){
 local(x,y,a,size,()=>{
 ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-.88,-.36,-.38,-1.33,.02,-.91);ctx.bezierCurveTo(.6,-1.32,.69,-.45,0,0)
 ctx.fillStyle='#ed8394cd';ctx.fill();oval(.14,-.6,.15,.31,'#ffdbd9b0',.4)
 })
}
function bloom(x,y,a,size,o,gold=false){
 local(x,y,a,size,()=>{
 const white=idx===12,mid=gold?'#b04c18':white?'#c58aa6':'#b6234a'
 if(o<.35){
 oval(0,-.32,.22,.4,mid)
 oval(.08,-.41,.14,.27,gold?'#fdb53a':'#f7888a')
 oval(-.13,-.11,.10,.26,'#566533',-.5)
 }
 if(o<.04)return
 const n=gold?32:5
 for(let k=0;k<n;k++){
 ctx.save();ctx.rotate(k*TAU/(gold?13:n)+(.14*rand(k)))
 ctx.scale((gold?.18:.64)*(.2+.8*o),(.15+.85*o)*(.86+.21*rand(k+1))*(gold?1.15-k/49:1))
 const grad=ctx.createLinearGradient(0,0,.22,-1.15)
 grad.addColorStop(0,mid);grad.addColorStop(.46,gold?'#ef9914':white?'#ecdae8':'#fc93a3');grad.addColorStop(.94,gold?'#ffda55':white?'#fffefe':'#ffe0db')
 ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-.72,-.16,-1.24,-1.27,-.08,-1.08);ctx.bezierCurveTo(.93,-1.3,.85,-.31,0,0)
 ctx.fillStyle=grad;ctx.fill();ctx.strokeStyle=gold?'#af601f6a':'#da6e816e';ctx.lineWidth=.012;ctx.stroke()
 if(!gold)for(let z=-2;z<=2;z++)line(0,-.1,z*.21,-.8,'#d7425a32',.012)
 ctx.restore()
 }
 oval(0,0,.22*o,.22*o,mid)
 for(let j=0;j<15;j++){
 let t=j*2.4,l=(.17+.28*rand(j))*o
 line(0,0,l*cos(t),l*sin(t),'#713625',.015)
 oval(l*cos(t),l*sin(t),.034,.037,'#ffcc52')
 }
 })
}
// 按分叉深度生成枝条，花与叶固定在枝条的局部坐标系中。
function tree(x,y,a,len,w,depth,seed){
 const x2=x+cos(a)*len,y2=y+sin(a)*len
 boughs.push([x,y,(x+x2)/2+(rand(seed)-.5)*len*.35,(y+y2)/2,x2,y2,w])
 if(depth<3)flowers.push([x2,y2,rand(seed+5),depth,rand(seed+11)])
 if(depth===0)return
 tree(x2,y2,a+(rand(seed+9)-.5)*.83,len*.8,w*.69,depth-1,seed*2+1)
 if(depth<5||depth===6)tree(x2,y2,a+(depth%2?1:-1)*(.45+rand(seed+3)*.82),len*.64,w*.57,depth-1,seed*2+2)
}
function resetArt(){
 shown=idx;sprays=[];puffs=[];flowers=[];boughs=[];activity=0
 tree(-.34,.35,-.82,.206,.025,6,rec.type==='maple'?3:7)
 const [,,,,x,y]=boughs[0]
 tree(x,y,-1.53,.17,.012,5,6)
 tree(x,y,-.29,.22,.014,4,12)
}
function branch(maple){
 local(cx,cy,Math.sin(clock)*.016+input.wind*.085,u*input.scale,()=>{
 for(const [x,y,a,b,x2,y2,w] of boughs){
 ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(a,b,x2,y2)
 ctx.strokeStyle=maple?'#543522eb':'#44312bed';ctx.lineWidth=w;ctx.stroke()
 ctx.strokeStyle='#d6a16a80';ctx.lineWidth=w*.19;ctx.stroke()
 }
 flowers.forEach(([x,y,z,d,f],i)=>{
 if(maple){
 if(z<.25+.8*input.open-activity*.55)leaf(x,y,3+sin(i+clock*.7)*.32+z*3,.04+f*.05,z>.5?'#b43b19':'#e88029',true)
 }else{
 if(z>.4)leaf(x,y,f*4,.04+z*.045,'#738541cd')
 bloom(x,y,f*TAU,(.022+f*.033)*(1+d*.14),clamp(input.open*1.4-z*.43))
 }
 })
 })
}
function falling(s,hero=false){
 const n=hero?26:50
 for(let i=0;i<n;i++){
 const a=i*17+idx,b=rand(a+4),t=(rand(a)+clock*(.024+.055*b))%1
 const x=hero?(rand(a+1)*.72+.32-.27*t)*W+sin(a+clock*.5)*45:cx+u*((rand(a+2)-.5)+.2*sin(clock+a)+t*input.wind*.8)
 const y=hero?H*t:cy+(t-.51)*u
 const rot=clock*(b+1)+a,size=(hero?W/1400:u/400)*(5+b*10)
 ctx.globalAlpha=(.36+.61*b)*sin(PI*t)
 if(s===0)petal(x,y,rot,Math.max(size,5))
 if(s===1){halo(x,y,size,'#ffdf6baa');oval(x,y,2,2,'#ffe59e')}
 if(s===2)leaf(x,y,rot,size,b>.5?'#af391b':'#ec8626',true)
 if(s===3)oval(x,y,size*.25,size*.25,'#fff')
 }
 ctx.globalAlpha=1
}
function gust(maple){
 activity=clamp(activity+dt*(input.v*2-.15))
 if(input.v>.12&&puffs.length<75){
 for(let j=0;j<2;j++){
 const f=flowers[Math.floor(Math.random()*flowers.length)]
 puffs.push({x:cx+u*f[0],y:cy+u*f[1],a:Math.random()*TAU,v:input.wind,t:0})
 }
 }
 puffs=puffs.filter(p=>p.t<3)
 puffs.forEach(p=>{
 p.t+=dt;p.x+=(p.v*.5+sin(p.a+p.t*3)*.09+input.wind*.23)*u*dt;p.y+=dt*u*(.17+sin(p.t*5)*.035);p.a+=dt*2
 ctx.globalAlpha=clamp(3-p.t)
 if(maple)leaf(p.x,p.y,p.a,u*.04,'#ce5320',true);else petal(p.x,p.y,p.a,u*.032)
 });ctx.globalAlpha=1
}
function meadow(type){
 const wheat=type==='wheat',bud=type==='sprout',chrys=type==='chrys'
 for(let i=0;i<65;i++){
 let x=cx+(rand(i)-.5)*u,y=cy+u*(.28+rand(i+89)*.12),l=u*(.15+rand(i+7)*.48)*(bud?.15+input.open:1)
 let dx=(.12*sin(clock*1.5+i*.3)+.52*input.wind+rand(i+5)*.36-.18)*l
 const c=wheat?(i%2?'#be802d':'#e4b144'):i%2?'#487269':'#829347'
 ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x-.16*dx,y-l*.6,x+dx,y-l)
 ctx.strokeStyle=c;ctx.lineWidth=wheat?1.7:.7+rand(i)*2;ctx.stroke()
 leaf(x+dx*.12,y-l*.35,i%2?.93:-.78,l*.37,c)
 if(wheat)for(let j=0;j<9;j++)oval(x+dx+(j%2?3:-3)+j*dx*.014,y-l-j*l*.016,u*.007,u*.018,c,j%2?.56:-.56)
 if(bud)leaf(x+dx,y-l,.35+sin(i),u*(.025+.06*input.open),c)
 if(type==='dew'){oval(x+dx,y-l,5,7,'#418eacbd');oval(x+dx-2,y-l-2,2,2,'white')}
 if(chrys&&i%6===0)bloom(x+dx,y-l,i,u*.07,input.open,true)
 }
 if(type==='bug'){
 for(let i=0;i<8;i++){
 let x=cx+u*(rand(i)-.5)*.75,y=cy+u*(rand(i+4)-.55)*.6
 let d=Math.hypot(x-input.x*W,y-input.y*H)
 local(x,y,.3+sin(i+clock)*.22,clamp(1.45-d/u,.6,1.5),()=>{
 oval(0,0,4,12,'#24382c')
 for(let j of [-1,1]){oval(j*6,1,5,13,'#345c4e95',-j*(.38+sin(clock*26)*.1));line(j*2,-8,j*9,-16,'#344629')}
 })
 }
 }
}
function flock(type){
 let n=type==='song'?3:type==='swallow'?7:11
 let x=input.active?input.x*W:cx+sin(clock*.35)*u*.22,y=input.active?input.y*H:cy
 for(let j=n-1;j>=0;j--){
 let a=j*2.4,t=clock*(4+rand(j)*2)+j
 let X=x-(j%2?-1:1)*j*u*.045,Y=y+j*u*.023+sin(t*.48)*u*.045
 if(type==='song'){X=x+cos(a)*u*.18;Y=y+sin(a)*u*.14}
 local(X,Y,.12*sin(a+clock),(.8-j*.034)*u/380*input.scale,()=>{
 const c=type==='song'?'#b88517':'#172f36'
 for(let k of [-1,1]){
 let f=sin(t)*18-10
 ctx.beginPath();ctx.moveTo(-3,0);ctx.quadraticCurveTo(k*19,f,k*37,f-10)
 ctx.quadraticCurveTo(k*16,f+10,1,6);ctx.fillStyle=c;ctx.fill()
 line(0,3,k*5,type==='swallow'?22:12,c,2)
 }
 oval(0,0,4,9,c);oval(0,-8,3.4,3.4,'#23362e')
 })
 }
}
function fireflies(){
 for(let i=0;i<155;i++){
 const z=rand(i+6),a=clock*(.4+z)+i*2.4
 let p=input.tips[i%5]||[input.x+cos(i%5*1.26)*input.open*.11,input.y+sin(i%5*1.26)*input.open*.12]
 let r=(.035+.35*input.open)*rand(i)*u*input.scale
 let x=(p[0]*input.open+input.x*(1-input.open))*W+r*cos(a),y=(p[1]*input.open+input.y*(1-input.open))*H+r*sin(a*1.4)
 if(i%6===0){x=rand(i)*W+cos(a)*30;y=rand(i+1)*H+sin(a)*40}
 ctx.globalAlpha=.68+.32*sin(a*4)
 halo(x,y,11+z*19,'#f4dc528c');oval(x,y,1+z*2,1.5+z*2,'#fff7a4')
 }
 ctx.globalAlpha=1
}
function water(type){
 const y=type==='low'?input.y*H:cy+.08*u
 const g=ctx.createLinearGradient(0,y-60,0,H);g.addColorStop(0,'#527e8400');g.addColorStop(1,'#24687b99')
 ctx.fillStyle=g;ctx.fillRect(0,y-60,W,H-y+60)
 for(let i=0;i<60;i++){
 let a=i*5,X=cx+u*(rand(a)-.5)*1.65+sin(clock+a)*28,Y=y+u*(rand(a+2)-.25)*.66
 line(X,Y,X+u*rand(i)*.24,Y,'#fff7daaa',rand(i)*2)
 if(type==='pond'&&i<38){
 let dx=X-W*input.x,dy=Y-H*input.y,m=Math.max(1,Math.hypot(dx,dy))
 local(X+dx/m*Math.max(0,90-m),Y+dy/m*Math.max(0,90-m),sin(i)*.2,u/570,()=>{
 oval(0,0,6+rand(i)*25,6+rand(i)*11,i%2?'#518766ca':'#759844cf')
 line(0,0,13,3,'#f9ddaf')
 })
 }
 }
 if(type==='fish'||type==='spring'){
 for(let i=0;i<8;i++){
 let a=clock*.45+i*4.25,x=(input.active?W*input.x:cx)+u*.32*cos(a),Y=(input.active?H*input.y:cy)+sin(a*1.8)*u*.18
 local(x,Y,Math.atan2(cos(a*1.8),-sin(a)),u/460,()=>{
 const c=i%3?'#2a504c9e':'#c45834bd'
 oval(0,0,23,7,c)
 for(let k of [-1,1])oval(-27,k*4+sin(clock*7+i)*3,11,3,c,k*-.55)
 oval(14,-2,1.5,1.5,'#fff')
 })
 }
 }
 for(let j=0;j<5;j++){
 const f=(clock*.5+j*.2)%1,r=f*u*.32
 ctx.beginPath();ctx.ellipse(input.x*W,input.y*H,r,r*.3,0,0,TAU)
 ctx.strokeStyle='rgba(255,255,247,'+(1-f)+')';ctx.lineWidth=2;ctx.stroke()
 }
}
function crystal(x,y,r,t){
 local(x,y,t,r,()=>{
 for(let k=0;k<6;k++){
 ctx.rotate(PI/3);line(0,0,0,-1,'#58859499',.046);line(0,0,0,-1,'#f6ffff',.025)
 for(let j=0;j<4;j++)for(let l of [-1,1])line(0,-.23-j*.17,l*(.26-j*.04),-.46-j*.15,'#f5ffffe6',.026)
 }
 })
}
function ice(type){
 water(type)
 for(let i=0;i<24;i++){
 let size=u*(.035+rand(i+2)*.075)*(type==='thaw'?1-input.open:1)
 crystal(cx+u*(rand(i)-.5),cy+u*(rand(i+5)-.5)*.72,size,i+clock*.025)
 }
 if(now()-input.active<220&&now()-lastRipple>65){
 lastRipple=now();let p=[input.x*W,input.y*H,now(),Math.random()]
 if(type!=='thaw')sprays.push(p)
 if(input.tips.length&&input.open>.6)for(const [x,y] of input.tips)sprays.push([x*W,y*H,now(),Math.random()])
 }
 sprays=sprays.filter(p=>now()-p[2]<5400).slice(-110)
 for(const [x,y,t,z] of sprays){
 const age=(now()-t)/1000;ctx.globalAlpha=clamp(5.4-age)
 crystal(x,y,u*(.045+.072*z)*clamp(age*1.8),z*5)
 }
 ctx.globalAlpha=1
}
function weather(type){
 const snow=type==='snow'
 for(let i=0;i<40+input.open*160;i++){
 let x=(rand(i)*W+sin(clock+i)*14+input.wind*H*rand(i))%W,y=(rand(i+2)*H+clock*H*(snow?.12:.82))%H
 if(snow)oval(x,y,rand(i)*4,rand(i)*4,'#ffffffcc')
 else line(x,y,x+input.wind*16,y+12+rand(i)*18,'#456a7582',1.4)
 }
 if(type==='storm'&&input.v>.2){
 ctx.beginPath();ctx.moveTo(input.x*W-28,0)
 for(let i=1;i<12;i++)ctx.lineTo(input.x*W+sin(i*18+Math.floor(clock*8))*20,i*input.y*H/11)
 ctx.strokeStyle='#fffdea';ctx.lineWidth=3;ctx.stroke()
 }
}
function drawDemo(){
 const c=demo;c.clearRect(0,0,148,152);c.strokeStyle='#29564b';c.lineWidth=4;c.lineCap='round'
 const pin=page==='wheel'||lesson===3&&page==='lesson'
 let o=.56+.41*sin(clock*2.4)
 if(tracked){
 let l=tracked.map(p=>p.x),m=tracked.map(p=>p.y),a=Math.min(...l),b=Math.min(...m),d=Math.max(.01,Math.max(...l)-a,Math.max(...m)-b)
 const points=tracked.map(p=>[74+((a+Math.max(...l))/2-p.x)*124/d,76+(p.y-(b+Math.max(...m))/2)*124/d])
 for(const finger of [[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[17,0]]){
 c.beginPath();finger.forEach(j=>c.lineTo(...points[j]));c.stroke()
 }
 for(let j of [4,8,12,16,20])oval(...points[j],5,5,'#c68a40',0,c)
 }else{
 c.save();c.translate(74,102)
 if(/挥|移动/.test($('motion').textContent))c.rotate(sin(clock*2.7)*.26)
 c.translate(-74,-102)
 c.beginPath();c.moveTo(51,139);c.bezierCurveTo(51,119,23,102,17,79);c.quadraticCurveTo(20,65,41,88)
 for(let i=0;i<4;i++){
 const x=41+i*20,y=69-[38,53,45,29][i]*o
 c.lineTo(x,72);c.lineTo(x,y);c.quadraticCurveTo(x+8,y-18,x+16,y);c.lineTo(x+16,72)
 }
 c.quadraticCurveTo(121,104,101,123);c.lineTo(101,139);c.stroke()
 if(pin){c.beginPath();c.arc(36,65,10+o*13,0,TAU);c.strokeStyle='#ab5930';c.stroke()}
 else for(let i=0;i<4;i++)oval(49+i*20,59-[38,53,45,29][i]*o,4,4,'#c99445',0,c)
 c.restore()
 }
}
function draw(t){
 requestAnimationFrame(draw)
 if(t-last<15||document.hidden)return
 dt=Math.min(.05,(t-last)/1000);last=t;clock+=dt
 if(shown!==idx)resetArt()
 ctx.clearRect(0,0,W,H);ctx.lineCap='round'
 if(t-input.active>70){input.wind*=Math.exp(-dt*4);input.v*=Math.exp(-dt*6)}
 if(page==='home'||page==='wheel'){
 falling(season,true)
 }else{
 const type=rec.type
 if(auto&&t-input.active>1700){input.x=.5+.25*sin(clock);input.y=.5+.16*cos(clock*1.1);input.open=.58+.42*sin(clock*1.3);input.wind=.6*cos(clock*1.8)}
 ctx.save()
 if(type!=='firefly')halo(cx,cy,u*.65,'#fff9eadd')
 if(page==='lesson'&&lesson===0)input.open=.11
 if(type==='peach'||type==='maple'||type==='leaf'){const maple=type!=='peach';branch(maple);gust(maple);if(maple)falling(2)}
 else if(['grass','wheat','sprout','bug','dew','chrys'].includes(type))meadow(type)
 else if(type==='firefly')fireflies()
 else if(['flock','song','swallow'].includes(type))flock(type)
 else if(['rain','snow','storm'].includes(type))weather(type)
 else if(['thaw','frost','ice'].includes(type))ice(type)
 else if(type==='rainbow'){
 for(let k=0;k<7;k++){
 ctx.beginPath();ctx.arc(cx,cy+.19*u,u*(.37-k*.013),PI,PI+PI*(input.active?idx===57?1-input.x:input.x:.94))
 ctx.strokeStyle='hsla('+k*45+',73%,57%,.58)';ctx.lineWidth=u*.016;ctx.stroke()
 }
 }else water(type)
 ctx.restore()
 input.trail.forEach(([x,y,z])=>{const v=clamp(1-(t-z)/610);if(v)oval(x*W,y*H,3*v,3*v,'#cb9b4f90')})
 }
 if(!$('guide').hidden)drawDemo()
}
requestAnimationFrame(draw)
