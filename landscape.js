/* 远山、松林与江舟。画幅随窗口重排，用独立种子，不推进游戏随机数。 */
(function () {
  'use strict';
  const canvas=document.querySelector('.mountains');
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  if(!ctx) return;
  let last='';
  function paint(){
    const w=canvas.clientWidth, h=canvas.clientHeight;
    const d=Math.min(window.devicePixelRatio||1,2,3000/Math.max(w,1));
    const key=[w,h,d].join('-');
    if(!w||!h||last===key)return;
    last=key;
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    ctx.scale(d,d);
    let seed=5231;
    function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
    const ink=(v)=>'rgba(43,51,43,'+v+')';
    function line(points,width,alpha) {
      ctx.beginPath();ctx.moveTo(points[0],points[1]);
      for(let i=2;i<points.length;i+=2) ctx.lineTo(points[i],points[i+1]);
      ctx.strokeStyle=ink(alpha);ctx.lineWidth=width;ctx.stroke();
    }
    function pine(x,y,s,a) {
      line([x-s*0.02,y+1,x+s*0.03,y-s*0.38,x,y-s],Math.max(.45,s/26),a);
      for(let j=0;j<6;j++) {
        const v=y-s*(0.36+j*0.11),span=s*(0.26-j*0.029);
        for(let k=-1;k<=1;k+=2) {
          const dx=span*(0.65+rand()*.6)*k;
          line([x,v,x+dx*0.8,v+s*.058,x+dx,v+s*.055],s*.034,a);
          for(let t=0;t<4;t++){
            ctx.fillStyle=ink(a*(.34+rand()*.5));
            ctx.beginPath();ctx.ellipse(x+dx*rand(),v+s*.037,span*(.3+rand()*.3),s*(.023+.04*rand()),k*.25,0,Math.PI*2);ctx.fill();
          }
        }
      }
    }
    function ridge(points,a,bottom,woods) {
      const ys=[];
      function trace(x,y,x2,y2,noise){
        if(x2-x<3){ys.push([x,y]);return;}
        const mid=(y+y2)/2+(rand()-.5)*noise;
        trace(x,y,(x+x2)/2,mid,noise*.62);
        trace((x+x2)/2,mid,x2,y2,noise*.62);
      }
      for(let i=2;i<points.length;i+=2) trace(points[i-2]*w,points[i-1]*h,points[i]*w,points[i+1]*h,h*.13);
      ys.push([w,points.at(-1)*h]);
      const y0=Math.min(...ys.map(p=>p[1]));
      const grad=ctx.createLinearGradient(0,y0,0,bottom*h);
      grad.addColorStop(0,ink(a));grad.addColorStop(1,ink(0));
      ctx.beginPath();ctx.moveTo(0,h);for(const [x,y] of ys) ctx.lineTo(x,y);
      ctx.lineTo(w,h);ctx.closePath();ctx.fillStyle=grad;ctx.fill();
      for(const [x,y] of ys) {
        if(y>bottom*h)continue;
        const depth=(bottom*h-y)*(rand()*.55+.1);
        if(rand()<.42)line([x,y,x-depth*.1,y+depth*.26,x-depth*.46,y+depth],.6+rand()*2,a*.15);
        if(woods&&rand()<.14) pine(x,y+3,h*(.022+rand()**3*.08),a*.91);
      }
    }
    const sunX=w*.78, sunY=h*.31;
    const sun=ctx.createLinearGradient(0,sunY-h*.085,0,sunY+h*.085);
    sun.addColorStop(0,'rgba(174,57,29,.48)');sun.addColorStop(1,'rgba(185,83,32,.06)');
    ctx.beginPath();ctx.arc(sunX,sunY,h*.078,0,Math.PI*2);ctx.fillStyle=sun;ctx.fill();
    ridge([0,.21,.055,.3,.11,.14,.15,.29,.19,.21,.27,.47,.35,.37,.49,.69,.56,.6,.62,.48,.72,.38,.79,.42,.89,.16,.96,.29,1,.2],.19,.75);
    ridge([0,.4,.06,.33,.1,.46,.15,.4,.2,.53,.28,.41,.36,.6,.5,.77,.66,.61,.78,.47,.82,.37,.88,.47,.94,.32,1,.39],.22,.81);
    ridge([0,.23,.035,.33,.09,.5,.16,.57,.21,.69,.27,.58,.34,.73,.46,.82,.56,.83,.7,.72,.82,.57,.91,.66,1,.32],.27,.85,true);
    ridge([0,.49,.1,.62,.14,.71,.22,.73,.32,.8,.42,.91,.57,.93,.7,.84,.77,.79,.82,.7,.88,.75,.95,.62,1,.55],.43,.95,true);
    ridge([0,.65,.08,.76,.125,.74,.2,.85,.27,.88,.39,1.15,.68,1.16,.78,.9,.91,.84,1,.72],.6,1.16,true);
    for(let i=0;i<100;i++){
      const x=w*(.18+rand()*.64), y=h*(.8+rand()*.2);
      line([x,y,x+rand()*w*.055,y],rand()*.85+.2,.06+rand()*.12);
    }
    // 一叶扁舟，渔人执篙。
    ctx.save();ctx.translate(w*.60,h*.89);ctx.scale(h/350,h/350);
    ctx.fillStyle=ink(.72);
    ctx.beginPath();ctx.moveTo(-26,-6);ctx.quadraticCurveTo(2,1,28,-7);ctx.lineTo(18,0);ctx.lineTo(-18,0);ctx.fill();
    ctx.beginPath();ctx.ellipse(-6,-3,10,6,0,Math.PI,Math.PI*2);ctx.fill();
    line([10,-3,11,-10,14,-14],3,.78);
    line([8,-13,14,-16,18,-13,9,-13],1.4,.8);
    line([11,-9,17,-7,22,1],1,.75);
    line([-24,2,17,2],.65,.5);line([0,4,24,4],.55,.3);
    ctx.restore();
    for (const [x,y,s] of [[.24,.21,1],[.27,.14,.8],[.28,.23,.6],[.31,.17,.54],[.34,.125,.43]]) {
      const a=x*w,b=y*h,r=s*h*.021;
      line([a-r*1.5,b-r*.48,a-r*.4,b-r*.35,a,b,a+r*.55,b-r*.6,a+r*1.34,b-r*.8],s*1.6,.58);
    }
  }
  paint();
  new ResizeObserver(paint).observe(canvas);
})();

