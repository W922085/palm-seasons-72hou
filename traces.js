'use strict'
const traces=Array.from({length:5},()=>({path:[],x:0,y:0}))
const fingerColors=['#ffdb94','#80fff0','#abdbff','#ffaac8','#d5bdff']
const contacts=new Map()
function resetTraces(){
 contacts.clear()
 for(const f of traces)f.path.length=0
}
function trackTouch(e){
 if(e.pointerType!=='touch'||page!=='scene'||tracked||watch.demo)return
 if(e.type==='pointerdown'||e.type==='pointermove'&&contacts.has(e.pointerId)){
   contacts.set(e.pointerId,[e.clientX/W,e.clientY/H])
 }else contacts.delete(e.pointerId)
}
for(const name of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])art.addEventListener(name,trackTouch)
function fiveTips(t){
 if(watch.demo){
   const f=watch.p*PI
   return [-1,-.5,0,.5,1].map((j,i)=>[input.x+j*.31*u/W*(.7+input.open*.72),input.y+(.16*j*j-.13+.035*sin(i+f*3))*u/H])
 }
 if(contacts.size)return [...contacts.values()].slice(0,5)
 if(!input.active||t-input.active>270)return []
 return input.tips.length===5?input.tips:[[input.x,input.y]]
}
function traceFingers(t,dt){
 if(modal.open)return
 const tips=fiveTips(t)
 g.save();g.globalCompositeOperation='lighter'
 for(let j=0;j<5;j++){
   const f=traces[j],a=tips[j],col=fingerColors[j],path=f.path
   while(path.length&&t-path[0][2]>560)path.shift()
   if(a){
     const tx=a[0]*W,ty=a[1]*H
     if(!path.length||hypot(tx-f.x,ty-f.y)>.52*u){path.length=0;f.x=tx;f.y=ty}
     const k=1-Math.exp(-dt*32)
     f.x+=(tx-f.x)*k;f.y+=(ty-f.y)*k
     path.push([f.x,f.y,t])
     if(tips.length>1&&!watch.demo)touchStars(f.x,f.y,t)
     if(tips.length>1){
       g.save();g.globalCompositeOperation='source-over'
       ring(f.x,f.y,9,9,'#05142ccc',0,TAU,3)
       ring(f.x,f.y,9,9,col,0,TAU,1.4)
       g.restore()
     }
     spark(f.x,f.y,clamp(.009*u,3,5),col)
     if(tips.length>1)ring(f.x,f.y,13,13,col+'88',clock*2+j,clock*2+j+4)
   }
   for(let i=1;i<path.length;i++){
     const [x,y,born]=path[i],d=1-(t-born)/560,prev=path[i-1]
     g.globalAlpha=d*d*.88
     line(prev[0],prev[1],x,y,col,2.4*d)
     const phase=j*4+born*.021+clock*2,r=3+u*.06*(1-d)
     dot(x+r*cos(phase),y+r*sin(phase),d*1.8,col)
     if(!lightMode)dot(x-r*cos(phase),y-r*sin(phase),d*1.27,angles[season])
   }
   g.globalAlpha=1
 }
 g.restore()
}

