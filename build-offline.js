/* Produce a self-contained offline edition next to the project folder. */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
let html=read('index.html');
html=html.replace('<link rel="stylesheet" href="style.css">','<style>\n'+read('style.css')+'\n</style>');
for(const f of ['engine.js','renderer.js','client.js']){
  html=html.replace('<script src="'+f+'"></script>','<script>\n'+read(f).replace(/<\/script/gi,'<\\/script')+'\n</script>');
}
const out=path.join(__dirname,'..','FlipRush.html');
fs.writeFileSync(out,html);fs.writeFileSync(path.join(__dirname,'FlipRush.html'),html);console.log('Built '+out);
