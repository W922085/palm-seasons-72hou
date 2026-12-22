'use strict'
const moveWords={横:['左右挥掌','左右拖动'],开:['张开手掌','向上拖动'],合:['缓缓握拳','向下拖动'],升:['向上托起','向上拖动'],降:['向下移掌','向下拖动'],右:['向右移掌','向右拖动'],静:['静止一秒','按住一秒']}
const watch={found:false,anchor:null,demo:0,p:0,won:0}
function setAim(n){
 const p=clamp(n)
 if(p!==watch.p)$('aim').style.setProperty('--arc',p*360+'deg')
 watch.p=p
}
function labelAim(){
 if(page!=='scene')return
 const what=watch.found?'已发现 · 翻阅物候手记':watch.demo?'观察中 · '+rec.task:moveWords[rec.move][stream?0:1]+' · '+rec.task
 $('aimLabel').textContent=what
 $('observe').classList.toggle('found',watch.found)
 $('observe').classList.toggle('ready',!watch.demo&&!watch.found)
 $('observe').title=watch.found?'查看古义与科学解释':'点按演示这一候'
}
function pauseObservation(){
 watch.anchor=null
 if(!watch.found&&!watch.demo)setAim(0)
}
function resetObservation(){
 Object.assign(watch,{demo:0,found:false,won:0})
 pauseObservation()
 $('intro').classList.remove('discovered')
 labelAim()
}
function reveal(t){
 if(watch.found||page!=='scene'||auto||modal.open)return
 Object.assign(watch,{demo:0,found:true,won:t,anchor:null,sx:input.x,sy:input.y})
 setAim(1)
 $('brief').textContent=rec.insight
 $('intro').classList.add('discovered')
 guideText()
 collect();nature.found()
}
function observeMotion(x,y,op,hand,start=false){
 if(watch.found||modal.open||document.hidden)return
 if(start){
   if(auto){auto=false;controls()}
   if(watch.demo){watch.demo=0;labelAim()}
 }
 if(watch.demo||auto)return
 const t=now(),m=rec.move
 let a=watch.anchor
 if(start||!a||a.hand!==hand||hand&&t-a.last>450){
   a=watch.anchor={x,y,t,last:t,hand,since:0}
   setAim(0)
 }
 a.last=t
 const dx=x-a.x,dy=y-a.y
 if(m==='静'){
   if(hypot(dx*W,dy*H)>Math.max(15,u*(hand?.095:.052))){Object.assign(a,{x,y,t});setAim(0)}
   return
 }
 if(hand&&(m==='开'||m==='合')){
   if(m==='开'?op>(a.since?.58:.71):op<(a.since?.4:.29))a.since=a.since||t
   else a.since=0
   setAim(a.since?(t-a.since)/370:0)
 }else{
   const rising=m==='开'||m==='升'
   const d=m==='横'?Math.abs(dx)*W:m==='右'?dx*W:(rising?-dy:dy)*H
   if(d<0)Object.assign(a,{x,y})
   setAim(d/clamp(u*(hand?.29:.24),56,118))
 }
 if(watch.p>=1)reveal(t)
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])art.addEventListener(event,e=>{if(e.isPrimary!==false&&!watch.anchor?.hand)pauseObservation()})
function cancelHold(){
 pauseObservation();resetTraces()
 if(watch.demo){watch.demo=0;setAim(0);labelAim()}
}
window.addEventListener('blur',cancelHold)
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelHold()})
$('observe').onclick=()=>{
 auto=false;controls()
 if(watch.found){detail(idx);return}
 if(watch.demo)return
 pauseObservation()
 watch.demo=now();labelAim()
}
function advanceObservation(t){
 if(watch.found)return
 if(modal.open||auto){if(watch.demo){watch.demo=0;labelAim()}pauseObservation();return}
 const a=watch.anchor,m=rec.move
 if(watch.demo){
   const f=clamp((t-watch.demo)/1450),v=(1-cos(f*PI))*.5
   const y=m==='升'||m==='开'?.69-.4*v:m==='合'||m==='降'?.29+.4*v:.49
   const x=m==='横'||m==='右'?.23+.54*v:.5
   interact(x,y,m==='合'?1-v:m==='开'?v:.7)
   setAim(v)
 }else if(m==='静'&&a){
   if(a.hand&&t-a.last>420){pauseObservation();return}
   setAim((t-a.t)/1000)
 }
 if(watch.p>=1)reveal(t)
}
// 让光迹的方向、聚散和节奏回应观察动作。时间与距离均为示意。
function drawObservation(t,x,y,w){
 const {won,p,sx,sy}=watch
 if(!p||t-won>2550&&won)return
 const end=won?clamp((t-won)/2500):0,fade=1-end**2
 const px=(won?sx:input.x)*W,py=(won?sy:input.y)*H
 const col=angles[season],m=rec.move
 g.save()
 g.globalCompositeOperation='lighter'
 if(m==='静'){
   if(idx===33){
     for(let i=0;i<38;i++){
       const [l,h,z]=motes[i],a=h*TAU+clock*(.2+z),r=w*(.06+.58*l)*(1-.73*p+end*.65)
       g.globalAlpha=fade*p*(.62+.37*sin(clock*5+z*4))
       spark(px+cos(a)*r,py+sin(a)*r*.73,1.3+2*l,'#ffe080')
     }
   }else{
     g.globalAlpha=fade*p
     const r=w*.05*p
     halo(px,py,r*2,'#67ccff80');ring(px,py,r,r,'#aff8ff');spark(px-r*.45,py-r*.53,r*.18,'#e0ffff')
   }
 }else if([7,10,11,18,25,26,28,31,38,45,60,68,0,3,15,65].includes(idx)){
   const water=[0,3,15,65].includes(idx),hush=m==='合'
   const v=idx===11?clamp((t-won-400)/1200)*(won?1:0):p
   for(let j=0;j<5;j++){
     const r=w*(.09+.08*j)*(hush?1.1-.95*v:.3+v+end)
     g.globalAlpha=fade*v*(hush?1-.9*v:.72-j*.1)
     ring(x,y+(water?w*.21:0),r,r*(water?.22:1),water?'#7ceaff':col,0,TAU,1.5)
   }
 }else if([54,55,71].includes(idx)){
   for(let i=0;i<18;i++){
     const [l,h,z]=motes[i],f=clamp((p-l*.8)*5)
     g.globalAlpha=fade*.66*f
     crystal(x+w*(idx===54?l-.5:(h-.5)*.7),y+w*(idx===55?l-.45:idx===71?l*.35-.1:h*.09),w*.065*f,z*PI)
   }
 }else if(m!=='右'){
   for(let j=0;j<64;j++){
     const [l,h,z]=motes[j+155],a=h*TAU,r=w*(.09+.47*l)
     let X=x,Y=y
     if(m==='合'||m==='开'){
       const k=m==='合'?1-p*.92:p+end*.32
       X+=cos(a)*r*k;Y+=sin(a)*r*k
       if(idx===58)Y=y+(j%2?1:-1)*k*w*(.24+.08*l)
     }else if([8,13,49,56].includes(idx)){
       X+=w*((j%2?1:-1)*p*.32+.15*l*cos(a));Y+=w*.2*l*sin(a)
     }else if(m==='横'){
       X+=w*(l-.5)*1.1;Y+=w*((h-.5)*.24+.085*sin(l*9-p*7)+end*(idx===52?.52:.12))
     }else{
       X+=w*((l-.5)*.64+.07*cos(h*5+p*6))
       Y+=w*((h-.5)*.44+(m==='升'?-1:1)*(p*.52-.26+end*.18))
     }
     g.globalAlpha=fade*p*(.48+.47*sin(j+clock*3))
     spark(X,Y,.6+1.4*z,col)
   }
 }
 g.restore()
}
const bookURL='https://zh.wikisource.org/zh-hans/'+encodeURIComponent('月令七十二候集解')
function detail(i,fromAtlas=false,previous=null){
 const r=records[i],other=records[r.pair],same=page==='scene'&&idx===i
 const step=seasons[r.season]+' · '+r.term+' · '+r.phase
 const ref=fieldSources[r.ref]
 const source=(label,href)=>'<a href="'+href+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>'
 const back=previous!=null?'<button data-read="'+previous+'">返回'+records[previous].name+'</button>':fromAtlas?'<button data-filter="'+filter+'">返回图鉴</button>':''
 show(r.name,`
 ${stream?'<div class="readTip">伸出食指，指向手记上下边缘滚动</div>':''}
 <div class="readHead"><i class="tile" style="${tile(i)}"></i><div><b>${step}　<em>第 ${i+1} 候</em></b><p>${r.desc}</p></div></div>
 <section><h3>古籍题名　<span>「${r.classic}」</span></h3>
 <p>${r.gloss}</p></section>
 <section><h3>今天怎样理解</h3><p>${r.science}</p></section>
 <button class="tryField" ${same?'data-act="close"':'data-index="'+i+'"'}><strong>${same&&watch.found?'继续观察':moveWords[r.move][stream?0:1]}</strong><span>${r.task}</span> →</button>
 <div id="checkField"></div>
 <div class="readPair"><button data-read="${other.i}">对读　${other.term} · ${other.name} ↗</button>${back}</div>
 <footer><div>底本　${source('《月令七十二候集解》 · '+r.term,bookURL+'#'+encodeURIComponent(r.term))}</div>
 <div>延伸阅读　${source(ref[0],ref[1])}</div>
 <small>旧题元代吴澄。题名据简体转写，略去注音，释义为今译。传统候应多取自黄河流域，实际时序因地域和年份而异。粒子动画为示意。</small></footer>`,'fieldBook')
 showCheck(r)
 all('#content [data-read]').forEach(b=>b.onclick=()=>detail(+b.dataset.read,fromAtlas,previous===+b.dataset.read?null:i))
}