// 按立春起算。每候的第二层光迹沿不同的季节线索生长。
const motifs=(`融隙 苏醒 游鱼 鱼群 北飞 破芽 桃瓣 鸣啭 双鸟 燕弧 春雷 闪电 桐花 鼠鸟 初虹 浮萍 展翅 落桑
洞鸣 破土 攀藤 苦菜 飞絮 麦浪 破卵 高枝 收鸣 落角 蝉振 半夏 热风 壁鸣 鹰击 萤火 升汽 骤雨
凉风 凝露 秋蝉 捕鸟 消雾 沉穗 南飞 归燕 藏食 远雷 封穴 退水 雁阵 露蛤 菊瓣 足迹 秋叶 蜷伏
初冰 冻土 露蜃 藏虹 天地 积雪 静雪 虎踪 雪芽 蚓结 换角 泉涌 回翔 衔枝 振翅 孵卵 俯冲 厚冰`).split(/\s+/)
function signature(t,x,y,w){
 const age=watch.won?(t-watch.won)/3400:0
 if(age>=1||(!watch.p&&t-input.active>650))return
 const m=motifs[idx],p=watch.p,f=clamp(.12+.63*p+.25*age),a=clock
 const gain=(1-age*age)*(.24+.76*p),color=angles[season]
 g.save();g.translate(x,y);g.globalCompositeOperation='lighter'
 const N=lightMode?38:76
 for(let j=0;j<N;j++){
   const [l,h,z]=motes[j+idx*4],b=j%2?1:-1,k=j/N,v=(k+clock*.17)%1,theta=TAU*k
   let X=l-.5,Y=h-.5,r=1.5,ink=color
   switch(m){
   case '融隙': X=(k-.5)*1.08;Y=.12+.05*sin(j*37)+b*.09*f;ink='#acfaff';break
   case '苏醒': X=.32*k*cos(theta*3);Y=.21*k*sin(theta*3)-f*.18;break
   case '游鱼': X=v-.5;Y=.27-.52*f+.08*sin(v*8);ink='#81edff';break
   case '鱼群': X=.45*cos(theta);Y=.15*sin(theta)+.18+.035*sin(6*theta+a);break
   case '北飞': Y=.33-.72*f+.45*Math.abs(X);break
   case '破芽': X=b*.26*sin(PI*k)*f;Y=.31-.7*k*f;ink='#acffaa';break
   case '桃瓣': case '桐花': case '菊瓣': case '苦菜':{
    const count=idx===50?15:idx===21?9:5,d=(.24+.19*cos(count*theta))*(.3+.7*f)
    X=d*cos(theta+a*.16);Y=d*sin(theta+a*.16)*(idx===12?.7:1)+(idx===12?.16*cos(theta*3):0)
    ink=idx===12?'#eecbff':idx===6?'#ffaac6':'#ffdf83';break
   }
   case '鸣啭':case '洞鸣':case '高枝':case '收鸣':case '蝉振':case '壁鸣':case '秋蝉':case '远雷':case '静雪':case '振翅':{
    const [ox,oy,rate]=({7:[.15,-.12,6],18:[0,.28,3],25:[.16,-.3,5],26:[0,-.2,2],28:[-.1,0,11],31:[-.26,.1,7],38:[.11,.12,9],45:[0,-.34,1],60:[0,.16,2],68:[.19,-.21,4]})[idx]
    const d=(.1+.34*v)*(rec.move==='合'?1-f:f)
    X=ox+d*cos(theta*rate);Y=oy+d*sin(theta*rate)*.7;break
   }
   case '双鸟':case '鼠鸟':case '露蛤':case '露蜃':
     X=b*(.32*f+.095*cos(theta));Y=(idx===8?0:idx===13?.18:.27)*b+.085*sin(theta);ink=b>0?'#ffce88':'#92e7ff';break
   case '燕弧': X=k-.5;Y=.21-.5*f+.2*cos(theta);break
   case '春雷': X=.5*cos(theta)*f;Y=.35*sin(theta)*f-.1;break
   case '闪电': X=.17*cos(k*10)+.083*(l-.5);Y=k*.88-.48;ink='#e7deff';break
   case '初虹':case '藏虹':{
    const angle=PI*k*(idx===14?f:1-f)
    X=-.52*cos(angle);Y=.18-.53*sin(angle);ink=['#ff9982','#ffce82','#fffa92','#84fa9a','#62f6ff','#abbfff','#dbacff'][j%7];break
   }
   case '浮萍': X+=b*.16*f;Y=.17+.13*sin(theta);ink='#94ffaa';break
   case '展翅': Y=-Math.abs(X)*f+.1*sin(theta*2+a*5);break
   case '落桑': X=.38*cos(k*PI);Y=.37-.72*f*(1-k);break
   case '破土': X=.12*sin(k*16+3*a);Y=.37-.74*k*f;break
   case '攀藤': X=.19*cos(k*19)*k;Y=.37-.82*k*f;break
   case '飞絮': X=v-.5;Y=.14-h*f+.07*cos(theta+a);ink='#fff5dc';break
   case '麦浪':case '沉穗': X=k-.5;Y=.08+.1*sin(theta*2-a*3)+.12*h+(idx===41?.32*f*k:0);ink='#ffda77';break
   case '破卵': X*=f;Y=.19-.63*f*h;break
   case '落角':case '换角': X=b*(.12+.23*l);Y=-.31+v*f*(idx===27?.83:.56)+.08*cos(l*11);ink=idx===27?'#ffcd81':'#ffeac3';break
   case '半夏': X=.2*sin(theta)*f;Y=.3*cos(theta)-f*.2;break
   case '热风':case '凉风': X=v-.5;Y=(idx===30?-.27:.15)*v+.035*sin(theta*2)+(j%3)*.09;ink=idx===30?'#ffc584':'#89edff';break
   case '鹰击':case '捕鸟':case '俯冲': X=k-.5;Y=idx===32?.45*sin(k*2.5)-.3:idx===39?.3*cos(k*4):k*k*.81-.36;break
   case '萤火': X*=1.1-f*.72;Y*=1.1-f*.72;r=1.6+1.3*sin(a*5+j);ink='#fff781';break
   case '升汽': X+=.045*cos(v*9);Y=.44-.83*v;break
   case '骤雨': X+=.13*v;Y=v-.5;ink='#9bdbff';break
   case '凝露': X=.17*(1-.6*f)*cos(theta);Y=.2+.14*(1-.6*f)*sin(theta);ink='#adf5ff';break
   case '消雾': X*=1+f;Y=.13*sin(h*5)+.24*(l-.5);break
   case '南飞': Y=-.37+.56*f+Math.abs(X)*.38;break
   case '归燕': X=k-.5;Y=.17*sin(k*7)-.32*k*f;break
   case '藏食': X*=1-f;Y=Y*(1-f)+.17;ink='#ff9158';break
   case '封穴': X=.23*(1-f)*cos(theta);Y=.2+.14*(1-f)*sin(theta);break
   case '退水': X=k-.5;Y=-.16+.52*f+.036*sin(k*14+a);ink='#87eaff';break
   case '雁阵': X=k-.5;Y=.23*Math.abs(sin(k*6))-.24;break
   case '足迹':case '虎踪': X=Math.floor(k*8)*.12-.42+.022*sin(j);Y=.14*cos(Math.floor(k*8)*3)+.045*h+(idx===61?.12*b:0);break
   case '秋叶': Y=v-.5;X+=.14*sin(7*v+j);ink=j%2?'#ff803d':'#ffcf62';break
   case '蜷伏': X=.34*cos(theta)*(1-f);Y=.09+.15*sin(theta)*(1-f);break
   case '初冰':case '厚冰': X=k-.5;Y=.12+.04*sin(k*29)+h*(idx===54?.025:.26*f);break
   case '冻土': Y=.36*f*k;X=.15*b+.04*sin(k*25);break
   case '天地': Y=b*(.07+.32*f+.04*cos(l*5));ink=b>0?'#98deff':'#ffe3a0';break
   case '积雪': Y=.3+.08*h-.14*f;ink='#ffffff';break
   case '雪芽': X=.18*b*k;Y=.28-.47*f*sin(k*2);ink='#b0ffcc';break
   case '蚓结': X=.34*sin(theta)*(1-.6*f);Y=.13+.18*sin(theta*2);break
   case '泉涌': X=b*.33*k;Y=.24-f*.53*sin(k*PI);break
   case '回翔': X=.43*sin(theta);Y=.21*sin(theta*2)-.14*f;break
   case '衔枝': X=.33*cos(theta);Y=.22+.1*sin(3*theta)*(1-f)+.046*h;ink='#ffcf8a';break
   case '孵卵': X=.18*cos(theta);Y=.11+.23*sin(theta);ink='#ffdb98';break
   }
   g.globalAlpha=gain*(.64+.35*sin(j+a*2))
   dot(X*w,Y*w,r*(.58+.78*z),ink)
   if(j%6===0&&!lightMode)halo(X*w,Y*w,10,ink+'66')
 }
 g.restore()
}
