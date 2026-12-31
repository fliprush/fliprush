/* Arena artwork, animated characters, equipment and map previews. */
(function(root){
  'use strict';
  const E=root.FlipEngine;
  function rounded(c,x,y,w,h,r,fill,stroke){if(w<=0||h<=0)return;c.beginPath();c.roundRect(x,y,w,h,Math.min(r,w/2,h/2));if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}}
  function line(c,x,y,xx,yy,col,width=1){c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=col;c.lineWidth=width;c.stroke();}
  function label(c,t,x,y,size,color,align='left',weight=700){c.font=weight+' '+size+'px system-ui, sans-serif';c.textAlign=align;c.fillStyle=color;c.fillText(String(t),x,y);}
  function poly(c,pts,col){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill();}
  const themes=[
    ['#19364b','#58859b','#b9d5dc','#35566f','#608499','#a4e5f0'],
    ['#4d3030','#aa6744','#e4ad71','#87513b','#b8784c','#f5ce88'],
    ['#142f2c','#315b46','#7d9261','#234335','#40674b','#a1c783'],
    ['#183b53','#28647a','#b67583','#24475e','#426679','#ffb4a0'],
    ['#111e3e','#254c69','#4f777d','#1e3155','#36506b','#8df4de'],
    ['#3e2943','#76516b','#b48362','#50364f','#735766','#ffd48b']
  ];
  function scenery(c,map,clock,t){
    c.save();c.globalAlpha*=.25;c.strokeStyle=t[5];c.lineWidth=2;
    if(map===0){
      for(let i=0;i<5;i++){const x=65+i*245;line(c,x,550,x,210,t[5],10);line(c,x,220,x+105,175,t[5],8);line(c,x+105,175,x+105,330,t[5],3);line(c,x,260,x+105,175,t[5],4);}
      for(let y=390;y<560;y+=24){c.beginPath();c.moveTo(0,y);for(let x=0;x<=1120;x+=20)c.lineTo(x,y+Math.sin(x*.025+clock)*5);c.stroke();}
    }else if(map===1){
      for(let i=0;i<9;i++){const x=35+i*135,y=180+(i*67)%230;poly(c,[[x,y-70],[x+37,y],[x,y+65],[x-37,y]],t[5]);line(c,x,y-70,x,y+65,'#ffffff',2);}
      for(let i=0;i<4;i++){c.beginPath();c.arc(560,300,100+i*34,0,Math.PI*2);c.stroke();}
    }else if(map===2){
      for(let i=0;i<18;i++){const x=(i*137+clock*4)%1220-50,y=160+(i*73)%360;c.beginPath();c.ellipse(x,y,52,12,0,0,Math.PI*2);c.ellipse(x-12,y-9,25,15,0,0,Math.PI*2);c.fillStyle=t[5];c.fill();}
    }else if(map===3){
      for(let i=0;i<13;i++){const x=35+i*90,y=570,h=45+(i*37)%85;line(c,x,y,x-8,y-h,t[5],6);line(c,x-5,y-h*.45,x-28,y-h*.75,t[5],4);line(c,x-6,y-h*.65,x+18,y-h,t[5],4);}
      for(let i=0;i<24;i++){c.beginPath();c.arc(35+(i*97)%1050,140+(i*43+clock*8)%390,3+i%4,0,Math.PI*2);c.stroke();}
    }else if(map===4){
      for(let i=0;i<4;i++){c.beginPath();c.moveTo(-20,185+i*20);c.bezierCurveTo(280,45+i*18,600,335+i*14,1140,125+i*24);c.strokeStyle=['#71f7d0','#71bfff','#b79aff','#71f7d0'][i];c.lineWidth=12-i*2;c.stroke();}
      c.strokeStyle=t[5];for(let i=0;i<3;i++){c.beginPath();c.ellipse(860,305,100+i*14,32+i*5,-.4,0,Math.PI*2);c.stroke();}
    }else if(map===5){
      for(let i=0;i<20;i++){const x=25+i*56,y=560,h=25+(i*31)%80;line(c,x,y,x,y-h,t[5],3);for(let k=0;k<5;k++){const a=k*Math.PI*2/5;c.beginPath();c.arc(x+Math.cos(a)*9,y-h+Math.sin(a)*9,6,0,Math.PI*2);c.stroke();}}
      c.beginPath();c.arc(855,200,63,0,Math.PI*2);c.stroke();
    }else{
      for(const [x,y,r] of [[240,330,83],[877,315,112]]){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();c.beginPath();c.ellipse(x,y,r*1.35,r*.31,-.45,0,Math.PI*2);c.stroke();}
    }
    c.restore();
  }
  const sceneryCache=new Map();
  function backdrop(c,map,clock){
    let image=sceneryCache.get(map);
    if(!image){image=document.createElement('canvas');image.width=E.W;image.height=E.H;const b=image.getContext('2d');b.scale(E.W/1120,E.H/620);backdropSmall(b,map,0);sceneryCache.set(map,image);}
    c.drawImage(image,0,0,E.W,E.H);
    if(map===0){c.save();c.globalAlpha*=.45;c.fillStyle='#e5f6ff';for(let i=0;i<38;i++){c.beginPath();c.arc((i*139+clock*12)%E.W,100+(i*83+clock*22)%(E.H-120),1+i%3,0,Math.PI*2);c.fill();}c.restore();}
  }
  function nature(c,map,clock){
    const t=themes[map],g=c.createLinearGradient(0,0,0,620);g.addColorStop(0,t[0]);g.addColorStop(.65,t[1]);g.addColorStop(1,t[2]);c.fillStyle=g;c.fillRect(0,0,1120,620);
    c.save();c.globalAlpha*=.85;
    if(map===0){
      c.fillStyle='#d1eced';c.beginPath();c.arc(865,125,36,0,Math.PI*2);c.fill();
      for(let layer=0;layer<3;layer++){for(let i=0;i<7;i++){let x=i*205-110+layer*34,y=190+layer*63+(i*37)%65;poly(c,[[x-140,570],[x,y],[x+155,570]],['#52778d','#41647c','#34556d'][layer]);poly(c,[[x-45,y+110],[x,y],[x+49,y+105],[x+12,y+88],[x-8,y+119]],'#c1dbe1');}}
      for(let i=0;i<90;i++){c.fillStyle='#d7eff4';c.beginPath();c.arc((i*139+clock*7)%1120,95+(i*83+clock*12)%460,1+i%2,0,Math.PI*2);c.fill();}
    }else if(map===1){
      c.fillStyle='#f3c987';c.beginPath();c.arc(820,155,55,0,Math.PI*2);c.fill();
      for(let j=0;j<4;j++){c.beginPath();c.moveTo(0,320+j*62);for(let x=0;x<=1140;x+=12)c.lineTo(x,330+j*61+Math.sin(x*.007+j*1.8)*(38+j*5));c.lineTo(1120,620);c.lineTo(0,620);c.closePath();c.fillStyle=['#ce9661','#b77b4d','#a36440','#874c37'][j];c.fill();}
      for(let i=0;i<13;i++){let x=30+i*91,y=510+(i*29)%55;line(c,x,y,x,y-28,'#665b3b',5);line(c,x,y-13,x-8,y-22,'#665b3b',3);}
    }else{
      for(let layer=0;layer<3;layer++){for(let i=0;i<32;i++){let x=i*39-40+layer*12,y=570-layer*4,h=65+(i*43+layer*27)%115;line(c,x,y,x,y-h,'#314335',7);poly(c,[[x-37,y-h*.25],[x,y-h],[x+37,y-h*.25]],['#527657','#385f49','#284c3a'][layer]);poly(c,[[x-25,y-h*.55],[x,y-h*1.1],[x+25,y-h*.55]],['#648767','#467454','#315b42'][layer]);}}
    }
    if(map===0){
      for(let i=0;i<8;i++){const x=35+i*147,y=110+(i*29)%72;c.fillStyle='#dce9ec';c.beginPath();c.ellipse(x,y,35,5,0,0,Math.PI*2);c.fill();}
      for(let i=0;i<24;i++){const x=i*51,y=550+(i*13)%24;poly(c,[[x-12,y],[x,y-28-i%4*6],[x+12,y]],'#d1e4e8');}
    }else if(map===1){
      c.fillStyle='#718f7b';c.beginPath();c.ellipse(240,547,105,12,0,0,Math.PI*2);c.fill();
      for(let i=0;i<8;i++){const x=155+i*23,y=543-i%3*4;line(c,x,y,x-3,y-24,'#655d40',4);poly(c,[[x-3,y-24],[x-18,y-19],[x-7,y-29],[x+14,y-22]],'#63764b');}
    }else if(map===2){
      for(let i=0;i<18;i++){const x=i*65+15,y=569-(i*17)%22;c.fillStyle='#a5ad79';c.beginPath();c.arc(x,y,2,0,Math.PI*2);c.fill();}
    }
    c.restore();
  }
  function backdropSmall(c,map,clock){if(map<3){nature(c,map,clock);return;}const t=themes[map],alpha=c.globalAlpha,g=c.createLinearGradient(0,0,0,620);g.addColorStop(0,t[0]);g.addColorStop(.6,t[1]);g.addColorStop(1,t[2]);c.fillStyle=g;c.fillRect(0,0,1120,620);
    for(let i=0;i<85;i++){const x=(i*173+29)%1120,y=92+(i*83)%430;c.globalAlpha=alpha*(.25+(Math.sin(clock*.7+i*2)+1)*.15);c.fillStyle=i%3?'#d4e3ff':t[5];c.beginPath();c.arc(x,y,1+(i%3)*.55,0,Math.PI*2);c.fill();}c.globalAlpha=alpha;
    scenery(c,map,clock,t);
    for(let layer=0;layer<2;layer++){const base=layer?590:550;c.fillStyle=t[3+layer];
      for(let i=0;i<27;i++){const x=i*47-20+(layer?18:0),h=30+(i*71+layer*37)%120,w=30+(i*13)%21;c.fillRect(x,base-h,w,h);if(i%3===0)c.fillRect(x+8,base-h-10,w-16,11);
        for(let j=0;j<4;j++)for(let k=0;k<2;k++){c.fillStyle=(i+j+k)%5===0?'#7993a6':t[3];c.fillRect(x+6+k*13,base-h+12+j*17,5,7);}c.fillStyle=t[3+layer];}}
    for(let x=24;x<1120;x+=54)line(c,x,90,x,594,'#c4ddff0d');for(let y=101;y<594;y+=43)line(c,22,y,1098,y,'#c4ddff0d');
  }
  function base(c,map){c.save();const sx=(E.R-E.L)/(1098-22),sy=(E.B-E.T)/(594-90);c.translate(E.L-22*sx,E.T-90*sy);c.scale(sx,sy);baseSmall(c,map);c.restore();}
  function baseSmall(c,map){const t=themes[map];rounded(c,10,83,1100,14,5,'#435978');line(c,22,95,1098,95,t[5],2);
    rounded(c,10,593,1100,25,7,'#465d7e');line(c,22,594,1098,594,t[5],3);
    rounded(c,9,88,14,518,5,'#3b5171');rounded(c,1097,88,14,518,5,'#3b5171');
    for(let x=38;x<1080;x+=35){line(c,x,602,x+9,612,'#7184a2',2);line(c,x,86,x+8,91,'#6a83a1',2);}}
  function platform(c,r,map,ghost=false){const [x,y,w,h]=r,t=themes[map];
    if(ghost){c.save();c.setLineDash([7,6]);rounded(c,x,y,w,h,6,null,t[5]);c.restore();return;}
    rounded(c,x+3,y+5,w,h,6,'#17222b90');rounded(c,x,y,w,h,6,['#456778','#96603e','#405d43'][map]||'#42597c',t[5]);rounded(c,x+3,y+1,w-6,4,2,t[5]);
    for(let a=x+12;a<x+w-8;a+=23){
      if(map===0){poly(c,[[a,y+4],[a+7,y+4],[a+3,y+Math.min(h,15)]],'#99c6d7');}
      else if(map===1)line(c,a,y+9,a+11,y+12,'#c79260',2);
      else if(map===2){line(c,a,y+8,a+8,y+13,'#809365',2);rounded(c,a,y+1,8,4,2,'#8eaa70');}
      else line(c,a,y+10,a+5,y+15,'#7184a2',2);
    }
  }
  const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
  function world(c,s,clock){
    const shifting=s.transition>0&&s.fromMap!==null, f=shifting?smooth(1-s.transition/E.SHIFT):1;
    if(shifting){backdrop(c,s.fromMap,clock);c.save();c.globalAlpha=f;backdrop(c,s.map,clock);c.restore();
      c.save();c.globalAlpha=1-f;base(c,s.fromMap);for(const r of E.maps[s.fromMap].platforms)platform(c,r,s.fromMap);c.restore();
      c.save();c.globalAlpha=f;base(c,s.map);c.restore();
    }else{backdrop(c,s.map,clock);base(c,s.map);}
    c.save();c.globalAlpha=shifting?f:1;
    E.maps[s.map].platforms.forEach((r,i)=>{const ghost=!!s.active&&!s.active[i];c.save();if(ghost)c.globalAlpha*=.55;platform(c,r,s.map,ghost);c.restore();});c.restore();
  }
  function item(slot,id){return E.items.find(i=>i.slot===slot&&i.id===id);}
  function leg(c,x,angle,pants,detail,face){c.save();c.translate(x,7);c.rotate(angle);rounded(c,-4,0,8,12,4,pants);c.translate(0,9);c.rotate(-Math.abs(angle)*.48);rounded(c,-4,0,8,9,4,pants);rounded(c,-5,6,12,5,3,'#243455');if(detail)line(c,-2,2,-2,6,detail,1.5);c.restore();}
  function body(c,p,clock){
    const col=E.colors[p.id]||E.colors[0],dark=['#208e87','#b77735','#6955ba','#b94c82'][p.id]||'#208e87';
    const hat=item('hat',p.gear?.hat),shirt=item('shirt',p.gear?.shirt),pants=item('pants',p.gear?.pants),glasses=item('glasses',p.gear?.glasses);
    const speed=Math.min(1,Math.abs(p.vx||0)/260),stride=Math.sin(clock*15+p.id*2)*.82*speed,pc=pants?.color||dark;
    c.save();c.scale(p.face||1,p.g||1);
    leg(c,-6,-stride,pc,pants&&pants.style!=='joggers'?'#ffe0aa':null);leg(c,6,stride,pc,pants&&pants.style!=='joggers'?'#ffe0aa':null);
    rounded(c,-15,-4,8,14,4,dark);rounded(c,-13,-13,26,26,9,shirt?.color||dark);rounded(c,-10,-12,20,22,7,shirt?.color||col);
    if(shirt?.style==='stripe'){line(c,-9,-2,9,-2,'#f9e8c2',4);line(c,-9,5,9,5,'#f9e8c2',3);}
    if(shirt?.style==='jacket'){line(c,0,-11,0,10,'#d7f4ff',2);rounded(c,-8,2,5,5,2,'#6670d8');}
    rounded(c,-10,-19,20,15,7,col);rounded(c,-13,-14,5,9,3,dark);rounded(c,-2,-12,17,11,5,'#203252');rounded(c,3,-10,8,3,2,glasses?.color||'#b1faff');rounded(c,8,-5,4,2,1,'#8cf5e0');
    rounded(c,-10,-1,5,9,2,'#ffffff55');rounded(c,-15,-6,9,4,2,'#ffce72');
    c.save();c.translate(-12,-1);c.rotate(stride*.7);rounded(c,-4,0,7,11,4,col);c.restore();
    if(glasses){rounded(c,-3,-11,18,9,3,glasses.color);rounded(c,0,-9,5,5,2,'#283654');rounded(c,7,-9,6,5,2,'#283654');if(glasses.style==='visor')line(c,0,-6,12,-6,'#fff2a6',1);}
    if(hat){if(hat.style==='crown'){poly(c,[[-10,-17],[-10,-26],[-5,-22],[0,-29],[5,-22],[11,-26],[10,-17]],hat.color);line(c,-9,-18,10,-18,'#ad7336',2);}
      else{rounded(c,-10,-23,19,8,4,hat.color);rounded(c,-10,-17,21,4,2,hat.color);if(hat.style==='cap')rounded(c,5,-18,10,3,2,hat.color);else{c.beginPath();c.arc(0,-24,3,0,Math.PI*2);c.fillStyle=hat.color;c.fill();}}}
    c.restore();
  }
  function shieldIcon(c,x,y,r,col){poly(c,[[x,y-r],[x+r*.8,y-r*.6],[x+r*.7,y+r*.2],[x,y+r],[x-r*.7,y+r*.2],[x-r*.8,y-r*.6]],col);poly(c,[[x,y-r*.65],[x+r*.46,y-r*.4],[x+r*.38,y+r*.1],[x,y+r*.62],[x-r*.38,y+r*.1],[x-r*.46,y-r*.4]],'#244d69');}
  function bolt(c,x,y,r,col){poly(c,[[x+2,y-r],[x-r*.65,y+1],[x-1,y+1],[x-3,y+r],[x+r*.7,y-2],[x+2,y-2]],col);}
  function pickup(c,q,clock){if(q.cd>0)return;const y=q.y+Math.sin(clock*3+q.x)*3,col=q.type==='shield'?'#7ff5ff':'#ffcf70';
    c.save();c.shadowColor=col;c.shadowBlur=13;rounded(c,q.x-17,y-17,34,34,12,'#233b59',col);c.shadowBlur=0;
    if(q.type==='shield')shieldIcon(c,q.x,y,11,col);else bolt(c,q.x,y,12,col);c.restore();}
  function actor(c,p,isChaser,lock,clock,own){const col=E.colors[p.id];c.save();c.translate(p.x,p.y);
    if(Math.abs(p.vx)>110){c.save();c.globalAlpha=.3;for(let i=0;i<3;i++)rounded(c,-Math.sign(p.vx)*(19+i*9)-(p.vx>0?8:0),-7+i*6,8-i*2,3,2,p.boost>0?'#ffcf70':col);c.restore();}
    if(isChaser){c.beginPath();c.arc(0,0,29+Math.sin(clock*6)*1.5,0,Math.PI*2);c.strokeStyle=lock>0?'#ffe1ad':'#ffac55';c.lineWidth=3;c.shadowColor='#ff9147';c.shadowBlur=12;c.stroke();c.shadowBlur=0;}
    if(p.shield>0){c.beginPath();c.arc(0,0,34,0,Math.PI*2);c.strokeStyle='#80f5ff';c.lineWidth=2;c.setLineDash([5,3]);c.stroke();c.setLineDash([]);}
    body(c,p,clock);c.restore();
    const raw=own?'YOU · '+p.name:p.name,name=raw.length>16?raw.slice(0,15)+'…':raw;
    c.font='800 11px system-ui';const width=c.measureText(name).width+14,yy=p.y<145?p.y+35:p.y-48;
    rounded(c,p.x-width/2,yy,width,17,7,isChaser?'#a55222':'#17243e',own?'#82f7d6':null);label(c,name,p.x,yy+12,11,'#f4f8ff','center',800);
  }
  function hud(c,s,myId){rounded(c,0,0,1120,79,0,'#101a30ee');line(c,0,78,1120,78,'#465d7d',2);
    label(c,'FLIPRUSH',18,30,21,'#77f1d4','left',950);label(c,'GRAVITY TAG',19,49,10,'#a6bbd8','left',800);
    rounded(c,510,9,100,56,12,'#263651','#4c6282');label(c,'TIME',560,25,10,'#aabed9','center',800);
    const secs=Math.ceil(s.remaining);label(c,Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0'),560,51,23,'#f5f8ff','center',900);
    const xs=s.players.length===4?[161,331,628,798]:s.players.length===3?[200,350,674]:[273,678];
    s.players.forEach((p,i)=>{const x=xs[i];rounded(c,x,13,151,48,10,'#202e48');rounded(c,x+8,23,6,27,3,E.colors[i]);label(c,p.name.slice(0,11),x+21,31,11,'#bfcee3','left',750);label(c,Math.floor(p.score),x+21,50,18,'#f5f8ff','left',900);if(i===s.chaser)label(c,'TAG',x+143,32,10,'#ffbd76','right',850);});
    const me=s.players.find(p=>p.id===myId),charge=me?1-Math.min(1,me.flipCd/1.05):1;
    label(c,'↕',1027,28,20,'#76efd1','center',900);label(c,'FLIP',1027,45,9,'#b3c5de','center',800);rounded(c,1001,52,52,5,2,'#344764');if(charge>0)rounded(c,1001,52,52*charge,5,2,'#76efd1');
    if(me?.shield>0){shieldIcon(c,1071,26,9,'#7ff5ff');label(c,Math.ceil(me.shield)+'s',1099,30,11,'#a8faff','right',800);}
    if(me?.boost>0){bolt(c,1071,49,9,'#ffcf70');label(c,Math.ceil(me.boost)+'s',1099,53,11,'#ffdc96','right',800);}
  }
  function draw(c,s,options={}){const clock=options.clock||0;world(c,s,clock);
    for(const q of s.pickups||[])pickup(c,q,clock);
    for(const p of options.players||s.players)actor(c,p,p.id===s.chaser,s.lock,clock,!options.preview&&p.id===options.myId);
    if(!options.preview){c.save();rounded(c,0,0,E.W,79,0,'#101a30ee');const hs=1.4;c.translate((E.W-1120*hs)/2,0);c.scale(hs,1);hud(c,s,options.myId);c.restore();
      if(s.phase==='countdown'){rounded(c,E.W/2-125,300,250,105,20,'#12213bdf','#6082a1');label(c,Math.max(1,Math.ceil(s.count)),E.W/2,369,54,'#8bfadd','center',950);}
      else if(s.eventTime>0){rounded(c,E.W/2-205,103,410,34,12,'#15223bea','#60799a');label(c,s.eventText,E.W/2,125,15,'#ffe0ac','center',800);}}
  }
  function mapCard(c,map){c.save();c.scale(c.canvas.width/E.W,c.canvas.height/E.H);backdrop(c,map,0);base(c,map);for(const r of E.maps[map].platforms)platform(c,r,map);c.restore();}
  function gearCard(c,gear){const w=c.canvas.width,h=c.canvas.height;c.clearRect(0,0,w,h);c.save();c.translate(w/2,h*.55);const scale=w>300?Math.min(w/47,h/53):Math.min(w/78,h/76);c.scale(scale,scale);body(c,{id:0,gear,face:1,g:1,vx:0},0);c.restore();}
  root.FlipRender={draw,mapCard,gearCard};
})(globalThis);
