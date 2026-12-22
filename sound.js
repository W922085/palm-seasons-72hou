'use strict'
// 从有色噪声、共振和短促的变调声合成四季声景，不请求麦克风。
const nature={
 ctx:null,on:false,timer:null,s:-1,
 titles:['春 · 溪流与鸟鸣','夏 · 阵雨与蝉鸣','秋 · 风叶与虫吟','冬 · 风雪与冰响'],
 init(){
  const c=this.ctx=new (window.AudioContext||window.webkitAudioContext)()
  const master=this.master=c.createGain()
  master.gain.value=0
  const limiter=c.createDynamicsCompressor()
  limiter.threshold.value=-14;master.connect(limiter);limiter.connect(c.destination)
  const noise=this.noise=c.createBuffer(2,c.sampleRate*5,c.sampleRate)
  for(let k=0;k<2;k++){
   const d=noise.getChannelData(k)
   for(let j=0;j<d.length;j++)d[j]=Math.random()*2-1
  }
  this.beds=[[820,3700],[410,5700],[300,2400],[160,950]].map(([lo,hi],i)=>{
   const bus=c.createGain();bus.gain.value=0;bus.connect(master)
   for(let j=0;j<2;j++){
    const src=c.createBufferSource(),f=c.createBiquadFilter(),amp=c.createGain()
    src.buffer=noise;src.loop=true;src.playbackRate.value=.76+i*.082+j*.14
    f.type='bandpass';f.frequency.value=j?hi:lo;f.Q.value=j?1.7:1.2
    const depth=c.createGain(),wave=c.createOscillator()
    amp.gain.value=j?[.044,.096,.045,.028][i]:[.18,.14,.22,.37][i]
    wave.frequency.value=.061+.09*Math.random()
    depth.gain.value=amp.gain.value*(i<2?.22:.65)
    wave.connect(depth);depth.connect(amp.gain);wave.start()
    src.connect(f);f.connect(amp);amp.connect(bus);src.start(0,Math.random()*4)
   }
   return bus
  })
 },
 event(a,b,delay,len,vol,q=0,pan=0){
   if(!this.on||!this.ctx||document.hidden||page==='lesson')return
   const c=this.ctx,t=c.currentTime+delay,amp=c.createGain()
   const node=q?c.createBufferSource():c.createOscillator()
   let tone=node
   if(q){
    node.buffer=this.noise;tone=c.createBiquadFilter()
    tone.type='bandpass';tone.Q.value=q;node.connect(tone)
   }
   tone.frequency.setValueAtTime(a,t);tone.frequency.exponentialRampToValueAtTime(b,t+len*.82)
   amp.gain.setValueAtTime(.00001,t);amp.gain.exponentialRampToValueAtTime(vol,t+Math.min(.09,len*.18))
   amp.gain.exponentialRampToValueAtTime(.00001,t+len)
   tone.connect(amp)
   if(c.createStereoPanner){let spatial=c.createStereoPanner();spatial.pan.value=pan;amp.connect(spatial);spatial.connect(this.master)}
   else amp.connect(this.master)
   node.start(t);node.stop(t+len+.01)
 },
 call(i){
  const s=this.s,k=Math.random(),pan=k*1.6-.8
  if(s===0||[7,25,68].includes(i)){
    for(let n=0;n<3;n++)this.event(1630+450*k+n*230,n===1?3100:1160,.19*n,.21,.037,0,pan)
    for(let n=0;n<6;n++)this.event(540+Math.random()*420,1450,n*.36,.14,.015,0,-pan)
  }else if(s===1||i===38){
    for(let j=0;j<34;j++)this.event(4200+100*sin(j),4900,j*.043,.088,.13*sin(PI*(j+1)/36),19,pan)
  }else if(s===2){
    this.event(2900,680,0,1.8,.27,4,pan)
    for(let n=0;n<8;n++)this.event(3190,3680,n*.071+(n>3?.23:0),.069,.019,0,-pan)
  }else{
    this.event(320,590,0,2.8,.46,9,pan)
    this.event(1200,240,.97,.21,.22,3,-pan)
    this.event(1250,1160,1,.64,.025,0,-pan)
  }
 },
 sync(force=false){
  const button=$('sound'),s=season
  button.classList.toggle('on',this.on)
  button.setAttribute('aria-pressed',String(this.on))
  button.title=(this.on?'关闭':'开启')+'环境音 · '+this.titles[s]
  button.setAttribute('aria-label',button.title)
  if(!this.ctx)return
  const t=this.ctx.currentTime,enabled=this.on&&!document.hidden&&page!=='lesson'
  this.master.gain.setTargetAtTime(enabled?(modal.open?.19:.52):0,t,.08)
  if(this.s===s&&!force&&enabled&&this.timer)return
  this.s=s;clearTimeout(this.timer);this.timer=null
  this.beds.forEach((n,i)=>n.gain.setTargetAtTime(i===s?1:0,t,.45))
  if(!enabled)return
  const loop=()=>{
   if(!this.on||document.hidden||page==='lesson')return
   if(!modal.open)this.call(-1)
   this.timer=setTimeout(loop,4100+Math.random()*3700)
  }
  this.timer=setTimeout(loop,360)
 },
 found(){
  if(!this.on)return
  const pan=input.x*1.6-.8
  if([10,11,35,45].includes(idx)){
    this.event(190,48,idx===11?.46:0,2.7,.87,1,pan)
    this.event(91,53,.66,2,.6,1,-pan)
  }else if([7,25,28,31,38,68].includes(idx))this.call(idx)
  else if([0,2,3,15,37,47,65].includes(idx)){
   for(let j=0;j<5;j++)this.event(450+130*j,1100+190*j,.087*j,.19,.067,0,pan)
  }else this.event(2000,290,0,1.18,.31,3,pan)
  const notes=[523,659,784,1046],n=idx%3
  for(let j=0;j<(termLit(Math.floor(idx/3))?4:1);j++)this.event(notes[(n+j)%4],notes[(n+j)%4],.08+j*.19,1.15,.046,0,pan)
 }
}
$('sound').onclick=async()=>{
 try{
  if(!nature.ctx)nature.init()
  if(!nature.on)await nature.ctx.resume()
  nature.on=!nature.on;nature.sync(true)
  toast(nature.on?nature.titles[season]:'环境音已关闭')
 }catch{nature.on=false;toast('声音暂不可用，可继续观候')}
}
document.addEventListener('visibilitychange',()=>{
 if(!nature.ctx)return
 nature.sync(true)
 if(document.hidden)nature.ctx.suspend().catch(()=>{})
 else if(nature.on)nature.ctx.resume().catch(()=>{})
})
modal.addEventListener('close',()=>nature.sync())

