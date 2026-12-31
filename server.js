/* FlipRush room server. Requires Node.js 18 or newer. */
'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto');
const E=require('./engine.js');
const rooms=new Map(),PORT=Number(process.env.PORT)||8080;
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const code=()=>Array.from(crypto.randomBytes(5),n=>alphabet[n%alphabet.length]).join('');
const token=()=>crypto.randomBytes(20).toString('hex');
const nameOf=n=>String(n||'Player').trim().slice(0,16)||'Player';
function send(res,status,obj){res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(obj));}
function body(req){return new Promise((resolve,reject)=>{let s='';req.on('data',b=>{s+=b;if(s.length>4096){reject(Error('Request too large'));req.destroy();}});req.on('end',()=>{try{resolve(JSON.parse(s||'{}'));}catch{reject(Error('Invalid request'));}});req.on('error',reject);});}
function publicRoom(r){return {code:r.code,host:r.members.find(m=>m.id===r.host)?.uid,seconds:r.seconds,startMap:r.startMap,fill:r.fill,stage:r.game?r.game.phase:'lobby',members:r.members.map(m=>({id:m.uid,name:m.name,slot:m.slot,gear:m.gear,connected:m.streams.size>0})),game:r.game};}
function broadcast(r){const msg='data: '+JSON.stringify(publicRoom(r))+'\n\n';for(const m of r.members)for(const stream of m.streams)stream.write(msg);}
function add(r,name,gear){const m={id:token(),uid:token().slice(0,10),name:nameOf(name),gear:E.cleanGear(gear),streams:new Set(),input:{dir:0,jump:0,flip:0,seq:-1},usedJump:0,usedFlip:0,lastSeen:Date.now(),slot:-1};r.members.push(m);return m;}
const mapOf=n=>E.clamp(Math.floor(Number(n)||0),0,E.maps.length-1);
function find(id){for(const r of rooms.values()){const m=r.members.find(x=>x.id===id);if(m)return [r,m];}return [];}
function remove(r,m){r.members=r.members.filter(x=>x!==m);for(const stream of m.streams)stream.end();m.streams.clear();if(r.game&&m.slot>=0&&r.game.players[m.slot])r.game.players[m.slot].bot=true;if(r.host===m.id)r.host=r.members[0]?.id||'';if(!r.members.length)rooms.delete(r.code);else broadcast(r);}
const staticFiles={'/':'index.html','/index.html':'index.html','/style.css':'style.css','/engine.js':'engine.js','/renderer.js':'renderer.js','/client.js':'client.js'};
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8'};
const server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost');
  if(req.method==='GET'&&url.pathname==='/health'){send(res,200,{game:'FlipRush',rooms:rooms.size});return;}
  if(req.method==='GET'&&staticFiles[url.pathname]){const f=staticFiles[url.pathname];res.writeHead(200,{'Content-Type':types[path.extname(f)],'Cache-Control':'no-cache'});fs.createReadStream(path.join(__dirname,f)).pipe(res);return;}
  if(req.method==='GET'&&url.pathname==='/events'){const [r,m]=find(url.searchParams.get('id'));if(!m){send(res,404,{error:'Room session expired. Join again.'});return;}res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache','Connection':'keep-alive','X-Accel-Buffering':'no'});m.streams.add(res);m.lastSeen=Date.now();broadcast(r);req.on('close',()=>{m.streams.delete(res);m.lastSeen=Date.now();if(rooms.has(r.code))broadcast(r);});return;}
  if(req.method!=='POST'||!url.pathname.startsWith('/api/')){send(res,404,{error:'Not found'});return;}
  const b=await body(req),action=url.pathname.slice(5);
  if(action==='create'){let c;do{c=code();}while(rooms.has(c));const r={code:c,host:'',seconds:[60,120,180].includes(Number(b.seconds))?Number(b.seconds):60,startMap:mapOf(b.startMap),fill:b.fill!==false,members:[],game:null};const m=add(r,b.name,b.gear);r.host=m.id;rooms.set(c,r);send(res,200,{id:m.id,uid:m.uid,code:c});return;}
  if(action==='join'){const r=rooms.get(String(b.code||'').trim().toUpperCase());if(!r||r.game||r.members.length>=4){send(res,400,{error:'Room is missing, full, or already playing.'});return;}const m=add(r,b.name,b.gear);send(res,200,{id:m.id,uid:m.uid,code:r.code});broadcast(r);return;}
  const [r,m]=find(b.id);if(!m){send(res,404,{error:'Room session expired. Join again.'});return;}m.lastSeen=Date.now();
  if(action==='input'){if(Number.isSafeInteger(b.seq)&&b.seq>m.input.seq){m.input={dir:Math.max(-1,Math.min(1,Number(b.dir)||0)),jump:Number(b.jump)||0,flip:Number(b.flip)||0,seq:b.seq};}send(res,200,{ok:true});return;}
  if(action==='leave'){remove(r,m);send(res,200,{ok:true});return;}
  if(action==='start'&&r.host===m.id&&!r.game){if(r.members.length<2&&!r.fill){send(res,400,{error:'Invite another player or enable bots.'});return;}
    const roster=r.members.map((x,i)=>{x.slot=i;x.usedJump=x.input.jump;x.usedFlip=x.input.flip;return {name:x.name,bot:false,gear:x.gear};});if(r.fill)while(roster.length<4)roster.push({name:'Bot '+(roster.length+1),bot:true,gear:{hat:['cap','beanie','crown'][roster.length%3],shirt:['tee','stripe','aurora'][roster.length%3],glasses:'shades'}});r.game=E.create(roster,r.seconds,r.startMap);r.endSent=false;broadcast(r);send(res,200,{ok:true});return;}
  if(action==='settings'&&r.host===m.id&&!r.game){if([60,120,180].includes(Number(b.seconds)))r.seconds=Number(b.seconds);if(b.startMap!==undefined)r.startMap=mapOf(b.startMap);r.fill=b.fill!==false;broadcast(r);send(res,200,{ok:true});return;}
  if(action==='gear'&&!r.game){m.gear=E.cleanGear(b.gear);broadcast(r);send(res,200,{ok:true});return;}
  if(action==='lobby'&&r.host===m.id&&r.game&&r.game.phase==='end'){r.game=null;for(const x of r.members)x.slot=-1;broadcast(r);send(res,200,{ok:true});return;}
  send(res,400,{error:'That action is unavailable.'});
}catch(e){if(!res.headersSent&&!res.destroyed)send(res,400,{error:e.message||'Request failed'});}});
let tick=0,previous=process.hrtime.bigint(),acc=0;
setInterval(()=>{const now=process.hrtime.bigint();acc+=Math.min(.1,Number(now-previous)/1e9);previous=now;
  while(acc>=E.STEP){for(const r of rooms.values()){if(!r.game||r.game.phase==='end')continue;const inputs={};for(const m of r.members){if(m.slot<0)continue;inputs[m.slot]={dir:m.input.dir,jump:m.input.jump!==m.usedJump,flip:m.input.flip!==m.usedFlip};m.usedJump=m.input.jump;m.usedFlip=m.input.flip;}E.step(r.game,inputs);}acc-=E.STEP;tick++;if(tick%3===0)for(const r of rooms.values())if(r.game&&(r.game.phase!=='end'||!r.endSent)){broadcast(r);if(r.game.phase==='end')r.endSent=true;}if(tick%60===0){const t=Date.now();for(const r of rooms.values())for(const m of [...r.members])if(!m.streams.size&&t-m.lastSeen>15000)remove(r,m);}}
},8);
setInterval(()=>{for(const r of rooms.values())for(const m of r.members)for(const stream of m.streams)stream.write(': keepalive\n\n');},15000).unref();
server.listen(PORT,'0.0.0.0',()=>{console.log('FlipRush is running on http://localhost:'+PORT);for(const list of Object.values(os.networkInterfaces()))for(const a of list||[])if(a.family==='IPv4'&&!a.internal)console.log('Phone on the same Wi-Fi: http://'+a.address+':'+PORT);console.log('Keep this window open while playing.');});