const fieldQuestions=[["春风吹来，冰融化需要什么？","吸收热量","放出热量"],
["“始振”记下哪一步？","开始活动","全部出土"],
["“负冰”写的是哪幅景象？","鱼在冰下游","鱼跃上冰面"],
["獭“祭”鱼的“祭”是谁的解释？","观察者的联想","水獭的礼仪"],
["春天北迁的雁会中途休息吗？","会停歇补给","全程不停"],
["春天舒展的芽可能何时就已形成？","上一年","只能在当天"],
["要记桃树初花，应该看什么？","第一朵开放","满树盛放"],
["听到黄鹂，没看见鸟，怎么记？","初鸣","初见"],
["鹰与鸠在自然界有什么关系？","两种不同的鸟","同一只鸟变形"],
["这只春天归来的“玄鸟”指什么？","燕子","喜鹊"],
["雷声从哪里来？","空气骤热膨胀","雨点撞击云层"],
["同一次放电，远处的人先感知什么？","闪光","雷声"],
["比较两地桐花的花期，先确认什么？","是否同种树","是否同一天拍照"],
["鴽属于哪一类？","鸟类","鼠类"],
["看见主虹时，太阳通常在哪一侧？","身后","正前方"],
["浮萍突然聚在一角，还可能因为什么？","风吹聚集","必然是刚繁殖"],
["鸟拍动翅膀，会直接推动什么？","空气","声带"],
["戴胜常到哪里寻虫？","地面","深水里"],
["有些蝼蛄用什么放大鸣声？","土穴","叶片上的露水"],
["蚯蚓的皮肤为什么要保持湿润？","帮助呼吸","帮助发声"],
["卷须碰到支架后会怎样？","逐渐缠绕","马上脱落"],
["观察苦菜花期，哪项记录更有用？","花序何时展开","叶片沾了几滴水"],
["草枯萎以后，什么还能延续下一代？","种子","枯黄的叶尖"],
["小满在夏天，“麦秋”的秋指什么？","成熟收获","秋季来临"],
["螳螂从若虫长成成虫，要经历蛹期吗？","不用","一定要"],
["听见伯劳叫，可以先往哪里看？","高处枝头","水底"],
["今天没听到鸟叫，能断定鸟已飞走吗？","还要再观察","可以确定"],
["鹿角脱落之后还会怎样？","能重新生长","永久消失"],
["许多雄蝉用什么发声？","腹部发音膜","摩擦前翅"],
["半夏像花瓣的那一片叫什么？","佛焰苞","雄蕊"],
["暖风能带来热量，跟什么有关？","空气流动","日历翻页"],
["蟋蟀的鸣声通常怎么发出？","摩擦前翅","振动腹部发音膜"],
["“击”写出了鹰的哪种动作？","扑向猎物","衔枝筑巢"],
["草边的萤火虫，生命从哪里开始？","卵","腐草直接化生"],
["同样炎热时，湿度升高会怎样？","汗更难蒸发","汗更易蒸发"],
["湿空气上升冷却，水汽会怎样？","可凝成云滴","一定消失"],
["到了立秋，各地都会马上凉快吗？","还要看天气","一定会"],
["叶尖的露珠从哪儿来？","水汽凝结","叶片结冰"],
["夏蝉和秋蝉一定是同一种蝉吗？","未必","一定是"],
["看到鹰捕鸟，哪部分属于古人的联想？","祭祀","捕猎"],
["想比较两地秋意，哪项可以计量？","白昼时长","肃穆之感"],
["谷粒逐渐充实，叫什么？","灌浆","萌芽"],
["南迁的雁为什么在湿地停留？","歇脚补给","全年停在同一处"],
["哪一候正好和“玄鸟归”呼应？","春分的玄鸟至","小寒的鹊始巢"],
["有些鸟把食物分散藏起来，何时能用上？","食物短缺时","只能当天吃"],
["秋分以后还能听到雷声吗？","有可能","绝不可能"],
["“户”指小虫住处的哪一部分？","洞口","洞底"],
["河水减少，应该同时留意什么？","水源补给","只看节气"],
["为什么说“来宾”？","又有雁群到来","雁群全走了"],
["海水退去露出蛤，它是什么动物？","双壳类","鸟类"],
["许多秋菊会感受什么变化来形成花芽？","夜晚长短","月亮圆缺"],
["豺捕猎时会怎样行动？","可能群体合作","只能单独行动"],
["秋叶变黄，哪种色素减少了？","叶绿素","所有黄色色素"],
["昆虫都以成虫过冬吗？","还有其他阶段","全是成虫"],
["水面初结冰，冰下可能还有水吗？","可能有","一定冻透"],
["土壤开始冻结，冻的是什么？","孔隙里的水","土中的砂粒"],
["这里的“蜃”按什么来理解？","大贝","野鸡的雏鸟"],
["冬天有机会看到彩虹吗？","条件合适就有","一定看不见"],
["要观察近地面逆温，应该比较什么？","不同高度的气温","同一高度的风向"],
["一层松雪能给地面带来什么作用？","减缓热量散失","让热量瞬间散尽"],
["仅凭“不鸣”，就能确定鹖鴠是哪种动物吗？","还需要别的线索","可以确定"],
["虎只在大雪时节交配吗？","其他时候也可能","只在这个节气"],
["“荔挺出”的荔指什么？","一种草","荔枝"],
["蚯蚓还可以往哪里躲避地表严寒？","更深的土层","露天石面"],
["麋鹿与其他鹿一定同时换角吗？","时间可能不同","一定同步"],
["泉水从哪里来？","地下水出露","露珠在空中聚集"],
["一只雁飞向北方，足以证明整群北迁吗？","还需连续观察","已经足够"],
["哪条线索更能说明鹊正在筑巢？","衔来新枝","看见旧巢"],
["“雊”记下了什么？","雉的鸣声","雉的足迹"],
["鸡怎样繁殖后代？","产卵","哺乳"],
["游隼如何截击猎物？","高速俯冲","在水里潜伏"],
["“腹坚”和“始冰”相比，多了哪层意思？","冰层加厚","刚出现薄冰"]]
function showCheck(r){
 const [q,yes,no]=fieldQuestions[r.i],buttons=rand(r.i+9)>.5?[yes,no]:[no,yes]
 const box=$('checkField')
 box.innerHTML='<h3>观候小问</h3><p>'+q+'</p><div>'+buttons.map(s=>'<button>'+s+'</button>').join('')+'</div><output aria-live="polite"></output>'
 const opts=Array.from(box.querySelectorAll('button'))
 opts.forEach(b=>b.onclick=()=>{
   const ok=b.textContent===yes
   for(const a of opts)a.className=a.textContent===yes?'key':a===b?'mistake':''
   const answer=box.querySelector('output')
   answer.textContent=(ok?'答对了。':'答案是“'+yes+'”。')+r.insight
   answer.scrollIntoView({block:'nearest'})
 })
}
