const fs=require('node:fs'),path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const game=read('index.html')
 .replace('<head>', '<head><style>body{--shelf-height:0px}#shelf-nav{display:none!important}</style>')
 .replace(/<meta property="og:[^>]+>/g,'')
 .replace('<link rel="stylesheet" href="style.css">',()=>`<style>${read('style.css')}</style>`)
 .replace(/<script src="([a-z]+\.js)"><\/script>/g,(_,file)=>`<script>\n${read(file)}\n</script>`);
if(!process.argv[2])throw Error('Choose the output HTML path');
fs.writeFileSync(process.argv[2],game)
