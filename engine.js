/* Shared simulation and catalog for FlipRush. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.FlipEngine=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const W=1840,H=820,L=22,R=1818,T=90,B=794,HW=13,HH=19,STEP=1/60,SHIFT=1.65;
  const maps=[
    {name:'Neon Harbor',detail:'Neon docks with a high central route.',theme:'Harbor',platforms:[[85,450,230,20],[382,368,170,20],[570,480,160,20],[800,404,230,20],[108,238,185,18],[392,185,180,18],[672,250,190,18],[906,200,125,18]]},
    {name:'Prism Relay',detail:'Symmetric platforms and a central climb.',theme:'Prism',platforms:[[75,470,170,20],[320,475,155,20],[640,475,155,20],[875,470,170,20],[180,315,210,18],[470,265,180,18],[730,315,210,18],[405,145,110,16],[605,145,110,16]]},
    {name:'Cloud Circuit',detail:'Wide jumps across floating terraces.',theme:'Cloud',platforms:[[65,385,185,20],[310,475,180,20],[630,475,180,20],[870,385,185,20],[240,245,155,18],[725,245,155,18],[465,310,190,20],[470,145,180,16]]},
    {name:'Coral Cove',detail:'A curved reef route with open lower lanes.',theme:'Reef',platforms:[[65,410,170,20],[275,330,155,18],[450,445,220,20],[690,330,155,18],[885,410,170,20],[135,205,185,18],[465,215,190,18],[800,205,185,18]]},
    {name:'Aurora Station',detail:'Long decks and small overhead stepping stones.',theme:'Aurora',platforms:[[60,500,270,20],[790,500,270,20],[390,420,340,20],[110,305,170,18],[840,305,170,18],[330,245,145,18],[645,245,145,18],[495,155,130,16]]},
    {name:'Golden Garden',detail:'Staggered terraces and a lofty middle route.',theme:'Garden',platforms:[[65,475,180,20],[280,395,170,20],[475,315,170,20],[670,395,170,20],[875,475,180,20],[120,235,175,18],[825,235,175,18],[465,155,190,16]]}
  ];
  maps[0].platforms=[[60,470,245,20],[350,345,190,20],[570,490,210,20],[815,370,270,20],[95,220,155,18],[420,170,210,18],[710,230,165,18],[920,150,140,18]];
  maps[1].platforms=[[70,485,180,20],[290,395,160,20],[490,305,140,20],[690,395,160,20],[890,485,170,20],[135,190,180,18],[470,150,180,18],[805,190,180,18]];
  maps[2].platforms=[[45,360,170,20],[260,455,135,20],[450,520,220,20],[735,450,145,20],[925,350,145,20],[220,205,180,18],[530,185,145,18],[755,245,155,18]];
  maps[3].platforms=[[55,490,285,20],[380,415,125,18],[550,340,125,18],[720,415,125,18],[885,490,180,20],[125,220,135,18],[405,170,115,18],[790,220,220,18]];
  maps[4].platforms=[[65,510,250,20],[365,510,170,20],[595,510,170,20],[830,510,225,20],[160,305,225,18],[465,245,200,18],[755,305,245,18],[490,145,135,16]];
  maps[5].platforms=[[65,485,140,20],[240,415,135,20],[410,345,140,20],[585,275,140,20],[760,345,140,20],[935,415,140,20],[95,195,205,18],[810,165,235,18]];
  maps.splice(0,maps.length,
    {name:'Frost Summit',detail:'Icy ledges beneath snowy peaks.',theme:'Snow',platforms:[[55,455,235,22],[330,360,185,20],[560,460,210,22],[810,340,235,20],[100,205,180,18],[440,160,190,18],[700,220,165,18],[930,155,135,18]]},
    {name:'Dune Valley',detail:'Long sandstone ridges and an oasis route.',theme:'Desert',platforms:[[45,490,310,24],[385,405,155,20],[570,320,145,20],[750,405,160,20],[940,490,145,24],[125,225,180,18],[475,165,155,18],[825,230,230,18]]},
    {name:'Emerald Wilds',detail:'Branching canopy paths above a forest floor.',theme:'Forest',platforms:[[55,370,175,22],[265,465,165,22],[470,380,190,20],[700,485,185,22],[920,360,155,20],[160,205,165,18],[400,180,145,18],[650,235,190,18],[905,155,150,18]]}
  );
  for(const m of maps)for(const p of m.platforms){p[0]=Math.round(p[0]*W/1120);p[2]=Math.round(p[2]*W/1120);p[1]=Math.round(T+(p[1]-T)*(B-T)/(594-T));}
  const colors=['#66f2d0','#ffcb70','#b2a1ff','#ff8fb5'];
  const items=[
    {id:'cap',slot:'hat',name:'Mint Cap',price:2,color:'#70f1d1',style:'cap'},
    {id:'beanie',slot:'hat',name:'Plum Beanie',price:12,color:'#b8a3ff',style:'beanie'},
    {id:'crown',slot:'hat',name:'Solar Crown',price:50,color:'#ffd173',style:'crown'},
    {id:'tee',slot:'shirt',name:'Sky Tee',price:2,color:'#71c8ff',style:'tee'},
    {id:'stripe',slot:'shirt',name:'Stripe Jersey',price:12,color:'#ff96b8',style:'stripe'},
    {id:'aurora',slot:'shirt',name:'Aurora Jacket',price:50,color:'#8b92ff',style:'jacket'},
    {id:'joggers',slot:'pants',name:'Slate Joggers',price:2,color:'#7186aa',style:'joggers'},
    {id:'racing',slot:'pants',name:'Racing Pants',price:12,color:'#f28d62',style:'racing'},
    {id:'gold',slot:'pants',name:'Gold Threads',price:50,color:'#e5b75e',style:'gold'},
    {id:'round',slot:'glasses',name:'Round Specs',price:2,color:'#a6f7ec',style:'round'},
    {id:'shades',slot:'glasses',name:'Cool Shades',price:12,color:'#aeb4ff',style:'shades'},
    {id:'visor',slot:'glasses',name:'Prism Visor',price:50,color:'#ff9ddb',style:'visor'},
    {id:'sunhat',slot:'hat',name:'Sunset Cap',price:8,color:'#ff9b68',style:'cap'},
    {id:'icehat',slot:'hat',name:'Ice Cloud Hat',price:25,color:'#a7eaff',style:'beanie'},
    {id:'minttee',slot:'shirt',name:'Mint Stripe Tee',price:8,color:'#70e9b2',style:'stripe'},
    {id:'rubyjacket',slot:'shirt',name:'Ruby Jacket',price:25,color:'#f46b89',style:'jacket'},
    {id:'lavpants',slot:'pants',name:'Lavender Runners',price:8,color:'#b59bff',style:'racing'},
    {id:'oceanpants',slot:'pants',name:'Ocean Runners',price:25,color:'#5bc7ee',style:'racing'},
    {id:'sunshades',slot:'glasses',name:'Sunset Shades',price:8,color:'#ffab79',style:'shades'},
    {id:'mintvisor',slot:'glasses',name:'Mint Visor',price:25,color:'#78f4c9',style:'visor'}
  ];
  const slots=['hat','shirt','pants','glasses'];
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  function cleanGear(g){const out={};for(const slot of slots){const item=items.find(i=>i.id===g?.[slot]&&i.slot===slot);if(item)out[slot]=item.id;}return out;}
  function spawn(i){return {x:[180,1420,590,1010][i],y:B-HH,g:1,vx:0,vy:0,ground:true,jumps:0,flipCd:0,face:i%2?-1:1,shield:0,boost:0};}
  function pickupsFor(map){const ps=maps[map].platforms;return [0,2,ps.length-1].map((k,i)=>({x:ps[k][0]+ps[k][2]/2,y:ps[k][1]-34,type:i===1?'boost':'shield',cd:0}));}
  function create(roster,duration=60,startMap=0){startMap=clamp(Math.floor(Number(startMap)||0),0,maps.length-1);
    return {roundId:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10),players:roster.map((r,i)=>({...spawn(i),id:i,name:r.name,bot:!!r.bot,gear:cleanGear(r.gear),score:0,way:null,think:0})),duration,remaining:duration,age:0,phase:'countdown',count:3,map:startMap,startMap,fromMap:null,active:null,chaser:roster.length-1,lock:1.6,transition:0,pickups:pickupsFor(startMap),event:0,eventText:'',eventTime:0};
  }
  function flip(p){if(p.flipCd>0)return;p.g*=-1;p.vy=p.g*165;p.ground=false;p.jumps=0;p.flipCd=1.05;}
  function jump(p){if(p.ground||p.jumps<1){p.vy=-p.g*(p.ground?550:465);p.ground=false;p.jumps++;}}
  function solids(s){if(!s.active)return maps[s.map].platforms;
    const out=maps[s.map].platforms.filter((_,i)=>s.active[i]);
    if(s.transition>0&&s.fromMap!==null)out.push(...maps[s.fromMap].platforms);return out;
  }
  function botInput(s,p,dt,platforms){let target=s.players[s.chaser],dx=0,doFlip=false,doJump=false;
    if(p.id===s.chaser){target=s.players.filter(q=>q.id!==p.id).reduce((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)<Math.hypot(b.x-p.x,b.y-p.y)?a:b);dx=target.x+target.vx*.16-p.x;doFlip=(target.y-p.y)*p.g < -105&&p.flipCd<=0;}
    else{p.think-=dt;if(p.think<=0||p.way===null||Math.abs(p.x-p.way)<22){p.think=.8+Math.random()*1.8;const away=p.x-target.x;p.way=Math.abs(away)<300?clamp(p.x+Math.sign(away||p.face)*340,65,R-43):65+Math.random()*(R-108);if(Math.abs(p.way-p.x)<80)p.way=p.x<W/2?W*.76:W*.24;}if(Math.abs(p.x-target.x)<200&&Math.abs(p.y-target.y)<120){p.way=p.x<target.x?60:R-38;if(p.x<110||p.x>R-88)p.way=W/2;}dx=p.way-p.x;doFlip=p.flipCd<=0&&Math.abs(target.x-p.x)<160&&Math.random()<dt*1.2;}
    const dir=Math.abs(dx)<20?0:Math.sign(dx);if(p.ground){const ahead=p.x+dir*30;const wall=platforms.some(([x,y,w,h])=>ahead>x-HW&&ahead<x+w+HW&&p.y+HH>y&&p.y-HH<y+h);doJump=wall||Math.random()<dt*.9;}
    return {dir,jump:doJump,flip:doFlip};
  }
  function move(p,input,dt,platforms){p.flipCd=Math.max(0,p.flipCd-dt);p.shield=Math.max(0,p.shield-dt);p.boost=Math.max(0,p.boost-dt);const c=input||{};if(c.flip)flip(p);if(c.jump)jump(p);
    const dir=clamp(Number(c.dir)||0,-1,1);if(dir)p.face=dir;p.vx+=(dir*(p.boost>0?425:310)-p.vx)*Math.min(1,dt*(dir?14:18));p.vy=clamp(p.vy+p.g*1250*dt,-760,760);
    let nx=clamp(p.x+p.vx*dt,L+HW,R-HW);for(const [x,y,w,h] of platforms){if(p.y+HH>y+.1&&p.y-HH<y+h-.1&&nx+HW>x&&nx-HW<x+w){if(p.x<=x)nx=x-HW;else if(p.x>=x+w)nx=x+w+HW;else continue;p.vx=0;}}p.x=nx;
    let ny=p.y+p.vy*dt,hit=false;if(ny<T+HH){ny=T+HH;hit=true;}if(ny>B-HH){ny=B-HH;hit=true;}
    for(const [x,y,w,h] of platforms){if(p.x+HW>x+.1&&p.x-HW<x+w-.1&&ny+HH>y&&ny-HH<y+h){if(p.y<=y){ny=y-HH;hit=true;}else if(p.y>=y+h){ny=y+h+HH;hit=true;}}}
    p.ground=hit&&p.vy*p.g>=0;if(p.ground)p.jumps=0;if(hit)p.vy=0;p.y=ny;
  }
  function announce(s,txt){s.event++;s.eventText=txt;s.eventTime=1.8;}
  function clearOf(p,r){const [x,y,w,h]=r;return p.x+HW+7<x||p.x-HW-7>x+w||p.y+HH+7<y||p.y-HH-7>y+h;}
  function step(s,inputs={},dt=STEP){
    if(s.phase==='end')return;if(s.phase==='countdown'){s.count-=dt;if(s.count<=0){s.phase='play';s.count=0;announce(s,'Go!');}return;}
    s.age+=dt;s.remaining=Math.max(0,s.duration-s.age);s.lock=Math.max(0,s.lock-dt);s.eventTime=Math.max(0,s.eventTime-dt);
    if(s.transition>0)s.transition=Math.max(0,s.transition-dt);
    const next=(s.startMap+Math.floor(s.age/25))%maps.length;
    if(next!==s.map){s.fromMap=s.map;s.map=next;s.transition=SHIFT;s.active=maps[next].platforms.map(()=>false);s.pickups=pickupsFor(next);announce(s,'Map shift · '+maps[next].name);}
    if(s.active&&s.transition<SHIFT-.55){s.active=s.active.map((on,i)=>on||s.players.every(p=>clearOf(p,maps[s.map].platforms[i])));if(s.active.every(Boolean)&&s.transition<=0){s.active=null;s.fromMap=null;}}
    const platforms=solids(s);
    for(const p of s.players){move(p,p.bot?botInput(s,p,dt,platforms):inputs[p.id],dt,platforms);p.score+=dt*(p.id===s.chaser?1:10);}
    for(const item of s.pickups){item.cd=Math.max(0,item.cd-dt);if(item.cd>0)continue;const p=s.players.find(q=>Math.hypot(q.x-item.x,q.y-item.y)<29);if(p){if(item.type==='shield')p.shield=8;else p.boost=4;item.cd=12;announce(s,p.name+(item.type==='shield'?' collected a shield!':' caught a boost!'));}}
    if(s.lock<=0){const c=s.players[s.chaser];for(const p of s.players){if(p.id!==s.chaser&&Math.abs(p.x-c.x)<26&&Math.abs(p.y-c.y)<34){if(p.shield>0){p.shield=0;s.lock=1;announce(s,p.name+' used a shield!');}else{s.chaser=p.id;s.lock=1.7;announce(s,p.name+' is the chaser!');}break;}}}
    if(s.remaining<=0){s.phase='end';announce(s,'Round complete');}
  }
  return {W,H,L,R,T,B,HW,HH,STEP,SHIFT,maps,colors,items,slots,cleanGear,create,step,clamp};
});
