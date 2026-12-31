/* Interface, controls and room connection. */
(function(){
  'use strict';
  const E=window.FlipEngine,R=window.FlipRender,$=id=>document.getElementById(id);
  const front=$('front'),lobby=$('lobby'),match=$('match'),overlay=$('matchOverlay');
  const gameCanvas=$('game'),gc=gameCanvas.getContext('2d'),pc=$('preview').getContext('2d');
  $('arena').append($('touchControls'));
  let screen='home',tab='solo',roomTab='create',session=null,room=null,stream=null,local=null,paused=false;
  let snapshots=[],lastFrame=0,acc=0,previewAcc=0,clock=0,preview=demo(),lastEvent=-1,lastMap=-1,lastPhase='',lobbySig='',seq=0,jumpCount=0,flipCount=0;
  let sound=false,audioCtx=null,toastTimer=0,connectionTimer=0,busy=false;
  const held=new Set(),pointers=new Map(),keyMap={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'jump',ArrowUp:'jump',KeyE:'flip'};
  const profileKey='fliprush-profile-v3';
  function loadProfile(){let p={};try{p=JSON.parse(localStorage.getItem(profileKey)||'{}')||{};}catch(e){}
    const owned=Array.isArray(p.owned)?p.owned.filter(id=>E.items.some(i=>i.id===id)):[];
    const gear=E.cleanGear(p.gear);for(const slot of E.slots)if(!owned.includes(gear[slot]))delete gear[slot];
    return {stars:Number.isFinite(p.stars)?Math.max(0,Math.floor(p.stars)):10,trophies:Math.max(0,Math.floor(Number(p.trophies)||0)),owned,gear,map:E.clamp(Math.floor(Number(p.map)||0),0,E.maps.length-1),awarded:Array.isArray(p.awarded)?p.awarded.slice(-80):[]};}
  const profile=loadProfile();let storeSlot='all',recentReward=null;
  function saveProfile(){try{localStorage.setItem(profileKey,JSON.stringify(profile));}catch(e){}wallet();}
  function wallet(){$('starCount').textContent=profile.stars;$('walletStars').textContent=profile.stars;$('walletTrophies').textContent=profile.trophies;}
  const roster=()=>[{name:'You',bot:false,gear:profile.gear},{name:'Bot 2',bot:true,gear:{hat:'cap',shirt:'tee'}},{name:'Bot 3',bot:true,gear:{hat:'beanie',pants:'racing'}},{name:'Bot 4',bot:true,gear:{hat:'crown',glasses:'shades'}}];
  function demo(){const s=E.create(Array.from({length:4},(_,i)=>({name:'Bot '+(i+1),bot:true})),180);s.phase='play';return s;}
  function show(which){screen=which;$('introPage').hidden=which!=='home';front.hidden=which!=='front';$('mapSection').hidden=which!=='front';lobby.hidden=which!=='lobby';match.hidden=which!=='match';$('storeOpen').disabled=which==='match';if(which==='match'&&$('storeDialog').open)$('storeDialog').close();document.body.classList.toggle('in-match',which==='match');if(which!=='match'){overlay.hidden=true;paused=false;clearControls();}window.scrollTo(0,0);}
  function toast(t){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2600);}
  function error(id,t=''){$(id).textContent=t;$(id).hidden=!t;}
  function tone(f=500,d=.09,type='sine'){if(!sound)return;try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();const o=audioCtx.createOscillator(),g=audioCtx.createGain(),n=audioCtx.currentTime;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.035,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g);g.connect(audioCtx.destination);o.start(n);o.stop(n+d);}catch(e){}}
  function initMaps(){const grid=$('mapGrid'),select=$('lobbyMap');E.maps.forEach((m,i)=>{
    const opt=document.createElement('option');opt.value=String(i);opt.textContent=m.name;select.append(opt);
    const card=document.createElement('button');card.className='map-card';card.dataset.map=String(i);card.setAttribute('aria-pressed',String(i===profile.map));
    const canvas=document.createElement('canvas');canvas.width=560;canvas.height=310;canvas.setAttribute('aria-hidden','true');R.mapCard(canvas.getContext('2d'),i);
    const body=document.createElement('span');body.className='map-card-body';const name=document.createElement('b');name.textContent=m.name;const detail=document.createElement('small');detail.textContent=m.detail;body.append(name,detail);card.append(canvas,body);
    card.onclick=()=>{profile.map=i;saveProfile();grid.querySelectorAll('.map-card').forEach(c=>c.setAttribute('aria-pressed',String(c===card)));toast(m.name+' selected for solo and new rooms');};grid.append(card);
  });}
  function renderStore(){const tabs=$('storeTabs'),grid=$('storeGrid');tabs.replaceChildren();grid.replaceChildren();
    for(const slot of ['all',...E.slots]){const b=document.createElement('button');b.textContent=slot==='all'?'All items':({hat:'Hats',shirt:'Shirts',pants:'Pants',glasses:'Glasses'})[slot];b.setAttribute('aria-pressed',String(storeSlot===slot));b.onclick=()=>{storeSlot=slot;renderStore();};tabs.append(b);}
    for(const item of E.items.filter(i=>storeSlot==='all'||i.slot===storeSlot)){const card=document.createElement('div');card.className='store-card';card.dataset.tier=item.price>=50?'legendary':item.price>=25?'rare':'classic';
      const canvas=document.createElement('canvas');canvas.width=180;canvas.height=150;canvas.setAttribute('aria-hidden','true');R.gearCard(canvas.getContext('2d'),{...profile.gear,[item.slot]:item.id});
      const name=document.createElement('b');name.textContent=item.name;const price=document.createElement('small');price.textContent='★ '+item.price+' stars';
      const b=document.createElement('button'),owned=profile.owned.includes(item.id),equipped=profile.gear[item.slot]===item.id;
      b.textContent=equipped?'Unequip':owned?'Equip':profile.stars>=item.price?'Buy · ★ '+item.price:'Need '+(item.price-profile.stars)+' more';b.disabled=!owned&&profile.stars<item.price;
      b.onclick=()=>{if(!owned){if(profile.stars<item.price)return;profile.stars-=item.price;profile.owned.push(item.id);}if(equipped)delete profile.gear[item.slot];else profile.gear[item.slot]=item.id;saveProfile();if(session&&screen==='lobby')api('gear',{gear:profile.gear}).catch(e=>toast(e.message));tone(620,.1);renderStore();};
      card.append(canvas,name,price,b);grid.append(card);
    }wallet();}
  $('storeOpen').onclick=()=>{renderStore();$('storeDialog').showModal();};$('storeClose').onclick=()=>$('storeDialog').close();
  wallet();initMaps();
  R.gearCard($('introAvatar').getContext('2d'),{hat:'crown',shirt:'aurora',pants:'gold',glasses:'shades'});
  $('introSolo').onclick=()=>{show('front');setTab('solo');};
  $('introRooms').onclick=()=>{show('front');setTab('rooms');};
  $('introStore').onclick=()=>$('storeOpen').onclick();
  $('introMaps').onclick=()=>{show('front');$('mapSection').scrollIntoView({behavior:'smooth'});};
  $('audio').onclick=()=>{sound=!sound;$('audio').textContent=sound?'Sound on':'Sound off';$('audio').setAttribute('aria-pressed',String(sound));if(sound)tone(660);};
  function setTab(t){tab=t;$('tabLocal').setAttribute('aria-selected',String(t==='solo'));$('tabOnline').setAttribute('aria-selected',String(t==='rooms'));$('localPanel').hidden=t!=='solo';$('onlinePanel').hidden=t!=='rooms';error('setupError');}
  function setRoomTab(t){roomTab=t;$('createTab').setAttribute('aria-pressed',String(t==='create'));$('joinTab').setAttribute('aria-pressed',String(t==='join'));$('createPanel').hidden=t!=='create';$('joinPanel').hidden=t!=='join';error('setupError');}
  $('tabLocal').onclick=()=>setTab('solo');$('tabOnline').onclick=()=>setTab('rooms');$('createTab').onclick=()=>setRoomTab('create');$('joinTab').onclick=()=>setRoomTab('join');
  try{$('playerName').value=localStorage.getItem('fliprush-name')||'';}catch(e){}
  $('roomCode').oninput=()=>{$('roomCode').value=$('roomCode').value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);};
  const onlineAvailable=location.protocol==='http:'||location.protocol==='https:';
  if(onlineAvailable){fetch('/health').then(r=>r.json()).then(d=>{if(d.game!=='FlipRush')throw Error();$('serverStatus').textContent='Room server connected';}).catch(()=>{$('serverStatus').textContent='Room server unavailable';});}
  else{$('serverStatus').textContent='Offline edition · rooms need the server';$('roomHelp').textContent='To create or join rooms, open FlipRush from the room server. See the included setup guide.';}
  async function api(action,data={}){if(!onlineAvailable)throw Error('Rooms need the FlipRush server. See the setup guide.');const r=await fetch('/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,id:session?.id})});const d=await r.json();if(!r.ok)throw Error(d.error||'Could not complete that action.');return d;}
  async function enterRoom(action){if(busy)return;error('setupError');const name=$('playerName').value.trim()||'Player';const code=$('roomCode').value.trim().toUpperCase();if(action==='join'&&code.length!==5){error('setupError','Enter the five-character room code.');return;}
    busy=true;$(action==='create'?'createRoom':'joinRoom').disabled=true;
    try{const d=await api(action,{name,code,seconds:Number($('roomTime').value),fill:false,startMap:profile.map,gear:profile.gear});session=d;try{localStorage.setItem('fliprush-name',name);}catch(e){}room=null;lobbySig='';seq=0;jumpCount=0;flipCount=0;connect();show('lobby');}
    catch(e){error('setupError',e.message||'Could not connect to the room server.');}finally{busy=false;$(action==='create'?'createRoom':'joinRoom').disabled=false;}}
  $('createRoom').onclick=()=>enterRoom('create');$('joinRoom').onclick=()=>enterRoom('join');
  function connect(){if(stream)stream.close();stream=new EventSource('/events?id='+encodeURIComponent(session.id));
    stream.onopen=()=>{clearTimeout(connectionTimer);connectionTimer=0;if(session) $('serverStatus').textContent='Room server connected';};
    stream.onmessage=e=>{clearTimeout(connectionTimer);connectionTimer=0;const r=JSON.parse(e.data);receive(r);};
    stream.onerror=()=>{if(!session||connectionTimer)return;toast('Connection interrupted. Reconnecting…');connectionTimer=setTimeout(()=>{disconnect();show('front');setTab('rooms');error('setupError','Room connection lost. Please join again.');},12000);};}
  function disconnect(){clearTimeout(connectionTimer);connectionTimer=0;if(stream)stream.close();stream=null;session=null;room=null;snapshots=[];lobbySig='';lastEvent=-1;lastMap=-1;lastPhase='';}
  function receive(r){const oldHost=room?.host;room=r;if(r.stage==='lobby'){snapshots=[];lastEvent=-1;lastMap=-1;lastPhase='';if(screen!=='lobby')show('lobby');renderLobby();return;}
    if(!r.game)return;
    if(screen!=='match'){local=null;paused=false;lastEvent=-1;lastMap=-1;lastPhase='';snapshots=[];clearControls();show('match');}
    const now=performance.now();if(snapshots.length&&snapshots[snapshots.length-1].s.map!==r.game.map)snapshots=[];
    snapshots.push({s:r.game,t:now});if(snapshots.length>8)snapshots.shift();observe(r.game);
    if(r.game.phase==='end'&&oldHost!==r.host)results(r.game);
  }
  function isHost(){return !!session&&room?.host===session.uid;}
  function renderLobby(){const sig=JSON.stringify([room.host,room.seconds,room.startMap,room.fill,room.members]);if(sig===lobbySig)return;lobbySig=sig;
    $('lobbyCode').textContent=room.code;$('playerCount').textContent=room.members.length+' / 4';const list=$('roster');list.replaceChildren();
    for(let i=0;i<4;i++){const m=room.members[i],slot=document.createElement('div');slot.className='slot'+(m?'':' empty');
      const avatar=document.createElement('span');avatar.className='avatar';avatar.textContent=m?m.name.charAt(0).toUpperCase():'+';if(m)avatar.style.background=E.colors[i];
      const name=document.createElement('span');name.className='slot-name';name.textContent=m?m.name:'Open slot';slot.append(avatar,name);
      if(m){const badge=document.createElement('span');badge.className='badge';badge.textContent=[m.id===room.host?'HOST':'',m.id===session?.uid?'YOU':'',!m.connected?'CONNECTING':''].filter(Boolean).join(' · ');slot.append(badge);}list.append(slot);}
    $('lobbyTime').value=String(room.seconds);$('lobbyMap').value=String(room.startMap||0);$('lobbyTime').disabled=!isHost();$('lobbyMap').disabled=!isHost();
    $('roomStart').hidden=!isHost();$('roomStart').disabled=room.members.length<2;
    $('lobbyNote').textContent=isHost()?'Only joined players play. At least two are needed.':'Waiting for the host to start the match.';
  }
  async function roomAction(action,data={}){try{error('lobbyError');await api(action,data);}catch(e){if(screen==='lobby')error('lobbyError',e.message);else toast(e.message);}}
  $('lobbyTime').onchange=$('lobbyMap').onchange=()=>roomAction('settings',{seconds:Number($('lobbyTime').value),fill:false,startMap:Number($('lobbyMap').value)});
  $('roomStart').onclick=()=>roomAction('start');
  $('copyCode').onclick=async()=>{try{await navigator.clipboard.writeText(room.code);toast('Room code copied');}catch(e){toast('Room code: '+room.code);}};
  async function leave(){if(document.fullscreenElement)try{await document.exitFullscreen();}catch(e){}match.classList.remove('expanded');const old=session;if(old){clearControls();try{await api('leave');}catch(e){}disconnect();}local=null;paused=false;show('home');}
  $('leaveLobby').onclick=leave;
  $('exitGame').onclick=()=>{if(window.confirm('Leave this match?'))leave();};
  document.querySelector('.brand').onclick=e=>{e.preventDefault();if(screen==='home')return;if(screen==='match'&&!window.confirm('Leave this match?'))return;leave();};
  $('resultHome').onclick=leave;
  function startSolo(){disconnect();local=E.create(roster(),Number($('localTime').value),profile.map);paused=false;acc=0;lastEvent=-1;lastMap=-1;lastPhase='';recentReward=null;clearControls();show('match');observe(local);}
  $('soloStart').onclick=startSolo;
  function observe(s){$('mapName').textContent=E.maps[s.map].name;$('matchMode').textContent=session?'ROOM '+(room?.code||'')+' · ONLINE':'SOLO · PRACTICE';
    $('pauseGame').hidden=!!session;$('pauseHint').hidden=!!session;
    if(s.event!==lastEvent){if(lastEvent!==-1&&s.eventText!=='Go!')tone(s.phase==='end'?780:260,.18,'triangle');lastEvent=s.event;}
    if(s.map!==lastMap){lastMap=s.map;}
    if(s.phase!==lastPhase){lastPhase=s.phase;if(s.phase==='end'){reward(s);results(s);}else if(s.phase==='countdown'){recentReward=null;overlay.hidden=true;}}
  }
  function reward(s){if(s.remaining>0)return;const slot=session?room?.members.find(m=>m.id===session.uid)?.slot:0;const me=s.players.find(p=>p.id===slot);if(!me||profile.awarded.includes(s.roundId))return;
    const ranking=[...s.players].sort((a,b)=>b.score-a.score||a.id-b.id);
    const rank=ranking.findIndex(p=>p.id===me.id),stars=[10,6,4,2][rank]||2,trophy=rank===0;
    profile.stars+=stars;if(trophy)profile.trophies++;profile.awarded.push(s.roundId);profile.awarded=profile.awarded.slice(-80);recentReward={id:s.roundId,stars,trophy};saveProfile();}
  function resultRow(parent,rank,name,score,color){const row=document.createElement('div');row.className='result-row';const a=document.createElement('span');a.className='rank';a.textContent='#'+rank;const b=document.createElement('b');b.textContent=name;b.style.color=color;const v=document.createElement('span');v.textContent=Math.floor(score)+' pts';row.append(a,b,v);parent.append(row);}
  function results(s){overlay.hidden=false;$('resultLabel').textContent='ROUND COMPLETE';$('resultTitle').textContent='Match results';const list=$('resultList');list.replaceChildren();
    const ranking=[...s.players].sort((a,b)=>b.score-a.score||a.id-b.id),winner=ranking[0],last=ranking[ranking.length-1];
    $('resultHighlight').hidden=false;$('resultHighlight').textContent='🏆 '+winner.name+' wins!  ·  😄 '+last.name+' takes last place. The floor sends its regards!';
    ranking.forEach((p,i)=>resultRow(list,i+1,(i===0?'🏆 ':'')+p.name,p.score,E.colors[p.id]));
    $('rewardLine').hidden=recentReward?.id!==s.roundId;$('rewardLine').textContent=recentReward?.id===s.roundId?'★ +'+recentReward.stars+' stars'+(recentReward.trophy?' · 🏆 Trophy earned!':''):'';
    $('resultHome').hidden=false;$('resultAction').hidden=!!session&&!isHost();$('resultAction').textContent=session?'Back to lobby':'Play again';$('resultNote').textContent=session&&!isHost()?'Waiting for the host to return to the lobby.':session?'Return to the lobby to start another round.':'You can also leave to change the round length.';clearControls();}
  $('resultAction').onclick=()=>{if(paused){togglePause();return;}if(session){roomAction('lobby');return;}startSolo();};
  function togglePause(){if(session||screen!=='match'||!local||local.phase==='end')return;paused=!paused;clearControls();overlay.hidden=!paused;
    if(paused){$('resultLabel').textContent='LOCAL MATCH';$('resultTitle').textContent='Paused';$('resultHome').hidden=true;$('resultHighlight').hidden=true;$('rewardLine').hidden=true;$('resultList').replaceChildren();$('resultAction').hidden=false;$('resultAction').textContent='Resume';$('resultNote').textContent='Your round is waiting.';}}
  $('pauseGame').onclick=togglePause;
  $('fullScreen').onclick=async()=>{if(match.classList.contains('expanded')){if(document.fullscreenElement)await document.exitFullscreen();match.classList.remove('expanded');return;}match.classList.add('expanded');try{if(match.requestFullscreen)await match.requestFullscreen();}catch(e){}};
  document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)match.classList.remove('expanded');});
  function active(action){return held.has(action)||[...pointers.values()].includes(action);}
  function direction(){return Number(active('right'))-Number(active('left'));}
  let localJump=false,localFlip=false;
  function changed(action,down){if(screen!=='match'||paused)return;
    if(down&&action==='jump'){jumpCount++;localJump=true;tone(510,.07,'triangle');}
    if(down&&action==='flip'){flipCount++;localFlip=true;tone(720,.12,'triangle');}
    if(session)sendInput();
    document.querySelectorAll('[data-control]').forEach(b=>b.classList.toggle('active',active(b.dataset.control)));
  }
  function clearControls(){held.clear();pointers.clear();localJump=false;localFlip=false;document.querySelectorAll('[data-control]').forEach(b=>b.classList.remove('active'));if(session)sendInput();}
  function sendInput(){if(!session)return;const id=session.id;const data={id,dir:direction(),jump:jumpCount,flip:flipCount,seq:++seq};
    fetch('/api/input',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}).catch(()=>{});}
  window.addEventListener('keydown',e=>{if(screen!=='match')return;if(e.code==='KeyP'||e.code==='Escape'){if(!e.repeat){e.preventDefault();togglePause();}return;}
    const a=keyMap[e.code];if(!a)return;e.preventDefault();if(paused||e.repeat)return;const was=active(a);held.add(a);changed(a,!was);});
  window.addEventListener('keyup',e=>{const a=keyMap[e.code];if(!a||!held.has(a))return;held.delete(a);changed(a,false);});
  document.querySelectorAll('[data-control]').forEach(b=>{const a=b.dataset.control;
    b.addEventListener('pointerdown',e=>{e.preventDefault();if(paused||screen!=='match')return;b.setPointerCapture(e.pointerId);const was=active(a);pointers.set(e.pointerId,a);changed(a,!was);});
    const up=e=>{if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);changed(a,false);};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up);});
  window.addEventListener('blur',()=>{clearControls();if(screen==='match'&&!session&&!paused)togglePause();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){clearControls();if(screen==='match'&&!session&&!paused)togglePause();}});
  setInterval(()=>{if(session&&screen==='match'&&room?.stage!=='end')sendInput();},200);
  function remoteView(now){if(!snapshots.length)return null;const latest=snapshots[snapshots.length-1],s=latest.s,target=now-75;
    let a=latest,b=latest;for(let i=1;i<snapshots.length;i++){if(snapshots[i].t>=target){a=snapshots[i-1];b=snapshots[i];break;}}
    const f=a===b?1:E.clamp((target-a.t)/(b.t-a.t||1),0,1);
    const myIndex=room?.members.find(m=>m.id===session?.uid)?.slot;
    const ps=s.players.map((p,i)=>{const prev=a.s.players[i],next=b.s.players[i];if(i===myIndex&&s.phase==='play'){const d=E.clamp((now-latest.t)/1000,0,.04);return {...p,x:E.clamp(p.x+p.vx*d,E.L+E.HW,E.R-E.HW),y:E.clamp(p.y+p.vy*d,E.T+E.HH,E.B-E.HH)};}
      if(!prev||!next||a.s.map!==b.s.map||prev.g!==next.g)return p;return {...p,x:prev.x+(next.x-prev.x)*f,y:prev.y+(next.y-prev.y)*f};});
    return {s,players:ps};}
  function paint(canvas,c,s,options){
    const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;
    const dpr=Math.min(2,window.devicePixelRatio||1),w=Math.round(rect.width*dpr),h=Math.round(rect.height*dpr);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    const scale=Math.min(w/E.W,h/E.H),x=(w-E.W*scale)/2,y=(h-E.H*scale)/2;
    c.setTransform(1,0,0,1,0,0);c.fillStyle='#101820';c.fillRect(0,0,w,h);
    c.setTransform(scale,0,0,scale,x,y);R.draw(c,s,options);
  }
  function frame(ms){if(!lastFrame)lastFrame=ms;const dt=Math.min(.05,(ms-lastFrame)/1000);lastFrame=ms;clock+=dt;
    if(screen==='front'){previewAcc+=dt;while(previewAcc>=E.STEP){E.step(preview);previewAcc-=E.STEP;}if(preview.phase==='end')preview=demo();paint($('preview'),pc,preview,{preview:true,clock});}
    if(screen==='match'){
      if(local){if(!paused&&local.phase!=='end'){acc+=dt;while(acc>=E.STEP&&local.phase!=='end'){E.step(local,{0:{dir:direction(),jump:localJump,flip:localFlip}});localJump=false;localFlip=false;acc-=E.STEP;}observe(local);}paint(gameCanvas,gc,local,{clock,myId:0});}
      else{const view=remoteView(ms);if(view)paint(gameCanvas,gc,view.s,{clock,players:view.players,myId:room?.members.find(m=>m.id===session?.uid)?.slot});}
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
