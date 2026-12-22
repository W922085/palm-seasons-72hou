'use strict'
let tracker,frameId,session=0,previousVideoTime=-1,lastDetect=0,lastSeen=0,pinch=false,hover=null,hoverAt=0,triggered=false
const camera=$('camera'),pointer=$('pointer')
const dist=(a,b)=>Math.hypot((a.x-b.x)*(camera.videoWidth/camera.videoHeight||1.33),a.y-b.y)
let lastFrame=0,holdWheel=0,handX=.5,handY=.5,holdCount=0,measured=0,fps=0
function cameraPrompt(){
 if(loading)return
 show('开启手势体验',(navigator.userAgent.includes('MicroMessenger')?'<small>微信中若未出现权限提示，可从右上角菜单选择在浏览器中打开，或直接用触屏体验。</small>':'')+'<p>允许使用摄像头，举起一只手，让手腕和指尖都出现在镜头里。'+(page==='home'&&!learned()?'我们会带你用手掌唤醒惊蛰三候。':page==='wheel'||page==='home'?'张开手掌，从中央向右挥动前进一候，向左挥动退回一候。回到中央后可再挥。比 V 保持 0.7 秒进入观候。':'移动手掌拨动光流，比 V 保持 0.7 秒前进。')+'</p><small>仅在本机识别，不录制、不上传。点击手掌图标可关闭摄像头。</small><div class="row"><button class="primary" data-act="enable">允许并开启</button><button class="outline" data-act="fallback">使用触屏或鼠标</button></div>')
}
async function loadTracker(){
 const {FilesetResolver,HandLandmarker}=await import('./assets/vision_bundle.js')
 const files=await FilesetResolver.forVisionTasks(new URL('assets',location.href).href)
 const response=await fetch(new URL('assets/hand.task',location.href))
 if(!response.ok)throw Error('model')
 const modelAssetBuffer=new Uint8Array(await response.arrayBuffer())
 return HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetBuffer},runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.4,minHandPresenceConfidence:.4,minTrackingConfidence:.42})
}
function issue(reason){
 stopCamera()
 show('手势感应未启动','<p>'+reason+'</p><small>仍可用手指或鼠标完整体验。在微信中无法授权时，可从右上角菜单选择在浏览器中打开。</small><div class="row"><button class="primary" data-act="cam">重新连接</button><button class="outline" data-act="fallback">使用触屏或鼠标</button></div>')
}
async function enableCamera(){
 if(loading)return
 let id=++session,stage=0
 loading=true;controls()
 show('正在连接摄像头','<p>请在浏览器中允许使用摄像头。</p><br><button data-act="close" class="outline">取消</button>')
 modal.addEventListener('close',()=>{if(loading&&id===session)stopCamera()},{once:true})
 let timeout=setTimeout(()=>{if(id===session&&loading)issue(stage?'手势模型加载超时，请重试或使用触屏。':'摄像头没有响应，请确认浏览器授权。')},40000)
 try{
 if(!navigator.mediaDevices?.getUserMedia||document.featurePolicy?.allowsFeature('camera')===false)throw Error('secure')
 const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480},frameRate:{ideal:30}},audio:false})
 if(session!==id){media.getTracks().forEach(t=>t.stop());return}
 stream=media;camera.srcObject=media;await camera.play()
 if(id!==session)return
 stage=1;$('modalTitle').textContent='摄像头已连接';$('content').querySelector('p').textContent='正在载入本地手势模型，初次打开可能需要片刻。'
 const model=tracker||await loadTracker()
 if(id!==session){if(model!==tracker)model.close();return}
 tracker=model
 media.getVideoTracks()[0].onended=()=>{if(id===session)issue('摄像头连接已中断，请检查设备。')}
 loading=false;modal.close();previousVideoTime=-1;folded=false;lastFrame=measured=now();fps=holdCount=0
 if(page==='home')firstVisit()
 else{auto=false;controls();guideText()}
 if(page==='scene')toast('跟随提示观察 · 比 V 切到下一候')
 frameId=requestAnimationFrame(detect)
 }catch(e){
 if(id!==session)return
 issue({NotAllowedError:'摄像头权限未开启。请允许此网站使用摄像头。若内置浏览器没有弹出授权，请在独立浏览器中打开。',NotFoundError:'没有检测到摄像头。',NotReadableError:'摄像头正在被占用或无法读取。'}[e.name]||(e.message==='secure'?'当前窗口不允许使用摄像头。请在独立浏览器中打开站点或使用触屏。':stage?'手势模型加载失败，请确认网络连接，或改用触屏操作。':'未收到摄像头画面，请重新连接设备。'))
 }finally{clearTimeout(timeout)}
}
// 同时检查指节弯曲和掌面上的伸展距离，兼容倾斜的左右手。
function victoryPose(h,world,ext,base){
 const space=world||h, aspect=camera.videoHeight/camera.videoWidth||.75
 function len(i,j){
  let a=space[i],b=space[j]
  return Math.hypot(a.x-b.x,(a.y-b.y)*(world?1:aspect),(a.z||0)-(b.z||0))
 }
 const reach=[8,12,16,20].map(k=>{
   const straight=len(k,k-3)/(len(k,k-1)+len(k-1,k-2)+len(k-2,k-3)||1)
   const outward=(len(0,k)-len(0,k-2))/(len(k-2,k-1)+len(k-1,k)||1)
   return straight>.88&&outward>.32
 })
 const raised=i=>reach[i]||ext[i]>.54
 const folded=i=>!reach[i]&&ext[i]<.68||ext[i]<.22
 const gap=dist(h[8],h[12])/base
 const pair=raised(0)&&raised(1)&&ext[0]+ext[1]>.48
 const low=folded(2)&&folded(3)||!reach[2]&&!reach[3]&&ext[2]+ext[3]<1.15
 const classic=ext[0]>.48&&ext[1]>.48&&ext[2]<.42&&ext[3]<.42
 return (classic||pair&&low)&&gap>(advance.mode==='v'?.105:.155)
}
const advance={start:0,prev:0,count:0,locked:false,release:0,mode:'',progress:0,elapsed:0,missing:0}
function clearStep(unlock=false){
 const a=advance
 a.start=a.prev=a.count=a.release=a.progress=a.elapsed=a.missing=0
 a.mode=''
 if(unlock)a.locked=false
 $('jump').hidden=true
 $('stepHint').classList.remove('holding')
 updateStepHint()
}
function updateStepHint(){
 const wheel=page==='wheel'
 $('stepHint').dataset.act=wheel?'enter':'next'
 $('stepHint').title=wheel?'点击进入观候':'点击进入下一候'
 $('stepText').textContent=advance.locked?'收起 V 或移回中央':stream?(wheel?'比 V 0.7 秒 · 进入观候':'比 V 0.7 秒 · 下一候'):'点击进入下一候'
 $('altStep').hidden=!stream||wheel||page==='home'
 $('altStep').textContent='张掌移到最右侧停留 1 秒'
}
function missStep(t){
 const a=advance
 if(!a.start)return false
 if(!a.missing)a.missing=t
 if(t-a.prev>310){clearStep();return false}
 return true
}
function stepPose(v,open,x,t){
 const a=advance
 if(modal.open||page==='home'||document.hidden){if(a.start||!$('jump').hidden)clearStep();return false}
 if(a.locked){
   if(!v&&(x<.77||open<.28)){
     if(!a.release)a.release=t
     if(t-a.release>=180)clearStep(true)
   }else a.release=0
   return v
 }
 const edge=page==='scene'&&!watch.demo&&open>.68&&x>(a.mode==='edge'?.8:.89)&&t-started>550&&(!watch.found||t-watch.won>1450)
 const mode=v?'v':edge?'edge':''
 if(!mode)return missStep(t)
 if(a.start&&(a.mode!==mode||t-a.prev>540))clearStep()
 if(!a.start){
   a.start=a.prev=t;a.mode=mode
   if(auto){auto=false;controls()}
   const r=page==='wheel'?rec:records[(idx+1)%72]
   $('stepHint').classList.add('holding')
   $('jump').textContent=(page==='wheel'?'进入观候　':'下一候　')+r.term+' · '+r.name
   $('jump').hidden=false
   $('toast').className=''
 }
 // 暂停累计漏检的时间。只有再次收到有效手势才允许前进。
 if(!a.missing)a.elapsed+=t-a.prev
 else if(t-a.prev>520){clearStep();return false}
 else a.elapsed+=Math.min(85,a.missing-a.prev)
 a.prev=t;a.missing=0;a.count++
 const pct=a.progress=clamp(a.elapsed/(mode==='v'?700:1000))
 $('stepHint').style.setProperty('--charge',pct*100+'%')
 $('jump').style.setProperty('--charge',pct*100+'%')
 $('stepText').textContent=(mode==='v'?'已识别 V':'已到右侧')+' · '+Math.round(pct*100)+'%'
 if(pct===1&&a.count>=3){
   a.locked=true
   act(page==='wheel'?'enter':'next')
   $('jump').textContent=rec.term+' · '+rec.phase+'　'+rec.name+'　｜　'+(mode==='v'?'请收起 V':'请移回中央')
   $('jump').hidden=false
 }
 return true
}
function lost(){
 if(page==='lesson')resetLessonPose()
 if(page==='scene'&&watch.anchor?.hand)pauseObservation()
 if(page==='wheel')resetPalm()
 clearStep(!stream)
 tracked=null;pinch=false;drag=null;hover=null;pointer.style.display='none';input.scale=1;input.tips=[];holdWheel=0;controls()
 $('meter').hidden=true;$('diagnostic').textContent=stream?'请在明亮处将整只手放入镜头':''
}
function stopCamera(){
 session++;loading=false;cancelAnimationFrame(frameId)
 stream?.getTracks().forEach(t=>{t.onended=null;t.stop()});stream=null;camera.srcObject=null;lost();guideText()
}
window.addEventListener('pagehide',stopCamera)
document.addEventListener('visibilitychange',()=>{lastFrame=now();clearStep();if(!document.hidden&&stream)camera.play().catch(()=>{})})
function detect(t){
 if(!stream)return
 if(!document.hidden&&t-lastDetect>(lightMode?55:32)&&camera.readyState>=2&&previousVideoTime!==camera.currentTime){
 previousVideoTime=camera.currentTime;lastFrame=lastDetect=t
 let hands,worlds
 try{const result=tracker.detectForVideo(camera,t);hands=result.landmarks;worlds=result.worldLandmarks}
 catch(e){tracker.close();tracker=null;issue('模型处理视频时中断，请重新连接。');return}
 holdCount++
 if(t-measured>=1000){fps=Math.round(holdCount*1000/(t-measured));holdCount=0;measured=t}
 if(hands.length)handleHands(hands,t,worlds)
 else if(tracked&&t-lastSeen>310)lost()
 else if(advance.start)missStep(t)
 else if(!tracked){
   if(advance.locked&&t-lastSeen>850)clearStep(true)
   $('diagnostic').textContent='画面已连接 · 请露出手腕和指尖'
 }
 }else if(!document.hidden&&t-lastFrame>6500){issue('摄像头已连接，但没有收到连续画面。');return}
 if(stream)frameId=requestAnimationFrame(detect)
}
function handleHands(hands,t,worlds){
 const first=!tracked
 if(first&&advance.locked&&t-lastSeen>850)clearStep(true)
 const pick=!first&&hands.length>1&&dist(hands[1][9],tracked[9])<dist(hands[0][9],tracked[9])?1:0
 tracked=hands[pick].map((p,i)=>first?p:{x:p.x*.68+tracked[i].x*.32,y:p.y*.68+tracked[i].y*.32})
 if(first)controls()
 lastActive=Date.now();lastSeen=t
 const h=tracked,base=dist(h[0],h[9])||.1
 const extension=[8,12,16,20].map(j=>clamp((dist(h[j],h[0])/base-1.07)/.77))
 const open=extension.reduce((a,b)=>a+b)/4
 const point=extension[0]>.6&&extension[1]+extension[2]+extension[3]<.96
 const vSign=victoryPose(h,worlds?.[pick],extension,base)
 const stepping=page==='lesson'&&!modal.open?lessonHand(vSign,open,clamp((.85-h[9].x)/.7),clamp((h[9].y-.13)/.66),t):stepPose(vSign,open,clamp((.85-h[9].x)/.7),t)
 if(stepping){drag=null;pauseObservation()}
 const old=pinch
 pinch=dist(h[4],h[8])/base<(pinch?.57:.36)&&!point&&open>.17&&!stepping
 const xy=p=>[clamp((.85-p.x)/.7),clamp((p.y-.13)/.66)]
 const tips=[4,8,12,16,20].map(k=>xy(h[k]))
 if(page==='lesson'&&!modal.open&&!stepping&&tour.step>0&&tour.step<4)input.tips=tips
 const [x,y]=tips[1],px=x*innerWidth,py=y*innerHeight
 const [u,v]=xy(h[9])
 const resting= Math.hypot(handX-u,handY-v)<.012
 handX=u;handY=v
 if(page==='home'&&exhibit&&!modal.open)go('scene')
 if(page==='wheel'&&!modal.open){
   wheelPose(t,u,v,px,py,open,point,pinch,old,stepping)
 }
 if(!modal.open&&page==='scene'&&!stepping){
   if(auto&&!first&&!resting){auto=false;controls()}
   if(!watch.demo){
     if((point||pinch)&&opening.has(idx)){
       pauseObservation();interact(x,y,input.open);input.tips=tips
     }else interact(point?x:u,point?y:v,point?input.open:open,tips)
   }
   input.scale=hands.length===2?clamp(.7+dist(h[9],hands[1-pick][9]),.8,1.38):1
 }
 $('meter').hidden=false;$('meter').firstChild.style.width=open*100+'%'
 $('diagnostic').textContent=(stepping?(vSign?'比 V':'右侧停留'):pinch?'捏合':point?'指向':open<.26?'握拳':'掌心')+' · 开合 '+Math.round(open*100)+'%'+(fps?'　'+fps+' 帧／秒':'')
 if(modal.open&&!modal.contains(pointer))modal.append(pointer)
 if(!modal.open&&pointer.parentNode!==document.body)document.body.append(pointer)
 const aim=(point||pinch)&&!stepping
 const X=aim?px:u*innerWidth,Y=aim?py:v*innerHeight
 Object.assign(pointer.style,{display:'block',left:X+'px',top:Y+'px'})
 let b=point&&!stepping?document.elementFromPoint(X,Y)?.closest('button'):null
 if(modal.open&&(modal.classList.contains('fieldBook')||modal.classList.contains('atlas')||modal.classList.contains('memory')||modal.classList.contains('souvenir'))&&point&&!b){
   const box=$('content'),rect=box.getBoundingClientRect()
   if(X>=rect.left&&X<=rect.right){
     const delta=Y>=rect.bottom-36?1:Y<=rect.top+32?-1:0
     if(delta)box.scrollTop+=delta*clamp(240/(fps||24),5,18)
   }
 }
 if(page==='lesson'&&!modal.open&&t-started<600)b=null
 if(!modal.open&&page==='wheel'&&t-started<450)b=null
 if(pinch||drag||stepping)b=null
 if(b!==hover){hover=b;hoverAt=t;triggered=false}
 const dwell=b?clamp((t-hoverAt)/950):0
 pointer.style.setProperty('--progress',100*(stepping?(advance.locked?1:advance.progress):dwell)+'%')
 if(dwell===1&&!triggered){triggered=true;b.click()}
}
const entryParams=new URLSearchParams(location.search)
const firstHou=Number(entryParams.get('hou'))
if(Number.isInteger(firstHou)&&firstHou>=1&&firstHou<=72){
 go('scene',firstHou-1)
 if(entryParams.has('read'))detail(idx)
}else go(location.hash==='#wheel'||entryParams.get('view')==='wheel'?'wheel':'home')
window.addEventListener('hashchange',()=>{if(location.hash==='#wheel')go('wheel')})
