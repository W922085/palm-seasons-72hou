'use strict'
const termLit=k=>[0,1,2].every(j=>marks.has(k*3+j))
const seasonTotal=s=>records.slice(s*18,s*18+18).filter(r=>marks.has(r.i)).length
const earnedNames=['春生','夏长','秋收','冬藏']
const nextUnseen=(i=idx)=>records.slice(i).concat(records.slice(0,i)).find(r=>!marks.has(r.i))
function trailHead(){
 const full=terms.filter((_,n)=>termLit(n)).length
 const next=nextUnseen(idx-idx%3)
 const counts=seasons.map((s,k)=>{
  const n=seasonTotal(k)
  return '<button data-filter="'+k+'" class="seasonSeal '+(n===18?'earned':'')+'" style="--tint:'+angles[k]+';--pct:'+n/18*360+'deg"><i>'+icon(k)+'</i><span>'+earnedNames[k]+'<small>'+n+' / 18</small></span></button>'
 }).join('')
 return '<section class="journey"><div class="score"><strong>'+(marks.size===72?'四时圆满':marks.size?'我的四时足迹':'从一候开始')+'</strong><span>'+marks.size+' / 72 候　'+full+' / 24 节气</span></div><div class="seasonSeals">'+counts+'</div><div class="continue">'+(next?'<button data-index="'+next.i+'">探索未收录的候 · '+next.term+'「'+next.name+'」</button>':'<span>四季印记已集齐</span>')+'<button data-act="memory">我的四时</button><button id="recall">温故小测</button></div></section>'
}
function markProgress(){
 const k=Math.floor(idx/3),n=records.slice(k*3,k*3+3).filter(r=>marks.has(r.i)).length
 $('mark').textContent=marks.has(idx)?(n===3?'✦ 三候回望':'✦ 已收录 '+n+'/3'):'足迹 '+marks.size+'/72'
 $('mark').dataset.act=n===3?'reviewTerm':'atlas'
 $('mark').title=n===3?'回顾'+rec.term+'三候':'查看四季足迹与温故小测'
 all('#timeline [data-index]').forEach(b=>b.classList.toggle('lit',marks.has(+b.dataset.index)))
}
function reward(){
 markProgress()
 if(termLit(Math.floor(idx/3)))garland=now()
 if(marks.size===72)toast('四时圆满 · 24 个节气，72 候尽收掌中')
 else if(seasonTotal(season)===18)toast('获得「'+earnedNames[season]+'」印 · 一季六气，共十八候')
 else if(termLit(Math.floor(idx/3)))toast(rec.term+'三候已集齐 · 点「三候回望」重温这十五天')
 else if(marks.size===1)toast('第一枚印记 · 再观察同一节气的两候')
}
function recall(){
 const seen=[...marks].reverse().filter(i=>records[i])
 const list=seen.length?seen:[idx]
 const quiz=[['一个节气分成几候？','三候','四候','一年二十四个节气，每个节气有三候，合起来就是七十二候。'],
 ['传统历法里，一候约有几天？','五天','十五天','初候、二候、三候各约五天，一气合起来约十五天。']]
 for(const i of list.slice(0,3)){
   const [q,yes,no]=fieldQuestions[i]
   quiz.push([q,yes,no,records[i].insight,i])
 }
 let n=0,score=0
 function round(){
   if(n===quiz.length){
     show('四时回望','<div class="recap"><h3>答对 '+score+' / '+n+' 题</h3><p>一年有二十四个节气，每个节气分三候。古人用花开、鸟鸣、结冰等自然变化，记下这七十二段时光。</p><div class="row"><button class="outline" data-act="memory">我的四时</button><button class="primary" data-index="'+(nextUnseen()?.i??idx)+'">继续观候</button></div></div>','memory')
     return
   }
   const [q,yes,no,why,i]=quiz[n],options=Math.random()<.5?[yes,no]:[no,yes]
   show('温故小测　'+(n+1)+' / '+quiz.length,'<div class="recap">'+(i==null?'':('<i class="tile" style="'+tile(i)+'"></i><small>'+records[i].term+' · '+records[i].phase+'　'+records[i].name+'</small>'))+'<h3>'+q+'</h3><div class="options">'+options.map(a=>'<button class="outline">'+a+'</button>').join('')+'</div><p role="status"></p><button id="roundNext" class="primary" hidden>'+(n===quiz.length-1?'查看回顾':'下一题')+'</button></div>','memory')
   const buttons=all('.options button')
   buttons.forEach(b=>b.onclick=()=>{
     if(!$('roundNext').hidden)return
     const right=b.textContent===yes
     if(right)score++
     buttons.forEach(el=>{el.disabled=true;el.classList.toggle('correct',el.textContent===yes)})
     document.querySelector('.recap p').textContent=(right?'答对了。':'答案是“'+yes+'”。')+why
     $('roundNext').hidden=false;$('roundNext').scrollIntoView({block:'nearest'})
     $('roundNext').onclick=()=>{n++;round()}
   })
 }
 round()
}
let garland=0
function bloomTrio(t){
 const q=(t-garland)/3400
 if(!garland||q>1||q<0||modal.open||zen||dialState.reduced.matches)return
 g.save();g.globalCompositeOperation='lighter'
 const radius=u*.544,shade=angles[season]
 for(let n=0;n<3;n++){
   const f=clamp(q*1.45-n*.13)
   if(!f||f>=1)continue
   const ang=-PI/2+n*TAU/3,s=TAU/3*clamp(f*2.5)
   g.globalAlpha=sin(f*PI)
   ring(cx,cy,radius,radius,shade,ang,ang+s,2.1)
   for(let j=0;j<5;j++){
    const a=ang+j*TAU/15
    if(a>ang+s)continue
    spark(cx+radius*cos(a),cy+radius*sin(a),j?2.4:4,j?'#ffeeaf':shade)
   }
   const r=radius*(1+.1*sin(f*PI))
   shine(cx+r*cos(ang+s),cy+r*sin(ang+s),13,'#ffdf96')
 }
 g.restore()
}
function reviewTerm(){
 auto=false;controls()
 const base=idx-idx%3,group=records.slice(base,base+3)
 const rows=group.map((r,j)=>'<button data-index="'+r.i+'"><i class="tile" style="'+tile(r.i)+'"></i><div><small>'+r.phase+'　约五日</small><strong>'+r.name+'</strong><p>'+r.insight+'</p></div></button>').join('')
 show(rec.term+' · 三候回望','<div class="trioSummary"><div class="ribbon">'+Array.from({length:15},(_,j)=>'<i style="--delay:'+j*.06+'s"></i>').join('')+'</div><p>每候约五日，三候合为一个节气。像这样走过二十四个节气，便是七十二候。</p>'+rows+'<div class="row"><button class="outline" data-act="memory">我的四时</button><button class="primary" data-index="'+((base+3)%72)+'">下一气 · '+records[(base+3)%72].term+'</button></div></div>','trioBook')
}