/* 叩印后才铺开夜卷。山形、星位和波光只随画幅重排，水纹在画布上方单独绘制。 */
(function () {
  'use strict';
  const scroll = document.getElementById('night-scroll');
  const canvas = document.getElementById('night-ink');
  if (!scroll || !canvas) return;

  new ResizeObserver(() => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    // 只有观察到画幅收起才释放。若一帧内收卷又重开，原画仍然有效。
    if (!w || !h) {
      canvas.width = canvas.height = 0;
      return;
    }
    if (!scroll.open) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const d = Math.min(window.devicePixelRatio || 1, 2, 3200 / Math.max(w,h));
    canvas.width = Math.round(w*d);
    canvas.height = Math.round(h*d);
    ctx.scale(d,d);
    paintNight(ctx,w,h);
  }).observe(canvas);

  function paintNight(ctx,w,h) {
    const rand = window.GZ.Core.seeded(6303);
    const rise = Math.min(w*.51,h*.44), shore = h*.65;
    const scale = Math.min(w/940,h/665);
    // 窄屏月亮落到题字右下的山口。横屏移回天上，给右侧留出星印的位置。
    const narrow = w < 440 || w < h*.745, wide = w >= h*1.5;
    const moonX = w*(narrow || wide ? .79 : .862);
    const moonY = h*(narrow ? .577 : wide ? .316 : .373);
    const radius = Math.min(w*.049,h*.052);
    const gold = '255,213,136', moon = '255,232,184';

    function wash(stops) {
      const brush = ctx.createLinearGradient(0,0,0,h);
      for (const [level,color] of stops) brush.addColorStop(level,color);
      return brush;
    }
    function oval(x,y,rx,ry,color) {
      ctx.fillStyle=color;
      ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();
    }
    function glow(x,y,rx,ry,color,a) {
      const g=ctx.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,'rgba('+color+','+a+')');
      g.addColorStop(1,'rgba('+color+',0)');
      ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
      ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
    }
    function line(points,color,width=1) {
      ctx.beginPath();ctx.moveTo(points[0],points[1]);
      for(let i=2;i<points.length;i+=2) ctx.lineTo(points[i],points[i+1]);
      ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
    }
    function sky() {
      ctx.fillStyle=wash([[0,'#050f20'],[.22,'#0e273d'],[.45,'#21455b'],[.56,'#537983'],
        [.64,'#d8c8a2'],[.65,'#b2b89f'],[.72,'#33596a'],[.86,'#13334a'],[1,'#06131f']]);
      ctx.fillRect(0,0,w,h);
      // 星尘沿天河聚散，中间的五颗主星另由星图点亮。
      for(let i=0;i<Math.min(3500,w*h/365);i++) {
        const t=rand(), band=i%3!==0;
        const x=t*w, y=h*(band ? .43-.41*t+(rand()+rand()-1)*.146 : rand()*.61);
        const r=(.32+Math.pow(rand(),5)*1.04)*(band ? .72 : 1);
        if(y>h*.35 && Math.abs(x-w*.5)<Math.min(w*.46,h*.24)) continue;
        const c=i%4 ? '198,225,233' : moon;
        if(band && i%13===0) glow(x,y,w*.074,h*.05,'119,178,198',.041);
        if(r>1.04) glow(x,y,r*4,r*4,c,.26);
        oval(x,y,r,r,'rgba('+c+','+(.18+rand()*.74)+')');
      }
      glow(moonX,moonY,radius*5.7,radius*5.7,moon,.19);
      glow(moonX,moonY,radius*2,radius*2,gold,.32);
      oval(moonX,moonY,radius,radius,'#ffedbf');
      ctx.save();ctx.clip();
      for(let i=0;i<54;i++){
        const x=moonX+(rand()*2-1)*radius, y=moonY+(rand()*2-1)*radius;
        glow(x,y,radius*(.14+rand()*.39),radius*.21,'164,109,65',.10);
      }
      ctx.restore();
      for(let i=0;i<50;i++){
        const x=moonX+(rand()-.5)*radius*5.3, y=moonY+(.32+rand()*.97)*radius;
        glow(x,y,radius*(.6+rand()),.5+rand()*radius*.1,moon,.19);
      }
    }

    function pine(x,y,size,color) {
      const lean=(rand()-.5)*size*.27;
      line([x,y+1,x+lean*.91,y-size*.91],color,Math.max(.42,size*.031));
      line([x+lean*.88,y-size*.88,x+lean,y-size],color,Math.max(.38,size*.009));
      const large=size>40, count=large?18:8;
      for(let i=1;i<count;i++){
        const p=i*.85/count, dx=x+lean*(1-p), dy=y-size*(1-p);
        for(const sign of [-1,1]){
          const spread=size*(.012+p*.37)*sign*(.6+rand()*.61);
          const end=dy+size*(.024+rand()*.068);
          line([dx,dy,dx+spread*.75,end,dx+spread,end-size*.02],color,Math.max(.46,size*.018));
          if(large)for(let j=1;j<=9;j++){
            const xx=dx+spread*j/10, yy=dy+(end-dy)*j/10;
            line([xx,yy+size*.02,xx+spread*.09,yy-size*(.01+rand()*.055)],color,size*.01);
          }
        }
      }
    }

    // 山脊在两端保留锚点，笔触向下皴染，山脚入雾。
    function ridge(profile,base,color,trees) {
      const path=[];
      function crag(x,y,x2,y2,roughness) {
        if(x2-x<3){path.push([x,Math.min(y,base)]);return;}
        const mid=(y+y2)/2+(rand()-.5)*roughness;
        crag(x,y,(x+x2)/2,mid,roughness*.57);
        crag((x+x2)/2,mid,x2,y2,roughness*.57);
      }
      const anchors=profile.map(([x,y])=>[x*w,shore-y*rise]);
      for(let i=1;i<anchors.length;i++){
        const [x,y]=anchors[i-1],[x2,y2]=anchors[i];
        crag(x,y,x2,y2,Math.min(rise*.112,(x2-x)*.48));
      }
      path.push(anchors.at(-1));
      ctx.save();ctx.beginPath();ctx.moveTo(path[0][0],base);
      for (const [x,y] of path) ctx.lineTo(x,y);
      ctx.lineTo(path.at(-1)[0],base);ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.clip();
      for(let i=1;i<path.length;i++){
        const [x,y]=path[i], len=(base-y)*(.09+rand()*.72);
        const slant=(rand()-.38)*len*.42;
        const brush=path[i-1][1]<y?'rgba(232,222,186,.037)':'rgba(1,18,35,.065)';
        line([x,y,x+slant*.5,y+len*.23,x+slant*.64,y+len*.53,x+slant,y+len],brush,.4+rand()*2.6);
      }
      ctx.restore();
      if(trees) for(const [x,y] of path){
        if(rand()>.61||y>base-2)continue;
        pine(x,y+1,trees*(.25+rand()**3),color);
      }
    }

    function mountains() {
      ridge([[0,.54],[.07,.67],[.16,.45],[.23,.52],[.33,.17],[.385,.26],[.47,.11],
        [.53,.17],[.59,.085],[.69,.29],[.74,.2],[.81,.19],[.91,.55],[.96,.39],[1,.58]],
        shore,wash([[.29,'#204360'],[.53,'#4d7480'],[.65,'#b1b6a0']]));
      glow(w*.29,h*.584,w*.37,h*.055,'204,220,213',.25);
      ridge([[0,.36],[.11,.52],[.17,.31],[.21,.39],[.34,.083],[.4,.139],[.55,.01],
        [.66,.11],[.74,.064],[.83,.18],[.95,.45],[1,.29]],shore,
        wash([[.36,'#0c2a3d'],[.57,'#2e5263'],[.65,'#94a99e']]),rise*.043);
      for(let i=0;i<66;i++){
        glow(w*rand(),shore-rise*(.01+rand()*.15),w*(.06+rand()*.15),rise*(.007+rand()*.021),moon,.085);
      }
      ridge([[0,.51],[.045,.32],[.10,.249],[.155,.254],[.183,.266],[.201,.252],[.228,.136],[.28,.119],[.4,0]],
        shore,wash([[.4,'#051728'],[.6,'#132f40'],[.65,'#285060']]),rise*.091);
      ridge([[.61,0],[.745,.062],[.80,.15],[.87,.107],[.933,.24],[1,.49]],shore,
        wash([[.4,'#0b2639'],[.62,'#19394a'],[.65,'#42636d']]),rise*.085);
    }

    function pavilion() {
      const x=w*.183, y=shore-rise*.266;
      ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
      const ink='#0a1c2b';
      glow(0,-22,50,35,gold,.12);
      ctx.fillStyle=ink;ctx.fillRect(-21,-5,42,9);
      ctx.fillRect(-16,3,32,6);
      for (let level=0;level<3;level++){
        const s=1-level*.135, top=-22-level*20;
        ctx.save();ctx.translate(0,top);ctx.scale(s,1);
        ctx.fillStyle=ink;ctx.fillRect(-15,0,30,20);
        glow(0,10,21,7,'253,150,62',.61);
        ctx.fillStyle='#ffda85';
        for(const dx of [-11,-7,-3,2,6,10])ctx.fillRect(dx,7,2,6);
        line([-16,16,16,16],ink,1.5);
        ctx.fillStyle=ink;ctx.beginPath();
        ctx.moveTo(-32,-3);ctx.quadraticCurveTo(-24,4,-8,-6);
        ctx.lineTo(0,level===2?-17:-11);ctx.lineTo(8,-6);
        ctx.quadraticCurveTo(24,4,32,-3);ctx.lineTo(26,3);
        ctx.lineTo(0,5);ctx.lineTo(-26,3);ctx.closePath();ctx.fill();
        line([3,-8,10,-5,20,-1,28,0,32,-3],'rgba(255,222,159,.6)',.8);
        ctx.restore();
      }
      line([0,-78,0,-89],ink,1.6);oval(0,-82,2,2,ink);
      ctx.restore();
    }

    function water() {
      glow(moonX,h*.672,radius*2.7,h*.29,moon,.16);
      for(let i=0;i<Math.min(2100,w*1.65);i++){
        const t=rand(), x=rand()*w, y=shore+t*h*.35;
        const len=(.008+t*.022)*w*rand();
        line([x,y,x+len,y+(rand()-.5)*.9],'rgba(170,215,213,'+(.035+rand()*.15)+')',rand()+.4);
      }
      function reflections(x,y,width,depth,alpha) {
        for(let i=0;i<260;i++) {
          const t=rand(), dx=x+(rand()+rand()-1)*width*(.43+t);
          const len=(.05+rand()*.45)*width;
          oval(dx,y+t*depth,len,rand()*.85+.21,'rgba('+gold+','+alpha*rand()*(1-t)+')');
        }
      }
      reflections(moonX,shore,radius*1.29,h*.31,.80);
      reflections(w*.183,shore,scale*15,h*.11,.69);
      // 一叶乌篷，船头留灯。
      ctx.save();ctx.translate(w*.669,h*.759);ctx.scale(scale,scale);
      const ink='#061828';
      ctx.fillStyle=ink;ctx.beginPath();
      ctx.moveTo(-57,-11);ctx.quadraticCurveTo(-4,-1,50,-10);
      ctx.lineTo(34,1);ctx.lineTo(-38,1);ctx.fill();
      ctx.beginPath();ctx.ellipse(-9,-7,21,15,0,Math.PI,Math.PI*2);ctx.fill();
      line([-28,-10,-24,-17,-16,-21,-3,-21,5,-18,10,-11],'#c9ad7d',.85);
      line([23,-5,27,-26,38,-26,38,-21],ink,1.5);
      glow(38,-16,18,18,'255,148,39',.62);
      oval(38,-16,3.1,4.4,'#ffd18a');
      line([-64,3,50,3],ink,.7);line([-29,6,24,6],ink,.6);
      reflections(38,1,5,32,.94);
      ctx.restore();
      const near='#061725';
      ridge([[0,.27],[.038,.148],[.09,.07],[.143,-.053]],shore+rise*.053,near,rise*.16);
      ridge([[.849,-.081],[.91,.007],[.958,.044],[1,.187]],shore+rise*.081,near,rise*.13);
      for(const side of [0,1]){
        for(let i=0;i<19;i++){
          const offset=rand(), x=side?w*(1-offset*.2):w*offset*.2;
          pine(x,h*1.024,(1-offset)*rise*(.25+rand()*.34),'#04121f');
          oval(x,h*(.99+offset*.05),scale*26,scale*10,'#04121f');
        }
      }
    }

    sky();
    mountains();
    pavilion();
    water();
  }
})();
